'use strict';
const tabs=['Overview','Study guide','Practice','Flashcards','Labs','Exam day'];
const initial={track:'P',seen:{},labs:{},cards:{},attempts:[],session:null};
let saved;
try{saved=JSON.parse(localStorage.getItem('cca-prep-v1'))}catch{}
let data={...initial,...saved}, tab='Overview', filter='', card=0, flipped=false, result=null, legacyP=false;
try { if(!localStorage.getItem('cca-pro-v2') && !data.session){ data.track='P'; localStorage.setItem('cca-prep-v1',JSON.stringify(data)); } } catch {}
const main=document.querySelector('main'), nav=document.querySelector('#tabs');
const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const persist=()=>{try{localStorage.setItem('cca-prep-v1',JSON.stringify(data))}catch{}};
const ds=()=>domains.filter(d=>d[0][0]===data.track);
const bank=()=>questions.filter(q=>q.domain[0]===data.track);
const name=(id)=>domains.find(d=>d[0]===id)?.[3]||id;
const current=()=>data.session?.track===data.track?data.session:null;
const title=(h,sub)=>'<div class="eyebrow">'+(data.track==='F'?'CCAR-F · Foundations':'CCAR-P · Professional')+'</div><h1>'+esc(h)+'</h1><p class="note">'+esc(sub)+'</p>';
const link=(label,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+'</a>';
const go=(label,t,primary='')=>'<button class="'+primary+'" data-go="'+t+'">'+esc(label)+'</button>';
const L=(s)=>'<li>'+esc(s)+'</li>';
const choices=(q)=>{
  const group=[...q.correct,...q.wrong];
  let seed=Number(q.id.slice(1))+541;
  for(let i=group.length-1;i>0;i--){seed=(seed*16807)%2147483647;let j=seed%(i+1);[group[i],group[j]]=[group[j],group[i]];}
  return group;
};
const activeCount=(m,ids)=>ids.filter(id=>m[id]).length;
const displayTime=(n)=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const remaining=(s)=>Math.max(0,Math.ceil((s.end-Date.now())/1000));
const findQ=(id)=>questions.find(q=>q.id===id);
const normalized=(a)=>[...a].sort().join('\u001f');
const mark=(q,a)=>normalized(q.correct)===normalized(a||[]);
const shuffle=(a)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function openTab(t){tab=t;render();main.focus();window.scrollTo(0,0)}
function render(){
  document.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.track===data.track));
  if(data.track==='P' && !legacyP && window.ProLab){ window.ProLab.draw();return; }
  nav.innerHTML=tabs.map(t=>'<button type="button" data-go="'+t+'" '+(t===tab?'aria-current="page"':'')+'>'+t+'</button>').join('');
  if(data.track==='P' && legacyP) nav.innerHTML+='<button type="button" data-proaction="fromLegacy">Professional course</button>';
  if(tab==='Overview') overview(); if(tab==='Study guide') guide(); if(tab==='Practice') practice();
  if(tab==='Flashcards') flash(); if(tab==='Labs') labView(); if(tab==='Exam day') exam();
}
function overview(){
 const d=ds(), t=data.track, completed=activeCount(data.seen,d.map(x=>x[0])), my=data.attempts.filter(a=>a.track===t);
 const tracked=labs.filter(l=>l[0][0]===t).filter(l=>l[3].every((_,i)=>data.labs[l[0]+i])).length;
 main.innerHTML='<section class="hero"><div class="eyebrow">Claude Certified Architect · Study Lab</div><h1>Build the judgment. Pass the exam.</h1><p>Learn the objectives, test your choices under time pressure, and prove the concepts in hands-on labs. Start with Foundations, or switch to Professional for enterprise design and operations.</p><div class="actions">'+go('Start studying','Study guide','primary')+go('Take a diagnostic','Practice')+'</div></section>'+
 '<div class="grid">'+[['Domain lessons',completed+' / '+d.length],['Labs completed',tracked+' / '+d.length],['Best practice result',my.length?Math.max(...my.map(a=>Math.round(100*a.correct/a.total)))+'%':'Not yet']].map(([l,n])=>'<article class="card"><strong class="metric">'+n+'</strong>'+l+'</article>').join('')+'</div>'+
 '<div class="split"><article class="card"><h2>14-day prep plan</h2><ol><li><b>Days 1–2:</b> Open the official guide, take a 12-question diagnostic, and tag weak domains.</li><li><b>Days 3–6:</b> Work through the highest-weight lessons and one lab each day. Explain the distractors out loud.</li><li><b>Days 7–10:</b> Finish the other lessons, redo missed items and run an integrated case end-to-end.</li><li><b>Days 11–12:</b> Take a timed mock. Review why each wrong choice fails and rerun any failed lab checks.</li><li><b>Days 13–14:</b> Drill weak domains, read the official sample items, and check your booking and test-day rules.</li></ol><p class="note">Short on time? Start with the diagnostic, two heaviest domains and one timed mock. Readiness target here: ≥80% raw in practice and no weak critical domain. That is a study target, not an official passing score.</p></article>'+
 '<aside class="card"><h2>'+ (t==='F'?'Start with Foundations':'Professional exam update')+'</h2><p>'+(t==='F'?'Start here if you want hands-on fluency with tools, agents, Claude Code, prompts and reliable implementations.':'The revised blueprint applies to exams taken on or after December 7, 2026. Use the earlier guide only for a sitting through December 6. The practice here follows the revised blueprint.')+'</p><p>'+link('Official exam guide',t==='F'?pf:pp)+'</p>'+go('Eligibility and booking','Exam day')+'</aside></div>';
}
function guide(){
 const d=ds();
 main.innerHTML=title('Study guide','Read the reasoning behind each domain. Mark a lesson done only when you can explain the tradeoffs without notes.')+
 (data.track==='F'?'<article class="card"><h2>Official scenario families</h2><p>Customer support resolution, Claude Code generation, multi-agent research, developer productivity, Claude Code in CI, and structured extraction. The official exam selects four of six. This site’s practice items are original and do not reproduce the official scenario bundles.</p></article>':'<article class="card"><b>Blueprint used below:</b> Professional guide effective December 7, 2026. <span class="note">The November edition is linked under Exam day.</span></article>')+
 '<div class="stack" style="margin-top:14px">'+d.map(([id,_,w,n,summary,points,sources],i)=>'<details '+(i===0?'open':'')+'><summary>'+esc(n)+' · '+w+'% '+(data.seen[id]?'<span class="ok"> ✓</span>':'')+'</summary><p><strong>'+esc(summary)+'</strong></p><ul>'+points.map(L).join('')+'</ul><p>'+sources.map(x=>link(...x)).join(' · ')+'</p><div class="actions"><button data-complete="'+id+'">'+(data.seen[id]?'Mark not complete':'Mark lesson complete')+'</button><button data-domain="'+id+'">Drill this domain</button></div></details>').join('')+'</div>';
}
function start(kind){
 const b=bank();
 let ids=(kind==='mock'?shuffle(b):kind==='missed'?shuffle(b.filter(q=>data.attempts.some(a=>a.track===data.track&&a.missed.includes(q.id)))):kind==='domain'?shuffle(b.filter(q=>q.domain===filter)):shuffle(b).slice(0,12)).map(q=>q.id);
 if(!ids.length)return;
 data.session={track:data.track,kind,ids,answers:{},flags:{},i:0,end:kind==='mock'?Date.now()+7200000:0};result=null;persist();practice(true);
}
function finish(){
 const s=current(); if(!s)return;
 const details=s.ids.map(id=>({id,selection:s.answers[id]||[],ok:mark(findQ(id),s.answers[id])}));
 result={track:s.track,kind:s.kind,total:details.length,correct:details.filter(x=>x.ok).length,missed:details.filter(x=>!x.ok).map(x=>x.id),date:new Date().toISOString(),details};
 data.attempts.push(result);data.attempts=data.attempts.slice(-25);data.session=null;persist();practice(true);
}
function practice(focus=false){
 const s=current(),b=bank(),history=data.attempts.filter(a=>a.track===data.track).slice().reverse(), missed=b.filter(q=>history.some(a=>a.missed.includes(q.id))).length;
 if(s?.end&&!remaining(s)){finish();return}
 if(s){
  const q=findQ(s.ids[s.i]), selected=s.answers[q.id]||[], all=s.ids.length, count=Object.values(s.answers).filter(a=>a.length).length;
  main.innerHTML=title(s.kind==='mock'?(data.track==='P'?'Timed warm-up':'Timed mock'):'Practice session','Select the number of choices requested. Feedback appears after submission.')+
   '<div class="split"><section class="card"><div class="row"><span class="pill">'+(s.i+1)+' / '+all+'</span><span>'+esc(name(q.domain))+'</span>'+(s.end?'<strong id="timer" class="meter">'+displayTime(remaining(s))+'</strong>':'')+'</div><p><progress aria-label="Items answered" value="'+count+'" max="'+all+'"></progress></p>'+
   '<fieldset><legend id="question" tabindex="-1">'+esc(q.prompt)+'</legend><div class="stack">'+choices(q).map((c,i)=>'<label class="opt"><input data-choice="'+i+'" type="'+(q.correct.length===1?'radio':'checkbox')+'" name="choice" '+(selected.includes(c)?'checked':'')+'><span>'+esc(c)+'</span></label>').join('')+'</div></fieldset><p id="pickmsg" class="note" aria-live="polite"></p>'+
   '<div class="actions"><button data-question="'+(s.i-1)+'" '+(s.i===0?'disabled':'')+'>Previous</button><button data-question="'+(s.i+1)+'" '+(s.i===all-1?'disabled':'')+'>Next</button><button data-flag>'+ (s.flags[q.id]?'Clear flag':'Flag for review')+'</button><button class="primary" data-review>Submit answers</button></div><div id="confirm"></div></section>'+
   '<aside class="card"><h2>Question navigator</h2><p class="note">'+count+' answered · '+Object.values(s.flags).filter(Boolean).length+' flagged</p><div class="navq">'+s.ids.map((id,i)=>'<button aria-label="Question '+(i+1)+(s.flags[id]?', flagged':'')+'" data-question="'+i+'" class="'+(i===s.i?'current ':'')+(s.answers[id]?.length?'answered ':'')+(s.flags[id]?'flagged':'')+'">'+(i+1)+'</button>').join('')+'</div></aside></div>';
  if(focus) document.querySelector('#question')?.focus();return;
 }
 main.innerHTML=title(data.track==='P'?'Professional warm-up questions':'Foundations practice and mock exams',data.track==='P'?'The original bank checks core concepts. It is easier than the official Professional samples and is not a readiness benchmark. Use the Professional course for artifact-based practice.':'Original practice. A mock uses the entire Foundations bank, shuffled across domains. Retakes reuse these questions.')+
  '<div class="grid"><div class="card"><h2>Quick diagnostic</h2><p>12 questions, untimed. Use your domain breakdown to pick what to study next.</p><button data-start="quick" class="primary">Start diagnostic</button></div>'+
  '<div class="card"><h2>'+(data.track==='P'?'Timed warm-up':'Timed mock')+'</h2><p>'+b.length+' questions · 120 minutes · flags and navigation. Practice score is raw, not Anthropic’s scaled score.</p><button data-start="mock">'+(data.track==='P'?'Start timed warm-up':'Start timed mock')+'</button></div>'+
  '<div class="card"><h2>Domain drill</h2><label for="filter">Choose a domain</label><p><select id="filter"><option value="">Select a domain</option>'+ds().map(d=>'<option value="'+d[0]+'" '+(d[0]===filter?'selected':'')+'>'+esc(d[3])+'</option>').join('')+'</select></p><button data-start="domain" '+(filter?'':'disabled')+'>Start drill</button></div>'+
  '<div class="card"><h2>Review misses</h2><p>'+missed+' questions missed in recent practice.</p><button data-start="missed" '+(missed?'':'disabled')+'>Retry missed items</button></div></div>'+
  (result&&result.track===data.track?grade(result):'')+
  '<section class="card"><h2>Recent attempts</h2>'+(history.length?'<ul>'+history.slice(0,8).map((a,i)=>'<li><button data-result="'+i+'">'+esc(a.kind)+' · '+a.correct+'/'+a.total+' · '+esc(new Date(a.date).toLocaleDateString())+'</button></li>').join('')+'</ul>':'<p>No attempts on this track yet.</p>')+'</section>';
 if(focus)document.querySelector('#score')?.focus();
}
function grade(a){
 const rows=a.details.map(x=>({...x,q:findQ(x.id)}));
 return '<section class="card" style="margin-bottom:14px"><h2 id="score" tabindex="-1">Score: '+a.correct+'/'+a.total+' · '+Math.round(a.correct/a.total*100)+'%</h2><div class="grid">'+ds().map(d=>{const rr=rows.filter(x=>x.q.domain===d[0]);return rr.length?'<div><strong>'+esc(d[3])+'</strong><div>'+rr.filter(r=>r.ok).length+'/'+rr.length+'</div></div>':''}).join('')+'</div><h3>Answer explanations</h3><div class="stack">'+rows.map((x,i)=>'<details><summary><span class="'+(x.ok?'ok':'wrong')+'">'+(x.ok?'Correct':'Review')+'</span> · '+(i+1)+'. '+esc(x.q.prompt)+'</summary><p><b>Your answer:</b> '+esc(x.selection.join('; ')||'Unanswered')+'</p><p><b>Best answer:</b> '+esc(x.q.correct.join('; '))+'</p><p>'+esc(x.q.why)+'</p></details>').join('')+'</div></section>';
}
function flash(){
 const fc=ds().flatMap(d=>d[5].map((p,i)=>({id:d[0]+'-'+i,d,p,i})));
 const c=fc[card%fc.length], count=fc.filter(x=>data.cards[x.id]).length;
 main.innerHTML=title('Flashcards','Recall the decision rule before flipping. Mark it known only if you can explain it without reading.')+
 '<article class="card"><div class="row"><span class="pill">Card '+(card%fc.length+1)+' / '+fc.length+'</span><span class="ok">'+count+' known</span></div><h2>'+esc(c.d[3])+'</h2><p>'+(flipped?esc(c.p):'Explain this decision rule: <strong>'+esc(c.p.split(/[:.]/)[0].split(' ').slice(0,6).join(' '))+'…</strong>')+'</p><div class="actions"><button class="primary" data-flip>'+(flipped?'Hide answer':'Show answer')+'</button><button data-known="'+c.id+'">'+(data.cards[c.id]?'Mark for review':'Mark known')+'</button><button data-card="-1">Previous card</button><button data-card="1">Next card</button></div></article>';
}
function labView(){
 main.innerHTML=title('Hands-on labs','Use synthetic data and mocks first. No API key required to design or simulate these labs. Use approved access only if you choose to run a live comparison.')+
 '<div class="stack">'+labs.filter(l=>l[0][0]===data.track).map(([id,n,scenario,steps,accept],i)=>'<details '+(i===0?'open':'')+'><summary>'+esc(n)+' · '+activeCount(data.labs,steps.map((_,i)=>id+i))+'/'+steps.length+'</summary><p class="scenario">'+esc(scenario)+'</p><div class="stack">'+steps.map((x,i)=>'<label class="opt"><input type="checkbox" data-lab="'+id+i+'" '+(data.labs[id+i]?'checked':'')+'><span>'+esc(x)+'</span></label>').join('')+'</div><p><b>Done when:</b> '+esc(accept)+'</p></details>').join('')+'</div><section class="card" style="margin-top:14px"><h2>Integrated capstone</h2><p>Build a synthetic field-service intake: extract facts with citations, propose routing and have a reviewer accept or correct it, then write once to a fake CRM. Include a duplicate, an unreadable report, a permission denial, a provider outage, and a cross-tenant fixture.</p><p>Deliver an architecture diagram, identities and approvals, runnable mock fixtures, evaluation summary by slice, and an operator runbook. Pass only if no rejected or duplicate case writes, unknown fields remain unknown, and a second person can recover the workflow.</p><a href="starter.html">Open the runnable workflow starter and lab fixtures</a></section>';
}
function exam(){
 const t=data.track;
 main.innerHTML=title('Exam day and source library','Verified against the official guides on December 5, 2026. Requirements can change. Confirm your exact exam version and delivery options before booking.')+
 '<div class="grid">'+[['Exam and items',t==='F'?'CCAR-F · 60':'CCAR-P · 70 from Dec 7'],['Time and passing score','120 min · 720 scaled'],['Standard published fee',t==='F'?'$125 USD':'$175 USD'],['Credential validity','12 months']].map(([l,n])=>'<article class="card"><strong class="metric">'+n+'</strong>'+l+'</article>').join('')+'</div>'+
 '<div class="split"><article class="card"><h2>Booking checklist</h2><ol><li>Confirm exam access and eligibility in the Partner Academy. Check pricing, any partner discount, accommodations, and appointment changes before paying.</li><li>Start from the Academy’s registration link and follow its Pearson sign-in flow. Verify your Pearson profile name matches the identification required for your appointment.</li><li>For CCAR-P, use the guide matching your date. Through December 6: 63 items. From December 7: 70 items, including 10 unscored items that are not identified.</li><li>Check delivery instructions and test the required online setup if you book online. Both guides describe proctored delivery. Review permitted materials and conduct rules.</li><li>First pass: work steadily, flag uncertain items, and leave time to revisit them. Read select-count instructions carefully.</li></ol><p>720 is a scaled score, not 72% correct. This site does not predict official scores.</p></article>'+
 '<aside class="card"><h2>Resources</h2><ul>'+resources.map(x=>'<li>'+link(...x)+'</li>').join('')+'</ul></aside></div>';
}
document.body.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;if(d.go)openTab(d.go);
 if(d.track&&d.track!==data.track){
   if(current()&&!confirm('You have an active practice session. Switch tracks? Your answers stay saved, and the timer keeps running on timed mocks.'))return;
   data.track=d.track;legacyP=false;filter='';card=0;flipped=false;result=null;persist();render();
 }
 if(d.complete){data.seen[d.complete]=!data.seen[d.complete];persist();const detail=b.closest('details');b.textContent=data.seen[d.complete]?'Mark not complete':'Mark lesson complete';const sum=detail.querySelector('summary');const domain=domains.find(x=>x[0]===d.complete);sum.innerHTML=esc(domain[3])+' · '+domain[2]+'% '+(data.seen[d.complete]?'<span class="ok"> ✓</span>':'');}
 if(d.domain){filter=d.domain;openTab('Practice')}
 if(d.start){if(data.session&& !current() && !confirm('Starting here replaces your unfinished session on the other track. Continue?'))return;start(d.start);}
 if(d.question!==undefined){const s=current(),i=Number(d.question);if(s&&i>=0&&i<s.ids.length){s.i=i;persist();practice(true)}}
 if(d.flag!==undefined){const s=current(),id=s.ids[s.i];s.flags[id]=!s.flags[id];persist();practice();}
 if(d.review!==undefined){
  const s=current(),incomplete=s.ids.filter(id=>(s.answers[id]||[]).length!==findQ(id).correct.length).length;
  document.querySelector('#confirm').innerHTML='<p>'+incomplete+' incomplete or unanswered. Submit and score this attempt?</p><button class="primary" data-finish>Confirm submission</button>';
  document.querySelector('[data-finish]').focus();
 }
 if(d.finish!==undefined)finish();
 if(d.result!==undefined){result=data.attempts.filter(a=>a.track===data.track).slice().reverse()[+d.result];practice(true)}
 if(d.flip!==undefined){flipped=!flipped;flash();document.querySelector('[data-flip]').focus()}
 if(d.known){data.cards[d.known]=!data.cards[d.known];persist();flash();document.querySelector('[data-known]').focus()}
 if(d.card){card=(card+Number(d.card)+ds().flatMap(domain=>domain[5]).length)%ds().flatMap(domain=>domain[5]).length;flipped=false;flash();document.querySelector('[data-card="'+d.card+'"]').focus()}
});
document.body.addEventListener('change',e=>{
 const el=e.target,d=el.dataset;
 if(el.id==='filter'){filter=el.value;document.querySelector('[data-start="domain"]').disabled=!filter}
 if(d.lab){data.labs[d.lab]=el.checked;persist();const detail=el.closest('details');const lab=labs.find(l=>l[0]===d.lab.slice(0,-1));detail.querySelector('summary').textContent=lab[1]+' · '+activeCount(data.labs,lab[3].map((_,i)=>lab[0]+i))+'/'+lab[3].length}
 if(d.choice!==undefined){
  const s=current(),q=findQ(s.ids[s.i]),val=choices(q)[+d.choice], ne=q.correct.length===1?[val]:el.checked?[...(s.answers[q.id]||[]),val]:(s.answers[q.id]||[]).filter(x=>x!==val);
  if(ne.length>q.correct.length){el.checked=false;document.querySelector('#pickmsg').textContent='Select only '+q.correct.length+' choices.';return;}
  document.querySelector('#pickmsg').textContent='';s.answers[q.id]=ne;persist();
  const answerCount=Object.values(s.answers).filter(a=>a.length).length; document.querySelector('progress').value=answerCount;
  document.querySelector('aside p.note').textContent=answerCount+' answered · '+Object.values(s.flags).filter(Boolean).length+' flagged';
  document.querySelector('.navq [data-question="'+s.i+'"]').classList.toggle('answered',ne.length>0);
 }
});
setInterval(()=>{const s=current(),v=document.querySelector('#timer');if((data.track==='P'&&!legacyP)||!v||!s?.end)return;const n=remaining(s);v.textContent=displayTime(n);if(!n)finish()},250);
render();
