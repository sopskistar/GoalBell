const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base='https://goalbell.vercel.app', dir='demo/screenshots/';
const token=fs.readFileSync('demo/.private-access.local','utf8').trim();
assert.match(token,/^[a-f0-9]{64}$/);
fs.mkdirSync(dir,{recursive:true});
const result={started:new Date(),errors:[],checks:[]};
let browser,page;
async function open(width=1440,reduce=false){
  browser??=await chromium.launch();
  page=await browser.newPage({viewport:{width,height:width===390?844:960},deviceScaleFactor:2,timezoneId:'UTC',reducedMotion:reduce?'reduce':'no-preference'});
  page.on('pageerror',e=>result.errors.push(e.name));
  await page.addInitScript(key=>{if(location.origin==='https://goalbell.vercel.app')localStorage.setItem('goalbell-private-access-v1',key)},token);
}
async function visit(path){
  await page.goto(base+path,{waitUntil:'networkidle',timeout:60000});
  await page.waitForTimeout(900);
  if(path==='/workspace' && !await page.locator('.goal-list-item').count())await page.reload({waitUntil:'networkidle'});
  if(path==='/')await page.evaluate(async()=>{for(const name of ['goalbell-life','education','laptop','housing','travel']){const img=new Image();img.src='/'+name+'.webp';await img.decode()}});
}
async function shot(name,fullPage=true){
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.waitForTimeout(350);
  await page.screenshot({path:dir+name+'.png',fullPage});
  console.log(name);
}
const click=name=>page.getByRole('button',{name,exact:true}).last().click();
const goal=()=>page.locator('.goal-list-item').filter({hasText:'GoalBell verification goal'}).click();
async function run(){
  if(process.argv.includes('--recover')){
    await open();
    await visit('/workspace');
    await goal();
    await browser.close(); browser=null;
    result.closed=new Date();
    await open();
    await visit('/workspace');
    await goal();
    result.reopened=new Date();
    await page.locator('.status-banner.needs-refresh').waitFor();
    await shot('18-expired');
    const data=await page.evaluate(async()=> (await fetch('/api/agent/state',{headers:{authorization:'Bearer '+localStorage.getItem('goalbell-private-access-v1')}})).json());
    const record=data.records.find(r=>r.goal.name==='GoalBell verification goal');
    result.events=record.events.map(({at,source,status})=>({at,source,status}));
    result.notices=record.notifications.map(({at,targetUsd,accessibleUsd})=>({at,targetUsd,accessibleUsd}));
    assert.equal(result.notices.length,1);
    assert.equal(record.active,true);
    fs.writeFileSync('evidence/agent-browser.json',JSON.stringify(result,null,2));
    return;
  }
  if(process.argv.includes('--interpret')||process.argv.includes('--input')){
    await open();
    await visit('/workspace?new');
    for(let i=0;i<2 && await page.getByText(/Private monitoring is temporarily unavailable/).count();i++){
      await visit('/workspace?new');
    }
    assert.equal(await page.getByText(/Private monitoring is temporarily unavailable/).count(),0);
    const prompt='Save $1 for school using only SOL while keeping $0.20.';
    await page.locator('#goal-input').fill(prompt);
    await shot('03-create');
    if(process.argv.includes('--input'))return;
    const response=page.waitForResponse(r=>r.url()===base+'/api/interpret');
    await click('Interpret');
    const data=await (await response).json();
    console.log(data);
    assert.equal(data.source,'ai');
    await page.locator('.field-hint').filter({hasText:'AI interpretation'}).first().waitFor();
    await shot('04-interpret');
    fs.writeFileSync('evidence/interpretation.json',JSON.stringify({at:new Date(),prompt,...data},null,2)+'\n');
    return;
  }
  if(process.argv.includes('--matrix')){
    await open();
    for(const path of ['/','/workspace']){
      await visit(path);
      if(path==='/workspace')await goal();
      for(const width of [1920,1440,1280,768,390]){
        await page.setViewportSize({width,height:width===390?844:960});
        for(const reduce of [false,true]){
          await page.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'});
          await page.waitForTimeout(320);
          const frames=await page.evaluate(async()=>{
            const read=()=>({overflow:document.documentElement.scrollWidth-innerWidth,
              animations:document.getAnimations().filter(a=>a.playState==='running').map(a=>Math.round(a.currentTime)),
              transform:document.querySelector('.phone')?getComputedStyle(document.querySelector('.phone')).transform:null});
            const first=read();
            await new Promise(resolve=>setTimeout(resolve,300));
            return [first,read()];
          });
          result.checks.push({path,width,reduce,frames});
        }
      }
    }
    fs.writeFileSync('evidence/responsive.json',JSON.stringify(result,null,2));
    assert.equal(result.errors.length,0);
    assert.ok(result.checks.every(c=>c.frames.every(f=>f.overflow===0)));
    return;
  }
  if(process.argv.includes('--landing')){
    for(const width of [1440,390,768,1280,1920])for(const reduce of [false,true]){
      await open(width,reduce);
      await visit('/');
      if(width===1440&&!reduce){
        await page.reload({waitUntil:'networkidle'});
        await page.waitForTimeout(1800);
        console.log(await page.locator('.hero-photo').evaluate(el=>getComputedStyle(el).backgroundImage));
      }
      const measure=()=>page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,animations:document.getAnimations().filter(a=>a.playState==='running').map(a=>Math.round(a.currentTime))}));
      const before=await measure();
      await page.waitForTimeout(450);
      const after=await measure();
      if(!reduce&&[1440,390,768].includes(width)){
        await shot(width===390?'15-mobile':width===768?'17-tablet':'01-hero',false);
        if(width===1440){
          await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=650){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,360))}});
          await shot('02-landing');
        }
      }
      await visit('/workspace');
      if(!await page.locator('.goal-list-item').count())await visit('/workspace');
      await goal();
      result.checks.push({width,reduce,before,after,workspace:await measure()});
      if(width===390&&!reduce)await shot('16-mobile-workspace');
      await page.close();
      console.log(width,reduce);
    }
    fs.writeFileSync('evidence/responsive.json',JSON.stringify(result,null,2));
    return;
  }
  await open();
  await visit('/workspace');
  await goal();
  await browser.close();browser=null;
  result.closed=new Date();
  await open();
  await visit('/workspace');
  await page.locator('.goal-list-item').first().waitFor();
  result.reopened=new Date();
  await shot('05-saved');
  await goal();
  await click('Agent activity');
  await page.getByText(/Scheduled/).first().waitFor();
  await shot('10-scheduled');
  if(await page.getByRole('button',{name:'Pause monitoring'}).count())await click('Pause monitoring');
  await page.getByText('Paused',{exact:true}).waitFor();
  await shot('13-paused',false);
  await click('Resume monitoring');
  await page.getByText('Active goal',{exact:true}).waitFor();
  await shot('14-resumed',false);
  await click('Overview');
  async function check(button,status){
    const response=page.waitForResponse(r=>r.url()===base+'/api/agent/check',{timeout:60000});
    await click(button);
    const {record}=await (await response).json();
    assert.equal(record.assessment?.status,status);
    await page.locator('.status-banner.'+status).waitFor();
    result.checks.push({at:record.assessment.at,status,target:record.goal.targetUsd,market:record.assessment.marketUsd,accessible:record.assessment.accessibleUsd,notifications:record.notifications.length});
    return record;
  }
  async function edit(amount,status){
    await click('Edit goal');
    await page.locator('input[type=number]').first().fill(amount);
    return check('Save changes',status);
  }
  if(await page.locator('.detail-heading').getByText(/Target \$1\.00/).count())await check('Check now','not-yet');
  else await edit('1','not-yet');
  await shot('06-underfunded');
  await click('Holdings');
  await shot('07-holdings');
  await click('Overview');
  const first=await edit('0.10','achievable');
  await shot('08-achievable');
  const repeat=await check('Check now','achievable');
  assert.ok(first.notifications.length);
  assert.deepEqual(first.notifications,repeat.notifications);
  await click('Notifications');
  await shot('12-notification');
  await click('Check history');
  await shot('11-history');
  await click('Agent activity');
  await shot('09-agent');
  await click('Overview');
  await page.locator('.status-banner.needs-refresh').waitFor({timeout:48000});
  await shot('18-expired');
  result.expired=new Date();
  fs.writeFileSync('evidence/agent-browser.json',JSON.stringify(result,null,2));
}
run().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1}).finally(()=>browser?.close());
