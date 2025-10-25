/**
 * ReasoningBank stub. In production connect to Weaviate or your ReasoningBank storage.
 */

const fetch = require('node-fetch');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

async function saveToReasoningBank({ type, artifact }) {
  const rbUrl = process.env.REASONINGBANK_URL;
  const key = process.env.REASONINGBANK_KEY;
  const payload = {
    id: uuidv4(),
    type,
    artifact,
    created_at: new Date().toISOString()
  };
  if(rbUrl) {
    try {
      const resp = await fetch(rbUrl, {
        method: 'POST',
        headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${key}` },
        body: JSON.stringify(payload),
      });
      if(resp.ok) {
        const data = await resp.json();
        return { id: data.id || payload.id, stored: true };
      } else {
        console.warn('ReasoningBank responded non-ok', resp.status);
        return { id: payload.id, stored: false };
      }
    } catch (e) {
      console.error('ReasoningBank save error', e);
      return { id: payload.id, stored: false, error: e.message };
    }
  } else {
    const p = './__reasoningBank_local.json';
    let arr = [];
    try { arr = JSON.parse(fs.readFileSync(p,'utf8') || '[]'); } catch(e){}
    arr.push(payload);
    fs.writeFileSync(p, JSON.stringify(arr, null, 2));
    return { id: payload.id, stored: 'local' };
  }
}

module.exports = { saveToReasoningBank };
