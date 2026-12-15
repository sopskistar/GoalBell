// Read only. Never call cron to establish scheduler evidence.
const fs = require('node:fs');
const token = fs.readFileSync('demo/.private-access.local','utf8').trim();
const url = 'https://goalbell.vercel.app/api/agent/';
async function history() {
  const headers = {authorization:'Bearer '+token};
  const response = await fetch(url+'state',{headers});
  if (!response.ok) throw Error('State HTTP '+response.status);
  const record = (await response.json()).records.find(r=>r.goal.name==='GoalBell verification goal');
  if (!record) throw Error('Missing isolated verification goal');
  const other = {authorization:'Bearer '+crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-',''),'content-type':'application/json'};
  const list = await fetch(url+'state',{headers:other});
  const check = await fetch(url+'check',{method:'POST',headers:other,body:JSON.stringify({id:record.id})});
  if (!list.ok || (await list.json()).records.length || check.status!==404) throw Error('Isolation failed');
  const result = {observedAt:new Date().toISOString(),foreignListEmpty:true,foreignCheck:check.status,
    active:record.active,events:record.events.map(({at,status,source})=>({at,status,source})),
    notices:record.notifications.map(({at,targetUsd,accessibleUsd})=>({at,targetUsd,accessibleUsd}))};
  console.log(result);
  fs.writeFileSync('evidence/agent-history.json',JSON.stringify(result,null,2)+'\n');
}
history().catch(e=>{console.error(e.message);process.exitCode=1});
