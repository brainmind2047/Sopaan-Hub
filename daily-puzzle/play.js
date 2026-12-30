/* Sopaan Daily Puzzle: the page. Solved days are kept only on this device. */
(function(){
'use strict';
const S=SDP,$=x=>document.getElementById(x),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='sopaan_daily',get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}},put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const API='https://script.google.com/macros/s/AKfycbzI7fqI3IJpvMWwmSl2NsjHbw93A9x9nL_Wd-MAPXlBHGv0dmbsA2XQoAZWjqweC4Gh/exec';
/* the same sign-up and the same "one free activity a day" as on the home page */
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const visitor=()=>{const v=rd('sp_visitor');return v&&v.vid?v:null},ymd=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const used=()=>{const o=rd('sp_bg');return o&&o.d===ymd()&&o.used?o:null};
let mem=get(),lv=mem.lv>=0&&mem.lv<3?mem.lv:0,P,st;
const today=()=>{const d=new Date();d.setHours(12,0,0,0);return d},day=today;
const solved=(d,l)=>((mem.days||{})[S.dayNo(d)]||[]).includes(l);
const PRAISE=['Well done! That took real thinking.','Solved! You stayed with it, and it paid off.','Excellent work. Every step was yours.','Yes! That is careful, clever work.'];
const HOW={sudoku:p=>`Fill the grid so that every row, every column and every thick box has the numbers 1 to ${p.n} once.`,
 target:p=>`Use each number once, with +, −, × or ÷, to make the target. Brackets are allowed.`,
 magic:p=>`Every row, every column and both diagonals must add up to <b>${p.sum}</b>.`,
 pyramid:()=>'Each brick is the sum of the two bricks under it. Find the missing numbers.',
 scales:()=>'Each fruit has its own whole-number weight. The same fruit always weighs the same. What is the total in the last row?',
 code:p=>`Find the secret code: ${p.n} different digits from 1 to ${p.D}. Each clue tells you how good a guess was.`,
 key:p=>`One of them has the key. <b>${p.truths===1?'Only one person is':'Exactly two people are'} telling the truth.</b> Who has the key?`};
