/* ================= SOPAAN DIAGNOSTIC TESTS (adaptive online test, PDF booklets, paper answers, reports) ================= */
const DG={list:null, view:'home', test:null, att:null, q:null, picked:null, busy:false, rep:null, cls:null, groups:null, err:'', t0:0, timer:null, name:''};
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
function dgPct(a,b){ return b?Math.round(100*a/b):0; }
function dgBand(p){ return p>=80?['Secure',DGC.ok,'#E1F2E7']:p>=50?['Developing','#8A661F','#F6EBD3']:['Needs re-teaching','#8A3B1F','#F9ECE7']; }
function dgStaff(){ return token&&(role==='teacher'||role==='admin'); }
function dgSave(){ try{ localStorage.setItem('sopaan-diag',JSON.stringify(DG.mine||[])); }catch(e){} }
function dgLoadMine(){ try{ DG.mine=JSON.parse(localStorage.getItem('sopaan-diag')||'[]'); }catch(e){ DG.mine=[]; } }

function diagOpen(test){
  dgLoadMine(); DG.view='home'; DG.err='';
  let ov=document.getElementById('diagov'); if(!ov){ ov=document.createElement('div'); ov.id='diagov'; document.body.appendChild(ov); }
  ov.style.display='block'; document.body.style.overflow='hidden';
  dgRender();
  if(!DG.list) api('diagList',{}).then(j=>{ DG.list=j.ok?j.tests:[]; if(test){ const t=DG.list.find(x=>x.test===test); if(t){ DG.test=t; DG.view='start'; } } dgRender(); });
  if(dgStaff()&&!DG.groups) api('diagGroups',{}).then(j=>{ DG.groups=j.ok?j.groups:[]; if(DG.view==='home') dgRender(); });
  try{ hit('diagnostic'); }catch(e){}
}
function diagClose(){ const ov=document.getElementById('diagov'); if(ov) ov.style.display='none'; document.body.style.overflow=''; clearInterval(DG.timer); }

function dgTop(title){ return `<div class="dgbar"><button type="button" class="dgx" data-dg="close" aria-label="Close">×</button><div class="dgbt"><span class="dgcrest">S</span><div><b>Sopaan Diagnostic Test</b><span>${dgEsc(title||'Find out exactly where your child stands')}</span></div></div>${DG.view!=='home'&&DG.view!=='play'?'<button type="button" class="btn ghost sm" data-dg="home">← All tests</button>':''}</div>`; }

