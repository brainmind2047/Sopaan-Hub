/* ================= SOPAAN DIAGNOSTIC TESTS (adaptive online test, PDF booklets, paper answers, reports) ================= */
const DG={list:null, view:'home', test:null, att:null, q:null, picked:null, busy:false, rep:null, cls:null, groups:null, err:'', t0:0, timer:null, name:''};
/* The list of tests, so that the page is ready at once. The server sends the newest list a little later. */
DG.list=[["3C",3,"Computational Thinking","Computational Thinking","Class 2",45,30],["3E",3,"English","English","Class 2",45,30],["3M",3,"Maths","Mathematics","Class 2",45,30],["3S",3,"Science","Science","Class 2",45,30],["4C",4,"Computational Thinking","Computational Thinking","Class 3",45,30],["4E",4,"English","English","Class 3",45,35],["4M",4,"Maths","Mathematics","Class 3",45,35],["4S",4,"Science","Science","Class 3",45,35],["5C",5,"Computational Thinking","Computational Thinking","Class 4",45,35],["5E",5,"English","English","Class 4",45,35],["5M",5,"Maths","Mathematics","Class 4",45,35],["5S",5,"Science","Science","Class 4",45,35],["6C",6,"Computational Thinking","Computational Thinking","Class 5",50,35],["6E",6,"English","English","Class 5",60,40],["6M",6,"Maths","Mathematics","Class 5",60,40],["6S",6,"Science","Science","Class 5",60,40],["7C",7,"Computational Thinking","Computational Thinking","Class 6",60,40],["7E",7,"English","English","Class 6",60,40],["7M",7,"Maths","Mathematics","Class 6",60,40],["7S",7,"Science","Science","Class 6",60,40],["8C",8,"Computational Thinking","Computational Thinking","Class 7",60,40],["8E",8,"English","English","Class 7",70,45],["8M",8,"Maths","Mathematics","Class 7",70,45],["8S",8,"Science","Science","Class 7",70,45],["9E",9,"English","English","Class 8",70,45],["9M",9,"Maths","Mathematics","Class 8",70,45],["9S",9,"Science","Science","Class 8",70,45],["10E",10,"English","English","Class 9",70,45],["10M",10,"Maths","Mathematics","Class 9",70,45],["10S",10,"Science","Science","Class 9",70,45],["11U",11,"SAT","SAT readiness: Reading, Writing & Math","Grade 10 and 11",45,32],["12M",12,"JEE","JEE Main readiness: Physics, Chemistry & Maths","Class 11 and 12",60,36],["12S",12,"NEET","NEET (UG) readiness: Physics, Chemistry & Biology","Class 11 and 12",45,35],["12U",12,"CUET","CUET (UG) readiness: English & General Test","Class 12",40,30]].map(x=>({test:'SDT-'+x[0],cls:x[1],subject:x[2],title:x[3],learning:x[4],minutes:x[5],length:x[6],forms:x[0]==='12U'?[]:['A'],v:2,booklet:true})); DG.fresh=false;
const DG_LV=['Needs support','Approaching expected level','At expected level','Above expected level'];
const DG_SHORT=['Needs support','Approaching','At level','Above level'];
const DG_SK={C:'Concept',P:'Procedure',R:'Reasoning & application',V:'Reading tables, graphs & pictures'};
function dgSkMap(m){ const s=(m&&m.skills)||{}; const ks=Object.keys(s); if(!ks.length||typeof s[ks[0]]==='string'&&DG_SK[ks[0]]) return Object.fromEntries(Object.entries(DG_SK).map(([k,v])=>[k,{n:v}])); return Object.fromEntries(ks.map(k=>[k,typeof s[k]==='string'?{n:s[k]}:s[k]])); }
function dgSkName(m,k){ const s=dgSkMap(m)[k]; return s?s.n:(DG_SK[k]||k); }
const DG_DF={E:'Easy',M:'Medium',H:'Hard'};
/** A 4-week remedial plan from the weakest skills and topics (15-20 minutes a day, 5 days a week). */
function dgPlan(m,skill,strand){
  const SK=dgSkMap(m), sk=Object.keys(SK).filter(k=>skill[k]).map(k=>[k,dgPct(...skill[k])]).sort((a,b)=>a[1]-b[1]);
  const st=(m.strands||[]).filter(k=>strand[k]).map(k=>[k,dgPct(...strand[k])]).sort((a,b)=>a[1]-b[1]);
  const wk=sk.filter(x=>x[1]<80), wt=st.filter(x=>x[1]<80), nx=k=>(m.next||{})[k]||'Practise the Sopaan sheets for this topic.';
  if(!wk.length&&!wt.length&&dgSat(m)) return {stretch:true, weeks:[
    {h:'Weeks 1–2 · Full-length practice',items:['Take one full-length SAT practice test under real time.','Go back to every question that took you longer than two minutes, and find a shorter way.']},
    {h:'Weeks 3–4 · Hardest questions',items:['Work through the hardest test level, one section at a time.','Keep an error list with three columns: question, reason, rule to remember.']}]};
  if(!wk.length&&!wt.length&&dgJee(m)) return {stretch:true, weeks:[
    {h:'Weeks 1–2 · Full papers',items:['Take one full JEE Main mock test in three hours, at the time of day of your real exam.','For every lost mark, write one word: concept, calculation, time or guess.']},
    {h:'Weeks 3–4 · Harder questions',items:['Move to JEE Advanced sheets in your two strongest chapters of each subject.','Redo your wrong questions after a week, without looking at the solution.']}]};
  if(!wk.length&&!wt.length) return {stretch:true, weeks:[
    {h:'Weeks 1–2 · Stretch',items:['Try the Stage 3 (Mastery) and challenge sheets in each topic.','Do one reasoning puzzle a day and explain the key step.']},
    {h:'Weeks 3–4 · Go beyond',items:['Start the next class\'s first chapter on Sopaan Hub.','Take the next diagnostic test level to find new challenges.']}]};
  const A=wk[0], B=wk[1]||wk[0], tA=A?SK[A[0]]:null, tB=B?SK[B[0]]:null, tp=(t,i)=>t&&t.tips?t.tips[i%t.tips.length]:'';
  const T=i=>wt[i]?`<b>${dgEsc(wt[i][0])}</b> (${wt[i][1]}%): ${dgEsc(nx(wt[i][0]))}`:'';
  const W=[];
  W.push({h:'Week 1 · '+(tA?dgEsc(tA.n):'Topics'),items:[tA&&dgEsc(tp(tA,0)),tA&&dgEsc(tp(tA,1)),T(0)].filter(Boolean)});
  W.push({h:'Week 2 · '+(tA?dgEsc(tA.n):'Topics')+' and topics',items:[tA&&dgEsc(tp(tA,2)),T(1)||T(0),tA&&tA.sopaan?'Sopaan: '+dgEsc(tA.sopaan):''].filter(Boolean)});
  W.push({h:'Week 3 · '+(tB?dgEsc(tB.n):'Topics'),items:[tB&&dgEsc(tp(tB,B===A?1:0)),tB&&dgEsc(tp(tB,B===A?2:1)),T(2)||T(1)||T(0)].filter(Boolean)});
  W.push({h:'Week 4 · Review and re-check',items:['Mixed review: redo every question you got wrong in the practice sheets of weeks 1–3.',(tB&&tB.sopaan?'Sopaan: '+dgEsc(tB.sopaan):'Take the Sopaan tests for the topics above until you reach 80%.'),'Retake this diagnostic test (it gives new questions) to see how far you have climbed.']});
  return {weeks:W, skills:wk.slice(0,2).map(x=>x[0])};
}
function dgPlanHTML(p){ return `<div class="dgplan">${p.weeks.map(w=>`<div class="dgwk"><b>${w.h}</b><ul>${w.items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`).join('')}</div><div class="dgsoft" style="font-size:12.5px">15–20 minutes a day, 5 days a week. Little and often works better than long sessions.</div>`; }
const DGC={navy:'#1F3B6B',grid:'#E6E1D6',ink:'#211E1A',soft:'#655D4C',ok:'#2E6B47',warn:'#B07D1E',bad:'#A0472A'};
function dgEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
/** Label for the class of a test: the SAT readiness test is for Grades 10 to 12. */
function dgSat(o){ return !!o&&(o.subject==='SAT'||/^SAT\b/.test(o.title||'')); }
/** The JEE Main readiness test is for Classes 11 and 12. */
function dgJee(o){ return !!o&&(o.subject==='JEE'||/^JEE\b/.test(o.title||'')); }
function dgCl(o){ return dgSat(o)?'Grades 10–12':dgJee(o)?'Classes 11–12':'Class '+o.cls; }
const dgClB=m=>dgSat(m)?'<b>SAT</b>':dgJee(m)?'<b>JEE</b>':`CLASS <b>${m.cls}</b>`;
function dgPct(a,b){ return b?Math.round(100*a/b):0; }
function dgBand(p){ return p>=80?['Secure',DGC.ok,'#E1F2E7']:p>=50?['Developing','#8A661F','#F6EBD3']:['Needs re-teaching','#8A3B1F','#F9ECE7']; }
/* PDFs (test booklets and reports) are part of the paid PDF pack. The online test and the report on screen are free. A signed-in student or teacher has the PDFs. */
function dgPdfOk(){ return !!token; }
function dgPack(){ return typeof DIAGP!=='undefined'?DIAGP:null; }
function dgPackPrice(){ const p=dgPack(), n=p&&priceOf(p); return n?money(n,CUR):''; }
function dgBuyPack(){ const p=dgPack(); if(!p||!dgPackPrice()){ diagClose(); goSection('enquire'); return; } diagClose(); openBuy(p); try{ hit('diag:pdfbuy'); }catch(e){} }
const dgLock='<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" style="vertical-align:-1px;margin-right:5px"><rect x="3" y="7" width="10" height="7" rx="1.6" fill="currentColor"/><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
function dgOffer(){ if(dgPdfOk()) return ''; const pr=dgPackPrice();
  return `<div class="dgoffer" role="group" aria-label="Launch offer and price"><div class="dgof"><span class="dgtag">Launch offer</span><b>Free</b><span>The full online test and the report on your screen, for every class and exam</span></div><div class="dgof dgof2"><span class="dgtag dgtag2">PDF pack</span><b>${pr||'Ask us'}</b><span>${pr?'One payment. ':''}Save every report as a PDF, and print 34 test booklets: Classes 3 to 10, SAT, JEE, NEET and CUET</span><button type="button" class="btn ghost sm" data-dg="buypdf">${pr?'Get the PDF pack':'Ask for the price'}</button></div></div>`; }
function dgStaff(){ return token&&(role==='teacher'||role==='admin'); }
function dgSave(){ try{ localStorage.setItem('sopaan-diag',JSON.stringify(DG.mine||[])); }catch(e){} }
function dgLoadMine(){ try{ DG.mine=JSON.parse(localStorage.getItem('sopaan-diag')||'[]'); }catch(e){ DG.mine=[]; } }

function diagOpen(test){
  const cm=String(test||'').match(/^c(\d+)$/), smp=test==='sample'; if(cm){ DG.cls0=cm[1]; test=''; } else if(!test) DG.cls0=''; if(smp) test='';
  dgLoadMine(); DG.view='home'; DG.err=''; if(test&&DG.list){ const t=DG.list.find(x=>x.test===test); if(t){ DG.test=t; DG.view='start'; } }
  let ov=document.getElementById('diagov'); if(!ov){ ov=document.createElement('div'); ov.id='diagov'; document.body.appendChild(ov); }
  ov.style.display='block'; document.body.style.overflow='hidden';
  dgRender();
  if(!DG.fresh) api('diagList',{}).then(j=>{ if(!j.ok||!j.tests.length) return; DG.fresh=true; const k=L=>JSON.stringify(L.map(x=>[x.test,x.title,x.minutes,x.length,!!x.booklet]).sort()); if(k(j.tests)===k(DG.list)) return; DG.list=j.tests; if(DG.view==='home') dgRender(); }).catch(()=>{});
  if(smp){ DG.rep=dgSampleRep(); DG.repMode='parent'; DG.fromCls=false; DG.view='rep'; dgRender(); }
  if(dgStaff()&&!DG.groups) api('diagGroups',{}).then(j=>{ DG.groups=j.ok?j.groups:[]; if(DG.view==='home') dgRender(); });
  try{ hit('diagnostic'); }catch(e){}
}
function diagClose(){ const ov=document.getElementById('diagov'); if(ov) ov.style.display='none'; document.body.style.overflow=''; clearInterval(DG.timer); }

function dgTop(title){ return `<div class="dgbar"><button type="button" class="dgx" data-dg="close" aria-label="Close">×</button><div class="dgbt"><span class="dgcrest">S</span><div><b>Sopaan Diagnostic Test</b><span>${dgEsc(title||'Find out exactly where your child stands')}</span></div></div>${DG.view!=='home'&&DG.view!=='play'?'<button type="button" class="btn ghost sm" data-dg="home">← All tests</button>':''}</div>`; }

function dgHome(){
  if(!DG.list) return `<div class="dgwrap"><p>Loading tests…</p></div>`;
  const byCls={}; DG.list.forEach(t=>{ (byCls[t.cls]=byCls[t.cls]||[]).push(t); });
  const cls=Object.keys(byCls).sort((a,b)=>a-b), pick=DG.cls0&&byCls[DG.cls0]?String(DG.cls0):'';
  const cards=cls.filter(c=>!pick||c===pick).map(c=>`<div class="dgcls"><div class="dgcn">${dgSat(byCls[c][0])?"SAT":"Class "+c}</div><div class="dgsubs">${byCls[c].map(t=>`
    <div class="dgsub"><b>${dgEsc(t.title)}</b><span>${t.length} questions · ${t.minutes} min · checks ${dgEsc(t.learning)} learning</span>
    <div class="dgbtns"><button class="btn sm" type="button" data-dg="pick" data-t="${t.test}">${token?'Take online':'Take online, free'}</button>
    ${t.booklet?`${dgPdfOk()?`<button class="btn ghost sm" type="button" data-dg="pdf" data-f="${t.test}-A" data-k="booklet">Booklet PDF</button>`:`<button class="btn ghost sm" type="button" data-dg="buypdf">${dgLock}Booklet PDF${dgPackPrice()?' · '+dgPackPrice():''}</button>`}`:''}
    ${dgStaff()&&t.booklet?`<button class="btn ghost sm" type="button" data-dg="pdf" data-f="${t.test}-A" data-k="key">Marking scheme</button>`:''}</div></div>`).join('')}</div></div>`).join('');
  const mine=(DG.mine||[]).slice(-6).reverse().map(m=>`<button type="button" class="dgchip" data-dg="myrep" data-id="${dgEsc(m.id)}">${dgEsc(m.name)} · ${dgEsc(m.title)} · ${dgCl(m)}</button>`).join('');
  const staff=dgStaff()?`<div class="dgcard"><h3>For teachers</h3><p>Gave the test on paper? Type or paste each student's answers to get every student report and the class report.</p>
    <button class="btn" type="button" data-dg="paper">Upload paper answers</button>
    ${(DG.groups||[]).length?`<h4 style="margin:16px 0 6px">Class reports</h4><div class="dgchips">${DG.groups.map(g=>`<button type="button" class="dgchip" data-dg="cls" data-t="${dgEsc(g.test)}" data-g="${dgEsc(g.group)}">${dgEsc(g.test.replace('SDT-',''))} · ${dgEsc(g.group)} · ${g.n} students</button>`).join('')}</div>`:''}</div>`:'';
  return `<div class="dgwrap">${FL.hero('Know what your child knows, step by step','Each paper checks the learning of the class before. So you see what is secure, and what needs work before new topics build on it.')}
   <div class="dgft">${[['abc','Classes 3 to 10','Maths, Science or English, 45 to 70 minutes. Computational Thinking for Classes 3 to 8'],['goal','SAT readiness','Reading, Writing and Math for Grades 10 to 12, 45 minutes'],['atom','JEE Main readiness','Physics, Chemistry and Maths, 60 minutes'],['leaf','NEET (UG) readiness','Physics, Chemistry and Biology for Classes 11 and 12, 45 minutes'],['book','CUET (UG) readiness','English and the General Test, 40 minutes'],['bulb','How your child thinks','After each answer we ask “How sure are you?”, so a lucky guess is not taken for real understanding']].map(([i,h,x])=>`<div>${FL.tile(i)}<span><b>${h}</b>${x}</span></div>`).join('')}</div>
   ${dgOffer()}<div class="dghero"><h2 style="font-size:22px">How it works</h2>
    <ul class="dgul"><li><b>Adaptive online:</b> the next question gets harder after a right answer and easier after a wrong one.</li><li><b>Fresh paper every time:</b> questions and options are drawn and shuffled for each child.</li><li><b>Free report</b> with skills, topics, the exact misconceptions and next steps. A parent’s name and WhatsApp number open the full report on screen.</li><li><b>On paper:</b> 34 printable booklets come with the PDF pack, for Classes 3 to 10 and for SAT, JEE, NEET and CUET. For a whole school, with a report for every student and class, <button type="button" class="dglink" data-dg="school">ask about the school plan</button>.</li></ul><p style="margin:12px 0 0"><button type="button" class="btn ghost" data-dg="sample">See a sample report</button></p></div>
    ${DG.err?`<div class="dgerr">${dgEsc(DG.err)}</div>`:''}
    ${mine?`<div class="dgcard"><h3>Your reports on this device</h3><div class="dgchips">${mine}</div></div>`:''}
    ${staff}
    ${DG.list.length?`<div class="dgpick" role="group" aria-label="Choose a class"><b>Choose the class</b>${cls.map(c=>`<button type="button" data-dg="cls0" data-c="${c}" class="${pick===c?'on':''}" aria-pressed="${pick===c}">${c==='12'?'11–12':c}</button>`).join('')}${pick?'<button type="button" data-dg="cls0" data-c="">Show all</button>':''}</div>`+cards:'<div class="dgcard">The tests are being added. Please check back soon.</div>'}</div>`;
}
function dgYoung(){ return !!DG.test&&Number(DG.test.cls)<=5; }
function dgStart(){
  const t=DG.test, nm=DG.name||(token&&role==='student'&&D&&D.name?String(D.name).split(' ')[0]:''), v2=(t.v||1)>1, young=dgYoung();
  return `<div class="dgwrap" style="max-width:620px"><div class="dgcard"><span class="seclabel">${dgCl(t)} · ${dgEsc(t.title)}</span><h2 style="margin:6px 0">${young?'Ready for an adventure?':'Ready when you are'}</h2>
   <p>${t.length} questions · ${t.minutes} minutes · checks ${dgEsc(t.learning)} learning. ${dgSat(t)?'Most questions have four answers to choose from. In some Math questions you <b>type the answer</b>, as in the real test.':dgJee(t)?'Most questions have four answers to choose from. In some questions you <b>type a number</b>, as in the real test.':v2?'Some questions have four answers to choose from. Others ask you to <b>type a number</b>, <b>tap a picture</b>, <b>put things in order</b> or <b>match pairs</b>.':'Each question has four answers and only one is correct.'} There is no negative marking${dgJee(t)?' here, unlike in the real exam':''}, so try every question. If time runs out, the test ends and your report is made from what you answered.</p>
   ${v2&&!dgSat(t)&&!dgJee(t)?`<div class="dgkinds"><span>🔢 Type a number</span><span>👆 Tap a picture</span><span>↕️ Put in order</span><span>🔗 Match pairs</span><span>🔘 Choose one</span></div>`:''}
   <p style="background:#FBF9F4;border-radius:10px;padding:10px 12px">${young?'Climb the Sopaan steps one question at a time. At the top you get your own badge!':'This is not an exam. It shows what you already understand and what to learn next.'} Read slowly, use rough paper, and do your best!</p>${dgSat(t)?'<p class="dgsoft" style="font-size:13px">This is a Sopaan check-up, not an official SAT, and it does not predict a score. SAT® is a trademark of the College Board, which is not connected with this site.</p>':dgJee(t)?'<p class="dgsoft" style="font-size:13px">This is a Sopaan check-up, not an official JEE Main paper, and it does not predict a percentile or a rank. Keep paper and a pen ready. Do not use a calculator.</p>':''}
   <label class="l" for="dgname">First name (shown on the report)</label><input class="f" id="dgname" maxlength="40" value="${dgEsc(nm)}" autocomplete="given-name">
   ${dgStaff()?'<label class="l" for="dggroup">Class / group (optional, for the class report)</label><input class="f" id="dggroup" maxlength="40" placeholder="e.g. 4 Rose">':''}
   <p style="font-size:13px;color:var(--soft);margin-top:10px">${token?'':'<b>Launch offer: this test is free.</b> '}The test needs only a first name. To open the full report on screen, a parent leaves a name and WhatsApp number.${token?'':' PDFs are in the PDF pack'+(dgPackPrice()?' ('+dgPackPrice()+')':'')+'.'}</p>
   ${DG.err?`<div class="dgerr">${dgEsc(DG.err)}</div>`:''}
   <button class="btn" type="button" data-dg="begin" ${DG.busy?'disabled':''}>${DG.busy?'Starting…':young?'Start climbing':'Start the test'}</button></div></div>`;
}
function dgTable(t){ if(!t) return ''; return `<table class="dgt"><tr>${t[0].map(c=>`<th>${c}</th>`).join('')}</tr>${t.slice(1).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`; }
function dgPalette(q){ const h=DG.hist||[]; let o=''; for(let i=1;i<=q.total;i++){ const st=i<q.n?(h[i-1]==='s'?'s':'a'):i===q.n?'c':''; o+=`<span class="dgdot ${st}" title="Question ${i}${st==='s'?' (skipped)':st==='a'?' (answered)':''}"></span>`; } return `<div class="dgpal" aria-label="Progress: question ${q.n} of ${q.total}">${o}</div>`; }
const DG_CAMPS=['Base camp','Mango grove','River bridge','Windy ridge','The summit'];
/* Progress journey: a path of stepping stones up a hill; the climber stands on the current stone. */
function dgJourney(q){
  const n=q.total, W=680, H=96, h=DG.hist||[], pos=i=>[18+(W-36)*i/(n-1||1), H-16-(H-40)*Math.pow(i/(n-1||1),1.15)];
  let o=`<path d="M0 ${H} ${[...Array(n)].map((_,i)=>'L'+pos(i).map(v=>v.toFixed(1)).join(' ')).join(' ')} L${W} ${H} Z" fill="#E8F1E4"/>`;
  for(let i=0;i<n;i++){ const [x,y]=pos(i), done=i<q.n-1, cur=i===q.n-1; o+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${cur?8:6}" ry="${cur?4.5:3.5}" fill="${cur?'#1F3B6B':done?(h[i]==='s'?'#fff':'#C79A3E'):'#CFC6B2'}" stroke="${done&&h[i]==='s'?'#B07D1E':'none'}" stroke-width="1.5"/>`; }
  [1,2,3].forEach(k=>{ const i=Math.round((n-1)*k/4), [x,y]=pos(i), got=q.n-1>=i; o+=`<line x1="${x.toFixed(1)}" y1="${(y-4).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y-24).toFixed(1)}" stroke="#655D4C" stroke-width="1.5"/><path d="M${x.toFixed(1)} ${(y-24).toFixed(1)} l12 4 l-12 4 z" fill="${got?'#2E6B47':'#B9B09C'}"/>`; });
  const [tx,ty]=pos(n-1); o+=`<path d="M${(tx-12).toFixed(1)} ${(ty-2).toFixed(1)} l12 -22 l12 22 z" fill="#C79A3E" opacity=".35"/><text x="${(tx).toFixed(1)}" y="${(ty-28).toFixed(1)}" text-anchor="middle" font-size="16">🏆</text>`;
  const [cx,cy]=pos(q.n-1), hop=DG.hopN!==q.n; DG.hopN=q.n; o+=`<g class="${hop?'dgclimber':''}" transform="translate(${cx.toFixed(1)} ${(cy-5).toFixed(1)})"><circle cy="-21" r="6.5" fill="#F2C9A0" stroke="#7A5230"/><path d="M-6 -13 h12 l2 11 h-16 z" fill="#E0662C"/><path d="M-5 -2 l-2 6 M5 -2 l2 6" stroke="#1F3B6B" stroke-width="3" stroke-linecap="round"/></g>`;
  const camp=DG_CAMPS[Math.min(4,Math.floor(4*(q.n-1)/(n-1||1)))];
  return `<div class="dgjour" aria-label="Progress: question ${q.n} of ${n}">${dgSvg(W,H,o)}<div class="dgjl"><span>📍 ${camp}</span><span>${q.total-q.n} to the top</span></div></div>`;
}
const DG_PAIRC=['#4C78A8','#E0662C','#2E8B57','#8E5BB5','#C79A3E','#C0392B'];
function dgSetQ(q){ DG.q=q; DG.sure=''; DG.qt=Date.now(); DG.picked=null; DG.num=''; DG.tapI=null; DG.ml=null; DG.touched=false; DG.ord=q.items?q.items.map((_,i)=>i):null; DG.pair=q.left?q.left.map(()=>null):null; }
function dgReady(){ const q=DG.q; if(!q) return false; const t=q.type||'mcq';
  if(t==='mcq') return !!DG.picked; if(t==='num') return /\d/.test(DG.num||''); if(t==='tap') return DG.tapI!=null;
  if(t==='order') return DG.touched; if(t==='match') return DG.pair.every(x=>x!=null); return false; }
function dgAnswer(){ const t=DG.q.type||'mcq'; if(!dgReady()) return '';
  if(t==='mcq') return DG.picked; if(t==='num') return String(DG.num).trim().slice(0,24); if(t==='tap') return JSON.stringify(DG.tapI);
  if(t==='order') return JSON.stringify(DG.ord); return JSON.stringify(DG.pair); }
function dgBody(q){
  const t=q.type||'mcq';
  if(t==='num') return `<div class="dghow">🔢 Type your answer</div><div class="dgnum"><input id="dgnum" inputmode="${dgSat(DG.test)||dgJee(DG.test)?'text':'decimal'}" autocomplete="off" spellcheck="false" aria-label="Your answer${q.unit?' in '+dgEsc(q.unit):''}" value="${dgEsc(DG.num||'')}" maxlength="16" placeholder="?">${q.unit&&q.unit!=='₹'?`<span class="dgunit">${dgEsc(q.unit)}</span>`:''}</div>`;
  if(t==='tap') return `<div class="dghow">👆 Tap your answer in the picture${DG.tapI!=null?' · <b>chosen</b>, tap another to change':''}</div>`;
  if(t==='order'){ const e=q.ends||['First','Last']; return `<div class="dghow">↕️ Use the arrows to put them in order</div><div class="dgend">⬆ ${dgEsc(e[0])}</div><ol class="dgord">${DG.ord.map((k,p)=>`<li><span class="dgordn">${p+1}</span><span class="dgordt">${q.items[k]}</span><button type="button" class="dgmv" data-dg="up" data-p="${p}" aria-label="Move up" ${p?'':'disabled'}>▲</button><button type="button" class="dgmv" data-dg="down" data-p="${p}" aria-label="Move down" ${p<DG.ord.length-1?'':'disabled'}>▼</button></li>`).join('')}</ol><div class="dgend">⬇ ${dgEsc(e[1])}</div>`; }
  if(t==='match'){ const used={}; DG.pair.forEach((j,i)=>{ if(j!=null) used[j]=i; });
    return `<div class="dghow">🔗 Tap a box on the left, then its partner on the right</div><div class="dgmatch"><div>${q.left.map((l,i)=>{ const c=DG.pair[i]!=null?DG_PAIRC[i%6]:''; return `<button type="button" class="dgml${DG.ml===i?' sel':''}${c?' done':''}" data-dg="ml" data-i="${i}" style="${c?`border-color:${c};box-shadow:inset 6px 0 0 ${c}`:''}" aria-pressed="${DG.ml===i}">${l}</button>`; }).join('')}</div>
     <div>${q.right.map((r,j)=>{ const i=used[j], c=i!=null?DG_PAIRC[i%6]:''; return `<button type="button" class="dgmr${c?' done':''}" data-dg="mr" data-j="${j}" style="${c?`border-color:${c};box-shadow:inset -6px 0 0 ${c}`:''}">${r}${c?`<i style="background:${c}">${i+1}</i>`:''}</button>`; }).join('')}</div></div>`; }
  return `<div class="dgopts" role="radiogroup">${q.opts.map((o,i)=>`<button type="button" role="radio" aria-checked="${DG.picked==='ABCD'[i]}" class="dgopt${DG.picked==='ABCD'[i]?' on':''}" data-dg="opt" data-a="${'ABCD'[i]}"><span>${'ABCD'[i]}</span><div class="dgot">${o}</div></button>`).join('')}</div>`;
}
/* How sure the child was, and how long each question took: kept on this device only, and used in the report */
const DG_SURE=[['s','😀','Sure'],['n','🤔','Not sure'],['g','🎲','Guess']];
function dgxGet(id){ try{ return JSON.parse(localStorage.getItem('sopaan-dgx-'+id)||'[]'); }catch(e){ return []; } }
function dgxAdd(id,n,c,ms){ try{ const a=dgxGet(id).filter(x=>x[0]!==n); a.push([n,c||'',Math.min(600,Math.round(ms/1000))]); localStorage.setItem('sopaan-dgx-'+id,JSON.stringify(a)); }catch(e){} }
/** Four groups from "how sure" and "right or wrong", and the pace. Null when there is too little to say. */
function dgThink(rep){ const X={}; (rep.think||dgxGet(rep.id)).forEach(x=>{ X[x[0]]=x; }); const o={sr:[],sw:[],nr:[],nw:[],rush:[],n:0}, T=[];
  rep.results.forEach(r=>{ const x=X[r.n]; if(!x||r.blank) return; T.push(x[2]); if(!x[1]) return; o.n++; o[(x[1]==='s'?'s':'n')+(r.ok?'r':'w')].push(r); });
  if(!T.length) return null; const m=T.slice().sort((a,b)=>a-b)[Math.floor(T.length/2)]; o.med=m; rep.results.forEach(r=>{ const x=X[r.n]; if(x&&!r.ok&&!r.blank&&x[2]<=Math.max(4,m*.4)) o.rush.push(r); });
  return o.n>=5||T.length>=10?o:null; }
function dgThinkHTML(rep,parent){ const o=dgThink(rep); if(!o) return ''; const nm=dgEsc(rep.name), who=parent?nm:'you', u=L=>[...new Set(L.map(r=>r.strand))].slice(0,3).map(dgEsc).join(', ');
  const box=(L,c,h,t)=>`<div class="dgth" style="border-left-color:${c}"><b>${L.length}</b><span><strong>${h}</strong>${t}</span></div>`;
  return `<h4>${parent?'How '+nm+' thinks':'How I think'}</h4>${o.n>=5?`<div class="dgthg">${box(o.sr,DGC.ok,'Sure and right','Real strength. Build on it.')}${box(o.sw,DGC.bad,'Sure but wrong',o.sw.length?`Look at these first: a wrong idea feels right here${u(o.sw)?' ('+u(o.sw)+')':''}.`:'None. '+(parent?nm+' knows':'You know')+' what '+(parent?'they do':'you do')+' and do not know.')}${box(o.nr,'#8A661F','Not sure, but right',o.nr.length?'More able than it feels. A little practice turns this into confidence.':'None this time.')}${box(o.nw,DGC.soft,'Not sure, and wrong',o.nw.length?'Honest and ready to learn. These are the next topics to teach.':'None this time.')}</div>`:''}
   <p class="dgsoft" style="margin:8px 0 0">Usual time for one question: <b>${o.med} seconds</b>. ${o.rush.length>=3?`${o.rush.length} wrong answers were given very quickly. Reading each question twice may be the fastest way to a better score.`:'The pace looks steady.'}</p>
   ${o.sw.length?`<ul>${[...new Map(o.sw.filter(r=>r.miss).map(r=>[r.miss,r])).values()].slice(0,3).map(r=>`<li>${dgEsc(r.miss)} <span class="dgsoft">(${dgEsc(r.strand)})</span></li>`).join('')}</ul>`:''}`; }
/* A sample report for visitors: an invented child, so that parents can see what they will get */
function dgSampleRep(){ const S=['Numbers & operations','Fractions','Decimals & percent','Measurement & mensuration','Geometry','Patterns & algebraic thinking','Data handling'], K='CPRV', bad={2:'Adds the tops and the bottoms of fractions separately (1/2 + 1/3 = 2/5).',9:'Adds the tops and the bottoms of fractions separately (1/2 + 1/3 = 2/5).',16:'Compares decimals by their length: thinks that 0.35 is larger than 0.7.',23:'Thinks that a larger bottom number means a larger fraction.',10:'Mixes up perimeter and area.',30:'Lines up the last digits and not the decimal points.',37:'Mixes up perimeter and area.',19:'Reads the bar graph without looking at the scale.',33:'Adds the same number each time although the pattern multiplies.'};
  const results=[], think=[]; for(let n=1;n<=40;n++){ const ok=!bad[n]; results.push({n,strand:/ractions separately|bottom number/.test(bad[n]||'')?S[1]:/decimal/i.test(bad[n]||'')?S[2]:/perimeter/.test(bad[n]||'')?S[3]:/graph/.test(bad[n]||'')?S[6]:/pattern/.test(bad[n]||'')?S[5]:S[(n*3+(n>20?1:0))%7],skill:K[n%4],diff:'EMMH'[n%4],type:'mcq',ok,blank:false,miss:bad[n]||''}); think.push([n,ok?(n%6?'s':'n'):([2,9,16,10].includes(n)?'s':'n'),ok?30+n%25:n%2?9:41]); }
  return {ok:true,id:'sample',name:'Asha',on:Date.now(),results,think,level:'At expected level',points:68,prev:[],meta:{test:'SDT-6M',cls:6,title:'Mathematics',learning:'Class 5',strands:S,next:{'Fractions':'Use fraction strips and area models to add and compare fractions; always find a common bottom number first.','Decimals & percent':'Line up the decimal points, and link percent to “out of 100”.','Measurement & mensuration':'Find perimeter and area with real boxes and rooms.','Patterns & algebraic thinking':'Describe a pattern with a rule, then use the rule to find the 10th term.','Data handling':'Read the scale of a graph before the bars.'},skills:{C:'Concept',P:'Procedure',R:'Reasoning & application',V:'Reading tables, graphs & pictures'},programs:{ahead:['CBSE6-FND'],strand:{'Fractions':'MW-G5'}}}}; }
function dgWa(rep){ const st=dgAgg(rep.results,'strand'), L=rep.meta.strands.filter(k=>st[k]).map(k=>[k,dgPct(...st[k])]).sort((a,b)=>b[1]-a[1]); return 'https://wa.me/?text='+encodeURIComponent(`${rep.name} · ${rep.meta.title} check-up, ${dgCl(rep.meta)}\nLevel: ${rep.level}\nStrong in: ${L.slice(0,2).map(x=>x[0]).join(', ')}\nTo practise next: ${L.slice(-2).map(x=>x[0]).join(', ')}\n\nFree diagnostic test by Brain & Mind Academy: www.brainmindacd.com`); }
/* The level and topics are free for everyone; the full report and its PDF open after a parent leaves a name and WhatsApp number. Signed-in students and teachers see everything. */
function dgLocked(rep){ return !!rep&&rep.id!=='sample'&&!DG.fromCls&&!token&&!(typeof visGet==='function'&&visGet()); }
function dgInterest(rep){ const st=dgAgg(rep.results,'strand'), w=rep.meta.strands.filter(k=>st[k]).sort((a,b)=>dgPct(...st[a])-dgPct(...st[b]))[0]; return `${dgCl(rep.meta)} ${rep.meta.title}: ${rep.level}; first: ${w||''}`.slice(0,80); }
function dgLite(rep){ const m=rep.meta, nm=dgEsc(rep.name), n=rep.results.filter(r=>!r.ok&&r.miss).length, li=t=>`<li><span aria-hidden="true">🔒</span><span>${t}</span></li>`;
  return `<div class="dgrep"><div class="dgrh"><div><span class="dgcrest">S</span> <b>Sopaan Hub</b> · Quick result</div><div class="dgclsb">${dgClB(m)}</div></div>
   <h2>Well done, ${nm}!</h2><div class="dgsoft">${dgEsc(m.title)} · checks ${dgEsc(m.learning)} learning</div>
   <div class="dg2"><div class="dgbox"><div class="dgsoft">Where ${nm} is now</div><div class="dglvl">${rep.level}</div>${dgStair(rep.level)}</div>
    <div class="dgbox"><div class="dgsoft">Questions right</div><div class="dgbig">${rep.results.filter(r=>r.ok).length}<small>/${rep.results.length}</small></div><p class="dgsoft" style="margin:6px 0 0">This is not a rank or a pass mark. It shows what is clear today.</p></div></div>
   <h4>Topics</h4>${dgSkillMap(rep)}
   <div class="dglock"><div><h3>Open the full report on screen. It is free.</h3><p>For a parent or guardian, with your name and WhatsApp number.</p><ul>${n?li(`<b>${n} wrong answer${n>1?'s':''} explained:</b> the idea behind each one`):''}${li('<b>How '+nm+' thinks:</b> sure, unsure or guessing')}${li('<b>A 4-week plan,</b> 15 minutes a day')}${li('<b>How to help at home</b>')}</ul></div>
    <button class="btn" type="button" data-dg="unlock">Open the full report</button></div></div>`; }
function dgPlay(){
  const q=DG.q, timed=true, left=timed?Math.max(0,DG.deadline-Date.now()):0, mm=Math.floor(left/60000), ss=Math.floor(left/1000)%60;
  const m=String(q.stem).match(/^<div class="dgpass">([\s\S]*?)<\/div>/), pass=m?m[1]:'', stem=m?q.stem.slice(m[0].length):q.stem;
  const saved=DG.savedAt&&Date.now()-DG.savedAt<1800, tap=(q.type||'mcq')==='tap';
  const fresh=DG.inN!==q.n; DG.inN=q.n; const qcard=`<div class="dgq${fresh?' dgin':''}" data-type="${q.type||'mcq'}"><div class="dgstem">${stem}</div>${dgTable(q.table)}${q.fig?`<div class="dgfig${tap?' dgtapfig':''}">${q.fig}</div>`:''}
   ${dgBody(q)}
   ${DG.err?`<div class="dgerr">${dgEsc(DG.err)}</div>`:''}
   <div class="dgsure" role="group" aria-label="How sure are you?"><span>How sure are you?</span>${DG_SURE.map(([k,i,t])=>`<button type="button" data-dg="sure" data-c="${k}" class="${DG.sure===k?'on':''}" aria-pressed="${DG.sure===k}"><i aria-hidden="true">${i}</i>${t}</button>`).join('')}</div>
   <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button class="btn ghost" type="button" data-dg="skip" ${DG.busy?'disabled':''}>Skip</button><button class="btn" type="button" data-dg="next" id="dgnext" ${DG.busy||!dgReady()?'disabled':''}>${DG.busy?'Saving…':q.n===q.total?'Finish':'Next →'}</button></div></div>`;
  return `<div class="dgwrap" style="max-width:${pass?1180:780}px">
   <div class="dgmeta"><span>Question <b>${q.n}</b> of ${q.total} ${saved?'<span class="dgsaved">✓ Answer saved</span>':''}</span>${timed?`<span id="dgclock" class="${left<300000?'dglow':''}">⏱ ${mm}:${String(ss).padStart(2,'0')}</span>`:'<span class="dgnotime">🌱 No timer<span class="dgwide"> · take your time</span></span>'}</div>
   ${dgJourney(q)}
   ${DG.cheer?`<div class="dgcheer" role="status">${DG.cheer}</div>`:''}
   ${pass?`<div class="dgsplit"><div class="dgpassbox">${pass}</div>${qcard}</div>`:qcard}
   <p style="font-size:12.5px;color:var(--soft);text-align:center;margin-top:16px">Answers can't be changed after you move on. Skipped questions count as not answered.</p></div>`;
}
/* ---------- badge at the end ---------- */
function dgBadgeSvg(){ const b=DG.badge||{}, i=Math.max(0,DG_LV.indexOf(b.level)), stars=[...Array(4)].map((_,k)=>`<text x="${160+(k-1.5)*34}" y="214" text-anchor="middle" font-size="30" fill="${k<=i?'#F5C84B':'#D9D2C0'}">★</text>`).join('');
  const nm=dgEsc(b.name||''), t0=String(b.title||''), tt=dgEsc(t0.length>24?t0.split(':')[0]:t0);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 330" width="320" height="330" font-family="Inter,Arial"><defs><linearGradient id="dgbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22407A"/><stop offset="1" stop-color="#16264A"/></linearGradient></defs>
   <path d="M120 250 l-22 70 l30 -16 l18 26 l14 -80 z M200 250 l22 70 l-30 -16 l-18 26 l-14 -80 z" fill="#C0392B"/>
   <circle cx="160" cy="150" r="128" fill="#C79A3E"/><circle cx="160" cy="150" r="116" fill="url(#dgbg)"/><circle cx="160" cy="150" r="108" fill="none" stroke="#E0C27F" stroke-dasharray="3 5"/>
   <path d="M88 168 h28 v-18 h28 v-18 h28 v-18 h28 v-18 h28" stroke="#E0C27F" stroke-width="7" fill="none" stroke-linejoin="round"/><text x="232" y="92" font-size="26" text-anchor="middle">🚩</text>
   <text x="160" y="66" text-anchor="middle" fill="#E0C27F" font-size="12" font-weight="700" letter-spacing="3">SOPAAN CLIMBER</text>
   <text x="160" y="190" text-anchor="middle" fill="#fff" font-size="${nm.length>12?18:24}" font-weight="800">${nm}</text>
   ${stars}<text x="160" y="240" text-anchor="middle" fill="#F4EFDF" font-size="11">${/^(SAT|JEE)/.test(b.title||tt)?'':'Class '+dgEsc(b.cls||'')} ${tt} · ${dgEsc(b.date||'')}</text></svg>`; }
function dgBadge(){ const b=DG.badge||{}, i=Math.max(0,DG_LV.indexOf(b.level));
  const msg=['You climbed all the way! Your report shows the steps to practise next.','Great climbing! A few more steps and you will be at your level.','Brilliant! You are right where you should be.','Amazing! You climbed above the expected level.'][i];
  return `<div class="dgwrap" style="max-width:560px;text-align:center"><div class="dgcard dgbadgecard"><div class="dgconf" aria-hidden="true">${[...Array(18)].map((_,k)=>`<i style="left:${(k*53)%100}%;animation-delay:${(k%6)*.18}s;background:${DG_PAIRC[k%6]}"></i>`).join('')}</div>
   <h2 style="margin:4px 0 2px;font-family:Fraunces,Georgia,serif;color:#16264A">You reached the top, ${dgEsc(b.name||'')}!</h2><p class="dgsoft" style="font-size:15px">${msg}</p>
   <div class="dgbadge">${dgBadgeSvg()}</div>
   <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px"><button class="btn" type="button" data-dg="seerep" ${DG.rep?'':'disabled'}>${DG.rep?'See my report →':'Making your report…'}</button><button class="btn ghost" type="button" data-dg="badgepng">Save my badge</button></div></div></div>`; }
function dgBadgePng(){ const img=new Image(), svg=dgBadgeSvg(); img.onload=()=>{ const c=document.createElement('canvas'); c.width=640; c.height=660; const x=c.getContext('2d'); x.fillStyle='#FBF9F4'; x.fillRect(0,0,640,660); x.drawImage(img,0,0,640,660);
  const a=document.createElement('a'); a.href=c.toDataURL('image/png'); a.download='Sopaan-badge-'+String((DG.badge||{}).name||'me').replace(/[^\w-]+/g,'')+'.png'; document.body.appendChild(a); a.click(); a.remove(); };
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); }

/* ---------- charts (SVG, print-friendly; status colours always come with a label) ---------- */
function dgSvg(w,h,b){ return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px" xmlns="http://www.w3.org/2000/svg" font-family="Inter,Arial">${b}</svg>`; }
function dgStair(level){ const i=DG_LV.indexOf(level), sw=78, sh=19, h=118; let o='';
  for(let k=0;k<4;k++){ const x=12+k*sw, y=h-22-(k+1)*sh, on=k===i; o+=`<rect x="${x}" y="${y}" width="${sw-2}" height="${(k+1)*sh}" rx="4" fill="${on?DGC.navy:(k<i?'#C9D3E3':'#F1EDE4')}"/><text x="${x+(sw-2)/2}" y="${h-6}" text-anchor="middle" font-size="9.5" fill="${on?DGC.ink:DGC.soft}" font-weight="${on?700:500}">${DG_SHORT[k]}</text>`;
    if(on){ const cx=x+(sw-2)/2; o+=`<circle cx="${cx}" cy="${y-24}" r="8" fill="#C79A3E"/><path d="M${cx-9} ${y-2} q9 -16 18 0 z" fill="#C79A3E"/><text x="${cx}" y="${y-38}" text-anchor="middle" font-size="10" font-weight="800" fill="${DGC.navy}">You are here</text>`; } }
  return dgSvg(340,h,o); }
function dgDiffBars(d){ const x0=30,y0=88,ph=66; let o='';
  [0,50,100].forEach(v=>{ const y=y0-ph*v/100; o+=`<line x1="${x0}" y1="${y}" x2="294" y2="${y}" stroke="${DGC.grid}"/><text x="${x0-5}" y="${y+3}" text-anchor="end" font-size="9" fill="${DGC.soft}">${v}%</text>`; });
  [['E','Easy'],['M','Medium'],['H','Hard']].forEach(([k,lab],i)=>{ const [a,b]=d[k]||[0,0], p=dgPct(a,b), x=x0+22+i*86, bh=ph*p/100;
    o+=`<rect x="${x}" y="${y0-bh}" width="36" height="${bh}" rx="3" fill="${DGC.navy}"/><text x="${x+18}" y="${y0-bh-5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${DGC.ink}">${p}%</text><text x="${x+18}" y="${y0+14}" text-anchor="middle" font-size="10" fill="${DGC.ink}">${lab}</text><text x="${x+18}" y="${y0+26}" text-anchor="middle" font-size="9" fill="${DGC.soft}">${a} of ${b}</text>`; });
  return dgSvg(300,120,o+`<line x1="${x0}" y1="${y0}" x2="294" y2="${y0}" stroke="${DGC.soft}"/>`); }
function dgHist(scores,nq){ const bins=7, step=Math.ceil(nq/bins), x0=26, y0=136, ph=110, w=360; const edges=[...Array(bins)].map((_,i)=>[i*step, i<bins-1?Math.min(nq,(i+1)*step-1):nq]);
  const cnt=edges.map(([a,b])=>scores.filter(s=>s>=a&&s<=b).length), mx=Math.max(1,...cnt), bw=(w-x0-10)/bins; let o=`<line x1="${x0}" y1="${y0}" x2="${w-4}" y2="${y0}" stroke="${DGC.soft}"/>`;
  edges.forEach(([a,b],i)=>{ const x=x0+i*bw, bh=ph*cnt[i]/mx; if(cnt[i]) o+=`<rect x="${x+1}" y="${y0-bh}" width="${bw-2}" height="${bh}" rx="3" fill="${DGC.navy}"/><text x="${x+bw/2}" y="${y0-bh-4}" text-anchor="middle" font-size="10" font-weight="700">${cnt[i]}</text>`; o+=`<text x="${x+bw/2}" y="${y0+13}" text-anchor="middle" font-size="9" fill="${DGC.soft}">${a}–${b}</text>`; });
  return dgSvg(w,170,o+`<text x="${(w+x0)/2}" y="${y0+28}" text-anchor="middle" font-size="9.5" fill="${DGC.soft}">Marks out of ${nq} · bars = number of students</text>`); }
function dgLevels(cnt,n){ const cols=[DGC.bad,DGC.warn,'#5E8F6E',DGC.ok]; let o='', x=4, w=520;
  DG_LV.forEach((lv,k)=>{ const c=cnt[lv]||0; if(!c) return; const sw=(w-8)*c/n; o+=`<rect x="${x}" y="4" width="${Math.max(sw-2,1)}" height="26" rx="3" fill="${cols[k]}"/>${sw>22?`<text x="${x+sw/2-1}" y="21" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${c}</text>`:''}`; x+=sw; });
  DG_LV.forEach((lv,k)=>{ const lx=4+(k%2)*265, ly=44+Math.floor(k/2)*20; o+=`<rect x="${lx}" y="${ly}" width="11" height="11" rx="2" fill="${cols[k]}"/><text x="${lx+16}" y="${ly+10}" font-size="14" fill="${DGC.ink}">${lv}: ${cnt[lv]||0}</text>`; });
  return dgSvg(w,82,o); }
function dgTopicBars(avg){ const it=Object.entries(avg).sort((a,b)=>a[1]-b[1]), rh=22, bx=175, bw=225, h=it.length*rh+24; let o='';
  [50,80].forEach(v=>{ const x=bx+bw*v/100; o+=`<line x1="${x}" y1="4" x2="${x}" y2="${h-18}" stroke="${DGC.grid}" stroke-dasharray="3 3"/><text x="${x}" y="${h-6}" text-anchor="middle" font-size="9" fill="${DGC.soft}">${v}%</text>`; });
  it.forEach(([k,v],i)=>{ const y=6+i*rh, col=v>=80?DGC.ok:v>=50?DGC.warn:DGC.bad; o+=`<text x="170" y="${y+13}" text-anchor="end" font-size="10">${dgEsc(k)}</text><rect x="${bx}" y="${y+3}" width="${Math.max(bw*v/100,2)}" height="13" rx="3" fill="${col}"/><text x="${bx+bw*v/100+5}" y="${y+13}" font-size="10" font-weight="700">${v}%</text>`; });
  return dgSvg(440,h,o); }
function dgQBars(p){ const n=p.length, w=900, x0=30, y0=134, ph=104, bw=(w-x0-6)/n; let o='';
  [0,50,100].forEach(v=>{ const y=y0-ph*v/100; o+=`<line x1="${x0}" y1="${y}" x2="${w}" y2="${y}" stroke="${DGC.grid}"/><text x="${x0-4}" y="${y+3}" text-anchor="end" font-size="9" fill="${DGC.soft}">${v}%</text>`; });
  p.forEach((v,i)=>{ const x=x0+i*bw, bh=ph*v/100; o+=`<rect x="${x+1.5}" y="${y0-bh}" width="${bw-3}" height="${bh}" rx="2" fill="${v<40?DGC.bad:DGC.navy}"/><text x="${x+bw/2}" y="${y0+12}" text-anchor="middle" font-size="8.5" fill="${DGC.soft}">${i+1}</text>`; });
  const y=y0-ph*.4; o+=`<line x1="${x0}" y1="${y}" x2="${w}" y2="${y}" stroke="${DGC.bad}" stroke-dasharray="5 3"/><line x1="${w-250}" y1="6" x2="${w-226}" y2="6" stroke="${DGC.bad}" stroke-dasharray="5 3"/><text x="${w-220}" y="9" font-size="9.5" fill="${DGC.bad}" font-weight="700">40% line: below it, re-teach to everyone</text>`;
  return dgSvg(w,170,o+`<text x="${(w+x0)/2}" y="${y0+26}" text-anchor="middle" font-size="9.5" fill="${DGC.soft}">Question number (as printed) · red = fewer than 40% right</text>`); }

/* ---------- report maths (same rules as the server and the printed reports) ---------- */
function dgAgg(res,key){ const d={}; res.forEach(r=>{ const k=r[key]; d[k]=d[k]||[0,0]; d[k][1]++; if(r.ok) d[k][0]++; }); return d; }
/* ---------- v2 report parts: skill map, comparison, progress, programs ---------- */
function dgStarN(p){ return p>=80?3:p>=50?2:p>0?1:0; }
function dgStarsTxt(n){ return '<span class="dgst" aria-label="'+n+' of 3 stars">'+'★'.repeat(n)+'<i>'+'★'.repeat(3-n)+'</i></span>'; }
function dgSkillMap(rep){ const m=rep.meta, strand=dgAgg(rep.results,'strand');
  return `<div class="dgmap">${m.strands.filter(s=>strand[s]).map(s=>{ const p=dgPct(...strand[s]), n=dgStarN(p), [nm,fg,bg]=dgBand(p); return `<div class="dgtile" style="border-color:${bg}"><b>${dgEsc(s)}</b>${dgStarsTxt(n)}<span style="color:${fg}">${nm} · ${strand[s][0]}/${strand[s][1]}</span></div>`; }).join('')}</div>`; }
function dgPeersHTML(rep,parent){ const pe=rep.peers, nm=dgEsc(rep.name);
  if(rep.points==null) return '';
  const head=`<div style="display:flex;justify-content:space-between;align-items:baseline"><span class="dgsoft">Sopaan points</span><span class="dgbig">${rep.points}<small>/100</small></span></div><div class="dgsoft" style="font-size:12px">Harder questions earn more points, so points are fair even though every child gets a different paper.</div>`;
  if(!pe) return `<div class="dgbox">${head}<p class="dgsoft" style="margin:8px 0 0">A comparison with other children appears here once enough children have taken this test.</p></div>`;
  const mx=Math.max(...pe.bands,1), yb=Math.min(4,Math.floor(rep.points/20)), W=300, bw=52;
  const bars=pe.bands.map((v,i)=>{ const h=Math.round(70*v/mx), x=10+i*(bw+6), on=i===yb; return `<rect x="${x}" y="${84-h}" width="${bw}" height="${Math.max(h,2)}" rx="4" fill="${on?DGC.navy:'#CFD7E6'}"/><text x="${x+bw/2}" y="100" text-anchor="middle" font-size="10" fill="${DGC.soft}">${i*20}–${i===4?100:i*20+19}</text>${on?`<text x="${x+bw/2}" y="${78-h}" text-anchor="middle" font-size="11" font-weight="800" fill="${DGC.navy}">${parent?nm:'You'}</text>`:''}`; }).join('');
  const mode=pe.bands.indexOf(Math.max(...pe.bands)), who=parent?nm:'you';
  const line=pe.pct>=50?`${parent?nm+' scored':'You scored'} higher than about <b>${pe.pct}%</b> of the ${pe.n} children who took this test online.`
    :pe.pct>=25&&parent?`${nm} scored higher than about <b>${pe.pct}%</b> of the ${pe.n} children who took this test online. The plan below shows the quickest gains.`
    :`${pe.n} children have taken this test online; most scored ${mode*20}–${mode===4?100:mode*20+19} points. ${parent?'The plan below shows where '+nm+' can gain the most points quickly.':'Every step you practise moves you up!'}`;
  return `<div class="dgbox">${head}<p style="margin:8px 0 4px">${line}</p>${dgSvg(W,106,bars)}<div class="dgsoft" style="font-size:12px">Children who took this test, grouped by points (the dark bar is ${who}).</div></div>`; }
function dgProgressHTML(rep,parent){ const pv=(rep.prev||[]); if(!pv.length) return '';
  const all=pv.concat([{on:rep.on,points:rep.points,level:rep.level,strands:dgAgg(rep.results,'strand'),score:rep.results.filter(r=>r.ok).length,total:rep.results.length}]);
  const W=420, H=130, x0=34, bw=Math.min(60,(W-x0-10)/all.length-10); let o=`<line x1="${x0}" y1="104" x2="${W-6}" y2="104" stroke="#bbb"/>`;
  all.forEach((a,i)=>{ const x=x0+i*(bw+10)+5, h=Math.round(84*(a.points||0)/100), last=i===all.length-1; o+=`<rect x="${x}" y="${104-h}" width="${bw}" height="${Math.max(2,h)}" rx="4" fill="${last?DGC.navy:'#B8C4DA'}"/><text x="${x+bw/2}" y="${98-h}" text-anchor="middle" font-size="11" font-weight="700" fill="${DGC.ink}">${a.points}</text><text x="${x+bw/2}" y="118" text-anchor="middle" font-size="10" fill="${DGC.soft}">${a.on?new Date(a.on).toLocaleDateString(undefined,{day:'numeric',month:'short'}):''}</text>`; });
  const before=pv[pv.length-1], now=all[all.length-1], ks=rep.meta.strands.filter(k=>now.strands[k]&&before.strands[k]);
  const rows=ks.map(k=>{ const a=dgPct(...before.strands[k]), b=dgPct(...now.strands[k]), d=b-a; return `<tr><td>${dgEsc(k)}</td><td>${a}%</td><td>${b}%</td><td style="font-weight:800;color:${d>=10?DGC.ok:d<=-10?DGC.bad:DGC.soft}">${d>=10?'▲ up':d<=-10?'▼ down':'● steady'}</td></tr>`; }).join('');
  const up=ks.filter(k=>dgPct(...now.strands[k])-dgPct(...before.strands[k])>=10), dp=(now.points||0)-(before.points||0);
  return `<h4>${parent?'Progress since the last test':'My progress'}</h4><div class="dg2"><div class="dgbox">${dgSvg(W,H,o)}<div class="dgsoft">Sopaan points on each attempt of this test</div></div>
   <div class="dgbox"><p style="margin:0 0 6px">${dp>0?`<b>Up ${dp} points</b> since ${new Date(before.on).toLocaleDateString()}.`:dp<0?`${dp} points since ${new Date(before.on).toLocaleDateString()}. A dip is normal; each paper is different.`:'The same points as last time.'} ${up.length?'Biggest gains: '+up.map(dgEsc).join(', ')+'.':''}</p><table class="dgrt"><tr><td><b>Topic</b></td><td><b>Before</b></td><td><b>Now</b></td><td></td></tr>${rows}</table></div></div>`; }
function dgProgramsHTML(rep,parent){ const P=rep.meta.programs||{}, strand=dgAgg(rep.results,'strand'); if(!P.catchup&&!P.ahead) return '';
  const weak=rep.meta.strands.filter(k=>strand[k]&&dgPct(...strand[k])<60), good=/At|Above/.test(rep.level), pick=[], why={};
  weak.forEach(k=>{ const id=(P.strand||{})[k]; if(id){ if(!pick.includes(id)) pick.push(id); (why[id]=why[id]||[]).push(k); } });
  (good?(P.ahead||[]):(P.catchup||[])).forEach(id=>{ if(!pick.includes(id)) pick.push(id); });
  if(good) (P.ahead||[]).slice(0,1).forEach(id=>{ if(!why[id]) why[id]=['next']; });
  const cat=(typeof catalog!=='undefined'&&catalog)||[], card=id=>{ const p=cat.find(x=>x.id===id); if(!p) return ''; const pr=typeof priceOf==='function'?priceOf(p):0, w=why[id];
    const reason=w&&w[0]!=='next'?'Builds '+w.map(dgEsc).join(', ')+' step by step.':good?(dgSat(rep.meta)||dgJee(rep.meta)?'Full-length tests at your level, against the clock.':'Ready for the next class: keeps the momentum going.'):dgSat(rep.meta)?'Builds the SAT skills step by step, with short daily sheets.':dgJee(rep.meta)?'Builds the JEE Main basics chapter by chapter, with worked solutions.':'Fills the gaps from the class before, with short daily sheets.';
    return `<div class="dgprog2"><b>${dgEsc(p.name)}</b><span>${reason}</span><div class="dgbtns">${!token&&p.demo?`<button type="button" class="btn ghost sm" data-sample="${dgEsc(p.demo)}">Try a free sheet</button>`:''}${!token&&pr?`<button type="button" class="btn sm" data-buy="${dgEsc(p.id)}">Add to cart · ${typeof money==='function'?money(pr,CUR):pr}</button>`:''}</div></div>`; };
  const cards=pick.slice(0,3).map(card).filter(Boolean).join(''); if(!cards) return '';
  return `<h4>${parent?'Recommended Sopaan practice':'Sopaan programs for my next steps'}</h4><div class="dg3">${cards}</div>`; }
function dgStudent(rep){
  const m=rep.meta, res=rep.results, raw=res.filter(r=>r.ok).length, strand=dgAgg(res,'strand'), skill=dgAgg(res,'skill'), diff=dgAgg(res,'diff');
  const strands=m.strands.filter(s=>strand[s]), lvl=rep.level, col=/At|Above/.test(lvl)?DGC.ok:/Approaching/.test(lvl)?'#8A661F':'#8A3B1F';
  const sub={'Above expected level':'Ready for challenge work','At expected level':'Secure in most '+m.learning+' ideas','Approaching expected level':'Basics in place; some ideas need more practice','Needs support':'Some '+m.learning+' basics need re-teaching'}[lvl];
  const stars=strands.filter(s=>dgPct(...strand[s])>=80), weak=strands.filter(s=>dgPct(...strand[s])<50), dev=strands.filter(s=>{const p=dgPct(...strand[s]); return p>=50&&p<80;});
  const row=(label,[a,b])=>{ const p=dgPct(a,b), [nm,fg,bg]=dgBand(p); return `<tr><td>${dgEsc(label)}</td><td style="width:30%"><div class="dgbar0"><div style="width:${p}%;background:${fg}"></div></div></td><td>${a}/${b}</td><td><span class="dgtag" style="background:${bg};color:${fg}">${nm}</span></td></tr>`; };
  const seen={}, miss=res.filter(r=>!r.ok&&r.miss&&!seen[r.miss]&&(seen[r.miss]=1)).slice(0,4);
  const good=raw>=.8*res.length, SK=dgSkMap(m), plan=dgPlan(m,skill,strand);
  return `<div class="dgrep"><div class="dgrh"><div><span class="dgcrest">S</span> <b>Sopaan Hub</b> · Diagnostic report</div><div class="dgclsb">${dgClB(m)}</div></div>
   <h2>${good?'Brilliant work':'Well done'}, ${dgEsc(rep.name)}!</h2><div class="dgsoft">${dgEsc(m.title)} · ${dgEsc(m.test)} · checks ${dgEsc(m.learning)} learning${rep.on?' · '+new Date(rep.on).toLocaleDateString():''}${rep.group?' · '+dgEsc(rep.group):''}</div>
   <div class="dg2"><div class="dgbox"><div class="dgsoft">Where you are on the Sopaan staircase</div><div class="dglvl" style="color:${col}">${lvl}</div><div>${sub}</div>${dgStair(lvl)}
     <div class="dgsoft">Your stars</div><div class="dgstars">${stars.map(s=>`<span>★ ${dgEsc(s)}</span>`).join('')||'<i class="dgsoft">Your first star is close!</i>'}</div></div>
    <div class="dgbox"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="dgsoft">Questions right</span><span class="dgbig">${raw}<small>/${res.length}</small></span></div><div class="dgsoft">How you did on easy, medium and hard questions</div>${dgDiffBars(diff)}<div class="dgsoft" style="font-size:12px">This shows what you know today, not how clever you are. Practise and you will grow!</div></div></div>
   ${rep.points!=null?`<h4>My skill map</h4>${dgSkillMap(rep)}<div class="dg2">${dgPeersHTML(rep,false)}</div>${dgProgressHTML(rep,false)}`:''}
   <div class="dg2"><div><h4>My skills</h4><table class="dgrt">${Object.keys(SK).filter(k=>skill[k]).map(k=>row(SK[k].n,skill[k])).join('')}</table></div><div><h4>My topics</h4><table class="dgrt">${strands.map(s=>row(s,strand[s])).join('')}</table></div></div>
   <h4 class="dgpb">My skills explained</h4><div class="dgskx">${Object.keys(SK).filter(k=>skill[k]).map(k=>{ const t=SK[k], p=dgPct(...skill[k]), [nm,fg,bg]=dgBand(p), qn=res.filter(r=>r.skill===k).map(r=>`<span class="${r.ok?'g':r.blank?'n':'r'}">${r.n}</span>`).join('');
     return `<div class="dgsk"><div class="dgskh"><b>${dgEsc(t.n)}</b><span class="dgtag" style="background:${bg};color:${fg}">${nm} · ${p}%</span></div>${t.d?`<div>${dgEsc(t.d)}</div>`:''}<div class="dgqg dgqs">${qn}</div>${p<80&&t.signs?`<div class="dgsoft"><b>What this usually means:</b> ${dgEsc(t.signs)}</div>`:''}${p<80&&t.why?`<div class="dgsoft"><b>Why it matters:</b> ${dgEsc(t.why)}</div>`:''}</div>`; }).join('')}</div>
   ${dgThinkHTML(rep,false)}
   <h4>Things to look at again</h4><ul>${miss.map(r=>`<li>${dgEsc(r.miss)} <span class="dgsoft">(question ${r.n})</span></li>`).join('')||'<li>No common mistakes found. Great work!</li>'}</ul>
   <h4 class="dgpb">My 4-week plan</h4>${dgPlanHTML(plan)}${dgProgramsHTML(rep,false)}
   <h4 class="dgpb">Question by question <span class="dgsoft" style="font-weight:400">· ✓ right · ✗ wrong · – not answered</span></h4>
   <div style="overflow-x:auto"><table class="dgrt dgqt"><tr><td><b>Q</b></td><td><b>Topic</b></td><td><b>Skill</b></td><td><b>Level</b></td><td><b>Result</b></td><td><b>What it shows</b></td></tr>${res.map(r=>`<tr class="${r.ok?'g':r.blank?'n':'r'}"><td>${r.n}</td><td>${dgEsc(r.strand)}</td><td>${dgEsc(dgSkName(m,r.skill))}</td><td>${DG_DF[r.diff]||''}</td><td style="text-align:center;font-weight:800">${r.ok?'✓':r.blank?'–':'✗'}</td><td>${r.ok?'Secure on this idea.':r.blank?'Not answered. Try every question: there is no negative marking.':(r.miss?'<b>Likely mistake:</b> '+dgEsc(r.miss):'Review this idea with the topic\'s theory notes.')}</td></tr>`).join('')}</table></div></div>`;
}
function dgClass(c){
  const m=c.meta, S=c.students, N=S.length; if(!N) return '<p>No results yet.</p>';
  const nq=S[0].results.length, strands=m.strands, st=S.map(s=>({name:s.name,id:s.id,level:s.level,raw:s.results.filter(r=>r.ok).length,strand:dgAgg(s.results,'strand'),skill:dgAgg(s.results,'skill'),res:s.results}));
  const avg={}; strands.forEach(k=>{ const v=st.filter(s=>s.strand[k]); if(v.length) avg[k]=Math.round(v.reduce((a,s)=>a+dgPct(...s.strand[k]),0)/v.length); });
  const cell=p=>{ const [,fg,bg]=dgBand(p); return `<td style="background:${bg};color:${fg};font-weight:700">${p}</td>`; };
  const lvCnt={}; st.forEach(s=>lvCnt[s.level]=(lvCnt[s.level]||0)+1);
  const heat=`<table class="dgheat"><tr><th>Student</th><th>Score</th><th>Level</th>${strands.filter(k=>avg[k]!=null).map(k=>`<th>${dgEsc(k)}</th>`).join('')}</tr>${st.slice().sort((a,b)=>b.raw-a.raw).map(s=>`<tr><td class="nm"><a href="#" data-dg="srep" data-id="${dgEsc(s.id)}">${dgEsc(s.name)}</a></td><td>${s.raw}/${nq}</td><td style="font-size:11px">${dgEsc(s.level)}</td>${strands.filter(k=>avg[k]!=null).map(k=>s.strand[k]?cell(dgPct(...s.strand[k])):'<td>–</td>').join('')}</tr>`).join('')}<tr><td class="nm">Class average</td><td></td><td></td>${strands.filter(k=>avg[k]!=null).map(k=>cell(avg[k])).join('')}</tr></table>`;
  const mc={}; st.forEach(s=>{ const seen={}; s.res.forEach(r=>{ if(!r.ok&&r.miss&&!seen[r.miss]){ seen[r.miss]=1; const k='Q'+r.n+'|'+r.miss; (mc[k]=mc[k]||[]).push(s.name); } }); });
  const mrows=Object.entries(mc).sort((a,b)=>b[1].length-a[1].length).slice(0,8).map(([k,v])=>{ const [q,t]=k.split('|'); return `<tr><td>${q}</td><td>${dgEsc(t)}</td><td style="text-align:center;font-weight:800">${v.length}</td><td style="font-size:12px">${dgEsc(v.join(', '))}</td></tr>`; }).join('');
  const groups={}; st.forEach(s=>strands.forEach(k=>{ if(s.strand[k]&&dgPct(...s.strand[k])<50) (groups[k]=groups[k]||[]).push(s.name); }));
  const sgroups={}; st.forEach(s=>Object.keys(s.skill).forEach(k=>{ if(dgPct(...s.skill[k])<50) (sgroups[k]=sgroups[k]||[]).push(s.name); }));
  const sgrows=Object.entries(sgroups).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>{ const t=dgSkMap(m)[k]||{}; return `<tr><td><b>${dgEsc(dgSkName(m,k))}</b>${t.tips?`<div class="dgsoft" style="font-size:12px">Re-teach idea: ${dgEsc(t.tips[0])}</div>`:''}</td><td style="text-align:center">${v.length}</td><td style="font-size:12px">${dgEsc(v.join(', '))}</td></tr>`; }).join('');
  const grows=Object.entries(groups).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>`<tr><td><b>${dgEsc(k)}</b></td><td style="text-align:center">${v.length}</td><td style="font-size:12px">${dgEsc(v.join(', '))}</td></tr>`).join('');
  const skavg=Object.keys(dgSkMap(m)).filter(k=>st.some(s=>s.skill[k])).map(k=>{ const v=Math.round(st.reduce((a,s)=>a+dgPct(...(s.skill[k]||[0,0])),0)/N); const [,fg]=dgBand(v); return `<tr><td>${dgEsc(dgSkName(m,k))}</td><td style="width:45%"><div class="dgbar0"><div style="width:${v}%;background:${fg}"></div></div></td><td>${v}%</td></tr>`; }).join('');
  // question analysis only makes sense when everyone had the same paper in the same order (paper mode)
  const same=st.every(s=>s.res.length===nq), qp=same?[...Array(nq)].map((_,i)=>dgPct(st.filter(s=>s.res[i]&&s.res[i].ok).length,N)):[];
  const flagged=qp.map((p,i)=>p<40?`Q${i+1} (${p}% right)`:null).filter(Boolean);
  return `<div class="dgrep"><div class="dgrh"><div><span class="dgcrest">S</span> <b>Sopaan Hub</b> · Class report · teachers only</div><div class="dgclsb">${dgClB(m)}</div></div>
   <h2>${dgEsc(DG.clsName||'')} · ${dgEsc(m.title)} · ${dgEsc(m.test)}</h2><div class="dgsoft">${N} students · checks ${dgEsc(m.learning)} learning · green 80%+, amber 50–79%, red below 50%</div>
   <div class="dg3"><div class="dgbox"><h4>How the class did</h4>${dgHist(st.map(s=>s.raw),nq)}</div><div class="dgbox"><h4>Levels in the class</h4>${dgLevels(lvCnt,N)}<div class="dgsoft">Average score ${(st.reduce((a,s)=>a+s.raw,0)/N).toFixed(1)} / ${nq}</div></div><div class="dgbox"><h4>Topics, weakest first</h4>${dgTopicBars(avg)}</div></div>
   <div class="dg2"><div><h4>Class skills</h4><table class="dgrt">${skavg}</table></div><div><h4>Re-teach groups (below 50% in a topic)</h4><table class="dgrt">${grows||'<tr><td>No topic below 50% for any student.</td></tr>'}</table></div></div>
   <h4>Skill groups (below 50% in a skill) and how to re-teach</h4><table class="dgrt">${sgrows||'<tr><td>No skill below 50% for any student.</td></tr>'}</table>
   <h4 class="dgpb">Students by topic <span class="dgsoft" style="font-weight:400">· click a name for that student's report</span></h4><div style="overflow-x:auto">${heat}</div>
   <h4 class="dgpb">Most common misconceptions</h4><table class="dgrt"><tr><td><b>Q</b></td><td><b>What the wrong answer shows</b></td><td><b>Students</b></td><td><b>Who</b></td></tr>${mrows||'<tr><td colspan="4">None yet.</td></tr>'}</table>
   ${qp.length?`<h4>Question analysis</h4>${dgQBars(qp)}<p style="font-size:13px">${flagged.length?'<b>Re-teach to everyone:</b> '+flagged.join('; ')+'. Look up the most common wrong option in the marking scheme to see the misconception.':'No question fell below 40%.'}</p>`:'<p class="dgsoft">Online tests are adaptive, so each child saw different questions: use the topic and misconception tables above.</p>'}</div>`;
}

/* ---------- parent summary (one page, plain language) ---------- */
function dgParent(rep){
  const m=rep.meta, res=rep.results, raw=res.filter(r=>r.ok).length, strand=dgAgg(res,'strand');
  const st=m.strands.filter(k=>strand[k]).map(k=>[k,dgPct(...strand[k])]).sort((a,b)=>b[1]-a[1]);
  const good=st.filter(x=>x[1]>=50).slice(0,3), work=st.slice().reverse().filter(x=>x[1]<80).slice(0,3);
  const nm=dgEsc(rep.name), lvl=rep.level, skp=dgAgg(res,'skill'), SKp=dgSkMap(m), planp=dgPlan(m,skp,strand);
  const say={'Above expected level':`${nm} is working above the level expected for ${dgEsc(m.learning)} and is ready for more challenging work.`,
    'At expected level':`${nm} has a secure grasp of most ${dgEsc(m.learning)} ideas, with a few areas to strengthen.`,
    'Approaching expected level':`${nm} has the basics in place. Some ${dgEsc(m.learning)} ideas need more practice before new topics build on them.`,
    'Needs support':`${nm} would benefit from going back over some ${dgEsc(m.learning)} basics, step by step. With the right practice, children catch up quickly.`}[lvl];
  const seen={}, miss=res.filter(r=>!r.ok&&r.miss&&!seen[r.miss]&&(seen[r.miss]=1)).slice(0,2);
  const book='https://brainmind2047.github.io/Sopaan-Hub/?src=diagnostic-parent#enquire';
  return `<div class="dgrep dgpar"><div class="dgrh"><div><span class="dgcrest">S</span> <b>Sopaan Hub</b> · Parent summary</div><div class="dgclsb">${dgClB(m)}</div></div>
   <h2>${nm}'s ${dgEsc(m.title)} check-up</h2><div class="dgsoft">${dgEsc(m.test)} · checks ${dgEsc(m.learning)} learning${rep.on?' · '+new Date(rep.on).toLocaleDateString():''}</div>
   <div class="dg2"><div class="dgbox"><div class="dgsoft">Where ${nm} is now</div>${dgStair(lvl)}<p style="margin:6px 0 0">${say}</p></div>
    <div class="dgbox"><div class="dgsoft">Score</div><div class="dgbig">${raw}<small>/${res.length}</small></div><p class="dgsoft" style="margin:6px 0 0">A diagnostic test shows what a child understands today. It is not a rank or a pass/fail mark.</p></div></div>
   ${rep.points!=null?`<h4>Skill map</h4>${dgSkillMap(rep)}<div class="dg2">${dgPeersHTML(rep,true)}</div>${dgProgressHTML(rep,true)}`:''}
   <div class="dg2"><div><h4>What ${nm} does well</h4><ul>${good.map(([k,p])=>`<li><b>${dgEsc(k)}</b> (${p}%)</li>`).join('')||'<li>Every child has strengths; the next steps below will build them.</li>'}</ul></div>
    <div><h4>What to practise next</h4><ul>${work.map(([k,p])=>`<li><b>${dgEsc(k)}</b> (${p}%): ${dgEsc((m.next||{})[k]||'Practise the Sopaan sheets for this topic.')}</li>`).join('')||'<li>Keep going with challenge work.</li>'}</ul></div></div>
   <h4>Skills at a glance</h4><table class="dgrt">${Object.keys(SKp).filter(k=>skp[k]).map(k=>{ const p=dgPct(...skp[k]), [nm,fg,bg]=dgBand(p); return `<tr><td><b>${dgEsc(SKp[k].n)}</b>${SKp[k].d?`<div class="dgsoft" style="font-size:12px">${dgEsc(SKp[k].d)}</div>`:''}</td><td style="width:26%"><div class="dgbar0"><div style="width:${p}%;background:${fg}"></div></div></td><td><span class="dgtag" style="background:${bg};color:${fg}">${nm}</span></td></tr>`; }).join('')}</table>
   ${dgThinkHTML(rep,true)}
   <h4>${nm}'s 4-week plan</h4>${dgPlanHTML(planp)}${dgProgramsHTML(rep,true)}
   ${miss.length?`<h4>Ideas to clear up</h4><ul>${miss.map(r=>`<li>${dgEsc(r.miss)}</li>`).join('')}</ul>`:''}
   <h4>How you can help at home</h4><ul><li>Spend 15 minutes a day on the plan above, little and often.</li>${(planp.skills||[]).map(k=>SKp[k]&&SKp[k].home?`<li>${dgEsc(SKp[k].home)}</li>`:'').join('')}<li>Ask ${nm} to explain how they solved a question; explaining builds understanding.</li><li>Praise effort and strategies, not just right answers.</li></ul>
   <div class="dgcta"><div><b>Want a personal plan?</b><br>Book a free 30-minute class with a Sopaan teacher. We will go through this report with you and plan the next steps.</div><a class="btn" href="${book}" target="_blank" rel="noopener">Book a free class</a></div></div>`;
}
/* ---------- class report cover page ---------- */
function dgSchool(){ try{ return JSON.parse(localStorage.getItem('sopaan-diag-school')||'{}'); }catch(e){ return {}; } }
function dgCover(c){
  const sc=dgSchool(), m=c.meta;
  return `<div class="dgcover"><div class="dgcvtop">${sc.logo?`<img src="${sc.logo}" alt="School logo">`:'<span class="dgcrest" style="width:56px;height:56px;font-size:28px">S</span>'}<div><div class="dgsoft">${sc.school?'':'Add your school name below'}</div><h1>${dgEsc(sc.school||'Your school')}</h1></div></div>
   <div class="dgcvmid"><div class="dgsoft" style="letter-spacing:2px;text-transform:uppercase">Diagnostic test report</div><h2>${dgEsc(m.title)} · Class ${m.cls}</h2>
   <p>${dgEsc(DG.clsName||'')} · ${c.students.length} students · checks ${dgEsc(m.learning)} learning<br>${new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}${sc.teacher?' · Prepared by '+dgEsc(sc.teacher):''}</p></div>
   <div class="dgcvfoot">Sopaan Hub · Brain &amp; Mind Academy · Paper ${dgEsc(m.test)}-A</div></div>
   <div class="dgcvedit"><b>Cover page</b> <input class="f" id="dgsch" placeholder="School name" value="${dgEsc(sc.school||'')}"> <input class="f" id="dgtch" placeholder="Teacher's name" value="${dgEsc(sc.teacher||'')}"> <label class="btn ghost sm" style="cursor:pointer">Add logo<input type="file" id="dglogo" accept="image/*" style="display:none"></label> <button class="btn sm" type="button" data-dg="savecover">Save</button></div>`;
}
function dgPaper(){
  const opts=(DG.list||[]).map(t=>(t.forms||['A']).map(f=>`<option value="${t.test}-${f}">${t.test}-${f} · Class ${t.cls} ${dgEsc(t.title)}</option>`).join('')).join('');
  return `<div class="dgwrap" style="max-width:760px"><div class="dgcard"><h2 style="margin-top:0">Upload paper answers</h2>
   <p>Choose the paper code printed on the booklet cover, name the class, then add one line per student: <b>name, then the answers in order</b>. Use - for a question left blank. You can paste from a spreadsheet (name in column A, answers in column B), or upload a CSV file.</p>
   <label class="l" for="dgform">Paper code</label><select class="f" id="dgform">${opts}</select>
   <label class="l" for="dggrp">Class / group name</label><input class="f" id="dggrp" maxlength="40" placeholder="e.g. 4 Rose, 2026">
   <label class="l" for="dgrows">Students and answers</label><textarea class="f" id="dgrows" rows="10" placeholder="Aarav, BDADCAB...\nDiya, BDCDCADB..." style="font-family:ui-monospace,monospace"></textarea>
   <label class="l" for="dgcsv">…or upload a CSV file</label><input class="f" id="dgcsv" type="file" accept=".csv,.txt">
   <div id="dgchk" class="dgsoft" style="margin-top:8px"></div>${DG.err?`<div class="dgerr">${dgEsc(DG.err)}</div>`:''}
   <button class="btn" type="button" data-dg="paperGo" ${DG.busy?'disabled':''}>${DG.busy?'Making reports…':'Make the reports'}</button></div></div>`;
}
function dgParseRows(txt){ return txt.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>{ const m=l.split(/\t|,|;/); const name=(m.shift()||'').trim(); const ans=m.join('').toUpperCase().replace(/[^ABCD\-]/g,''); return {name,ans}; }).filter(r=>r.name&&!/^name$/i.test(r.name)); }