/* Sopi plays along: she reacts to checks and hints, gives a tip when pressed, and speaks up after a quiet minute */
const F=window.FUN,TIP={sudoku:['Look for the row, column or box with the most numbers.','Which number is missing in the fullest row?','Pick one number and look where it can still go.'],target:['Which two numbers bring you close to the target?','Try a multiplication first, then correct with the rest.'],magic:['Find a line with only one empty cell.','Add the numbers in a line and take the total away from the magic sum.'],pyramid:['Start where two bricks in a triangle of three are known.','Going down? Subtract.'],scales:['Start with the row that has only one kind of fruit.','Use a weight you know in the next row.'],code:['Find a clue that tells you which digits are wrong.','Compare two clues that have a digit in common.'],key:['Suppose the first person has the key. Do the statements fit?','Count how many statements are true each time.']};
let tk=0,idle=0;const talk=(t,k)=>{if(F&&$('sopi').firstChild)F.talk(t,k)};
function tip(){if(!P||st.done)return ['Come and play. I will help you.','A little practice every day makes you strong.','Press the level that suits you best.'][tk++%3];const L=TIP[P.type];return L[tk++%L.length]}
function wake(){clearTimeout(idle);idle=setTimeout(()=>{if(P&&!st.done&&!document.hidden)talk('Take your time. Press me if you want a tip.','wave')},50000)}
['pointerdown','keydown'].forEach(k=>document.addEventListener(k,wake,{passive:true}));
function week(){const d=today(),o=[];for(let i=6;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);const n=((mem.days||{})[S.dayNo(x)]||[]).length;o.push(`<li class="${i?'':'now'}"><span aria-hidden="true">${'SMTWTFS'[x.getDay()]}</span><b aria-hidden="true">${n?'★':'·'}</b><span class="sr">${x.toLocaleDateString('en-GB',{weekday:'long'})}: ${n?'solved':'not solved'}</span></li>`)}$('week').innerHTML=o.join('')}
function levels(){const u=used();$('lv').innerHTML=S.LV.map((l,i)=>`<button type="button" data-l="${i}" aria-pressed="${i===lv}"${u?' disabled':''}>${l[0]}${solved(day(),i)?' ★':''}<small>${l[1]}</small></button>`).join('')}
function msg(t,c){const m=$('msg');m.textContent=t;m.className='msg '+(c||'');if(c==='no'&&F){F.play('no');talk(['Not yet. Look again, you are close.','Good try. Check one line at a time.','Almost. Change one thing and check again.'][tk++%3],'think')}}
const acts=(hint)=>`<div class="act"><button type="button" class="b p" id="chk">Check</button>${hint?'<button type="button" class="b" id="hint">Give me a hint</button>':''}<button type="button" class="b" id="show">Show the answer</button></div>`;
const pad=(ds)=>`<div class="pad">${ds.map(d=>`<button type="button" data-d="${d}">${d}</button>`).join('')}<button type="button" data-d="x" aria-label="Delete">⌫</button></div>`;
function draw(){const d=day(),k=S.kindOf(d),u=used(),v=visitor();if(u&&u.used==='puzzle'&&u.lv>=0)lv=u.lv;st={done:true,v:null,sel:-1};
 $('ttl').textContent=k[1];$('date').textContent=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'. One free puzzle a day.';
 week();levels();msg('');$('after').innerHTML='';const box=(h,t,b)=>{$('card').innerHTML=`<h2 style="margin:0 0 6px;font-size:23px">${h}</h2><p class="how">${t}</p>${b||''}`};$('lv').hidden=!v||!!(u&&!(u.lv>=0));
 if(!v)return box('Sign up once, then play every day','It is free and takes a minute. Under 18? Please ask a parent to sign up with their own name and number.','<div class="act"><a class="b p" href="../#puzzle">Sign up free</a></div>');
 if(!u)return box(`Choose your level, ${esc(String(v.name||'').split(' ')[0]||'friend')}`,`You get one free puzzle a day, so pick the level that suits you best: <b>${S.LV[lv][0]}</b>, ${S.LV[lv][1].toLowerCase()}.`,'<div class="act"><button type="button" class="b p" id="start">Start today’s puzzle</button></div>');
 if(!(u.lv>=0))return box('Today’s free activity is done',(u.used==='quiz'&&!u.server?'You chose the 20 reasoning questions today.':'You have already used it on another device.')+' Come back tomorrow for a new puzzle.','<div class="act"><a class="b p" href="../">Explore Sopaan</a></div>');
 P=S.make(d,lv);st={done:false,v:null,sel:-1};wake();if(!u.seen&&!solved(d,lv))talk('Here we go! Press me for a tip.','wave');({sudoku:cells,magic:cells,pyramid:cells,code:cells,target:tgt,scales:scl,key:key})[P.type]();
 if(solved(d,lv)||u.seen){show();msg(solved(d,lv)?'Solved today. A new puzzle arrives tomorrow.':'This was today’s answer. A new puzzle arrives tomorrow.',solved(d,lv)?'ok':'')}}
async function start(b){const v=visitor();if(!v)return draw();b.disabled=true;b.textContent='One moment…';let j=null;try{const n=new Date(),z=x=>String(x).padStart(2,'0');j=await(await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'freeUse',vid:v.vid,kind:'puzzle:'+S.kindOf(day())[0]+':'+S.LV[lv][0],day:n.getFullYear()+'-'+z(n.getMonth()+1)+'-'+z(n.getDate())})})).json()}catch(e){}
 if(j&&!j.ok&&j.used){wr('sp_bg',{d:ymd(),used:'quiz',server:true});return draw()}
 if(j&&!j.ok&&/sign up again/i.test(j.msg||'')){try{localStorage.removeItem('sp_visitor')}catch(e){}return draw()}
 wr('sp_bg',{d:ymd(),used:'puzzle',lv});draw()}
/* grids: sudoku, magic, pyramid, code */
function cells(){const p=P;st.v=p.type==='code'?Array(p.n).fill(0):p.given.slice();const multi=p.type==='magic'||p.type==='pyramid';
 const c=(i,x)=>p.type!=='code'&&p.given[i]?`<span class="cell fix ${x||''}">${p.given[i]}</span>`:`<button type="button" class="cell ${x||''}" data-c="${i}"></button>`;let h='';
 if(p.type==='sudoku')h=`<div class="grid sud" style="grid-template-columns:repeat(${p.n},1fr);max-width:${[250,360,440][lv]}px">${p.sol.map((_,i)=>{const R=Math.floor(i/p.n),C=i%p.n;return c(i,((C+1)%p.bw===0&&C<p.n-1?'br1 ':'')+((R+1)%p.bh===0&&R<p.n-1?'bb1':''))}).join('')}</div>`;
 if(p.type==='magic')h=`<div class="grid mag" style="grid-template-columns:repeat(${p.n},1fr);max-width:${p.n*76}px">${p.sol.map((_,i)=>c(i)).join('')}</div>`;
 if(p.type==='pyramid'){let i=0;h='<div class="pyr">'+[...Array(p.h)].map((_,r)=>'<div>'+[...Array(r+1)].map(()=>c(i++)).join('')+'</div>').join('')+'</div>'}
 let pre='';if(p.type==='code'){pre=`<ul class="cl">${p.clues.map(q=>`<li><span class="d">${q.g.map(x=>`<span>${x}</span>`).join('')}</span><span>${clue(q.m,p.n)}</span></li>`).join('')}</ul>`;h=`<div class="code">${p.sol.map((_,i)=>c(i)).join('')}</div>`}
 const D=p.type==='sudoku'?p.n:p.type==='code'?p.D:9;
 $('card').innerHTML=`<p class="how">${HOW[p.type](p)}</p>${pre}<div class="board">${h}</div>${pad([...Array(D).keys()].map(x=>x+1).concat(multi?[0]:[]))}${acts(p.type!=='code')}`;
 const first=$('card').querySelector('[data-c]');if(first)pick(+first.dataset.c);paint()}