function dgHome(){
  if(!DG.list) return `<div class="dgwrap"><p>Loading tests…</p></div>`;
  const byCls={}; DG.list.forEach(t=>{ (byCls[t.cls]=byCls[t.cls]||[]).push(t); });
  const cards=Object.keys(byCls).sort((a,b)=>a-b).map(c=>`<div class="dgcls"><div class="dgcn">Class ${c}</div><div class="dgsubs">${byCls[c].map(t=>`
    <div class="dgsub"><b>${dgEsc(t.title)}</b><span>${t.length} questions · ${t.minutes} min · checks ${dgEsc(t.learning)} learning</span>
    <div class="dgbtns"><button class="btn sm" type="button" data-dg="pick" data-t="${t.test}">Take online</button>
    ${t.booklet?`<button class="btn ghost sm" type="button" data-dg="pdf" data-f="${t.test}-A" data-k="booklet">Booklet PDF</button>`:''}
    ${dgStaff()&&t.booklet?`<button class="btn ghost sm" type="button" data-dg="pdf" data-f="${t.test}-A" data-k="key">Marking scheme</button>`:''}</div></div>`).join('')}</div></div>`).join('');
  const mine=(DG.mine||[]).slice(-6).reverse().map(m=>`<button type="button" class="dgchip" data-dg="myrep" data-id="${dgEsc(m.id)}">${dgEsc(m.name)} · ${dgEsc(m.title)} · Class ${m.cls}</button>`).join('');
  const staff=dgStaff()?`<div class="dgcard"><h3>For teachers</h3><p>Gave the test on paper? Type or paste each student's answers to get every student report and the class report.</p>
    <button class="btn" type="button" data-dg="paper">Upload paper answers</button>
    ${(DG.groups||[]).length?`<h4 style="margin:16px 0 6px">Class reports</h4><div class="dgchips">${DG.groups.map(g=>`<button type="button" class="dgchip" data-dg="cls" data-t="${dgEsc(g.test)}" data-g="${dgEsc(g.group)}">${dgEsc(g.test.replace('SDT-',''))} · ${dgEsc(g.group)} · ${g.n} students</button>`).join('')}</div>`:''}</div>`:'';
  return `<div class="dgwrap"><div class="dghero"><h2>Know what your child knows, step by step</h2>
    <p>A 45–70 minute test in Maths, Science or English for Classes 3 to 10. Like the best school diagnostics, each paper checks the <b>previous</b> class's learning, so it shows what is secure and what needs work before new topics build on it.</p>
    <ul class="dgul"><li><b>Adaptive online:</b> the next question gets harder after a right answer and easier after a wrong one.</li><li><b>Fresh paper every time:</b> questions and options are drawn and shuffled for each child.</li><li><b>Instant report</b> with skills, topics, the exact misconceptions and next steps, as a PDF.</li><li><b>On paper:</b> download the booklet; teachers upload answers for student and class reports.</li></ul></div>
    ${DG.err?`<div class="dgerr">${dgEsc(DG.err)}</div>`:''}
    ${mine?`<div class="dgcard"><h3>Your reports on this device</h3><div class="dgchips">${mine}</div></div>`:''}
    ${staff}
    ${DG.list.length?cards:'<div class="dgcard">The tests are being added. Please check back soon.</div>'}</div>`;
}
function dgStart(){
  const t=DG.test, nm=DG.name||(token&&role==='student'&&D&&D.name?String(D.name).split(' ')[0]:'');
  return `<div class="dgwrap" style="max-width:620px"><div class="dgcard"><span class="seclabel">Class ${t.cls} · ${dgEsc(t.title)}</span><h2 style="margin:6px 0">Ready when you are</h2>
   <p>${t.length} questions · ${t.minutes} minutes · checks ${dgEsc(t.learning)} learning. Each question has four answers and only one is correct. There is no negative marking, so try every question. If time runs out, the test ends and your report is made from what you answered.</p>
   <p style="background:#FBF9F4;border-radius:10px;padding:10px 12px">This is not an exam. It shows what you already understand and what to learn next. Read slowly, use rough paper, and do your best!</p>
   <label class="l" for="dgname">First name (shown on the report)</label><input class="f" id="dgname" maxlength="40" value="${dgEsc(nm)}" autocomplete="given-name">
   ${dgStaff()?'<label class="l" for="dggroup">Class / group (optional, for the class report)</label><input class="f" id="dggroup" maxlength="40" placeholder="e.g. 4 Rose">':''}
   <p style="font-size:13px;color:var(--soft);margin-top:10px">We keep only the first name and answers, to make the report. No email or phone is needed.</p>
   ${DG.err?`<div class="dgerr">${dgEsc(DG.err)}</div>`:''}
   <button class="btn" type="button" data-dg="begin" ${DG.busy?'disabled':''}>${DG.busy?'Starting…':'Start the test'}</button></div></div>`;
}
function dgTable(t){ if(!t) return ''; return `<table class="dgt"><tr>${t[0].map(c=>`<th>${c}</th>`).join('')}</tr>${t.slice(1).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`; }
function dgPalette(q){ const h=DG.hist||[]; let o=''; for(let i=1;i<=q.total;i++){ const st=i<q.n?(h[i-1]==='s'?'s':'a'):i===q.n?'c':''; o+=`<span class="dgdot ${st}" title="Question ${i}${st==='s'?' (skipped)':st==='a'?' (answered)':''}"></span>`; } return `<div class="dgpal" aria-label="Progress: question ${q.n} of ${q.total}">${o}</div>`; }
function dgPlay(){
  const q=DG.q, left=Math.max(0,DG.deadline-Date.now()), mm=Math.floor(left/60000), ss=Math.floor(left/1000)%60;
  const m=String(q.stem).match(/^<div class="dgpass">([\s\S]*?)<\/div>/), pass=m?m[1]:'', stem=m?q.stem.slice(m[0].length):q.stem;
  const saved=DG.savedAt&&Date.now()-DG.savedAt<1800;
  const qcard=`<div class="dgq"><div class="dgstem">${stem}</div>${dgTable(q.table)}${q.fig?`<div class="dgfig">${q.fig}</div>`:''}
   <div class="dgopts" role="radiogroup">${q.opts.map((o,i)=>`<button type="button" role="radio" aria-checked="${DG.picked==='ABCD'[i]}" class="dgopt${DG.picked==='ABCD'[i]?' on':''}" data-dg="opt" data-a="${'ABCD'[i]}"><span>${'ABCD'[i]}</span>${o}</button>`).join('')}</div>
   ${DG.err?`<div class="dgerr">${dgEsc(DG.err)}</div>`:''}
   <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button class="btn ghost" type="button" data-dg="skip" ${DG.busy?'disabled':''}>Skip</button><button class="btn" type="button" data-dg="next" ${DG.busy||!DG.picked?'disabled':''}>${DG.busy?'Saving…':q.n===q.total?'Finish':'Next →'}</button></div></div>`;
  return `<div class="dgwrap" style="max-width:${pass?1180:760}px">
   <div class="dgmeta"><span>Question <b>${q.n}</b> of ${q.total} ${saved?'<span class="dgsaved">✓ Answer saved</span>':''}</span><span id="dgclock" class="${left<300000?'dglow':''}">⏱ ${mm}:${String(ss).padStart(2,'0')}</span></div>
   ${dgPalette(q)}
   ${pass?`<div class="dgsplit"><div class="dgpassbox">${pass}</div>${qcard}</div>`:qcard}
   <p style="font-size:12.5px;color:var(--soft);text-align:center;margin-top:16px">Answers can't be changed after you move on, just like the real test. Skipped questions count as not answered.</p></div>`;
}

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
function dgStudent(rep){
  const m=rep.meta, res=rep.results, raw=res.filter(r=>r.ok).length, strand=dgAgg(res,'strand'), skill=dgAgg(res,'skill'), diff=dgAgg(res,'diff');
  const strands=m.strands.filter(s=>strand[s]), lvl=rep.level, col=/At|Above/.test(lvl)?DGC.ok:/Approaching/.test(lvl)?'#8A661F':'#8A3B1F';
  const sub={'Above expected level':'Ready for challenge work','At expected level':'Secure in most '+m.learning+' ideas','Approaching expected level':'Basics in place; some ideas need more practice','Needs support':'Some '+m.learning+' basics need re-teaching'}[lvl];
  const stars=strands.filter(s=>dgPct(...strand[s])>=80), weak=strands.filter(s=>dgPct(...strand[s])<50), dev=strands.filter(s=>{const p=dgPct(...strand[s]); return p>=50&&p<80;});
  const row=(label,[a,b])=>{ const p=dgPct(a,b), [nm,fg,bg]=dgBand(p); return `<tr><td>${dgEsc(label)}</td><td style="width:30%"><div class="dgbar0"><div style="width:${p}%;background:${fg}"></div></div></td><td>${a}/${b}</td><td><span class="dgtag" style="background:${bg};color:${fg}">${nm}</span></td></tr>`; };
  const seen={}, miss=res.filter(r=>!r.ok&&r.miss&&!seen[r.miss]&&(seen[r.miss]=1)).slice(0,4);
  const good=raw>=.8*res.length, SK=dgSkMap(m), plan=dgPlan(m,skill,strand);
  return `<div class="dgrep"><div class="dgrh"><div><span class="dgcrest">S</span> <b>Sopaan Hub</b> · Diagnostic report</div><div class="dgclsb">CLASS <b>${m.cls}</b></div></div>
   <h2>${good?'Brilliant work':'Well done'}, ${dgEsc(rep.name)}!</h2><div class="dgsoft">${dgEsc(m.title)} · ${dgEsc(m.test)} · checks ${dgEsc(m.learning)} learning${rep.on?' · '+new Date(rep.on).toLocaleDateString():''}${rep.group?' · '+dgEsc(rep.group):''}</div>
   <div class="dg2"><div class="dgbox"><div class="dgsoft">Where you are on the Sopaan staircase</div><div class="dglvl" style="color:${col}">${lvl}</div><div>${sub}</div>${dgStair(lvl)}
     <div class="dgsoft">Your stars</div><div class="dgstars">${stars.map(s=>`<span>★ ${dgEsc(s)}</span>`).join('')||'<i class="dgsoft">Your first star is close!</i>'}</div></div>
    <div class="dgbox"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="dgsoft">Questions right</span><span class="dgbig">${raw}<small>/${res.length}</small></span></div><div class="dgsoft">How you did on easy, medium and hard questions</div>${dgDiffBars(diff)}<div class="dgsoft" style="font-size:12px">This shows what you know today, not how clever you are. Practise and you will grow!</div></div></div>
   <div class="dg2"><div><h4>My skills</h4><table class="dgrt">${Object.keys(SK).filter(k=>skill[k]).map(k=>row(SK[k].n,skill[k])).join('')}</table></div><div><h4>My topics</h4><table class="dgrt">${strands.map(s=>row(s,strand[s])).join('')}</table></div></div>
   <h4 class="dgpb">My skills explained</h4><div class="dgskx">${Object.keys(SK).filter(k=>skill[k]).map(k=>{ const t=SK[k], p=dgPct(...skill[k]), [nm,fg,bg]=dgBand(p), qn=res.filter(r=>r.skill===k).map(r=>`<span class="${r.ok?'g':r.blank?'n':'r'}">${r.n}</span>`).join('');
     return `<div class="dgsk"><div class="dgskh"><b>${dgEsc(t.n)}</b><span class="dgtag" style="background:${bg};color:${fg}">${nm} · ${p}%</span></div>${t.d?`<div>${dgEsc(t.d)}</div>`:''}<div class="dgqg dgqs">${qn}</div>${p<80&&t.signs?`<div class="dgsoft"><b>What this usually means:</b> ${dgEsc(t.signs)}</div>`:''}${p<80&&t.why?`<div class="dgsoft"><b>Why it matters:</b> ${dgEsc(t.why)}</div>`:''}</div>`; }).join('')}</div>
   <h4>Things to look at again</h4><ul>${miss.map(r=>`<li>${dgEsc(r.miss)} <span class="dgsoft">(question ${r.n})</span></li>`).join('')||'<li>No common mistakes found. Great work!</li>'}</ul>
   <h4 class="dgpb">My 4-week plan</h4>${dgPlanHTML(plan)}
   <h4 class="dgpb">Question by question <span class="dgsoft" style="font-weight:400">· ✓ right · ✗ wrong · – not answered</span></h4>
   <table class="dgrt dgqt"><tr><td><b>Q</b></td><td><b>Topic</b></td><td><b>Skill</b></td><td><b>Level</b></td><td><b>Result</b></td><td><b>What it shows</b></td></tr>${res.map(r=>`<tr class="${r.ok?'g':r.blank?'n':'r'}"><td>${r.n}</td><td>${dgEsc(r.strand)}</td><td>${dgEsc(dgSkName(m,r.skill))}</td><td>${DG_DF[r.diff]||''}</td><td style="text-align:center;font-weight:800">${r.ok?'✓':r.blank?'–':'✗'}</td><td>${r.ok?'Secure on this idea.':r.blank?'Not answered. Try every question: there is no negative marking.':(r.miss?'<b>Likely mistake:</b> '+dgEsc(r.miss):'Review this idea with the topic\'s theory notes.')}</td></tr>`).join('')}</table></div>`;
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
  return `<div class="dgrep"><div class="dgrh"><div><span class="dgcrest">S</span> <b>Sopaan Hub</b> · Class report · teachers only</div><div class="dgclsb">CLASS <b>${m.cls}</b></div></div>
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
  return `<div class="dgrep dgpar"><div class="dgrh"><div><span class="dgcrest">S</span> <b>Sopaan Hub</b> · Parent summary</div><div class="dgclsb">CLASS <b>${m.cls}</b></div></div>
   <h2>${nm}'s ${dgEsc(m.title)} check-up</h2><div class="dgsoft">${dgEsc(m.test)} · checks ${dgEsc(m.learning)} learning${rep.on?' · '+new Date(rep.on).toLocaleDateString():''}</div>
   <div class="dg2"><div class="dgbox"><div class="dgsoft">Where ${nm} is now</div>${dgStair(lvl)}<p style="margin:6px 0 0">${say}</p></div>
    <div class="dgbox"><div class="dgsoft">Score</div><div class="dgbig">${raw}<small>/${res.length}</small></div><p class="dgsoft" style="margin:6px 0 0">A diagnostic test shows what a child understands today. It is not a rank or a pass/fail mark.</p></div></div>
   <div class="dg2"><div><h4>What ${nm} does well</h4><ul>${good.map(([k,p])=>`<li><b>${dgEsc(k)}</b> (${p}%)</li>`).join('')||'<li>Every child has strengths; the next steps below will build them.</li>'}</ul></div>
    <div><h4>What to practise next</h4><ul>${work.map(([k,p])=>`<li><b>${dgEsc(k)}</b> (${p}%): ${dgEsc((m.next||{})[k]||'Practise the Sopaan sheets for this topic.')}</li>`).join('')||'<li>Keep going with challenge work.</li>'}</ul></div></div>
   <h4>Skills at a glance</h4><table class="dgrt">${Object.keys(SKp).filter(k=>skp[k]).map(k=>{ const p=dgPct(...skp[k]), [nm,fg,bg]=dgBand(p); return `<tr><td><b>${dgEsc(SKp[k].n)}</b>${SKp[k].d?`<div class="dgsoft" style="font-size:12px">${dgEsc(SKp[k].d)}</div>`:''}</td><td style="width:26%"><div class="dgbar0"><div style="width:${p}%;background:${fg}"></div></div></td><td><span class="dgtag" style="background:${bg};color:${fg}">${nm}</span></td></tr>`; }).join('')}</table>
   <h4>${nm}'s 4-week plan</h4>${dgPlanHTML(planp)}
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
  else if(DG.view==='rep') body=`<div class="dgwrap"><div class="dgact"><div class="dgtabs"><button type="button" class="${DG.repMode==='parent'?'':'on'}" data-dg="mode" data-m="student">Student report</button><button type="button" class="${DG.repMode==='parent'?'on':''}" data-dg="mode" data-m="parent">Parent summary</button></div><span style="flex:1"></span>${DG.fromCls?'<button class="btn ghost" type="button" data-dg="backcls">← Class report</button>':''}<button class="btn" type="button" data-dg="print">Save as PDF / print</button></div>${DG.rep?(DG.repMode==='parent'?dgParent(DG.rep):dgStudent(DG.rep)):'<p>Loading report…</p>'}</div>`;
  else if(DG.view==='cls') body=`<div class="dgwrap"><div class="dgact"><button class="btn" type="button" data-dg="print">Save as PDF / print</button></div>${DG.cls?dgCover(DG.cls)+dgClass(DG.cls):'<p>Loading class report…</p>'}</div>`;
  else if(DG.view==='paper') body=dgPaper();
  ov.innerHTML=`<div class="dgov">${dgTop(DG.view==='play'&&DG.test?'Class '+DG.test.cls+' '+DG.test.title:'')}${body}</div>`;
  if(DG.view==='paper'){ const f=document.getElementById('dgcsv'), ta=document.getElementById('dgrows'), chk=document.getElementById('dgchk');
    const upd=()=>{ const rows=dgParseRows(ta.value), t=(DG.list||[]).find(x=>(document.getElementById('dgform').value||'').startsWith(x.test+'-')), L=t?t.length:0;
      chk.textContent=rows.length?`${rows.length} students found. `+rows.filter(r=>L&&r.ans.length!==L).map(r=>`${r.name} has ${r.ans.length} answers (expected ${L})`).join('; '):''; };
    ta.oninput=upd; document.getElementById('dgform').onchange=upd;
    if(f) f.onchange=()=>{ const r=new FileReader(); r.onload=()=>{ ta.value=String(r.result||''); upd(); }; if(f.files[0]) r.readAsText(f.files[0]); }; }
}
function dgTick(){ const el=document.getElementById('dgclock'); if(!el||DG.view!=='play') return; const left=Math.max(0,DG.deadline-Date.now()); el.textContent='⏱ '+Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0'); el.className=left<300000?'dglow':''; if(left<=0){ clearInterval(DG.timer); dgSend(DG.picked||'',true); } }
async function dgSend(ans,timeUp){
  if(DG.busy) return; DG.busy=true; DG.err=''; dgRender();
  const j=await api('diagNext',{id:DG.att.id,secret:DG.att.secret,n:DG.q.n,ans,timeUp:!!timeUp}); DG.busy=false;
  if(!j.ok){ DG.err=j.msg||'Could not save. Check your internet and press Next again.'; dgRender(); return; }
  if(j.done){ clearInterval(DG.timer); DG.view='rep'; DG.rep=null; DG.fromCls=false; DG.repMode='student'; dgRender(); const r=await api('diagReport',{id:DG.att.id,secret:DG.att.secret}); DG.rep=r.ok?r:null; if(!r.ok) DG.err=r.msg; dgRender(); return; }
  DG.hist=(DG.hist||[]).concat([ans?'a':'s']); DG.savedAt=Date.now(); setTimeout(()=>{ if(DG.view==='play') dgRender(); },1900);
  DG.q=j.q; DG.picked=null; dgRender(); const ov=document.getElementById('diagov'); if(ov) ov.scrollTop=0;
}
document.addEventListener('click',async e=>{
  const open=e.target.closest('[data-diag]'); if(open){ e.preventDefault(); diagOpen(open.getAttribute('data-diag')||''); return; }
  const b=e.target.closest('#diagov [data-dg]'); if(!b) return; const a=b.dataset.dg;
  if(a==='close'){ diagClose(); return; }
  if(a==='home'){ DG.view='home'; DG.err=''; dgRender(); return; }
  if(a==='pick'){ DG.test=DG.list.find(t=>t.test===b.dataset.t); DG.view='start'; DG.err=''; dgRender(); return; }
  if(a==='begin'){ const nm=(document.getElementById('dgname').value||'').trim(); if(!nm){ DG.err='Please enter a first name.'; dgRender(); return; } DG.name=nm;
    const g=document.getElementById('dggroup'); DG.busy=true; DG.err=''; dgRender();
    const key='dg-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
    const j=await api('diagStart',{test:DG.test.test,name:nm,key,group:g?g.value:''}); DG.busy=false;
    if(!j.ok){ DG.err=j.msg; dgRender(); return; }
    DG.att={id:j.id,secret:j.secret}; DG.q=j.q; DG.picked=null; DG.view='play'; DG.hist=[]; DG.savedAt=0; DG.deadline=Date.now()+j.minutes*60000;
    DG.mine=(DG.mine||[]).concat([{id:j.id,secret:j.secret,name:nm,title:DG.test.title,cls:DG.test.cls}]).slice(-20); dgSave();
    clearInterval(DG.timer); DG.timer=setInterval(dgTick,1000); dgRender(); return; }
  if(a==='opt'){ DG.picked=b.dataset.a; dgRender(); return; }
  if(a==='mode'){ DG.repMode=b.dataset.m; dgRender(); return; }
  if(a==='savecover'){ const sc=dgSchool(); sc.school=(document.getElementById('dgsch').value||'').trim().slice(0,80); sc.teacher=(document.getElementById('dgtch').value||'').trim().slice(0,60); try{ localStorage.setItem('sopaan-diag-school',JSON.stringify(sc)); }catch(e){} dgRender(); return; }
  if(a==='next'){ if(DG.picked) dgSend(DG.picked); return; }
  if(a==='skip'){ dgSend(''); return; }
  if(a==='print'){ document.body.classList.add('dgprint'); window.print(); setTimeout(()=>document.body.classList.remove('dgprint'),500); return; }
  if(a==='myrep'){ const m=(DG.mine||[]).find(x=>x.id===b.dataset.id); DG.view='rep'; DG.rep=null; DG.fromCls=false; dgRender(); const r=await api('diagReport',{id:m.id,secret:m.secret}); if(r.ok) DG.rep=r; else { DG.view='home'; DG.err=r.msg; } dgRender(); return; }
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
  if(a==='pdf'){ const old=b.textContent; b.textContent='Preparing…'; b.disabled=true; const j=await api('diagPdf',{form:b.dataset.f,kind:b.dataset.k}); b.textContent=old; b.disabled=false;
    if(!j.ok){ DG.err=j.msg; dgRender(); return; }
    const bin=atob(j.pdf), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    const url=URL.createObjectURL(new Blob([u],{type:'application/pdf'})), l=document.createElement('a'); l.href=url; l.download=j.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(url),4000); return; }
});
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='dglogo'&&e.target.files[0]){ const f=e.target.files[0]; const img=new Image(), rd=new FileReader(); rd.onload=()=>{ img.onload=()=>{ const c=document.createElement('canvas'), k=Math.min(1,160/Math.max(img.width,img.height)); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height); const sc=dgSchool(); sc.logo=c.toDataURL('image/png'); try{ localStorage.setItem('sopaan-diag-school',JSON.stringify(sc)); }catch(err){} dgRender(); }; img.src=rd.result; }; rd.readAsDataURL(f); } });
window.addEventListener('keydown',e=>{ if(DG.view!=='play'||document.getElementById('diagov')?.style.display!=='block') return; const k=e.key.toUpperCase(); if('ABCD'.includes(k)&&k.length===1&&!e.target.closest('input,textarea')){ DG.picked=k; dgRender(); } });
if(/^#diagnostic/.test(location.hash)) setTimeout(()=>diagOpen((location.hash.split('=')[1]||'')),300);

(function(){ const st=document.createElement('style'); st.textContent=`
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
.dgopt.on{border-color:#1F3B6B;background:#E7F1FB}.dgopt.on span{background:#1F3B6B;color:#fff}
.dgact{display:flex;gap:10px;justify-content:flex-end;margin-bottom:12px}
.dgrep{background:#fff;border:1px solid #E4DCC8;border-radius:16px;padding:18px 20px;color:#211E1A}
.dgrep h2{font-family:Fraunces,Georgia,serif;color:#16264A;margin:10px 0 2px}.dgrep h4{color:#16264A;text-transform:uppercase;letter-spacing:1px;font-size:13px;margin:16px 0 6px}
.dgrh{display:flex;justify-content:space-between;align-items:center;background:#16264A;color:#F4EFDF;border-radius:12px;padding:10px 14px}
.dgclsb{background:#C79A3E;color:#16264A;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:800}.dgclsb b{font-size:20px}
.dgsoft{color:#655D4C;font-size:13px}
.dg2{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-top:10px}
.dg3{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:10px}
.dgbox{border:1.5px solid #E4DCC8;border-radius:12px;padding:12px 14px}.dgbox h4{margin-top:0}
.dglvl{font-size:19px;font-weight:800}.dgbig{font-size:30px;font-weight:800;color:#16264A}.dgbig small{font-size:15px;color:#999}
.dgstars{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.dgstars span{background:#E1F2E7;color:#2E6B47;border-radius:99px;padding:2px 9px;font-size:12px;font-weight:700}
.dgrt{width:100%;border-collapse:collapse;font-size:13.5px}.dgrt td{padding:4px 6px;border-bottom:1px solid #eee;vertical-align:middle}
.dgbar0{height:10px;background:#eee;border-radius:6px;overflow:hidden}.dgbar0 div{height:10px;border-radius:6px}
.dgtag{border-radius:99px;padding:2px 9px;font-size:11.5px;font-weight:700;white-space:nowrap}
.dgqg{display:grid;grid-template-columns:repeat(auto-fill,minmax(30px,1fr));gap:4px}.dgqg span{border-radius:6px;padding:4px 0;text-align:center;font-weight:700;font-size:12px}
.dgskx{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dgsk{border:1px solid #E6E1D6;border-radius:10px;padding:10px 12px;font-size:13.5px}.dgskh{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:4px}.dgqs{margin:6px 0;grid-template-columns:repeat(auto-fill,minmax(26px,1fr))}
.dgplan{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dgwk{background:#FBF7EE;border:1px solid #EBDDBE;border-radius:10px;padding:10px 12px;font-size:13.5px}.dgwk ul{margin:6px 0 0;padding-left:18px}.dgwk li{margin:3px 0}
.dgqt td{font-size:12.5px;vertical-align:top}.dgqt tr.r td:nth-child(5){color:#8A3B1F}.dgqt tr.g td:nth-child(5){color:#2E6B47}.dgqt tr.n td:nth-child(5){color:#777}
@media(max-width:640px){.dgskx,.dgplan{grid-template-columns:1fr}}
.dgqg .g{background:#E1F2E7;color:#2E6B47}.dgqg .r{background:#F9ECE7;color:#8A3B1F}.dgqg .n{background:#eee;color:#777}
.dgheat{border-collapse:collapse;width:100%;font-size:12px}.dgheat th{background:#16264A;color:#fff;padding:5px;font-weight:600}.dgheat td{border:1px solid #fff;padding:4px 5px;text-align:center}.dgheat td.nm{text-align:left;background:#f7f7f7;font-weight:600}
.dgpal{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 12px}
.dgdot{width:12px;height:12px;border-radius:50%;background:#E6E1D6;display:inline-block}
.dgdot.a{background:#1F3B6B}.dgdot.s{background:#fff;border:2px solid #B07D1E;box-sizing:border-box}.dgdot.c{background:#C79A3E;box-shadow:0 0 0 3px #F6EBD3}
.dgsaved{display:inline-block;margin-left:10px;background:#E1F2E7;color:#2E6B47;border-radius:99px;padding:1px 10px;font-size:13px;font-weight:700}
.dgsplit{display:block}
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
@media print{
 body.dgprint>*:not(#diagov){display:none!important}
 body.dgprint #diagov{position:static;display:block!important;overflow:visible;background:#fff}
 body.dgprint .dgbar,body.dgprint .dgact{display:none!important}
 body.dgprint .dgwrap{padding:0;max-width:none}
 body.dgprint .dgrep{border:0;padding:0}
 body.dgprint .dgpb{break-before:page}
 body.dgprint *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`; document.head.appendChild(st); })();
