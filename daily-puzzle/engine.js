/* Sopaan Daily Puzzle: every puzzle is made in the browser from the date, so everybody gets the same one. Nothing is sent anywhere. */
(function(root){
'use strict';
function rng(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return()=>{h=Math.imul(h^(h>>>15),2246822507)>>>0;h=Math.imul(h^(h>>>13),3266489909)>>>0;h^=h>>>16;h=(h+0x9E3779B9)>>>0;return h/4294967296}}
const int=(r,a,b)=>a+Math.floor(r()*(b-a+1));
function shuf(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---- sudoku (4, 6 or 9), always one solution ---- */
function count(g,n,bh,bw,lim){let best=-1,opts=null;for(let i=0;i<n*n;i++){if(g[i])continue;const R=Math.floor(i/n),C=i%n,s=new Set();for(let k=0;k<n;k++){s.add(g[R*n+k]);s.add(g[k*n+C])}const r0=R-R%bh,c0=C-C%bw;for(let a=0;a<bh;a++)for(let b=0;b<bw;b++)s.add(g[(r0+a)*n+c0+b]);const o=[];for(let v=1;v<=n;v++)if(!s.has(v))o.push(v);if(!o.length)return 0;if(!opts||o.length<opts.length){opts=o;best=i;if(o.length===1)break}}
 if(best<0)return 1;let c=0;for(const v of opts){g[best]=v;c+=count(g,n,bh,bw,lim-c);if(c>=lim)break}g[best]=0;return c}
function sudoku(r,lv){const [n,bh,bw,keep]=[[4,2,2,7],[6,2,3,14],[9,3,3,34]][lv];
 const base=(a,b)=>(bw*(a%bh)+Math.floor(a/bh)+b)%n,D=shuf([...Array(n).keys()],r).map(x=>x+1);
 const grp=(k,m)=>[].concat(...shuf([...Array(n/m).keys()],r).map(g=>shuf([...Array(m).keys()],r).map(x=>g*m+x)));
 const rows=grp(n,bh),cols=grp(n,bw),sol=[];for(const a of rows)for(const b of cols)sol.push(D[base(a,b)]);
 const g=sol.slice();let left=n*n;for(const i of shuf([...Array(n*n).keys()],r)){if(left<=keep)break;const v=g[i];g[i]=0;if(count(g.slice(),n,bh,bw,2)!==1)g[i]=v;else left--}
 return{type:'sudoku',n,bh,bw,sol,given:g}}

/* ---- target number ---- */
function evalx(s){let p=0;const t=String(s).replace(/\s+/g,'').replace(/[×x]/gi,'*').replace(/÷/g,'/').replace(/[−–]/g,'-');
 const num=()=>{if(t[p]==='('){p++;const v=add();if(t[p++]!==')')throw 0;return v}const m=/^\d+/.exec(t.slice(p));if(!m)throw 0;p+=m[0].length;return +m[0]};
 const mul=()=>{let v=num();while(t[p]==='*'||t[p]==='/'){const o=t[p++],w=num();if(o==='/'&&!w)throw 0;v=o==='*'?v*w:v/w}return v};
 const add=()=>{let v=mul();while(t[p]==='+'||t[p]==='-'){const o=t[p++],w=mul();v=o==='+'?v+w:v-w}return v};
 const v=add();if(p!==t.length)throw 0;return v}
function target(r,lv){for(;;){const k=[3,4,5][lv],ops=[['+','-','*'],['+','-','*','/'],['+','-','*','/']][lv];const n=[...Array(k)].map(()=>int(r,lv?1:2,lv?9:6)).map((x,i)=>lv===2&&i===2?int(r,10,25):x);
 if(new Set(n).size<k-1)continue;let e=String(n[0]),prev=n[0],ok=true,sum=true,used=new Set();
 for(let i=1;i<k;i++){const o=ops[Math.floor(r()*ops.length)],a=prev,b=n[i];const v=o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:a/b;if(!Number.isInteger(v)||v<=0||v>400||(b===1&&(o==='*'||o==='/'))){ok=false;break}used.add(o);e=(((o==='*'||o==='/')&&sum&&i>1)?`(${e})`:e)+` ${o} ${b}`;sum=o==='+'||o==='-';prev=v}
 if(!ok||!(used.has('*')||used.has('/'))||(lv&&used.size<2))continue;const lim=[[8,40],[12,99],[60,300]][lv];if(prev<lim[0]||prev>lim[1]||n.includes(prev))continue;
 return{type:'target',nums:shuf(n,r),target:prev,eg:e.replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−')}}}

/* ---- magic square ---- */
function magic(r,lv){let n=3,m,add=0;const rot=a=>a[0].map((_,i)=>a.map(x=>x[i]).reverse());
 if(lv<2){m=[[2,7,6],[9,5,1],[4,3,8]];if(lv===1)add=int(r,3,20)}else{n=4;m=[[16,3,2,13],[5,10,11,8],[9,6,7,12],[4,15,14,1]]}
 for(let k=int(r,0,3);k;k--)m=rot(m);if(r()<.5)m=m.map(x=>x.slice().reverse());m=m.map(x=>x.map(v=>v+add));const sol=m.flat(),N=n*n,L=[];
 for(let i=0;i<n;i++){L.push([...Array(n).keys()].map(k=>i*n+k));L.push([...Array(n).keys()].map(k=>k*n+i))}L.push([...Array(n).keys()].map(k=>k*n+k));L.push([...Array(n).keys()].map(k=>k*n+n-1-k));
 const S=L[0].reduce((s,i)=>s+sol[i],0);
 /* hide while every empty square can still be found line by line */
 const solvable=h=>{const u=new Set(h);let go=true;while(go&&u.size){go=false;for(const l of L){const e=l.filter(i=>u.has(i));if(e.length===1){u.delete(e[0]);go=true}}}return!u.size};
 let hid=[];const want=[5,6,9][lv];for(const i of shuf([...Array(N).keys()],r)){if(hid.length>=want)break;if(solvable([...hid,i]))hid.push(i)}
 return{type:'magic',n,sol,lines:L,sum:S,given:sol.map((v,i)=>hid.includes(i)?0:v)}}

/* ---- number pyramid ---- */
function pyramid(r,lv){const h=[3,4,5][lv],rows=[];rows[h-1]=[...Array(h)].map(()=>int(r,1,[9,12,15][lv]));for(let i=h-2;i>=0;i--)rows[i]=[...Array(i+1)].map((_,k)=>rows[i+1][k]+rows[i+1][k+1]);
 const id=(i,k)=>i*(i+1)/2+k,sol=rows.flat(),T=[];for(let i=0;i<h-1;i++)for(let k=0;k<=i;k++)T.push([id(i,k),id(i+1,k),id(i+1,k+1)]);
 const solvable=hs=>{const u=new Set(hs);let go=true;while(go&&u.size){go=false;for(const t of T){const e=t.filter(i=>u.has(i));if(e.length===1){u.delete(e[0]);go=true}}}return!u.size};
 const hid=[];for(const i of shuf([...sol.keys()],r))if(solvable([...hid,i]))hid.push(i);
 return{type:'pyramid',h,sol,tri:T,given:sol.map((v,i)=>hid.includes(i)?0:v)}}

/* ---- fruit scales ---- */
const FR=[['🍎','apple'],['🍌','banana'],['🍇','grapes'],['🍓','strawberry'],['🍍','pineapple'],['🥝','kiwi'],['🍐','pear'],['🥕','carrot']];
function scales(r,lv){const k=lv?3:2,F=shuf(FR,r).slice(0,k);for(;;){const v=[...Array(k)].map(()=>int(r,2,[9,12,20][lv]));if(new Set(v).size<k)continue;let Q;
 const row=(c,m)=>({c,m:m||[0,0,0],t:c.reduce((s,x,i)=>s+x*v[i],0)-(m?m.reduce((s,x,i)=>s+x*v[i],0):0)});
 if(lv===0)Q=[row([int(r,2,3),0]),row([1,int(r,1,2)])];
 else if(lv===1)Q=[row([2,1,0]),row([1,1,0]),row([0,1,2])];
 else Q=[row([1,1,0]),row([0,1,1]),row([1,0,1])];
 if(lv===2&&r()<.5)Q=[row([2,1,0]),row([0,2,1]),row([1,0,1],[0,1,0])];
 if(Q.some(q=>q.t<=0))continue;const ask=lv?[1,1,1]:[1,1];if(lv===2)ask[int(r,0,2)]=2;
 /* one whole-number answer only */
 let c=0;const M=70;if(k===2){for(let a=0;a<=M;a++)for(let b=0;b<=M;b++)if(Q.every(q=>q.c[0]*a+q.c[1]*b===q.t))c++}else{for(let a=0;a<=M;a++)for(let b=0;b<=M;b++)for(let d=0;d<=M;d++)if(Q.every(q=>(q.c[0]-q.m[0])*a+(q.c[1]-q.m[1])*b+(q.c[2]-q.m[2])*d===q.t))c++}
 if(c!==1)continue;return{type:'scales',F,sol:v,Q,ask,ans:ask.reduce((s,x,i)=>s+x*v[i],0)}}}

/* ---- secret code ---- */
function mark(c,g){let a=0,b=0;for(let i=0;i<c.length;i++){if(c[i]===g[i])a++;else if(c.includes(g[i]))b++}return[a,b]}
function code(r,lv){const n=[3,3,4][lv],D=[5,8,9][lv],all=[];(function go(p){if(p.length===n){all.push(p);return}for(let d=1;d<=D;d++)if(!p.includes(d))go([...p,d])})([]);
 const ans=all[Math.floor(r()*all.length)];let left=all,cl=[];while(left.length>1){let best=null;for(let k=0;k<14;k++){const g=all[Math.floor(r()*all.length)],m=mark(ans,g);if(m[0]===n||cl.some(x=>x.g.join()===g.join()))continue;if(m[0]===n-1&&cl.length<2)continue;const l=left.filter(c=>mark(c,g).join()===m.join());if(!best||l.length<best.l.length)best={g,m,l}}if(!best||best.l.length===left.length)continue;cl.push({g:best.g,m:best.m});left=best.l}
 return{type:'code',n,D,sol:ans,clues:cl}}

/* ---- who has the key? ---- */
const NM=['Ada','Ben','Chitra','Diego','Emi','Farid','Grace','Hugo','Isha','Jonas','Kofi','Lena','Mina','Noor'];
function keyp(r,lv){const n=[3,4,5][lv];for(;;){const N=shuf(NM,r).slice(0,n).sort(),st=[];for(let i=0;i<n;i++){const o=shuf([...Array(n).keys()].filter(x=>x!==i),r),k=int(r,0,lv?4:2);
  st.push(k===0?{t:'I do not have it.',f:w=>w!==i}:k===1?{t:`${N[o[0]]} has it.`,f:w=>w===o[0]}:k===2?{t:`${N[o[0]]} does not have it.`,f:w=>w!==o[0]}:k===3?{t:`It is ${N[o[0]]} or ${N[o[1]]}.`,f:w=>w===o[0]||w===o[1]}:{t:`It is ${N[o[0]]} or me.`,f:w=>w===o[0]||w===i})}
  if(new Set(st.map(s=>s.t)).size<n)continue;const T=[...Array(n).keys()].map(w=>st.filter(s=>s.f(w)).length),k=shuf(lv?[1,2]:[1],r)[0],W=[...T.keys()].filter(w=>T[w]===k);if(W.length!==1)continue;
  return{type:'key',N,say:st.map(s=>s.t),truths:k,sol:W[0],table:T.map((t,w)=>[N[w],t])}}}

const KINDS=[['key','Who Has the Key?'],['pyramid','Number Pyramid'],['target','Target Number'],['sudoku','Sudoku'],['scales','Fruit Scales'],['magic','Magic Square'],['code','Secret Code']];
const MAKE={sudoku,target,magic,pyramid,scales,code,key:keyp};
const LV=[['Starter','Ages 7 to 10'],['Explorer','Ages 11 to 14'],['Challenger','Ages 15 to 99']];
function dayNo(d){return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function kindOf(d){return KINDS[d.getDay()]}
function make(d,lv){const k=kindOf(d)[0];return MAKE[k](rng(dayNo(d)+'|'+k+'|'+lv),lv)}
root.SDP={KINDS,LV,make,kindOf,dayNo,evalx,mark,count,rng,MAKE};
})(typeof window!=='undefined'?window:globalThis);
