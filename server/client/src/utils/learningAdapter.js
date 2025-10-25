import axios from 'axios';
const BASE = process.env.REACT_APP_LEARNING_SERVICE_URL || 'http://localhost:8081';

export async function assess(subject, learner){
  const resp = await axios.post(`${BASE}/assess`, { subject, learner }, { timeout: 15000 });
  return resp.data;
}
export async function plan(subject, learner){
  const resp = await axios.post(`${BASE}/plan`, { subject, learner }, { timeout: 15000 });
  return resp.data;
}
export async function simulate(payload){
  const resp = await axios.post(`${BASE}/simulate`, payload, { timeout: 20000 });
  return resp.data;
}
export async function saveCheckpoint(checkpoint){
  const resp = await axios.post(`${BASE}/save_checkpoint`, { checkpoint }, { timeout: 10000 });
  return resp.data;
}
