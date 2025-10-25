import React, { useEffect, useState } from 'react';
import axios from 'axios';

function toEST(utc){
  try { return new Date(utc).toLocaleString('en-US', { timeZone:'America/New_York' }); } catch(e){ return utc; }
}

export default function LearningTicker(){
  const [metrics, setMetrics] = useState([]);
  useEffect(() => {
    async function load(){
      try {
        const base = process.env.REACT_APP_LEARNING_SERVICE_URL || 'http://localhost:8081';
        const r = await axios.get(base + '/ticker').catch(()=>({data:[]})); // optional endpoint
        setMetrics(r.data || []);
      } catch(e){}
    }
    load();
    const intv = setInterval(load, 15000);
    return () => clearInterval(intv);
  }, []);
  return (
    <div style={{display:'flex', gap:10, padding:10, overflowX:'auto', alignItems:'center'}}>
      {metrics.length === 0 && <div style={{opacity:.6}}>No ticker metrics yet</div>}
      {metrics.map(m => (
        <div key={m.id} style={{minWidth:160, borderRadius:8, padding:8, background:'#fff', boxShadow:'0 1px 6px rgba(0,0,0,0.08)'}}>
          <div style={{fontSize:12, color:'#666'}}>{m.label}</div>
          <div style={{fontSize:18, fontWeight:700}}>{m.value_currency === 'USD' ? '$' + Number(m.value_number).toLocaleString() : m.value_number}</div>
          <div style={{fontSize:11, color:m.delta_pct>=0?'green':'red'}}>{m.delta_pct>=0?'▲':'▼'} {Math.abs(m.delta_pct).toFixed(1)}%</div>
          <div style={{fontSize:10, color:'#999'}}>{toEST(m.updated_at)}</div>
        </div>
      ))}
    </div>
  );
}