function clue(m,n){const [a,b]=m,w=x=>['No','One','Two','Three','Four'][x]+(x===1?' digit is':' digits are');if(!a&&!b)return 'Nothing is correct.';const o=[];if(a)o.push(`${w(a)} correct and in the right place.`);if(b)o.push(`${w(b)} correct but in the wrong place.`);return o.join(' ')}
function pick(i){st.sel=i;$('card').querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('sel',+b.dataset.c===i&&!st.done))}
function paint(){$('card').querySelectorAll('[data-c]').forEach(b=>{const i=+b.dataset.c,v=st.v[i];b.textContent=v||'';b.setAttribute('aria-label',`Square ${i+1}, ${v||'empty'}`)})}
function type(d){if(st.done||st.sel<0)return;const i=st.sel,one=P.type==='sudoku'||P.type==='code';if(d==='x')st.v[i]=one?0:Math.floor((st.v[i]||0)/10);else{d=+d;if(one){if(!d||d>(P.n&&P.type==='sudoku'?P.n:P.D))return;st.v[i]=d}else{const nv=(st.v[i]||0)*10+d;st.v[i]=nv>999?d:nv}}
 const b=$('card').querySelector(`[data-c="${i}"]`);b.classList.remove('bad','good');paint();msg('');if(P.type==='code'&&d!=='x'&&i<P.n-1)pick(i+1)}
function cellCheck(){const B=[...$('card').querySelectorAll('[data-c]')],e=st.v.filter(v=>!v).length;
 if(P.type==='code'){if(e)return msg('Fill every square first.','no');const bad=P.clues.findIndex(q=>S.mark(st.v,q.g).join()!==q.m.join());if(new Set(st.v).size<P.n)return msg('All the digits are different.','no');if(bad>=0)return msg(`Not yet. Your code does not fit clue ${bad+1}.`,'no');return win()}
 let w=0;B.forEach(b=>{const i=+b.dataset.c,x=st.v[i]&&st.v[i]!==P.sol[i];b.classList.toggle('bad',!!x);if(x)w++});
 if(w)return msg(`${w} ${w===1?'number needs':'numbers need'} another look (shown in red).`,'no');if(e)return msg(`So far, so good. ${e} still to go.`,'ok');win()}
function cellHint(){const e=st.v.map((v,i)=>v===P.sol[i]?-1:i).filter(i=>i>=0);if(!e.length)return msg('Everything is right. Press Check!','ok');let i=e[0];
 const L=P.lines||P.tri;if(L){const f=L.find(l=>l.filter(x=>st.v[x]!==P.sol[x]).length===1);if(f)i=f.find(x=>st.v[x]!==P.sol[x])}
 st.v[i]=P.sol[i];paint();const b=$('card').querySelector(`[data-c="${i}"]`);b.classList.remove('bad');b.classList.add('good','pop');pick(i);msg('Here is one number. What does it tell you?','ok')}
