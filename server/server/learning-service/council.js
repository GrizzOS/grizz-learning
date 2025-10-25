/**
 * Council ticketing stub
 */
const fetch = require('node-fetch');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

async function createCouncilTicket({ title, artifactRef, reason }) {
  const url = process.env.COUNCIL_API_URL;
  const key = process.env.COUNCIL_API_KEY;
  const ticket = { id: uuidv4(), title, artifactRef, reason, created_at: new Date().toISOString() };
  if(url) {
    try {
      const resp = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
        body: JSON.stringify(ticket)
      });
      if(resp.ok) {
        const data = await resp.json();
        return { ticketId: data.id || ticket.id, sent: true };
      } else {
        console.warn('Council API non-ok', resp.status);
        return { ticketId: ticket.id, sent: false };
      }
    } catch (e) {
      console.error('Council API error', e);
      return { ticketId: ticket.id, sent: false, error: e.message };
    }
  } else {
    const p = './__council_local.json';
    let arr = [];
    try { arr = JSON.parse(fs.readFileSync(p,'utf8')||'[]'); } catch(e){}
    arr.push(ticket);
    fs.writeFileSync(p, JSON.stringify(arr,null,2));
    return { ticketId: ticket.id, sent: 'local' };
  }
}

module.exports = { createCouncilTicket };
