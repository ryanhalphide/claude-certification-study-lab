'use strict';
window.ProLab=(()=>{
 const key='cca-pro-v2', names=['Start here','Study plan','Objective map','Practice','Artifact labs','Exam day'];
 const blank={view:'Start here',marked:{},plan:{},lab:{},checks:{},results:[],run:null,scope:'all',search:'',flag:false};
 let raw;try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 let st={...blank,...raw};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(st))}catch{}};
 const all=typeof proCases!=='undefined'?proCases:[];
 const caseBy=new Map(all.map(q=>[q.id,q]));
 const dms=domains.filter(d=>d[1]==='Professional');
 const nameFor=id=>dms.find(d=>d[0]===id)?.[3]||id;
 const weightFor=id=>dms.find(d=>d[0]===id)?.[2]||0;
 const count=(obj,keys)=>keys.filter(k=>obj[k]).length;
 const code=q=>q.objectives||[];
 const pick=(mode,scope='all')=>{
   let cs=mode==='A'||mode==='B'?all.filter(q=>q.form===mode):
    mode==='gaps'?all.filter(q=>q.form==='D'||st.results.some(a=>a.kind===q.form)):
    all.filter(q=>q.form==='D');
   if(mode==='gaps'){
      const misses=new Set(scopedQuestions(st.results).filter(r=>!r.correct).map(r=>r.item.id));
      cs=cs.filter(q=>misses.has(q.id));
   }
   if(mode==='D'||mode==='gaps')cs=cs.filter(q=>scope==='all'||q.domain===scope);
   return cs;
 };
 const timed=k=>k==='A'||k==='B';
 const lbl=k=>({A:'Form A · blind baseline',B:'Form B · reserved benchmark',D:'Targeted case drill',gaps:'Gap repair'}[k]||k);
 const doneForm=k=>st.results.some(a=>a.kind===k);
 const sec=q=>Math.ceil(q*7200/70);
 const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const left=()=>Math.max(0,Math.ceil((st.run.end-Date.now())/1000));
 const cue=(x,y)=>'<button data-proaction="'+esc(y)+'">'+esc(x)+'</button>';
 const fixed=(x,y)=>'<button class="primary" data-proaction="'+esc(y)+'">'+esc(x)+'</button>';
 const button=(l,v,hot=false)=>'<button '+(hot?'class="primary" ':'')+'data-proview="'+esc(v)+'">'+esc(l)+'</button>';
 const linked=(l,u)=>link(l,u);
 const top=(label,h,description)=>'<div class="eyebrow">'+esc(label)+'</div><h1>'+esc(h)+'</h1><p class="note pro-intro">'+esc(description)+'</p>';
 const check=(id,on,label,kind)=>'<label class="opt"><input type="checkbox" '+(on?'checked ':'')+'data-procheck="'+esc(kind)+'" value="'+esc(id)+'"><span>'+esc(label)+'</span></label>';
 const available=k=>pick(k).length;
 const isCorrect=(q,selected)=>{ const correct=q.options.map((o,i)=>o.correct?i:-1).filter(i=>i>=0);return correct.length===selected.length&&correct.every(i=>selected.includes(i));};
 function scopedQuestions(results){
   const seen=new Map();
   for(const r of results) for(const q of r.rows) seen.set(q.id,q.correct);
   return [...seen].map(([id,correct])=>({item:caseBy.get(id),correct})).filter(x=>x.item);
 }
 function summaries(results){
   const summaries=scopedQuestions(results);
   return dms.map(d=>{
    const rs=summaries.filter(r=>r.item.domain===d[0]);
    const n=rs.length, correct=rs.filter(r=>r.correct).length,priority=n?Math.round(weightFor(d[0])*(1-correct/n)):weightFor(d[0]);
    return {id:d[0],n,correct,priority};
   }).sort((a,b)=>b.priority-a.priority);
 }
 function stats(results){
   const rows=summaries(results);
   return '<div class="pro-domstats">'+rows.map(x=>'<div class="pro-stat"><span><strong>'+esc(nameFor(x.id))+'</strong> · '+weightFor(x.id)+'% blueprint</span><span>'+(x.n?x.correct+'/'+x.n+' sampled items correct':'No case evidence')+'</span></div>').join('')+'</div>';
 }
 function start(){
   const learned=count(st.marked,proRows.map(r=>r[0])), done=count(st.plan,proPlans.map(r=>r[0]));
   const attempted=st.results.filter(r=>timed(r.kind));
   main.innerHTML='<section class="hero pro-hero"><div class="eyebrow">Professional · CCAR-P</div><h1>Make the call.<br>Prove the tradeoff.</h1><p>Work through architecture diagrams, traces, policy notes and evaluation artifacts. Learn to pick the option that satisfies the binding constraint, not the one with the right buzzword.</p><div class="actions">'+button(st.run?'Resume session':'Go to case practice','Practice',true)+button('See the objective map','Objective map')+'</div><p class="note">'+all.length+' original artifact-driven cases. 39 study objectives. 7 weighted domains. Blueprint effective Dec 7, 2026.</p></section>'+
   '<div class="grid">'+[['Objective checks',learned+' / 39'],['Study sessions done',done+' / 14'],['First-look timed forms',attempted.filter((a,i,arr)=>arr.findIndex(x=>x.kind===a.kind)===i).length+' / 2']].map(([l,n])=>'<article class="card"><strong class="metric">'+n+'</strong>'+l+'</article>').join('')+'</div>'+
   '<div class="split"><article class="card"><h2>Prep in this order</h2><ol><li><b>Baseline:</b> take Form A before reading the rationale.</li><li><b>Repair:</b> study the missed objectives and do one artifact lab, not just the same drill again.</li><li><b>Prove:</b> keep Form B unseen until you can explain why the other choices fail.</li></ol><p>Use official samples for the question style. The original cases on this site are not drawn from Anthropic’s live item bank and do not predict a passing score.</p></article><article class="card"><h2>Your evidence so far</h2>'+stats(st.results)+'</article></div>'+
   '<div class="card" style="margin-top:14px"><h2>Earlier materials</h2><p>Foundations still has the original guide, flashcards, labs and mock. The original Professional bank remains available as warm-up practice, with prior progress untouched.</p><div class="actions">'+cue('Open original Professional warm-ups','legacy')+'</div></div>';
 }
 function plan(){
   main.innerHTML=top('Roadmap','14 sessions to prepare','Protect Form B until the end. Continue only when you can produce the listed evidence independently.')+
   '<div class="stack">'+proPlans.map(([id,n,desc,deliverable])=>'<article class="card pro-plan"><div class="pro-step">'+id+'</div><div><h2>'+esc(n)+'</h2><p>'+esc(desc)+'</p><p class="note"><b>Produce:</b> '+esc(deliverable)+'</p>'+check(id,st.plan[id],'Session complete','plan')+'</div></article>').join('')+'</div>';
 }
 function filtered(){
   const term=String(st.search||'').toLowerCase().trim();
   return proRows.filter(r=>(st.scope==='all'||r[0].startsWith(st.scope+'.'))&&(!st.flag||!st.marked[r[0]])&&(!term||r.join(' ').toLowerCase().includes(term)));
 }
 function objectiveCards(){
   const f=filtered(), history=scopedQuestions(st.results);
   if(!f.length)return '<p class="card">No matching objectives. Clear search or reset filters.</p>';
   return dms.filter(d=>f.some(r=>r[0].startsWith(d[0]+'.'))).map(d=>{
    const items=f.filter(x=>x[0].startsWith(d[0]+'.'));
    const allObj=proRows.filter(x=>x[0].startsWith(d[0]+'.'));
    return '<section class="stack pro-group"><h2>'+esc(d[3])+' · '+d[2]+'%</h2><p class="note">'+count(st.marked,allObj.map(r=>r[0]))+' / '+allObj.length+' checked</p>'+items.map(([n,t,principle,trap,artifact])=>{
      const evidence=history.filter(x=>code(x.item).includes(n));
      return '<details><summary><span class="pro-code">'+n+'</span> '+esc(t)+(st.marked[n]?' <span class="ok">✓</span>':'')+'</summary><dl class="pro-dl"><dt>Decision rule</dt><dd>'+esc(principle)+'</dd><dt>Trap</dt><dd>'+esc(trap)+'</dd><dt>Practice artifact</dt><dd>'+esc(artifact)+'</dd><dt>Case evidence</dt><dd>'+(evidence.length?evidence.filter(x=>x.correct).length+' / '+evidence.length+' sampled cases correct':'Not yet sampled in a scored case')+'</dd></dl>'+check(n,st.marked[n],'I can explain this independently','marked')+'</details>';
    }).join('')+'</section>';
   }).join('');
 }
 function domainMenu(id,val){
   return '<select id="'+id+'"><option value="all">All seven domains</option>'+dms.map(d=>'<option value="'+d[0]+'" '+(d[0]===val?'selected':'')+'>'+esc(d[3])+'</option>').join('')+'</select>';
 }
 function objectives(){
   main.innerHTML=top('Blueprint coverage','Objective map','Study each published objective in practical terms. An independent explanation and fresh artifact exercise are more useful than memorizing the answer order.')+
   '<div class="card pro-filters"><label>Search objectives<input id="prosearch" type="search" placeholder="e.g. cache or rollback" value="'+esc(st.search)+'"></label><label>Domain'+domainMenu('proscope',st.scope)+'</label>'+check('only',st.flag,'Only unchecked','only')+'</div><div id="objective-list">'+objectiveCards()+'</div>';
 }
 function cases(){
   if(st.run){running();return}
   const attempts=st.results.slice().reverse();
   const format=(k,n)=>n+' cases · '+Math.ceil(sec(n)/60)+' min at official per-item pace';
   main.innerHTML=top('Advanced practice','Case workbench','Separate the warm-ups from the evidence-driven forms. The case navigator, timeout and review are built around the new practice, not an imitation of the official testing interface.')+
    '<div class="grid pro-forms">'+[['A','Take first, without notes. Learn which objectives and artifact types are weak.'],['B','Reserve for the end. Form B cases do not appear in targeted drills before you submit this form.']].map(([k,note])=>{
     const n=available(k), prior=attempts.find(a=>a.kind===k);
     return '<article class="card"><span class="pill">'+(prior?'Taken · review':'Unseen form')+'</span><h2>'+esc(lbl(k))+'</h2><p>'+esc(note)+'</p><p class="note">'+format(k,n)+'</p><button class="primary" data-proaction="start-'+k+'" '+(n?'':'disabled')+'>'+(prior?'Retake (not unseen)':'Start timed form')+'</button></article>';
    }).join('')+
    '<article class="card"><h2>Targeted case drill</h2><p>Practice independent artifacts without revealing either untaken form. Use gap repair for missed items from forms you’ve finished.</p><label>Domain'+domainMenu('prodrill',st.scope)+'</label><div class="actions" style="margin-top:12px">'+(pick('D',st.scope).length?cue('Start '+pick('D',st.scope).length+' drill cases','start-D'):'<span class="note">No dedicated drill items in this selection. Use the artifact lab.</span>')+(pick('gaps',st.scope).length?cue('Repair selected gaps','start-gaps'):'')+'</div></article></div>'+
    '<div class="card"><h2>Attempts and explanations</h2>'+ (attempts.length?'<ul>'+attempts.map(r=>'<li>'+cue((r.first&&timed(r.kind)?'First look · ':'')+lbl(r.kind)+' · '+r.correct+'/'+r.rows.length,'review-'+r.id)+'</li>').join('')+'</ul>':'<p>No attempts yet.</p>')+'</div>';
 }
 function options(q){
   const ids=q.options.map((o,i)=>i);
   let seed=[...q.id].reduce((a,x)=>((a*31+x.charCodeAt(0))>>>0),43);
   for(let i=ids.length-1;i>0;i--){seed=(seed*16807+541)%2147483647;let j=seed%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
   return ids;
 }
 function running(focus=false){
   const s=st.run;
   if(s.end&&!left()){submit();return;}
   const q=caseBy.get(s.ids[s.pos]), max=q.options.filter(o=>o.correct).length, selected=s.choices[q.id]||[], count=s.ids.filter(i=>s.choices[i]?.length===caseBy.get(i).options.filter(o=>o.correct).length).length;
   main.innerHTML=top('Evidence-driven practice',lbl(s.kind),'Use the artifact to identify the binding constraint. You’ll see the rationale for every answer choice after submission.')+
    '<div class="split pro-case-layout"><section class="card"><div class="row"><span class="pill">Case '+(s.pos+1)+' / '+s.ids.length+'</span><span class="note">'+esc(nameFor(q.domain))+'</span>'+(s.end?'<b class="pro-clock" id="protimer" aria-label="Time remaining">'+fmt(left())+'</b>':'')+'</div><h2>'+esc(q.title)+'</h2><pre class="pro-artifact" tabindex="0"><code>'+esc(q.artifact)+'</code></pre>'+
    '<fieldset><legend id="pro-question" tabindex="-1">'+esc(q.question)+'</legend><p class="note">Select '+max+' '+(max===1?'answer':'answers')+'.</p><div class="stack">'+options(q).map(i=>'<label class="opt"><input type="'+(max===1?'radio':'checkbox')+'" name="pro-choice" data-prochoice="'+i+'" '+(selected.includes(i)?'checked':'')+'><span>'+esc(q.options[i].text)+'</span></label>').join('')+'</div></fieldset><p id="pro-pick" class="note" aria-live="polite"></p><div class="actions">'+
    '<button data-projump="'+(s.pos-1)+'" '+(s.pos===0?'disabled':'')+'>Previous</button><button data-projump="'+(s.pos+1)+'" '+(s.pos===s.ids.length-1?'disabled':'')+'>Next</button>'+cue(s.flags[q.id]?'Clear flag':'Flag case','flag')+fixed('Review and submit','submit-check')+'</div><div id="pro-confirm" aria-live="polite"></div></section>'+
    '<aside class="card"><h2>Case navigator</h2><p id="pro-progress">'+count+' complete · '+Object.values(s.flags).filter(Boolean).length+' flagged</p><progress aria-label="Cases fully answered" id="probar" value="'+count+'" max="'+s.ids.length+'"></progress><div class="navq">'+s.ids.map((id,i)=>'<button data-projump="'+i+'" aria-label="Case '+(i+1)+(s.flags[id]?', flagged':'')+'" title="'+esc(nameFor(caseBy.get(id).domain))+'" class="'+(i===s.pos?'current ':'')+(s.choices[id]?.length?'answered ':'')+(s.flags[id]?'flagged':'')+'">'+(i+1)+'</button>').join('')+'</div><p class="note">Answers save in this browser. The timer continues if you close or leave the page.</p></aside></div>';
   if(focus)document.querySelector('#pro-question')?.focus();
 }
 function begin(kind){
   if(st.run||!['A','B','D','gaps'].includes(kind))return;
   const selected=pick(kind,st.scope);
   if(!selected.length)return;
   if(kind==='B'&&!doneForm('A')&&!confirm('Form B is the reserved benchmark. Start it before taking Form A?'))return;
   st.view='Practice';
   st.run={kind,scope:st.scope,ids:shuffle(selected).map(q=>q.id),pos:0,choices:{},flags:{},end:timed(kind)?Date.now()+sec(selected.length)*1000:0};
   save();running(true);
 }
 function submit(){
   if(!st.run)return;
   const s=st.run, rows=s.ids.map(id=>({id,selected:s.choices[id]||[],correct:isCorrect(caseBy.get(id),s.choices[id]||[])}));
   const result={id:String(Date.now()),kind:s.kind,scope:s.scope,first:!st.results.some(r=>r.kind===s.kind),date:new Date().toISOString(),correct:rows.filter(r=>r.correct).length,rows};
   st.results.push(result);st.run=null;st.view='Practice';save();review(result);
 }
 function review(result){
   if(!result){cases();return}
   main.innerHTML=top('Practice report',lbl(result.kind),'A raw score reflects these specific original items only. It is not equivalent to Anthropic’s 720 scaled passing score.')+
   '<div class="split"><article class="card"><h2 id="pro-score" tabindex="-1">'+result.correct+' / '+result.rows.length+' correct</h2><p>'+ (timed(result.kind)?(result.first?'First-look attempt.':'Retake: you may have seen these cases before.'):'Untimed drill.')+' Multi-select requires the complete correct set.</p>'+cue('Return to practice','practice')+'</article><article class="card"><h2>Domain results</h2>'+stats([result])+'</article></div><h2>Review every choice</h2><p class="note">Write the binding constraint, evidence supporting it, and one plausible alternative you can now rule out.</p>'+
   '<div class="stack">'+result.rows.map(r=>{
     const q=caseBy.get(r.id);return '<details><summary><span class="'+(r.correct?'ok':'wrong')+'">'+(r.correct?'Correct':'Review')+'</span> · '+esc(q.title)+'</summary><p>'+esc(q.question)+'</p><pre class="pro-artifact"><code>'+esc(q.artifact)+'</code></pre><p class="note">Objective map: '+esc(code(q).join(', ')||q.domain)+'</p><dl class="pro-dl">'+options(q).map(i=>'<dt class="'+(q.options[i].correct?'ok':'')+'">'+(q.options[i].correct?'Best choice':'Not the best choice')+(r.selected.includes(i)?' · Your selection':'')+': '+esc(q.options[i].text)+'</dt><dd>'+esc(q.options[i].why)+'</dd>').join('')+'</dl></details>';
   }).join('')+'</div>';
   document.querySelector('#pro-score')?.focus();
 }
 function lab(){
   const path=[
    'I can identify a binding business or technical constraint and reject two plausible options.',
    'I can read a trace, localize the first damaging failure, and specify a deterministic guardrail at the effect.',
    'I can produce a per-slice evaluation and explain why a high aggregate can hide an unacceptable failure.',
    'I can document the chosen ADR, exact approval boundary, and practiced rollback.',
    'I took a first-look artifact form without notes and remediated the uncertain domains on fresh variants.',
    'I checked the current exam guide, eligibility and official samples directly.'
   ];
   main.innerHTML=top('Portfolio practice','Artifact labs and readiness','Use entirely synthetic records. Do not run experiments on production or guess missing facts.')+
   '<div class="stack">'+proArtifacts.map(([id,n,inputs,done],i)=>'<article class="card"><div class="eyebrow">'+esc(id)+'</div><h2>'+esc(n)+'</h2><p>'+esc(inputs)+'</p><p><b>Pass when:</b> '+esc(done)+'</p>'+check(i,st.lab[i],'Verified my artifact and negative control','lab')+'</article>').join('')+'</div>'+
   '<div class="grid"><article class="card"><h2>Integrated capstone</h2><p>Link intake, retrieval, routing, proposal and approved effect. Test duplicate delivery, unreadable text, unauthorized tenant, unavailable provider, rollback and handoff.</p><p>'+linked('Current runnable synthetic capstone','starter.html')+' · <a href="pro-artifacts.md" download>Download templates and fixtures</a></p></article><article class="card"><h2>Readiness checklist</h2><p>These are self-assessment checks, not Anthropic’s passing rule.</p><div class="stack">'+path.map((x,i)=>check(i,st.checks[i],x,'checks')).join('')+'</div></article></div>';
 }
 function source(){
   main.innerHTML=top('Primary sources','Exam day and source library','Facts checked against the official guide for appointments on or after December 7, 2026. Confirm your exact appointment and delivery rules before booking.')+
    '<div class="grid">'+[['Official item count','70 (60 scored, 10 unscored)'],['Official time','120 minutes'],['Scaled passing score / list fee','720 / $175 USD']].map(([l,n])=>'<article class="card"><strong class="metric">'+n+'</strong>'+l+'</article>').join('')+'</div>'+
    '<article class="card"><h2>Before you pay</h2><ol><li>Check your organization’s Partner Academy access and the Register control for the correct exam. Foundations is recommended preparation, not a prerequisite.</li><li>Follow the Pearson flow and verify exam code <b>CCAR-P</b>, matching government ID, accommodations, appointment date and your delivery requirements. Use the official FAQ for current retake and cancellation policy.</li><li>Review the guide’s official sample explanations. On exam day plan approximately 103 seconds per item on average; reserve time to revisit flagged items and follow each item’s selection count.</li></ol><p class="note">Exam forms and rules can change. These independent prep materials are neither official questions nor an estimate of your scaled score.</p></article>'+
    '<div class="grid">'+proSources.map(([owner,n,url,note])=>'<article class="card"><div class="eyebrow">'+esc(owner)+'</div><h2>'+linked(n,url)+'</h2><p>'+esc(note)+'</p></article>').join('')+'</div>';
 }
 function draw(focus=false){
   if(!names.includes(st.view))st.view='Start here';
   nav.innerHTML=names.map(n=>'<button type="button" data-proview="'+esc(n)+'" '+(n===st.view?'aria-current="page"':'')+'>'+esc(n)+'</button>').join('');
   if(st.view==='Start here')start();
   if(st.view==='Study plan')plan();
   if(st.view==='Objective map')objectives();
   if(st.view==='Practice')cases();
   if(st.view==='Artifact labs')lab();
   if(st.view==='Exam day')source();
   if(focus){main.focus();window.scrollTo(0,0)}
 }
 function activate(view){st.view=view;save();draw(true)}
 document.body.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset,a=d.proaction;
   if(d.proview){activate(d.proview);return}
   if(!a&&d.projump===undefined)return;
   if(a==='legacy'){legacyP=true;openTab('Practice');return}
   if(a==='fromLegacy'){legacyP=false;draw(true);return}
   if(a==='practice'){activate('Practice');return}
   if(a?.startsWith('review-')){review(st.results.find(x=>x.id===a.slice(7)));return}
   if(a?.startsWith('start-')){begin(a.slice(6));return}
   if(!st.run)return;
   const s=st.run, q=caseBy.get(s.ids[s.pos]);
   if(d.projump!==undefined){const i=+d.projump;if(i>=0&&i<s.ids.length){s.pos=i;save();running(true)}return}
   if(a==='flag'){s.flags[q.id]=!s.flags[q.id];save();running();document.querySelector('[data-proaction="flag"]')?.focus()}
   if(a==='submit-check'){
    const incomplete=s.ids.filter(id=>(s.choices[id]||[]).length!==caseBy.get(id).options.filter(o=>o.correct).length).length;
    document.querySelector('#pro-confirm').innerHTML='<p>'+incomplete+' incomplete or unanswered. Finish and reveal the explanations?</p>'+fixed('Submit and score','submit');
    document.querySelector('[data-proaction="submit"]').focus();
   }
   if(a==='submit')submit();
 });
 document.body.addEventListener('input',e=>{
   if(e.target.id==='prosearch'){st.search=e.target.value;save();document.querySelector('#objective-list').innerHTML=objectiveCards();}
 });
 document.body.addEventListener('change',e=>{
   const el=e.target,d=el.dataset;
   if(el.id==='proscope'||el.id==='prodrill'){st.scope=el.value;save();if(el.id==='proscope')document.querySelector('#objective-list').innerHTML=objectiveCards();else cases();return}
   if(d.procheck){
     if(d.procheck==='only'){st.flag=el.checked;save();document.querySelector('#objective-list').innerHTML=objectiveCards();}
     else{st[d.procheck][el.value]=el.checked;save();if(d.procheck==='marked'){
        const det=el.closest('details');const r=proRows.find(r=>r[0]===el.value);if(st.flag)document.querySelector('#objective-list').innerHTML=objectiveCards();
        else if(det&&r)det.querySelector('summary').innerHTML='<span class="pro-code">'+r[0]+'</span> '+esc(r[1])+(el.checked?' <span class="ok">✓</span>':'');
     }}return;
   }
   if(d.prochoice!==undefined&&st.run){
    const s=st.run,q=caseBy.get(s.ids[s.pos]),i=+d.prochoice,max=q.options.filter(o=>o.correct).length, current=s.choices[q.id]||[];
    const ne=max===1?[i]:el.checked?[...current,i]:current.filter(n=>n!==i);
    const message=document.querySelector('#pro-pick');
    if(ne.length>max){el.checked=false;message.textContent='Select only '+max+' answers.';return}
    message.textContent='';s.choices[q.id]=ne;save();
    const n=s.ids.filter(id=>(s.choices[id]||[]).length===caseBy.get(id).options.filter(o=>o.correct).length).length;
    document.querySelector('#pro-progress').textContent=n+' complete · '+Object.values(s.flags).filter(Boolean).length+' flagged';
    document.querySelector('#probar').value=n;
    document.querySelector('.navq [data-projump="'+s.pos+'"]').classList.toggle('answered',ne.length>0);
   }
 });
 setInterval(()=>{const t=document.querySelector('#protimer');if(!t||!st.run?.end)return;const n=left();t.textContent=fmt(n);if(!n)submit()},250);
 save();
 return {draw};
})();
render();
