/* Sounds, crackers and an active Sopi. Every sound is made here in the browser, very soft, and the visitor can switch it off. */
(()=>{
const W=window,D=document,slow=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let on=true,vol=1; try{ on=localStorage.getItem('sopaan_snd')!=='0'; const v=localStorage.getItem('sopi_vol'); if(v!==null) vol=Math.max(0,Math.min(1,+v)); }catch(e){}
let A=null; const ctx=()=>{ if(!A){ const C=W.AudioContext||W.webkitAudioContext; if(!C) return null; try{ A=new C(); }catch(e){ return null; } } if(A.state==='suspended') A.resume(); return A; };
function tone(f,t0,d,v,type,f2){ const a=ctx(); if(!a) return; const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0; o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*vol),t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(a.destination); o.start(t); o.stop(t+d+.02); }
let NB=null; function bang(t0,v){ const a=ctx(); if(!a) return; if(!NB){ NB=a.createBuffer(1,a.sampleRate*.4,a.sampleRate); const c=NB.getChannelData(0); for(let i=0;i<c.length;i++) c[i]=(Math.random()*2-1)*Math.pow(1-i/c.length,3); } const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter(); s.buffer=NB; f.type='lowpass'; f.frequency.value=900+Math.random()*1400; g.gain.value=v*vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime+t0); }
const S={
 tap(){ tone(620,0,.055,.035,'sine',760); },
 key(){ tone(880,0,.045,.03,'triangle'); },
 next(){ tone(520,0,.07,.035,'sine',700); tone(780,.06,.08,.03); },
 right(){ [659,784,1047].forEach((f,i)=>tone(f,i*.09,.22,.06,'triangle')); },
 boom(){ [.35,.7,1.05,1.65].forEach(t=>bang(t,.12)); },
 near(){ tone(440,0,.12,.04,'sine'); tone(494,.11,.16,.04); },
 no(){ tone(330,0,.14,.04,'sine',290); },
 win(){ [523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.11,.32,.06,'triangle')); [.35,.7,1.05,1.3,1.75].forEach(t=>bang(t,.16)); }};
const play=k=>{ if(on&&S[k]) try{ S[k](); }catch(e){} };
const btns=()=>D.querySelectorAll('[data-snd]').forEach(b=>{ b.setAttribute('aria-pressed',on); b.innerHTML=icon()+`<span>${on?'Sound on':'Sound off'}</span>`; });
const icon=()=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${on?'<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
const soundBtn=c=>`<button type="button" class="fun-snd ${c||''}" data-snd aria-pressed="${on}">${icon()}<span>${on?'Sound on':'Sound off'}</span></button>`;
/* a soft tick for each button and link; quiet for teachers and the office, and inside tests */
const quiet=()=>{ try{ return typeof role!=='undefined'&&typeof token!=='undefined'&&token&&role!=='student'; }catch(e){ return false; } };
D.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('button,a[href],summary,[role=button],[role=tab],input[type=checkbox],input[type=radio],select'); if(!b) return;
 if(b.matches('[data-snd]')){ on=!on; try{ localStorage.setItem('sopaan_snd',on?'1':'0'); }catch(x){} btns(); play('tap'); return; } if(b.disabled||quiet()||b.closest('.bgx,[id^=pl],.dgwrap')) return; try{ on=localStorage.getItem('sopaan_snd')!=='0'; }catch(x){} play(b.closest('.pad,.ops,.tiles,.grid,.pyr,.code')?'key':'tap'); },true);