function dgRender(){
  const ov=document.getElementById('diagov'); if(!ov) return;
  let body='';
  if(DG.view==='home') body=dgHome();
  else if(DG.view==='start') body=dgStart();
  else if(DG.view==='play') body=dgPlay();
  else if(DG.view==='badge') body=dgBadge();
  else if(DG.view==='rep') body=`<div class="dgwrap"><div class="dgact"><div class="dgtabs"><button type="button" class="${DG.repMode==='parent'?'':'on'}" data-dg="mode" data-m="student">Student report</button><button type="button" class="${DG.repMode==='parent'?'on':''}" data-dg="mode" data-m="parent">Parent summary</button></div><span style="flex:1"></span>${DG.fromCls?'<button class="btn ghost" type="button" data-dg="backcls">← Class report</button>':''}${DG.rep&&DG.rep.id!=='sample'&&!DG.fromCls?`<a class="btn ghost" href="${dgWa(DG.rep)}" target="_blank" rel="noopener">Share on WhatsApp</a>`:''}${DG.rep&&DG.rep.id==='sample'?'':dgPdfOk()?'<button class="btn" type="button" data-dg="print">Save as PDF / print</button>':`<button class="btn" type="button" data-dg="buypdf">${dgLock}Report as PDF${dgPackPrice()?' · '+dgPackPrice():''}</button>`}</div>${DG.rep&&DG.rep.id==='sample'?'<div class="dgsmp"><b>This is a sample report.</b> Asha is an invented student. Your child’s report is made from their own answers. <button type="button" class="btn sm" data-dg="home">Take the free test</button></div>':''}${DG.rep?(DG.repMode==='parent'?dgParent(DG.rep):dgStudent(DG.rep)):'<p>Loading report…</p>'}</div>`;
  if(DG.view==='rep'&&dgLocked(DG.rep)) body=`<div class="dgwrap">${dgLite(DG.rep)}</div>`;
  else if(DG.view==='cls') body=`<div class="dgwrap"><div class="dgact"><button class="btn" type="button" data-dg="print">Save as PDF / print</button></div>${DG.cls?dgCover(DG.cls)+dgClass(DG.cls):'<p>Loading class report…</p>'}</div>`;
  else if(DG.view==='paper') body=dgPaper();
  ov.innerHTML=`<div class="dgov">${dgTop(DG.view==='play'&&DG.test?(dgSat(DG.test)||dgJee(DG.test)?'':'Class '+DG.test.cls+' ')+DG.test.title:'')}${body}</div>`;
  if(DG.view==='play'&&DG.q){ ov.querySelectorAll('[data-hot]').forEach(g=>{ g.classList.toggle('on',Number(g.dataset.hot)===DG.tapI); g.setAttribute('aria-pressed',Number(g.dataset.hot)===DG.tapI); });
    const ni=document.getElementById('dgnum'); if(ni){ ni.oninput=()=>{ DG.num=ni.value.replace(/[^\d.,\-−\/ ]/g,''); if(ni.value!==DG.num) ni.value=DG.num; const nb=document.getElementById('dgnext'); if(nb) nb.disabled=DG.busy||!dgReady(); };
      ni.onkeydown=e=>{ if(e.key==='Enter'&&dgReady()){ e.preventDefault(); dgSend(dgAnswer()); } }; if(!DG.busy&&DG.focusNum!==DG.q.n){ DG.focusNum=DG.q.n; setTimeout(()=>{ try{ ni.focus({preventScroll:true}); }catch(e){} },30); } } }
  if(DG.view==='paper'){ const f=document.getElementById('dgcsv'), ta=document.getElementById('dgrows'), chk=document.getElementById('dgchk');
    const upd=()=>{ const rows=dgParseRows(ta.value), t=(DG.list||[]).find(x=>(document.getElementById('dgform').value||'').startsWith(x.test+'-')), L=t?t.length:0;
      chk.textContent=rows.length?`${rows.length} students found. `+rows.filter(r=>L&&r.ans.length!==L).map(r=>`${r.name} has ${r.ans.length} answers (expected ${L})`).join('; '):''; };
    ta.oninput=upd; document.getElementById('dgform').onchange=upd;
    if(f) f.onchange=()=>{ const r=new FileReader(); r.onload=()=>{ ta.value=String(r.result||''); upd(); }; if(f.files[0]) r.readAsText(f.files[0]); }; }
}
function dgTick(){ const el=document.getElementById('dgclock'); if(!el||DG.view!=='play') return; const left=Math.max(0,DG.deadline-Date.now()); el.textContent='⏱ '+Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0'); el.className=left<300000?'dglow':''; if(left<=0){ clearInterval(DG.timer); dgSend(DG.picked||'',true); } }
/* The report, with earlier attempts of the same test on this device for the progress section. */
function dgFetchRep(m){ const me=(DG.mine||[]).find(x=>x.id===m.id)||m, prev=(DG.mine||[]).filter(x=>x.id!==m.id&&(x.test&&me.test?x.test===me.test:(x.title===me.title&&String(x.cls)===String(me.cls)))&&String(x.name||'').toLowerCase()===String(me.name||'').toLowerCase()).slice(-5).map(x=>({id:x.id,secret:x.secret}));
  return api('diagReport',{id:m.id,secret:m.secret,prev}); }
async function dgSend(ans,timeUp){
  if(DG.busy) return; DG.busy=true; DG.err=''; const xn=DG.q.n, xc=ans?DG.sure:'', xt=Date.now()-(DG.qt||Date.now()); dgRender();
  const j=await api('diagNext',{id:DG.att.id,secret:DG.att.secret,n:DG.q.n,ans,timeUp:!!timeUp}); DG.busy=false;
  if(!j.ok){ DG.err=j.msg||'Could not save. Check your internet and press Next again.'; dgRender(); return; }
  dgxAdd(DG.att.id,xn,xc,xt);
  if(j.done){ dgSnd('win'); clearInterval(DG.timer); DG.rep=null; DG.fromCls=false; DG.repMode='student'; DG.cheer='';
    DG.badge={name:DG.name,cls:DG.test.cls,title:DG.test.title,date:new Date().toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}),level:''}; DG.view='badge'; dgRender();
    const r=await dgFetchRep(DG.att); DG.rep=r.ok?r:null; if(!r.ok){ DG.err=r.msg; DG.view='rep'; } else DG.badge.level=r.level; dgRender(); return; }
  DG.hist=(DG.hist||[]).concat([ans?'a':'s']); DG.savedAt=Date.now(); setTimeout(()=>{ if(DG.view==='play'){ DG.cheer=''; dgRender(); } },1900);
  const tot=j.q.total, k=[1,2,3].find(k=>j.q.n-1===Math.round((tot-1)*k/4)); DG.cheer=k?(dgYoung()?['🌳 You reached the Mango grove! Keep climbing.','🌉 Half way! You crossed the River bridge.','🏔 Windy ridge! The summit is close.'][k-1]:['A quarter done. Steady and careful!','Half way there. Keep going!','Three quarters done. Nearly at the top!'][k-1]):'';
  dgSetQ(j.q); dgRender(); const ov=document.getElementById('diagov'); if(ov) ov.scrollTop=0;
}
document.addEventListener('click',async e=>{
  const open=e.target.closest('[data-diag]'); if(open){ e.preventDefault(); diagOpen(open.getAttribute('data-diag')||''); return; }
  if(e.target.closest('#diagov [data-buy],#diagov [data-sample]')){ diagClose(); return; }
  const hh=e.target.closest('#diagov [data-hot]'); if(hh&&DG.view==='play'){ DG.tapI=Number(hh.dataset.hot); dgRender(); return; }
  const b=e.target.closest('#diagov [data-dg]'); if(!b) return; const a=b.dataset.dg;
  if(a==='close'){ diagClose(); return; }
  if(a==='home'){ DG.view='home'; DG.err=''; dgRender(); return; }
  if(a==='cls0'){ DG.cls0=b.dataset.c; dgRender(); return; }
  if(a==='pick'){ DG.test=DG.list.find(t=>t.test===b.dataset.t); DG.view='start'; DG.err=''; dgRender(); return; }
  if(a==='begin'){ const nm=(document.getElementById('dgname').value||'').trim(); if(!nm){ DG.err='Please enter a first name.'; dgRender(); return; } DG.name=nm;
    const g=document.getElementById('dggroup'); DG.busy=true; DG.err=''; dgRender();
    const key='dg-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
    const j=await api('diagStart',{test:DG.test.test,name:nm,key,group:g?g.value:''}); DG.busy=false;
    if(!j.ok){ DG.err=j.msg; dgRender(); return; }
    DG.att={id:j.id,secret:j.secret}; dgSetQ(j.q); DG.view='play'; DG.hist=[]; DG.savedAt=0; DG.cheer=''; DG.focusNum=0; DG.deadline=Date.now()+j.minutes*60000;
    if(!j.resume) DG.mine=(DG.mine||[]).concat([{id:j.id,secret:j.secret,name:nm,title:DG.test.title,cls:DG.test.cls,test:DG.test.test}]).slice(-20); dgSave();
    clearInterval(DG.timer); DG.timer=setInterval(dgTick,1000); dgRender(); return; }
  if(a==='unlock'){ const rep=DG.rep; gate('report',()=>{ DG.repMode='parent'; dgRender(); const ov=document.getElementById('diagov'); if(ov) ov.scrollTop=0; try{ hit('diag:unlock'); }catch(e){} },{interest:dgInterest(rep)}); return; }
  if(a==='school'){ diagClose(); goSection('enquire'); return; }
  if(a==='sure'){ DG.sure=DG.sure===b.dataset.c?'':b.dataset.c; dgRender(); return; }
  if(a==='sample'){ DG.rep=dgSampleRep(); DG.repMode='parent'; DG.fromCls=false; DG.view='rep'; dgRender(); document.getElementById('diagov').scrollTop=0; try{ hit('diag:sample'); }catch(e){} return; }
  if(a==='opt'){ DG.picked=b.dataset.a; dgRender(); return; }
  if(a==='mode'){ DG.repMode=b.dataset.m; dgRender(); return; }
  if(a==='savecover'){ const sc=dgSchool(); sc.school=(document.getElementById('dgsch').value||'').trim().slice(0,80); sc.teacher=(document.getElementById('dgtch').value||'').trim().slice(0,60); try{ localStorage.setItem('sopaan-diag-school',JSON.stringify(sc)); }catch(e){} dgRender(); return; }
  if(a==='next'){ if(dgReady()) dgSend(dgAnswer()); return; }
  if(a==='up'||a==='down'){ const p=Number(b.dataset.p), t=a==='up'?p-1:p+1; if(t<0||t>=DG.ord.length) return; [DG.ord[p],DG.ord[t]]=[DG.ord[t],DG.ord[p]]; DG.touched=true; dgRender(); const nb=document.querySelector(`#diagov [data-dg="${a}"][data-p="${t}"]`)||document.querySelector(`#diagov [data-p="${t}"]`); if(nb) nb.focus(); return; }
  if(a==='ml'){ const i=Number(b.dataset.i); DG.ml=DG.ml===i?null:i; dgRender(); return; }
  if(a==='mr'){ const j=Number(b.dataset.j); let i=DG.ml; if(i==null){ i=DG.pair.findIndex(x=>x==null); if(i<0) return; } DG.pair=DG.pair.map(x=>x===j?null:x); DG.pair[i]=j; DG.ml=DG.pair.findIndex(x=>x==null); if(DG.ml<0) DG.ml=null; dgRender(); return; }
  if(a==='seerep'){ if(DG.rep){ DG.view='rep'; dgRender(); const ov=document.getElementById('diagov'); if(ov) ov.scrollTop=0; } return; }
  if(a==='badgepng'){ dgBadgePng(); return; }
  if(a==='skip'){ dgSend(''); return; }
  if(a==='buypdf'){ dgBuyPack(); return; }
  if(a==='print'){ if(!dgPdfOk()){ dgBuyPack(); return; } document.body.classList.add('dgprint'); window.print(); setTimeout(()=>document.body.classList.remove('dgprint'),500); return; }
  if(a==='myrep'){ const m=(DG.mine||[]).find(x=>x.id===b.dataset.id); DG.view='rep'; DG.rep=null; DG.fromCls=false; dgRender(); const r=await dgFetchRep(m); if(r.ok) DG.rep=r; else { DG.view='home'; DG.err=r.msg; } dgRender(); return; }
  if(a==='cls'){ DG.view='cls'; DG.cls=null; DG.clsName=b.dataset.g; DG.clsKey={test:b.dataset.t,group:b.dataset.g}; dgRender(); const r=await api('diagClass',DG.clsKey); if(r.ok) DG.cls=r; else { DG.view='home'; DG.err=r.msg; } dgRender(); return; }
  if(a==='srep'){ e.preventDefault(); const r=await api('diagReport',{id:b.dataset.id}); if(r.ok){ DG.rep=r; DG.view='rep'; DG.fromCls=true; dgRender(); } return; }
  if(a==='backcls'){ DG.view='cls'; dgRender(); return; }
  if(a==='paper'){ DG.view='paper'; DG.err=''; dgRender(); return; }
  if(a==='paperGo'){ const form=document.getElementById('dgform').value, group=document.getElementById('dggrp').value.trim(), rows=dgParseRows(document.getElementById('dgrows').value);
    if(!group||!rows.length){ DG.err='Add a class name and at least one student line.'; dgRender(); return; }
    DG.busy=true; DG.err=''; dgRender(); const j=await api('diagPaper',{form,group,rows}); DG.busy=false;
    if(!j.ok){ DG.err=j.msg; dgRender(); return; }
    DG.groups=null; api('diagGroups',{}).then(g=>{ DG.groups=g.ok?g.groups:[]; });
    DG.view='cls'; DG.cls=null; DG.clsName=j.group; DG.clsKey={test:j.test,group:j.group}; dgRender(); const r=await api('diagClass',DG.clsKey); if(r.ok) DG.cls=r; dgRender(); return; }
  if(a==='pdf'&&!dgPdfOk()){ dgBuyPack(); return; }
  if(a==='pdf'){ const old=b.textContent; b.textContent='Preparing…'; b.disabled=true; const j=await api('diagPdf',{form:b.dataset.f,kind:b.dataset.k}); b.textContent=old; b.disabled=false;
    if(!j.ok){ DG.err=j.msg; dgRender(); return; }
    const bin=atob(j.pdf), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    const url=URL.createObjectURL(new Blob([u],{type:'application/pdf'})), l=document.createElement('a'); l.href=url; l.download=j.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(url),4000); return; }
});
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='dglogo'&&e.target.files[0]){ const f=e.target.files[0]; const img=new Image(), rd=new FileReader(); rd.onload=()=>{ img.onload=()=>{ const c=document.createElement('canvas'), k=Math.min(1,160/Math.max(img.width,img.height)); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height); const sc=dgSchool(); sc.logo=c.toDataURL('image/png'); try{ localStorage.setItem('sopaan-diag-school',JSON.stringify(sc)); }catch(err){} dgRender(); }; img.src=rd.result; }; rd.readAsDataURL(f); } });
window.addEventListener('keydown',e=>{ if(DG.view!=='play'||document.getElementById('diagov')?.style.display!=='block') return; const hh=e.target.closest&&e.target.closest('[data-hot]'); if(hh&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); DG.tapI=Number(hh.dataset.hot); dgRender(); const g=document.querySelector(`#diagov [data-hot="${DG.tapI}"]`); if(g) g.focus(); return; }
  if(DG.q&&(DG.q.type||'mcq')!=='mcq') return; const k=e.key.toUpperCase(); if('ABCD'.includes(k)&&k.length===1&&!e.target.closest('input,textarea')){ DG.picked=k; dgRender(); } });
