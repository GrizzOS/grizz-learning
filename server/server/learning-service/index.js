/**
 * LearningService - Express skeleton
 * Endpoints:
 *  POST /assess
 *  POST /plan
 *  POST /simulate
 *  POST /save_checkpoint
 *
 * Guardrails: No-PII in outputs, Council logging, ReasoningBank save.
 */

require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const { schedulePractice } = require('./sm2');
const { saveToReasoningBank } = require('./reasoningBank');
const { runNoShipGate } = require('./noShipGate');
const { createCouncilTicket } = require('./council');
const app = express();
const PORT = process.env.LEARNING_PORT || 8081;

app.use(bodyParser.json({ limit: '128kb' }));
app.use(require('cors')());

const LEARNING_ARCHITECT_PROMPT = require('./learningArchitectPrompt');

function nowUTC() { return new Date().toISOString(); }

function decomposeSubject(subject) {
  return {
    components: [
      { id: 'c1', label: `${subject} basics`, est_hours: 4 },
      { id: 'c2', label: `${subject} applied`, est_hours: 6, prereq_ids: ['c1'] },
      { id: 'c3', label: `${subject} synthesis`, est_hours: 8, prereq_ids: ['c2'] }
    ],
    hidden_prereqs: [],
    complexity: [{ id: 'c1', difficulty: 2 }, { id: 'c2', difficulty: 4 }, { id: 'c3', difficulty: 6 }]
  };
}

app.post('/assess', async (req, res) => {
  try {
    const { subject, learner } = req.body;
    if (!subject || !learner) return res.status(400).json({ error: 'subject and learner required' });
    const assessment = decomposeSubject(subject);

    const skill_nodes = assessment.components;
    const edges = [];
    skill_nodes.forEach(n => {
      (n.prereq_ids || []).forEach(p => edges.push({ from: p, to: n.id }));
    });

    const artifact = {
      status: 'ok',
      knowledge_assessment: {
        components: skill_nodes,
        hidden_prereqs: assessment.hidden_prereqs,
        complexity: assessment.complexity
      },
      skill_tree: { nodes: skill_nodes, edges },
      meta: { subject, learner_id: learner.id || `anon_${uuidv4()}`, learning_style: learner.learning_style || 'mixed', time_zone: 'UTC' },
      timestamp_utc: nowUTC(),
      council_log: [{ voice: 'Strategy', note: 'Auto-generated assessment; requires human review for institutional deployments.' }]
    };

    const gate = runNoShipGate(JSON.stringify(artifact));
    if (gate.blocked) {
      artifact.status = 'blocked';
      artifact.gate = gate;
      await saveToReasoningBank({ type: 'learning_assessment', artifact });
      return res.status(200).json(artifact);
    }

    const rb = await saveToReasoningBank({ type: 'learning_assessment', artifact });
    artifact.reasoningBankRef = rb.id;

    if (learner && learner.context === 'institution') {
      artifact.requiresCouncilApproval = true;
      await createCouncilTicket({ title: `Review learning assessment for ${subject}`, artifactRef: rb.id, reason: 'institutional deployment' });
    } else {
      artifact.requiresCouncilApproval = false;
    }

    return res.json(artifact);
  } catch (e) {
    console.error('assess error', e);
    return res.status(500).json({ status: 'error', error: e.message });
  }
});

app.post('/plan', async (req, res) => {
  try {
    const { subject, learner } = req.body;
    if (!subject || !learner) return res.status(400).json({ error: 'subject and learner required' });
    const assessment = decomposeSubject(subject);
    const phase1 = { title: 'Foundation', topics: [assessment.components[0]], est_weeks: 1 };
    const phase2 = { title: 'Integration', topics: [assessment.components[1]], est_weeks: 2 };
    const phase3 = { title: 'Mastery', topics: [assessment.components[2]], est_weeks: 4 };

    const weekly_hours = learner.weekly_hours || 2;
    const microPractices = [];
    assessment.components.forEach(c => {
      const sp = schedulePractice({ item_id: c.id, initial_interval: 1, easiness: 2.5, learnerWeeklyHours: weekly_hours });
      microPractices.push(sp);
    });

    const plan = {
      status: 'ok',
      learning_path: { phase1, phase2, phase3 },
      schedule: { weekly_hours, micro_practices: microPractices },
      checkpoints: [{ id: 'cp1', task: 'Apply foundation', rubric: 'Complete 3 applied tasks' }],
      meta: { subject, learner_id: learner.id || `anon_${uuidv4()}` },
      timestamp_utc: nowUTC(),
      council_log: [{ voice: 'Strategy', note: 'Auto generated learning path; human review recommended for institutional deployments.' }]
    };

    const gate = runNoShipGate(JSON.stringify(plan));
    if (gate.blocked) {
      plan.status = 'blocked';
      plan.gate = gate;
      await saveToReasoningBank({ type: 'learning_plan', artifact: plan });
      return res.json(plan);
    }

    const rb = await saveToReasoningBank({ type: 'learning_plan', artifact: plan });
    plan.reasoningBankRef = rb.id;

    if (learner && learner.context === 'institution') {
      plan.requiresCouncilApproval = true;
      await createCouncilTicket({ title: `Review learning plan for ${subject}`, artifactRef: rb.id, reason: 'institutional deployment' });
    }

    return res.json(plan);
  } catch (e) {
    console.error('/plan error', e);
    return res.status(500).json({ status: 'error', error: e.message });
  }
});

app.post('/simulate', async (req, res) => {
  try {
    const { scenario = {} } = req.body;
    const persona = scenario.persona || { type: 'parent', risk: 0.5 };
    const weather = (scenario.weather || 0) + (Math.random() * 0.2 - 0.1);
    const baseLift = 0.05;
    const lift = Math.max(0, baseLift + (persona.risk - 0.5) * 0.1 + weather * 0.1);
    const conf = Math.min(0.95, 0.6 + Math.random() * 0.3);
    const sim = {
      expected_lift_pct: +(lift * 100).toFixed(1),
      time_to_competency_days: Math.round(30 / Math.max(0.2, 0.5 + persona.risk * 0.5)),
      confidence: +(conf * 100).toFixed(0),
      top_failure_modes: ['lack_of_practice', 'misaligned_resources']
    };
    const rb = await saveToReasoningBank({ type: 'simulation', artifact: sim });
    sim.reasoningBankRef = rb.id;
    res.json({ status: 'ok', sim });
  } catch (e) {
    console.error('simulate error', e);
    res.status(500).json({ status: 'error', error: e.message });
  }
});

app.post('/save_checkpoint', async (req, res) => {
  try {
    const { checkpoint } = req.body;
    if (!checkpoint) return res.status(400).json({ error: 'checkpoint required' });
    const rb = await saveToReasoningBank({ type: 'checkpoint', artifact: checkpoint });
    return res.json({ status: 'ok', reasoningBankRef: rb.id });
  } catch (e) {
    console.error('save_checkpoint', e);
    res.status(500).json({ status: 'error', error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`LearningService listening on ${PORT}`);
});
