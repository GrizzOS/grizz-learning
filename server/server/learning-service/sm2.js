/**
 * Lightweight SM-2 scheduler with chaotic schedule recovery
 */

function addDays(utcDateStr, days){
  const d = new Date(utcDateStr || new Date().toISOString());
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

function todayUTC(){ return new Date().toISOString(); }

function schedulePractice({item_id, initial_interval=1, easiness=2.5, learnerWeeklyHours=2}){
  const repetitions = 0;
  const interval = initial_interval;
  const due_utc = addDays(null, 1);
  const recovery = "If you miss two micro-practices, schedule a 20-30 minute recovery session with blocked time.";
  return { item_id, repetitions, easiness, interval, due_utc, buffer_days: Math.min(2, Math.round(interval*0.1)), recovery_instruction: recovery, est_display: new Date(due_utc).toLocaleString('en-US',{timeZone:'America/New_York'}) };
}

module.exports = { schedulePractice, addDays, todayUTC };