/* target */
function tgt(){st.t=[];$('card').innerHTML=`<p class="how">${HOW.target(P)}</p><p class="big">Target<b>${P.target}</b></p><div class="expr" id="ex" aria-live="polite"></div><div class="tiles">${P.nums.map((n,i)=>`<button type="button" data-n="${i}">${n}</button>`).join('')}</div><div class="ops">${['+','−','×','÷','(',')'].map(o=>`<button type="button" data-o="${o}">${o}</button>`).join('')}<button type="button" data-o="x" aria-label="Delete">⌫</button></div>${acts(true)}`;ex()}
function ex(){$('ex').textContent=st.t.map(x=>x.n!==undefined?P.nums[x.n]:x.o).join(' ')||'Tap the numbers and signs';$('card').querySelectorAll('[data-n]').forEach(b=>b.disabled=st.done||st.t.some(x=>x.n===+b.dataset.n))}
function tgtCheck(){if(st.t.filter(x=>x.n!==undefined).length<P.nums.length)return msg('Use every number once.','no');let v;try{for(let i=1;i<st.t.length;i++)if(st.t[i].n!==undefined&&st.t[i-1].n!==undefined)throw 0;v=S.evalx($('ex').textContent)}catch(e){return msg('Something is missing between the numbers.','no')}
 if(Math.abs(v-P.target)<1e-9)return win($('ex').textContent+' = '+P.target);msg(`That makes ${+v.toFixed(2)}. You need ${P.target}.`,'no')}
/* scales */
const fruit=(c)=>P.F.map((f,i)=>c[i]?Array(c[i]).fill(f[0]).join(' + '):'').filter(Boolean).join(' + ');
function scl(){$('card').innerHTML=`<p class="how">${HOW.scales()}</p><ul class="sc">${P.Q.map(q=>`<li>${fruit(q.c)}${q.m.some(Boolean)?' − '+fruit(q.m):''} = ${q.t}</li>`).join('')}<li class="q">${fruit(P.ask)} = ?</li></ul><p class="how" style="text-align:center">Find each weight, and then the total.</p><div class="fr">${P.F.map((f,i)=>`<label><span aria-label="${f[1]}">${f[0]}</span>=<input inputmode="numeric" maxlength="3" data-f="${i}"></label>`).join('')}<label><span style="font-size:19px">Total</span>=<input inputmode="numeric" maxlength="4" data-f="t"></label></div>${acts(true)}`}
function sclCheck(){const I=[...$('card').querySelectorAll('[data-f]')];let ok=0;I.forEach(x=>{const w=x.dataset.f==='t'?P.ans:P.sol[+x.dataset.f],g=x.value.trim()!==''&&+x.value===w;x.classList.toggle('good',g);x.classList.toggle('bad',!g&&x.value.trim()!=='');if(g)ok++});if(I[I.length-1].classList.contains('good'))return win();msg(ok?'Good start. The green ones are right.':'Not yet. Try the row that has only two kinds of fruit.',ok?'ok':'no')}
/* key */
function key(){$('card').innerHTML=`<p class="how">${HOW.key(P)}</p><div class="say">${P.N.map((n,i)=>`<button type="button" data-w="${i}" aria-pressed="false"><b>${n}</b><span>“${esc(P.say[i])}”</span></button>`).join('')}</div><p class="how">Tap the person who has the key.</p>${acts(false)}`}
function keyCheck(){if(st.sel<0)return msg('Tap a person first.','no');if(st.sel===P.sol)return win();const t=P.table[st.sel];$('card').querySelector(`[data-w="${st.sel}"]`).classList.add('bad');msg(`If ${t[0]} had the key, ${t[1]===0?'nobody':t[1]===1?'one person':t[1]+' people'} would be telling the truth. That does not fit.`,'no')}
function why(){if(P.type==='key')return P.table.map(t=>`<p>If ${t[0]===P.N[P.sol]?`<b>${t[0]}</b>`:t[0]} has it, ${t[1]} ${t[1]===1?'statement is':'statements are'} true.${t[0]===P.N[P.sol]?' <b>This fits.</b>':''}</p>`).join('');
 if(P.type==='target')return `<p>One way: <b>${P.eg} = ${P.target}</b></p>`;if(P.type==='scales')return `<p>${P.F.map((f,i)=>f[0]+' = '+P.sol[i]).join(', ')}. The total is <b>${P.ans}</b>.</p>`;if(P.type==='code')return `<p>The code is <b>${P.sol.join(' ')}</b>. Check it against each clue.</p>`;return ''}
