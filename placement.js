/* Placement test questions: chosen for the grade, with new numbers and a new order every time.
   Level 0 = number basics, 1 = middle school, 2 = Algebra 1, 3 = Algebra 2 and geometry, 4 = pre-calculus, 5 = calculus */
(function(){
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), P=L=>L[R(0,L.length-1)], N=n=>String(n).replace(/-/g,'−'), C=n=>Number(n).toLocaleString('en-US'), g=(a,b)=>b?g(b,a%b):Math.abs(a);
const F=(a,b)=>{ if(b<0){a=-a;b=-b;} const d=g(a,b)||1; a/=d;b/=d; return b===1?N(a):N(a)+'/'+b; }, S=(n,x='')=>(n<0?'− ':'+ ')+(Math.abs(n)===1&&x?'':Math.abs(n))+x, K=(n,x)=>n===1?x:n===-1?'−'+x:N(n)+x, sup={0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹','-':'⁻'}, U=n=>[...String(n)].map(c=>sup[c]).join('');
const sh=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=R(0,i); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* each maker returns [question, right answer, wrong answers…] */
const B=[[
 ()=>{ const a=R(312,689),b=R(145,298); return [`${a} + ${b} = ?`,a+b,a+b-10,a+b+100,a+b+1]; },
 ()=>{ const a=R(5,9)*100+R(0,4)*10+R(1,4),b=R(1,3)*100+R(6,9)*10+R(6,9); return [`${a} − ${b} = ?`,a-b,a-b+10,a-b+100,a-b-1]; },
 ()=>{ const a=R(12,29),b=R(6,9); return [`${a} × ${b} = ?`,a*b,a*b+b,a*b-10,a*b+10]; },
 ()=>{ const b=R(4,9),q=R(12,24); return [`${b*q} ÷ ${b} = ?`,q,q+1,q-2,q+10]; },
 ()=>{ const d=P([3,4,5,6,8]),q=R(4,9),n=d*q; return [`What is 1/${d} of ${n}?`,q,q+1,n-d,q*2]; },
 ()=>{ const l=R(7,14),w=R(3,6); return [`A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter?`,2*(l+w)+' cm',l*w+' cm',l+w+' cm',2*l+w+' cm']; },
 ()=>{ const l=R(6,12),w=R(3,5); return [`A garden is ${l} m long and ${w} m wide. What is its area?`,l*w+' m²',2*(l+w)+' m²',l+w+' m²',l*w+w+' m²']; },
 ()=>{ const p=R(3,8),n=R(4,9),t=Math.ceil((p*n+3)/10)*10; return [`A pen costs $${p}. You buy ${n} pens and pay with $${t}. How much change do you get?`,'$'+(t-p*n),'$'+(t-p*n+2),'$'+p*n,'$'+(t-p-n)]; },
 ()=>{ const h=R(1,4),m=P([15,20,25,35,40]),a=P([30,45,50]),e=m+a,f=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0'),t=h*60+e; return [`A film starts at ${h}:${m} p.m. and lasts ${a} minutes. When does it end?`,f(t)+' p.m.',f(t+10)+' p.m.',f(t-15)+' p.m.',f(t+60)+' p.m.']; },
 ()=>{ const a=R(2,8),b=R(2,9),c=R(2,9),n=a*1000+b*100+c; return [`Which number is ${['','one','two','three','four','five','six','seven','eight'][a]} thousand, ${b} hundreds and ${c} ones?`,C(n),C(a*1000+b*10+c),C(a*1000+b*100+c*10),C(a*10000+b*100+c)]; },
 ()=>{ const s=R(3,9),d=R(4,9),q=i=>s+i*d; return [`What comes next? ${q(0)}, ${q(1)}, ${q(2)}, ${q(3)}, …`,q(4),q(4)+1,q(4)-2,q(5)]; }
],[
 ()=>{ const [a,b,c,d]=P([[3,4,1,6],[2,3,1,4],[5,6,1,4],[3,8,1,3],[1,2,2,5],[3,5,1,4]]); return [`${a}/${b} + ${c}/${d} = ?`,F(a*d+c*b,b*d),F(a+c,b+d),F(a*d-c*b,b*d),F(a*c,b*d)]; },
 ()=>{ const p=P([15,35,45,65]),n=P([120,160,240,280,360]); return [`What is ${p}% of ${n}?`,p*n/100,p*n/100+12,p*n/100-6,p*n/100*2]; },
 ()=>{ const a=R(2,4),b=P([5,7,9]),k=R(4,8); return [`A class has boys and girls in the ratio ${a} : ${b}. There are ${k*(a+b)} students. How many are girls?`,k*b,k*a,k*b+k,k*b-b]; },
 ()=>{ const a=R(4,12),b=R(5,15),c=R(2,5); return [`Work out −${a} + ${b} × (−${c}).`,N(-a-b*c),N(-a+b*c),N((b-a)*-c),N(a-b*c)]; },
 ()=>{ const x=R(4,12),a=R(3,7),b=R(5,20); return [`Solve ${a}x + ${b} = ${a*x+b}.`,'x = '+x,'x = '+(x+1),'x = '+(x+b),'x = '+(x-2)]; },
 ()=>{ const n=P([400,600,800,1200]),p=P([15,20,30,35]); return [`A bag costs $${n/10}. It is on sale for ${p}% less. What is the sale price?`,'$'+n/10*(100-p)/100,'$'+n/10*p/100,'$'+(n/10-p/10),'$'+n/10*(100+p)/100]; },
 ()=>{ const a=R(38,72),b=R(41,66); return [`Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`,180-a-b+'°',180-a+'°',a+b+'°',190-a-b+'°']; },
 ()=>{ const v=P([45,55,60,65,80]),t=P([1.5,2.5,3.5]); return [`A train travels at ${v} km/h for ${t} hours. How far does it go?`,v*t+' km',v*(t-.5)+' km',v+t*10+' km',v*(t+1)+' km']; },
 ()=>{ const m=R(6,12),d=[-3,-1,0,1,3],k=R(1,2),L=sh(d.map(x=>m+x*k)); return [`Find the mean of ${L.join(', ')}.`,m,m+1,m+3,5*m]; },
 ()=>{ const r=P([7,14,21]); return [`A circle has a radius of ${r} cm. What is its circumference? (Use π = 22/7.)`,44*r/7+' cm',22*r/7+' cm',22*r*r/7+' cm',44*r/7+r+' cm']; }
],[
 ()=>{ const x=P([-4,-3,2,3,4,5,6]),a=R(5,8),c=R(2,4),b=R(3,12),d=(a-c)*x-b; return [`Solve ${a}x − ${b} = ${c}x ${S(d)}.`.replace(' + 0',''),'x = '+N(x),'x = '+N(x+1),'x = '+N(-x),'x = '+N(x-2)]; },
 ()=>{ const a=P([2,3]),m=R(2,4),n=R(2,3),k=m*n-R(1,3),e=m*n-k; return [`Simplify (${a}${U(m)})${U(n)} × ${a}${U(-k)}.`,e===1?String(a):`${a}${U(e)}`,`${a}${U(m*n+k)}`,`${a}${U(m+n)}`,`${a}${U(-e)}`]; },
 ()=>{ const m=P([-3,-2,2,3,4]),x=R(1,3),y=R(1,6),w=R(2,3); return [`What is the slope of the line through (${x}, ${y}) and (${x+w}, ${N(y+m*w)})?`,N(m),N(-m),F(1,m),N(m*w)]; },
 ()=>{ const a=R(2,7),b=R(2,8); return [`Expand (x + ${a})(x − ${b}).`,`x² ${S(a-b,'x')} − ${a*b}`.replace(' + 0x',''),`x² ${S(a+b,'x')} − ${a*b}`,`x² ${S(b-a||1,'x')} − ${a*b}`.replace(/^(.*)$/,(z)=>a===b?`x² + ${2*a}x + ${a*b}`:z),`x² ${S(a-b||2,'x')} + ${a*b}`]; },
 ()=>{ const x=R(2,7),y=R(1,6); return [`Solve the system x + y = ${x+y} and x − y = ${N(x-y)}.`,`x = ${x}, y = ${y}`,`x = ${x+1}, y = ${y-1}`,`x = ${y}, y = ${x}`,`x = ${x+y}, y = ${N(x-y)}`].map((z,i,L)=>i===3&&x===y?`x = ${x+2}, y = ${N(y-2)}`:z); },
 ()=>{ const a=P([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15]]); return [`A right triangle has legs of ${a[0]} cm and ${a[1]} cm. How long is the hypotenuse?`,a[2]+' cm',a[0]+a[1]+' cm',a[2]+2+' cm',a[2]*a[2]+' cm']; },
 ()=>{ const a=R(2,5),b=R(3,9),c=a*R(3,6)+b; return [`Solve the inequality ${a}x + ${b} < ${c}.`,'x < '+(c-b)/a,'x > '+(c-b)/a,'x < '+(c+b),'x < '+((c-b)/a+a)]; },
 ()=>{ const a=R(2,6),n=R(2,4),y=R(3,9),v=-n; return [`Find the value of ${a}x² − ${y} when x = ${N(v)}.`,N(a*v*v-y),N(-a*v*v-y),N(a*a*v*v-y),N(2*a*v-y)]; },
 ()=>{ const r=R(3,5),b=R(2,6),t=r+b; return [`A bag has ${r} red and ${b} blue balls. One ball is taken at random. What is the probability that it is red?`,F(r,t),F(b,t)===F(r,t)?F(1,t):F(b,t),`${r}/${b}`===F(r,b)||1?`${r}/${t+1}`:'',F(1,r)===F(r,t)?F(2,t+3):F(1,r)]; },
 ()=>{ const a=R(2,5),b=R(2,9); return [`Factor ${a}x² + ${a*b}x completely.`,`${a}x(x + ${b})`,`${a}(x² + ${b})`,`x(${a}x + ${b})`,`${a}x(x + ${a*b})`]; }
],[
 ()=>{ let p=R(1,5),q=R(2,7); if(p===q) q++; return [`Solve x² − ${p+q}x + ${p*q} = 0.`,...[[p,q],[-p,-q],[1,p*q+1],[-p,q]].map(([a,b])=>`x = ${N(Math.min(a,b))} or x = ${N(Math.max(a,b))}`)]; },
 ()=>{ const a=R(2,4),b=R(1,7),x=R(2,4); return [`f(x) = ${a}x + ${b} and g(x) = x². Find f(g(${x})).`,a*x*x+b,(a*x+b)**2,a*x+b+x*x,(a*x)**2+b]; },
 ()=>{ const [a,b,c]=P([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]); return [`In a right triangle, sin θ = ${a}/${c}. Find cos θ (θ is acute).`,`${b}/${c}`,`${a}/${b}`,`${c}/${b}`,`${c}/${a}`]; },
 ()=>{ const h=R(1,5),k=R(1,8); return [`What is the vertex of the parabola y = (x − ${h})² + ${k}?`,`(${h}, ${k})`,`(−${h}, ${k})`,`(${h}, −${k})`,`(${k===h?k+1:k}, ${h})`]; },
 ()=>{ const a=P([2,3,5,7]),k=R(2,4); return [`Simplify √${a*k*k}.`,`${k}√${a}`,`${a}√${k}`===`${k}√${a}`?`${k+1}√${a}`:`${a}√${k}`,`${k*k}√${a}`,`√${a}`]; },
 ()=>{ const t=R(0,2),h=R(1,6)*(R(0,1)?1:-1),c=h*h+(t===0?R(1,9):t===1?0:-R(1,9)); return [`How many real solutions does x² ${S(2*h,'x')} ${S(c)} = 0 have?`.replace(' + 0 =',' ='),...[['None','One','Two'],['One','None','Two'],['Two','None','One']][t],'Three']; },
 ()=>{ const r=P([3,6,9]),h=R(4,10); return [`A cone has a radius of ${r} cm and a height of ${h} cm. What is its volume?`,`${r*r*h/3}π cm³`,`${r*r*h}π cm³`,`${2*r*h}π cm³`,`${r*r*h/3+r}π cm³`]; },
 ()=>{ const a=R(3,9),d=R(3,7),n=P([10,15,20]); return [`An arithmetic sequence starts ${a}, ${a+d}, ${a+2*d}, … What is term number ${n}?`,a+(n-1)*d,a+n*d,n*d,a+(n-2)*d]; },
 ()=>{ const s=R(2,5),k=P([2,3]),A=s*R(3,6); return [`Two similar triangles have sides in the ratio 1 : ${k}. The smaller one has an area of ${A} cm². What is the area of the larger one?`,A*k*k+' cm²',A*k+' cm²',A+k+' cm²',A*k*k*k+' cm²']; },
 ()=>{ const a=R(1,4),b=R(5,9); return [`For which value of x is (x + ${a})/(x − ${b}) undefined?`,'x = '+b,'x = −'+a,'x = −'+b,'x = 0']; }
],[
 ()=>{ const b=P([2,3]),m=R(4,5),n=R(1,2); return [`Find log${b===2?'₂':'₃'} ${b**m} − log${b===2?'₂':'₃'} ${b**n}.`,m-n,m+n,b**m-b**n,b**(m-n)]; },
 ()=>{ const a=R(2,5),n=P([5,6]),s=a*(2**n-1); return [`A geometric sequence starts ${a}, ${2*a}, ${4*a}, … Find the sum of the first ${n} terms.`,s,a*2**(n-1),a*2**n,s*2+a]; },
 ()=>{ const [t,A,W1,W2]=P([['2 sin x = 1','x = 30° or 150°','x = 60° or 120°','x = 30° only'],['2 sin x = √3','x = 60° or 120°','x = 30° or 150°','x = 60° only'],['√2 sin x = 1','x = 45° or 135°','x = 45° only','x = 30° or 150°']]); return [`Solve ${t} for 0° ≤ x ≤ 180°.`,A,W1,W2,'x = 90°']; },
 ()=>{ const d=P([30,45,60,120,135,150]); return [`Write ${d}° in radians.`,...[d,180-d===d?d/3:180-d,d*2,d/3].map(x=>{ const z=F(x,180).split('/'); return (z[0]==='1'?'π':z[0]+'π')+(z[1]?'/'+z[1]:''); })]; },
 ()=>{ const a=R(2,5),b=R(1,9); return [`f(x) = ${a}x − ${b}. Find the inverse f⁻¹(x).`,`(x + ${b})/${a}`,`(x − ${b})/${a}`,`${a}x + ${b}`,`1/(${a}x − ${b})`]; },
 ()=>{ const n=R(5,8),k=2; return [`In how many ways can ${k} students be chosen from ${n}?`,n*(n-1)/2,n*(n-1),n*2,n*n]; },
 ()=>{ const a=R(1,4),r=R(-3,3)||2,v=r*r*r+a*r+5; return [`Find the remainder when x³ ${S(a,'x')} + 5 is divided by (x ${S(-r)}).`,...[v,-r*r*r-a*r+5,v+a+1,5].map(N)]; },
 ()=>{ const b=P([2,3,5]),x=R(2,3),c=R(1,2); return [`Solve ${b}^(x + ${c}) = ${b**(x+c)}.`,'x = '+x,'x = '+(x+c),'x = '+(x+c+1),'x = '+(b**x)]; },
 ()=>{ const [a,b]=P([[3,4],[6,8],[5,12],[8,6]]); return [`What is the size (magnitude) of the vector (${a}, −${b})?`,Math.hypot(a,b),a+b,N(a-b),a*a+b*b]; },
 ()=>{ const A=R(2,6),p=P([2,3,4]); return [`What is the period of y = ${A} sin(${p}x)? (x in radians)`,...[p===2?'π':p===4?'π/2':'2π/3',`${p}π`==='2π'?'4π':`${p}π`,p===2?'2π':'2π',`${A}π`==='2π'?'8π':`${A}π`]]; }
],[
 ()=>{ const a=R(2,6),x=R(1,3),v=3*x*x-a; return [`Find the derivative of x³ − ${a}x at x = ${x}.`,...[v,x**3-a*x,3*x*x,3*x*x+a].map(N)]; },
 ()=>{ const n=P([2,3]),b=P([2,3]); return [`Evaluate the integral of ${n+1}x${U(n)} from x = 0 to x = ${b}.`,b**(n+1),(n+1)*b**n,(n+1)*b**(n+1),b**n]; },
 ()=>{ const k=R(2,7); return [`Find the limit of sin(${k}x)/x as x → 0.`,k,F(1,k),0,'It does not exist']; },
 ()=>{ const a=R(2,5); return [`What is the derivative of e^(${a}x)?`,`${a}e^(${a}x)`,`e^(${a}x)`,`e^(${a}x)/${a}`,`${a}x e^(${a}x − 1)`]; },
 ()=>{ const a=R(2,6),b=R(1,9); return [`At which x does y = x² − ${2*a}x + ${b} have its minimum?`,'x = '+a,'x = '+2*a,'x = −'+a,'x = 0']; },
 ()=>{ const a=R(2,6); return [`Find the limit of (x² − ${a*a})/(x − ${a}) as x → ${a}.`,2*a,0,a,'It does not exist']; },
 ()=>{ return ['What is the derivative of x sin x?','sin x + x cos x','cos x','x cos x','sin x − x cos x']; },
 ()=>{ const a=R(2,5),b=R(1,6),t=R(2,4); return [`The position of a car is s = ${a}t² + ${b}t (meters, seconds). What is its velocity at t = ${t}?`,2*a*t+b+' m/s',a*t*t+b*t+' m/s',2*a*t+' m/s',a*t+b+' m/s']; },
 ()=>{ const a=R(2,7); return [`What is the integral of ${a}/x (x > 0)?`,`${a} ln x + C`,`−${a}/x² + C`,`${a}x + C`,`ln(${a}x) + C`]; }
]];
const PLAN={5:[6,6,3],6:[4,6,5],7:[3,5,5,2],8:[0,5,6,4],9:[0,4,5,4,2],10:[0,3,4,5,3],11:[0,0,4,4,4,3],12:[0,0,3,3,4,5],13:[0,3,3,3,3,3]};
const KEY='sopaan_pl_last';
/** 15 questions [level, text, options, index of the right answer]; the kinds asked last time wait for their turn */
function make(grade,cur){ const plan=PLAN[+grade]||PLAN[13], out=[]; let old=[]; try{ old=JSON.parse(localStorage.getItem(KEY)||'[]'); }catch(e){} const used=[];
  plan.forEach((n,lv)=>{ if(!n) return; const ids=sh(B[lv].map((_,i)=>i)), fresh=ids.filter(i=>old.indexOf(lv+'.'+i)<0), seen=ids.filter(i=>old.indexOf(lv+'.'+i)>=0);
    fresh.concat(seen).slice(0,n).forEach(i=>{ used.push(lv+'.'+i); const q=one(lv,i); if(cur&&cur!=='$'){ q[1]=q[1].replace(/\$/g,cur); q[2]=q[2].map(x=>x.replace(/\$/g,cur)); } out.push(q); }); });
  try{ localStorage.setItem(KEY,JSON.stringify(used)); }catch(e){} return out; }
function one(lv,i){ for(let k=0;k<60;k++){ const a=B[lv][i]().map(String), o=a.slice(1,5); if(new Set(o).size!==4||/NaN|undefined|Infinity/.test(o.join()+(/undefined\?$/.test(a[0])?'':a[0]))) continue; const s=sh([0,1,2,3]); return [lv,a[0],s.map(j=>o[j]),s.indexOf(0)]; } throw new Error('no question '+lv+'.'+i); }
/** the highest level that is secure: at least 60% right, level after level */
function band(Q,ans){ const L={}; Q.forEach((q,i)=>{ const x=L[q[0]]=L[q[0]]||{n:0,r:0}; x.n++; if(ans[i]===q[3]) x.r++; }); const ks=Object.keys(L).map(Number).sort((a,b)=>a-b); let b=Math.max(0,ks[0]-1); for(const k of ks){ if(L[k].r/L[k].n>=0.6) b=k; else break; } return {band:b,by:L,levels:ks}; }
window.PlacementBank={make,band,one,B};
})();