if(/^#diagnostic/.test(location.hash)) setTimeout(()=>diagOpen((location.hash.split('=')[1]||'')),300);

(function(){ const st=document.createElement('style'); st.textContent=`
.dglock{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;margin-top:18px;padding:18px 20px;border-radius:16px;background:#16264A;color:#fff}.dglock>div{flex:1 1 300px}.dglock h3{margin:0 0 4px;font-size:22px;color:#fff}.dglock p{margin:0 0 8px;color:#DDE4F3}.dglock ul{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:15px}.dglock li{display:flex;gap:8px}.dglock .btn{background:#E0A93B!important;color:#16264A!important;border-color:#E0A93B!important;font-size:17px;padding:14px 20px}
.dgsure{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:16px;padding-top:12px;border-top:1px dashed #DDD3BC}.dgsure span{font-size:14.5px;font-weight:700;color:#655D4C}.dgsure button{display:inline-flex;gap:6px;align-items:center;min-height:42px;padding:6px 13px;border-radius:99px;border:1.5px solid #DDD3BC;background:#fff;font:inherit;font-size:14.5px;font-weight:600;cursor:pointer;color:#211E1A}.dgsure button i{font-style:normal;font-size:19px}.dgsure button.on{background:#16264A;border-color:#16264A;color:#fff}
.dgthg{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}.dgth{display:flex;gap:12px;align-items:center;border:1px solid #E4DCC8;border-left:6px solid;border-radius:12px;padding:10px 12px;background:#fff}.dgth>b{font-size:28px;color:#16264A;min-width:34px;text-align:center}.dgth span{font-size:13.5px;line-height:1.4;color:#4F493C}.dgth strong{display:block;font-size:15px;color:#211E1A}
.dgsmp{background:#FFF6DF;border:1px solid #EAD9AE;border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.dgpick{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}.dgpick b{margin-right:4px;color:#16264A}.dgpick button{min-width:46px;min-height:44px;padding:0 14px;border-radius:12px;border:1.5px solid #C9BFA6;background:#fff;font:inherit;font-weight:700;cursor:pointer;color:#16264A}.dgpick button.on{background:#16264A;color:#fff;border-color:#16264A}
#diagov{display:none;position:fixed;inset:0;z-index:120;background:#FBF9F4;overflow-y:auto;-webkit-overflow-scrolling:touch}
.dgov{min-height:100%}
.dgbar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;background:#16264A;color:#F4EFDF;padding:10px 16px}
.dgbar .btn{margin-left:auto}
.dgx{background:none;border:0;color:#F4EFDF;font-size:28px;line-height:1;cursor:pointer;padding:0 6px}
.dgbt{display:flex;align-items:center;gap:10px}.dgbt b{display:block;font-family:Fraunces,Georgia,serif;font-size:17px}.dgbt span{font-size:12.5px;color:#E0C27F}
.dgcrest{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;background:#C79A3E;color:#16264A;font-weight:800;font-family:Fraunces,Georgia,serif}
.dgwrap{max-width:1060px;margin:0 auto;padding:20px 16px 60px}
.dghero{background:#fff;border:1px solid #E4DCC8;border-radius:16px;padding:20px 22px;margin-bottom:16px}
.dghero h2{font-family:Fraunces,Georgia,serif;color:#16264A;margin:0 0 8px;font-size:clamp(22px,4vw,30px)}
.dgul{margin:10px 0 0;padding-left:20px}.dgul li{margin:4px 0}
.dgcard{background:#fff;border:1px solid #E4DCC8;border-radius:16px;padding:18px 20px;margin-bottom:16px}
.dgcard h3{margin:0 0 6px;color:#16264A}
.dgcls{background:#fff;border:1px solid #E4DCC8;border-radius:16px;padding:14px 16px;margin-bottom:12px}
.dgcn{font-family:Fraunces,Georgia,serif;font-size:20px;color:#16264A;margin-bottom:8px}
.dgsubs{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.dgsub{border:1px solid #EEE7D6;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:4px}
.dgsub span{font-size:13px;color:#655D4C}
.dgbtns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.dgchips{display:flex;flex-wrap:wrap;gap:8px}
.dgchip{border:1px solid #C9D3E3;background:#E7F1FB;color:#1F3B6B;border-radius:99px;padding:6px 12px;font-size:13px;cursor:pointer}
.dgerr{background:#F9ECE7;color:#8A3B1F;border-radius:10px;padding:10px 12px;margin:10px 0}
.dgprog{height:8px;background:#E6E1D6;border-radius:99px;overflow:hidden}.dgprog div{height:100%;background:#1F3B6B}
.dgmeta{display:flex;justify-content:space-between;margin:10px 0;font-size:15px}
#dgclock{font-variant-numeric:tabular-nums;font-weight:700}#dgclock.dglow{color:#A0472A}
.dgq{background:#fff;border:1px solid #E4DCC8;border-radius:16px;padding:18px 20px}
.dgstem{font-size:17px;font-weight:600;line-height:1.45}.dgpass{display:block;background:#FBF9F4;border:1px solid #E4DCC8;border-radius:12px;padding:12px 14px;margin-bottom:14px;font-weight:400;font-size:15.5px;line-height:1.6;max-height:46vh;overflow-y:auto}.dgpass b{display:block;margin-bottom:6px}.dgpass p{margin:6px 0}.dgstem .eq{font-size:20px;text-align:center;margin:10px 0;letter-spacing:1px}
.dgfig{text-align:center;margin:12px 0;overflow-x:auto}.dgfig svg{max-width:100%;height:auto}
.dgt{border-collapse:collapse;margin:10px auto}.dgt td,.dgt th{border:1px solid #888;padding:4px 12px}.dgt th{background:#F1EAD8}
.dgopts{display:grid;gap:8px;margin-top:14px}
.dgopt{display:flex;gap:12px;align-items:center;text-align:left;border:1.5px solid #E4DCC8;background:#fff;border-radius:12px;padding:12px 14px;font-size:16px;cursor:pointer;color:#211E1A;min-height:48px}
.dgopt span{flex:none;width:30px;height:30px;border-radius:50%;border:1.5px solid #1F3B6B;color:#1F3B6B;display:inline-flex;align-items:center;justify-content:center;font-weight:800}
.dgopt .dgot{flex:1;min-width:0;line-height:1.45}.dgopt sup,.dgopt sub,.dgov .dgstem sup{line-height:0}
.dgopt.on{border-color:#1F3B6B;background:#E7F1FB}.dgopt.on span{background:#1F3B6B;color:#fff}
.dgact{display:flex;gap:10px;justify-content:flex-end;margin-bottom:12px}
.dgrep{background:#fff;border:1px solid #E4DCC8;border-radius:16px;padding:18px 20px;color:#211E1A}
.dgrep h2{font-family:Fraunces,Georgia,serif;color:#16264A;margin:10px 0 2px}.dgrep h4{color:#16264A;text-transform:uppercase;letter-spacing:1px;font-size:13px;margin:16px 0 6px}
.dgrh{display:flex;justify-content:space-between;align-items:center;background:#16264A;color:#F4EFDF;border-radius:12px;padding:10px 14px}
.dgclsb{background:#C79A3E;color:#16264A;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:800}.dgclsb b{font-size:20px}
.dgsoft{color:#655D4C;font-size:13px}
.dg2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:14px;margin-top:10px}
.dg3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px;margin-top:10px}
.dgbox{border:1.5px solid #E4DCC8;border-radius:12px;padding:12px 14px}.dgbox h4{margin-top:0}
.dglvl{font-size:19px;font-weight:800}.dgbig{font-size:30px;font-weight:800;color:#16264A}.dgbig small{font-size:15px;color:#999}
.dgstars{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.dgstars span{background:#E1F2E7;color:#2E6B47;border-radius:99px;padding:2px 9px;font-size:12px;font-weight:700}
.dgrt{width:100%;border-collapse:collapse;font-size:13.5px}.dgrt td{padding:4px 6px;border-bottom:1px solid #eee;vertical-align:middle}
.dgbar0{height:10px;background:#eee;border-radius:6px;overflow:hidden}.dgbar0 div{height:10px;border-radius:6px}
.dgtag{border-radius:99px;padding:2px 9px;font-size:11.5px;font-weight:700;white-space:nowrap}
.dgqg{display:grid;grid-template-columns:repeat(auto-fill,minmax(30px,1fr));gap:4px}.dgqg span{border-radius:6px;padding:4px 0;text-align:center;font-weight:700;font-size:12px}
.dgskx{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dgsk{border:1px solid #E6E1D6;border-radius:10px;padding:10px 12px;font-size:13.5px}.dgskh{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:4px}.dgqs{margin:6px 0;grid-template-columns:repeat(auto-fill,minmax(26px,1fr))}
.dgplan{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dgwk{background:#FBF7EE;border:1px solid #EBDDBE;border-radius:10px;padding:10px 12px;font-size:13.5px}.dgwk ul{margin:6px 0 0;padding-left:18px}.dgwk li{margin:3px 0}
.dgqt td{font-size:12.5px;vertical-align:top}.dgqt{min-width:520px}.dgqt tr.r td:nth-child(5){color:#8A3B1F}.dgqt tr.g td:nth-child(5){color:#2E6B47}.dgqt tr.n td:nth-child(5){color:#777}
@media(max-width:640px){.dgskx,.dgplan{grid-template-columns:1fr}}
.dgqg .g{background:#E1F2E7;color:#2E6B47}.dgqg .r{background:#F9ECE7;color:#8A3B1F}.dgqg .n{background:#eee;color:#777}
.dgheat{border-collapse:collapse;width:100%;font-size:12px}.dgheat th{background:#16264A;color:#fff;padding:5px;font-weight:600}.dgheat td{border:1px solid #fff;padding:4px 5px;text-align:center}.dgheat td.nm{text-align:left;background:#f7f7f7;font-weight:600}
.dgpal{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 12px}
.dgdot{width:12px;height:12px;border-radius:50%;background:#E6E1D6;display:inline-block}
.dgdot.a{background:#1F3B6B}.dgdot.s{background:#fff;border:2px solid #B07D1E;box-sizing:border-box}.dgdot.c{background:#C79A3E;box-shadow:0 0 0 3px #F6EBD3}
.dgsaved{display:inline-block;margin-left:10px;background:#E1F2E7;color:#2E6B47;border-radius:99px;padding:1px 10px;font-size:13px;font-weight:700}
.dgsplit{display:block}
.dgkinds{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.dgkinds span{background:#E7F1FB;color:#1F3B6B;border-radius:99px;padding:4px 10px;font-size:13px;font-weight:600}
.dgnotime{background:#E1F2E7;color:#2E6B47;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700}
.dgjour{background:#fff;border:1px solid #E4DCC8;border-radius:14px;padding:6px 10px 6px;margin:4px 0 12px}.dgjour svg{display:block;width:100%;height:auto}
.dgjl{display:flex;justify-content:space-between;font-size:12.5px;color:#655D4C;font-weight:600}
.dgclimber{animation:dghop .5s ease-out}@keyframes dghop{0%{translate:0 -12px}60%{translate:0 2px}100%{translate:0 0}}
.dgcheer{background:linear-gradient(90deg,#FFF3D6,#E8F1E4);border:1px solid #E8D29C;color:#5A4410;border-radius:12px;padding:10px 14px;margin:0 0 12px;font-weight:700;animation:dgpop .4s ease-out}
@keyframes dgpop{0%{transform:scale(.92);opacity:0}100%{transform:scale(1);opacity:1}}
.dgin{animation:dgslide .28s ease-out}@keyframes dgslide{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:none}}
.dghow{font-size:13.5px;color:#1F3B6B;font-weight:700;margin:14px 0 8px}
.dgnum{display:flex;align-items:center;gap:10px}.dgnum input{font-size:24px;font-weight:700;width:min(240px,70%);padding:10px 14px;border:2px solid #9AA6BD;border-radius:12px;color:#16264A;font-variant-numeric:tabular-nums}.dgnum input:focus{outline:3px solid #C79A3E;border-color:#1F3B6B}.dgunit{font-size:18px;font-weight:700;color:#655D4C}
.dgtapfig .dghot{cursor:pointer;outline:none}.dgtapfig .dghot .hb{transition:fill .15s,stroke .15s}.dgtapfig .dghot:hover .hb{fill:#F3F7FC}.dgtapfig .dghot:focus-visible .hb{stroke:#C79A3E;stroke-width:3}
.dgtapfig .dghot.on .hb{fill:#FFF3D6!important;stroke:#1F3B6B!important;stroke-width:4!important}
.dgord{list-style:none;margin:0;padding:0;display:grid;gap:8px}.dgord li{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #E4DCC8;border-radius:12px;padding:8px 10px;min-height:48px}
.dgordn{flex:none;width:28px;height:28px;border-radius:50%;background:#1F3B6B;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:13px}.dgordt{flex:1;font-size:16px;font-weight:600}
.dgmv{flex:none;width:44px;height:40px;border:1.5px solid #C9D3E3;background:#E7F1FB;color:#1F3B6B;border-radius:10px;font-size:15px;cursor:pointer}.dgmv:disabled{opacity:.3;cursor:default}
.dgend{font-size:12.5px;color:#655D4C;font-weight:700;margin:6px 2px;text-transform:uppercase;letter-spacing:.06em}
.dgmatch{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dgmatch>div{display:grid;gap:8px;align-content:start}
.dgml,.dgmr{position:relative;text-align:left;border:2px solid #E4DCC8;background:#fff;border-radius:12px;padding:10px 12px;min-height:48px;font-size:15.5px;cursor:pointer;color:#211E1A}
.dgml.sel{border-color:#C79A3E;background:#FFF8E5;box-shadow:0 0 0 3px #F6EBD3}.dgmr i{position:absolute;top:-8px;right:-8px;color:#fff;font-style:normal;font-weight:800;font-size:12px;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.dgtally{text-decoration:line-through;text-decoration-thickness:2px;letter-spacing:1px}
.dgbadgecard{position:relative;overflow:hidden}.dgbadge svg{width:min(300px,80vw);height:auto;animation:dgpop .6s ease-out}
.dgconf i{position:absolute;top:-12px;width:8px;height:14px;border-radius:2px;animation:dgfall 2.4s ease-in 1 forwards;opacity:.9}@keyframes dgfall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(520px) rotate(540deg);opacity:0}}
.dgmap{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.dgtile{border:2px solid;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px;font-size:13px}.dgtile b{font-size:13.5px}
.dgst{color:#E0A800;font-size:20px;letter-spacing:2px}.dgst i{color:#DDD6C6;font-style:normal}
.dgprog2{border:1.5px solid #C9D3E3;background:#F5F8FD;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;font-size:13.5px}.dgprog2 b{color:#16264A;font-size:14.5px}
@media(prefers-reduced-motion:reduce){.dgclimber,.dgcheer,.dgin,.dgbadge svg{animation:none}.dgconf{display:none}}
@media(max-width:520px){.dgwide{display:none}.dgmatch{gap:6px}.dgml,.dgmr{font-size:14px;padding:8px}.dgq{padding:14px}}
.dgpassbox{background:#FBF9F4;border:1px solid #E4DCC8;border-radius:16px;padding:16px 18px;margin-bottom:14px;font-size:16px;line-height:1.65}
.dgpassbox b{display:block;font-family:Fraunces,Georgia,serif;font-size:19px;color:#16264A;margin-bottom:6px}
@media(min-width:900px){.dgsplit{display:grid;grid-template-columns:1.05fr 1fr;gap:18px;align-items:start}.dgpassbox{position:sticky;top:64px;max-height:calc(100vh - 100px);overflow:auto;margin:0}}
.dgtabs{display:inline-flex;border:1px solid #C9D3E3;border-radius:99px;overflow:hidden}.dgtabs button{background:#fff;border:0;padding:7px 14px;font-size:14px;cursor:pointer;color:#1F3B6B}.dgtabs button.on{background:#1F3B6B;color:#fff}
.dgact{align-items:center;flex-wrap:wrap}
.dgcta{display:flex;gap:14px;align-items:center;justify-content:space-between;background:#16264A;color:#F4EFDF;border-radius:14px;padding:14px 18px;margin-top:16px}.dgcta .btn{background:#C79A3E;color:#16264A;white-space:nowrap}
.dgcover{background:#fff;border:1px solid #E4DCC8;border-radius:16px;padding:28px;margin-bottom:14px;min-height:360px;display:flex;flex-direction:column;gap:24px}
.dgcvtop{display:flex;gap:16px;align-items:center}.dgcvtop img{max-width:80px;max-height:80px;object-fit:contain}.dgcvtop h1{font-family:Fraunces,Georgia,serif;color:#16264A;margin:0;font-size:28px}
.dgcvmid{flex:1;display:flex;flex-direction:column;justify-content:center}.dgcvmid h2{font-family:Fraunces,Georgia,serif;color:#16264A;font-size:34px;margin:6px 0}
.dgcvfoot{border-top:2px solid #C79A3E;padding-top:10px;color:#655D4C;font-size:13px}
.dgcvedit{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#fff;border:1px dashed #C9D3E3;border-radius:12px;padding:10px 12px;margin-bottom:14px}.dgcvedit .f{max-width:220px;margin:0}
@media print{ body.dgprint .dgcvedit{display:none!important} body.dgprint .dgcover{min-height:250mm;border:0;break-after:page} body.dgprint .dgpal,body.dgprint .dgtabs{display:none!important} body.dgprint .dgcta{-webkit-print-color-adjust:exact;print-color-adjust:exact} }
@media print{ body:not(.dgprint) #diagov{display:none!important} }
.dgoffer{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}.dgof{border-radius:14px;padding:14px 16px;background:#1F3B6B;color:#fff;display:flex;flex-direction:column;align-items:flex-start;gap:5px;font-size:14px;line-height:1.45}.dgof b{font:700 30px/1.1 'Source Serif 4',Georgia,serif}.dgof2{background:#fff;color:#211E1A;border:1px solid #E2D9C6}.dgtag{background:#E8B94A;color:#2A1F05;font-weight:700;font-size:12.5px;border-radius:99px;padding:3px 10px}.dgtag2{background:#EFE8D8;color:#4A4130}.dgof .btn{margin-top:4px}.dglink{background:none;border:0;padding:0;font:inherit;color:#1F3B6B;text-decoration:underline;cursor:pointer}@media(max-width:640px){.dgoffer{grid-template-columns:1fr}}
@media print{
 body.dgprint>*:not(#diagov){display:none!important}
 body.dgprint #diagov{position:static;display:block!important;overflow:visible;background:#fff}
 body.dgprint .dgbar,body.dgprint .dgact{display:none!important}
 body.dgprint .dgwrap{padding:0;max-width:none}
 body.dgprint .dgrep{border:0;padding:0}
 body.dgprint .dgpb{break-before:page}
 body.dgprint *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`; document.head.appendChild(st); })();
/* soft sounds: a choice, the next question, the start and the finish */
function dgSnd(k){ try{ window.SopaanSound&&SopaanSound.play(k); }catch(e){} }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#diagov [data-dg]'); if(!b||b.disabled) return; const k=b.dataset.dg; dgSnd(k==='begin'?'good':/^(opt|ml|mr|sure)$/.test(k)?'pick':'tap'); },true);