/* crackers: rockets, sparks and paper, about three seconds, then the page is free again */
let run=0; function crackers(){ if(slow()) return; const c=D.createElement('canvas'),id=++run; c.className='fun-cv'; c.setAttribute('aria-hidden','true'); D.body.appendChild(c); const r=Math.min(2,W.devicePixelRatio||1),w=innerWidth,h=innerHeight; c.width=w*r; c.height=h*r; const g=c.getContext('2d'); g.scale(r,r);
 const C=['#F4B740','#5B3FD6','#E8574A','#1FA97A','#3B8FE0','#FF8FC0'],p=[],R=(a,b)=>a+Math.random()*(b-a); const rk=[0,.34,.68,1.02,1.3,1.75].map((t,i)=>({t,x:w*[.25,.72,.5,.15,.85,.5][i],y:h*R(.18,.4),c:C[i%6]})); for(let i=0;i<90;i++) p.push({k:1,x:i%2?-8:w+8,y:h*R(.5,.75),vx:(i%2?1:-1)*R(120,620),vy:-R(260,720),s:R(5,10),c:C[i%6],a:R(0,6),va:R(-9,9),l:R(2.2,3.400),t:R(0,.5)});
 let t0=0,last=0; const fr=ts=>{ if(!t0) t0=last=ts; const t=(ts-t0)/1000,dt=Math.min(.04,(ts-last)/1000); last=ts; g.clearRect(0,0,w,h);
  rk.forEach(z=>{ if(t<z.t) return; const u=(t-z.t)/.35; if(u<1){ g.strokeStyle=z.c; g.lineWidth=3; g.beginPath(); const y=h-(h-z.y)*u; g.moveTo(z.x,y); g.lineTo(z.x,y+26); g.stroke(); } else if(!z.d){ z.d=1; for(let i=0;i<46;i++){ const a=i/46*6.283,v=R(90,300); p.push({x:z.x,y:z.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:Math.random()<.3?'#FFE08A':z.c,s:R(2,4),l:R(.8,1.400),t}); } } });
  p.forEach(q=>{ const e=t-q.t; if(e<0||e>q.l) return; q.vy+=(q.k?620:200)*dt; if(q.k){ q.vx*=1-1.400*dt; q.vy=Math.min(q.vy,190); } else { q.vx*=1-1.800*dt; q.vy*=1-1.200*dt; } q.x+=q.vx*dt; q.y+=q.vy*dt; g.globalAlpha=Math.min(1,(q.l-e)*2); g.fillStyle=q.c; if(q.k){ q.a+=q.va*dt; g.save(); g.translate(q.x,q.y); g.rotate(q.a); g.fillRect(-q.s/2,-q.s/4,q.s,q.s/1.700); g.restore(); } else { g.beginPath(); g.arc(q.x,q.y,q.s,0,7); g.fill(); } }); g.globalAlpha=1;
  if(t<3.800&&id===run&&c.isConnected) requestAnimationFrame(fr); else c.remove(); }; requestAnimationFrame(fr); setTimeout(()=>c.remove(),6000); }
/* Sopi: looks at the pointer, jumps, claps, thinks and talks. at = the element that holds her */
const FACE=`<svg viewBox="0 0 120 124" aria-hidden="true"><ellipse class="fs-sh" cx="62" cy="118" rx="22" ry="3.600" fill="#16264A" opacity=".16"/><g class="fs-all"><path class="fs-tail" d="M46 76C48 91 58 95 70 94C83 93 89 98 85 103C81 107 73 105 75 100C66 99 65 111 78 112C95 113 103 100 94 91C88 85 78 84 74 76Z" fill="#F28C5B"/><g class="fs-r"><path d="M86 62Q101 56 104 41" stroke="#F28C5B" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="104" cy="37" r="7" fill="#F28C5B"/><path d="M98 46Q104 50 110 46" stroke="#E0A93B" stroke-width="4" fill="none" stroke-linecap="round"/></g><g class="fs-l"><path d="M33 62Q19 66 18 78" stroke="#F28C5B" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M13 76Q18 81 24 78" stroke="#E0A93B" stroke-width="4" fill="none" stroke-linecap="round"/></g><path d="M60 13C86 13 92 35 92 52C92 72 80 84 60 84C40 84 28 72 28 52C28 35 34 13 60 13Z" fill="#F9A36F"/><path d="M36 68Q60 84 84 68L82 79Q60 93 38 79Z" fill="#2F9E8F"/><circle cx="60" cy="82" r="5" fill="#FFD36B"/><ellipse cx="60" cy="47" rx="27" ry="22" fill="#FFF3E4"/><g class="fs-eye"><g class="fs-look"><circle cx="50" cy="44" r="5" fill="#16264A"/><circle cx="51.600" cy="42.400" r="1.600" fill="#fff"/><circle cx="70" cy="44" r="5" fill="#16264A"/><circle cx="71.600" cy="42.400" r="1.600" fill="#fff"/></g></g><path class="fs-mo" d="M53 54Q60 62 67 54Q60 58 53 54Z" fill="#B4432F" stroke="#B4432F" stroke-width="2" stroke-linejoin="round"/><circle cx="41" cy="53" r="4" fill="#F28C5B" opacity=".6"/><circle cx="79" cy="53" r="4" fill="#F28C5B" opacity=".6"/><path d="M60 14Q57 4 66 3" stroke="#2F9E8F" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="68" cy="4" r="4" fill="#FFE08A"/></g></svg>`;
let host=null,bub=null,tm=0; function mood(k,ms){ if(!host) return; host.dataset.mood=''; void host.offsetWidth; host.dataset.mood=k; clearTimeout(host._t); host._t=setTimeout(()=>{ host.dataset.mood=''; },ms||1600); }
function talk(t,k,ms){ if(!bub) return; bub.textContent=t; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); if(k) mood(k,ms); }
function sopi(el,first,tap){ host=el; el.classList.add('fun-sopi'); el.innerHTML=`<p class="fs-b" aria-live="polite"></p><button type="button" class="fs-f" aria-label="Sopi, your study friend. Press for a tip">${FACE}</button>`; bub=el.querySelector('.fs-b'); talk(first,'wave',2400); el.querySelector('.fs-f').addEventListener('click',()=>{ const t=tap&&tap(); if(t) talk(t,'hop'); });
 const look=el.querySelector('.fs-look'); addEventListener('pointermove',e=>{ if(tm) return; tm=requestAnimationFrame(()=>{ tm=0; const r=el.querySelector('.fs-f').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height*.35,n=Math.hypot(dx,dy)||1; look.style.transform=`translate(${(dx/n*3).toFixed(1)}px,${(dy/n*2.400).toFixed(1)}px)`; }); },{passive:true}); }
