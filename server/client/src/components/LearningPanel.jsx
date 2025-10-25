import React, { useState } from 'react';
import { assess, plan, simulate } from '../utils/learningAdapter';

export default function LearningPanel(){
  const [subject, setSubject] = useState('Algebra');
  const [learner, setLearner] = useState({ id: 'anonX', weekly_hours: 2, learning_style: 'visual', context:'individual' });
  const [assessment, setAssessment] = useState(null);
  const [planResult, setPlanResult] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function doAssess(){ setLoading(true); try { setAssessment(await assess(subject, learner)); } catch(e){alert('Assess failed');} setLoading(false); }
  async function doPlan(){ setLoading(true); try { setPlanResult(await plan(subject, learner)); } catch(e){alert('Plan failed');} setLoading(false); }
  async function doSim(){ setLoading(true); try { const r = await simulate({ persona:{type:'parent',risk:0.5}, weather:0 }); setSimResult(r.sim || r); } catch(e){alert('Sim failed');} setLoading(false); }

  return (
    <div style={{padding:16, background:'#f6f7fb', borderRadius:8}}>
      <h3>Learning Panel</h3>
      <div style={{display:'flex', gap:8, alignItems:'center'}}>
        <input value={subject} onChange={e=>setSubject(e.target.value)} />
        <button onClick={doAssess} disabled={loading}>Assess</button>
        <button onClick={doPlan} disabled={loading}>Plan</button>
        <button onClick={doSim} disabled={loading}>Spin Sim</button>
      </div>

      {assessment && (<div style={{marginTop:12, background:'#fff', padding:12, borderRadius:6}}>
          <h4>Assessment</h4>
          <pre style={{fontSize:12, maxHeight:200, overflow:'auto'}}>{JSON.stringify(assessment, null, 2)}</pre>
      </div>)}

      {planResult && (<div style={{marginTop:12, background:'#fff', padding:12, borderRadius:6}}>
          <h4>Plan</h4>
          <pre style={{fontSize:12, maxHeight:200, overflow:'auto'}}>{JSON.stringify(planResult, null, 2)}</pre>
      </div>)}

      {simResult && (<div style={{marginTop:12, background:'#fff', padding:12, borderRadius:6}}>
          <h4>Simulation</h4>
          <pre style={{fontSize:12}}>{JSON.stringify(simResult, null, 2)}</pre>
      </div>)}
    </div>
  );
}
