const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const chain=['content.js','bank.js','pro-study.js','pro-cases.js','app.js','pro.js'];
function run(existing={}){
 const store=new Map(Object.entries(existing)), els=new Map(),handlers={},ticks=[];
 function el(key){
   if(!els.has(key))els.set(key,{innerHTML:'',textContent:'',val:'',focus(){},setAttribute(k,v){this[k]=v},classList:{toggle(){}},querySelector:el});
   return els.get(key);
 }
 const t=vm.createContext({window:{scrollTo(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
    document:{body:{addEventListener:(k,f)=>(handlers[k]??=[]).push(f)},querySelector:el,querySelectorAll:()=>[el('track P'),el('track F')].map((e,i)=>{e.dataset={track:i?'F':'P'};return e;})},
    confirm:()=>true,setInterval:f=>ticks.push(f)});
 for(const f of chain)vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),t,{filename:f});
 const evalIn=e=>vm.runInContext(e,t);
 const click=dataset=>handlers.click.forEach(f=>f({target:{closest:()=>({dataset})}}));
 const change=(props)=>handlers.change.forEach(f=>f({target:props}));
 return {main:el('main'),nav:el('#tabs'),evalIn,store,click,change,ticks};
}
const original={track:'F',seen:{P1:true,F1:true},attempts:[],session:null};
let qa=run({'cca-prep-v1':JSON.stringify(original)});
assert.match(qa.main.innerHTML,/Make the call/);
assert.match(qa.nav.innerHTML,/Objective map/);
assert.equal(qa.evalIn('questions.length'),130);
assert.equal(qa.evalIn('proRows.length'),39);
assert.equal(qa.evalIn('new Set(proRows.map(r=>r[0])).size'),39);
assert.equal(qa.evalIn('domains.filter(d=>d[0].startsWith("P")).reduce((n,d)=>n+d[2],0)'),100);
assert.equal(qa.evalIn('data.seen.P1 && data.seen.F1'),true);
assert.ok(qa.evalIn('proCases.length')>=39);
assert.equal(qa.evalIn('new Set(proCases.map(q=>q.id)).size===proCases.length'),true);
assert.equal(qa.evalIn('proRows.every(row=>proCases.some(q=>q.objectives.includes(row[0])))'),true);
assert.equal(qa.evalIn('proCases.every(q=>q.options.length===4 && q.options.filter(o=>o.correct).length>=1 && q.options.every(o=>typeof o.why==="string" && o.why.length>12))'),true);
qa.click({proview:'Objective map'});
assert.match(qa.main.innerHTML,/Only unchecked/);
assert.equal((qa.main.innerHTML.match(/class="pro-code"/g)||[]).length,39);
qa.click({proview:'Artifact labs'});
assert.match(qa.main.innerHTML,/Readiness checklist/);
qa.click({proview:'Practice'});
assert.match(qa.main.innerHTML,/reserved benchmark/);
qa.click({proaction:'start-A'});
assert.match(qa.main.innerHTML,/protimer/);
let session=JSON.parse(qa.store.get('cca-pro-v2')).run;
assert.ok(session.ids.length>0);
assert.ok(session.ids.every(id=>qa.evalIn('proCases.find(q=>q.id==='+JSON.stringify(id)+').form')==='A'));
const first=qa.evalIn('proCases.find(q=>q.id==='+JSON.stringify(session.ids[0])+')');
first.options.forEach((o,i)=>{if(o.correct)qa.change({dataset:{prochoice:String(i)},checked:true});});
qa.click({proaction:'flag'});
assert.ok(JSON.parse(qa.store.get('cca-pro-v2')).run.flags[first.id]);
qa=run(Object.fromEntries(qa.store));
assert.match(qa.main.innerHTML,/protimer/);
qa.click({proaction:'submit-check'});
qa.click({proaction:'submit'});
assert.match(qa.main.innerHTML,/1 \/ \d+ correct/);
assert.match(qa.main.innerHTML,/Review every choice/);
assert.match(qa.main.innerHTML,/Your selection/);
let result=JSON.parse(qa.store.get('cca-pro-v2')).results[0];
assert.equal(result.rows.find(r=>r.id===first.id).correct,true);
assert.equal(result.correct,1);
qa.click({proaction:'practice'});
if(qa.evalIn('proCases.some(q=>q.form==="D")')){
 qa.click({proaction:'start-D'});
 session=JSON.parse(qa.store.get('cca-pro-v2')).run;
 assert.ok(session.ids.every(id=>qa.evalIn('proCases.find(q=>q.id==='+JSON.stringify(id)+').form')==='D'));
 qa.click({proaction:'submit'});
 qa.click({proaction:'practice'});
}
qa.click({proaction:'start-gaps'});
session=JSON.parse(qa.store.get('cca-pro-v2')).run;
assert.ok(session.ids.length>0);
assert.ok(session.ids.every(id=>qa.evalIn('proCases.find(q=>q.id==='+JSON.stringify(id)+').form')!=='B'));
qa.click({proaction:'submit'});
qa.click({proview:'Start here'});
qa.click({proaction:'legacy'});
assert.match(qa.main.innerHTML,/Professional warm-up questions/);
qa.click({proaction:'fromLegacy'});
assert.match(qa.main.innerHTML,/Make the call/);
qa.click({track:'F'});
assert.match(qa.nav.innerHTML,/Flashcards/);
assert.equal(qa.evalIn('data.seen.P1 && data.seen.F1'),true);
console.log('Verified: 39 objective coverage, all distractor rationales, initial and legacy state, unseen item partition, timer, autosave/resume, flag, exact grading, domain report, and Foundations.');