function end(){st.done=true;st.sel=P.type==='key'?P.sol:st.sel;$('card').querySelectorAll('button,input').forEach(b=>b.disabled=true);$('card').querySelectorAll('.sel').forEach(b=>b.classList.remove('sel'));if(P.type==='key')$('card').querySelector(`[data-w="${P.sol}"]`).classList.add('good')}
function win(){end();if(F){F.win('Congratulations! You solved it.',S.kindOf(day())[1]+', '+S.LV[lv][0]+' level. See you tomorrow!');talk('You did it! I am proud of you.','cheer')}$('card').querySelectorAll('[data-c]').forEach(b=>b.classList.add('good'));mem.days=mem.days||{};const n=S.dayNo(day()),a=mem.days[n]||[];if(!a.includes(lv))a.push(lv);mem.days[n]=a;for(const k in mem.days)if(+k<S.dayNo(today())-40)delete mem.days[k];put(mem);week();levels();
 msg(PRAISE[(n+lv)%4]+' A new puzzle arrives tomorrow.','ok');const w=why();
 $('after').innerHTML=(w&&P.type!=='target'?`<div class="why">${w}</div>`:'')+`<div class="act" style="margin-top:14px"><button type="button" class="b p" id="share">Challenge a friend</button></div>`}
function show(){const u=used();if(u&&!solved(day(),lv)){u.seen=1;wr('sp_bg',u)}if(P.sol&&P.type!=='key'&&P.type!=='scales'){st.v=P.sol.slice();paint()}if(P.type==='scales')$('card').querySelectorAll('[data-f]').forEach(x=>x.value=x.dataset.f==='t'?P.ans:P.sol[+x.dataset.f]);if(P.type==='target')$('ex').textContent=P.eg;end();msg('Here is the answer. A new puzzle arrives tomorrow.');const w=why();$('after').innerHTML=w?`<div class="why">${w}</div>`:''}
async function share(){const t=`I solved today’s Sopaan puzzle, “${S.kindOf(day())[1]}” (${S.LV[lv][0]} level). Can you? A new free one every day: www.brainmindacd.com`;try{if(navigator.share){await navigator.share({text:t});return}await navigator.clipboard.writeText(t);msg('Copied. Paste it into a message to a friend.','ok')}catch(e){if(e&&e.name==='AbortError')return;msg(t)}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset;
 if(q.l!==undefined){if(used())return;lv=+q.l;mem.lv=lv;put(mem);draw();return} if(b.id==='start')return void start(b);if(b.id==='share')return share();if(st.done)return;
 if(q.c!==undefined)return pick(+q.c);if(q.d!==undefined)return type(q.d);
 if(q.n!==undefined){st.t.push({n:+q.n});msg('');return ex()}if(q.o!==undefined){q.o==='x'?st.t.pop():st.t.push({o:q.o});msg('');return ex()}
 if(q.w!==undefined){st.sel=+q.w;$('card').querySelectorAll('[data-w]').forEach(x=>{const on=x===b;x.classList.toggle('sel',on);x.classList.remove('bad');x.setAttribute('aria-pressed',on)});return msg('')}
 if(b.id==='chk')return({target:tgtCheck,scales:sclCheck,key:keyCheck}[P.type]||cellCheck)();
 if(b.id==='show')return show();
 if(b.id==='hint'){if(P.type==='target'){const l=P.eg.replace(/[()]/g,'').split(' ');return msg(`You could start with ${l[0]} ${l[1]} ${l[2]}.`,'ok')}if(P.type==='scales'){const x=[...$('card').querySelectorAll('[data-f]')].find(z=>z.dataset.f!=='t'&&+z.value!==P.sol[+z.dataset.f]);if(!x)return msg('You have every weight. Now work out the last row.','ok');x.value=P.sol[+x.dataset.f];x.classList.remove('bad');x.classList.add('good');return msg('Here is one weight. Use it in another row.','ok')}cellHint()}});
document.addEventListener('keydown',e=>{if(st.done||!P||!['sudoku','magic','pyramid','code'].includes(P.type)||e.ctrlKey||e.metaKey||e.altKey)return;if(/^\d$/.test(e.key)){type(e.key);e.preventDefault()}else if(e.key==='Backspace'||e.key==='Delete'){type('x');e.preventDefault()}
 else if(/^Arrow/.test(e.key)&&st.sel>=0){const B=[...$('card').querySelectorAll('[data-c]')],c=B.find(b=>+b.dataset.c===st.sel).getBoundingClientRect(),dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0;let best=null,bd=1e9;B.forEach(b=>{const r=b.getBoundingClientRect(),x=r.left-c.left,y=r.top-c.top,a=dx?x*dx:y*dy,o=Math.abs(dx?y:x);if(a>4){const d=a+o*3;if(d<bd){bd=d;best=b}}});if(best){pick(+best.dataset.c);best.focus()}e.preventDefault()}});
let shown=S.dayNo(today());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.dayNo(today())!==shown){shown=S.dayNo(today());draw()}});
if(F)F.sopi($('sopi'),'Hello! I am Sopi. Shall we solve one together?',tip);
draw();
})();
