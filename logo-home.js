/* The BMA and Sopaan logo on every full-screen tool, working as the home button.
   It closes the tool with the tool's own Close button first, so answers are saved and any "are you sure" question still comes. */
(()=>{ const D=document, base=new URL('.',D.currentScript.src).href;
const css=D.createElement('style'); css.textContent=`.lgh{flex:none!important;margin:0 4px 0 0!important;display:inline-flex!important;align-items:center;gap:8px;min-height:44px;padding:2px 6px!important;background:none!important;border:0!important;border-radius:10px;cursor:pointer;width:auto!important}.lgh:hover{background:rgba(255,255,255,.12)!important}.lgh:focus-visible{outline:3px solid #F4B740;outline-offset:1px}.lgh img{display:block}.lgh i{width:1px;height:24px;background:rgba(255,255,255,.35)}@media(max-width:480px){.lgh{gap:6px;padding:2px!important}.lgh .w{width:38px;height:auto}.lgh .i{width:32px;height:32px}}@media print{.lgh{display:none!important}}`; D.head.appendChild(css);
const BARS='.sheetbar,.stl>.top,.pt>.top,.pb>.top,#diagov .dgbar', WRAP='.sheetwrap,.stl,.pt,.pb,#diagov';
const make=()=>{ const b=D.createElement('button'); b.type='button'; b.className='lgh'; b.setAttribute('aria-label','Sopaan home'); b.title='Home'; b.innerHTML=`<img class="w" src="${base}img/bma-word-light.svg?v=1" width="44" height="21" alt=""><i></i><img class="i" src="${base}img/sopaan-logo.svg?v=2" width="36" height="36" alt="">`; return b; };
const scan=()=>D.querySelectorAll(BARS).forEach(b=>{ if(b.querySelector('.lgh')) return; const old=b.querySelector('.dgcrest'); if(old) old.remove(); b.prepend(make()); });
let q=0; new MutationObserver(()=>{ if(!q){ q=1; requestAnimationFrame(()=>{ q=0; scan(); }); } }).observe(D.body,{childList:true,subtree:true}); scan();
const shown=w=>w.isConnected&&getComputedStyle(w).display!=='none';
D.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.lgh'); if(!b) return; e.preventDefault(); e.stopPropagation(); const w=b.closest(WRAP), bar=b.parentElement;
  const x=w.querySelector('#sclose,#bgclose,#llclose')||[...bar.querySelectorAll('button')].filter(n=>n!==b&&(/close|exit|×/i.test(n.textContent+' '+(n.getAttribute('aria-label')||'')))).pop(); if(!x) return;
  x.click(); let n=0; const t=setInterval(()=>{ if(!shown(w)){ clearInterval(t); if(typeof goHome==='function') goHome(); } else if(++n>15) clearInterval(t); },100); },true);
})();