/* the big moment */
function win(title,text){ play('win'); crackers(); mood('cheer',4200); D.querySelectorAll('.fun-win').forEach(x=>x.remove()); const b=D.createElement('div'); b.className='fun-win'; b.setAttribute('role','status'); b.innerHTML=`<div class="fun-sopi" data-mood="cheer">${FACE}</div><div><b></b><span></span></div>`; b.querySelector('b').textContent=title; b.querySelector('span').textContent=text||''; D.body.appendChild(b); setTimeout(()=>b.classList.add('go'),4200); setTimeout(()=>b.remove(),4700); }
const st=D.createElement('style'); st.textContent=`
.fun-cv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998}
.fun-win{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:9999;pointer-events:none;display:flex;align-items:center;gap:16px;background:#1D1838;color:#fff;border-radius:24px;padding:16px 28px 16px 16px;box-shadow:0 18px 50px rgba(29,24,56,.35);width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box}
.fun-win .fun-sopi{width:88px;height:91px;flex:none;background:#fff;border-radius:20px;padding:6px;box-sizing:border-box}.fun-win b{display:block;font-size:26px;line-height:1.15;color:#F4B740}.fun-win span{display:block;font-size:17px;line-height:1.35;margin-top:4px}
.fun-sopi svg{width:100%;height:100%;overflow:visible;display:block}
.fun-snd{font:inherit;font-size:15px;font-weight:600;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:8px 14px;border-radius:99px;border:1.5px solid #C9C2E6;background:#fff;color:#1E1B4B;cursor:pointer}.fun-snd.dk{background:none;border-color:#8B82B8;color:#fff}
@media(prefers-reduced-motion:no-preference){
.fun-win{animation:fwin .45s cubic-bezier(.2,1.5,.4,1)}.fun-win.go{opacity:0;transition:opacity .4s}@keyframes fwin{0%{transform:translateX(-50%) scale(.6);opacity:0}}
.fun-sopi .fs-look{transition:transform .12s}.fun-sopi .fs-eye{transform-box:fill-box;transform-origin:center;animation:fsb 4.200s infinite}@keyframes fsb{0%,95%,100%{transform:scaleY(1)}97.500%{transform:scaleY(.08)}}
.fun-sopi .fs-all{animation:fsf 3.400s ease-in-out infinite}@keyframes fsf{50%{transform:translateY(-4px)}}
.fun-sopi .fs-r{transform-origin:86px 62px}.fun-sopi .fs-l{transform-origin:33px 62px}
.fun-sopi[data-mood=wave] .fs-r{animation:fsw .4s ease-in-out 5 alternate}@keyframes fsw{to{transform:rotate(-26deg)}}
.fun-sopi[data-mood=hop] .fs-all{animation:fsh .42s ease-out 2}@keyframes fsh{40%{transform:translateY(-16px)}}
.fun-sopi[data-mood=cheer] .fs-all{animation:fsh .5s ease-out infinite}.fun-sopi[data-mood=cheer] .fs-r{animation:fsw .25s ease-in-out infinite alternate}.fun-sopi[data-mood=cheer] .fs-l{animation:fsl .25s ease-in-out infinite alternate}@keyframes fsl{from{transform:rotate(80deg)}to{transform:rotate(112deg)}}
.fun-sopi .fs-mo{transform-box:fill-box;transform-origin:center}.fun-sopi[data-mood=talk] .fs-mo{animation:fsm .22s infinite alternate}@keyframes fsm{to{transform:scaleY(2.6)}}
.fun-sopi[data-mood=think] .fs-all{animation:fst .5s ease-in-out 2 alternate}@keyframes fst{to{transform:rotate(-5deg)}}
.fs-b.pop{animation:fbp .3s ease-out}@keyframes fbp{0%{transform:scale(.92);opacity:.3}}}
@media(max-width:560px){.fun-win{padding:12px 18px 12px 12px;gap:12px}.fun-win b{font-size:21px}.fun-win span{font-size:15.500px}.fun-win .fun-sopi{width:66px;height:69px}}
`; D.head.appendChild(st);
W.FUN={play,win,crackers,soundBtn,sopi,talk,mood,FACE};
})();
