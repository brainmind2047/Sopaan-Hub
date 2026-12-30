/* Our programs with one free chapter each. A new mixed set is drawn on every visit. Used on the home page and next to the daily puzzle. */
(()=>{
/* id: [family, subject, name, level, free chapter, sheet of this chapter, picture] */
const P={
SATLP:['SAT','m','SAT','Grades 10 to 12','Quadratic functions and parabolas','SATLP-ADV-3.1','para'],
'ACT-PREP':['ACT','m','ACT','Grades 10 to 12','Geometry and trigonometry','ACTM-CH04','tri'],
'PSAT-PREP':['PSAT','m','PSAT','Grades 9 to 11','Geometry and trigonometry','PSATM-CH04','tri'],
'CALC-APAB':['AP','m','AP Calculus AB','Grades 11 and 12','Analysing functions with derivatives','CALC-APAB-C05','tan'],
APSTAT:['AP','m','AP Statistics','Grades 11 and 12','Exploring one-variable data','APSTAT-U01','bars'],
APPHY:['AP','p','AP Physics 1','Grades 10 to 12','Force and translational dynamics','APPHY-CH02','force'],
APPHY2:['AP','p','AP Physics 2','Grades 11 and 12','Electric circuits','APPHY2-CH03','circ'],
APPHYCM:['AP','p','AP Physics C: Mechanics','Grades 11 and 12','Newton’s laws and systems','APPHYCM-CH03','force'],
APCHEM:['AP','c','AP Chemistry','Grades 10 to 12','Atomic structure and properties','APCHEM-U01','atom'],
ALG1:['US','m','Algebra 1','Grades 8 and 9','Graphing linear functions','ALG1-CH03','line'],
GEOM:['US','m','Geometry','Grades 9 and 10','Right triangles and trigonometry','GEOM-CH09','tri'],
USCCL2:['US','m','Common Core Maths','Grade 7','The constant of proportionality','USCC7-CH01-LO3','line'],
MCV4U:['Ontario','m','Ontario Calculus and Vectors','Grade 12','Applications of derivatives','MCV4U-C3','tan'],
MTH1W:['Ontario','m','Ontario Maths','Grade 9','Linear relations','MTH1W-C3','line'],
SPH3U:['Ontario','p','Ontario Physics','Grade 11','Kinematics','SPH3U-B','vt'],
'CHEM-ON11':['Ontario','c','Ontario Chemistry','Grade 11','Ionic and covalent bonding','CHN11-2-1','mol'],
IG:['IGCSE','m','IGCSE Maths','Grades 9 and 10','Straight line graphs','IG-CH15','line'],
'PHY-IG0625':['IGCSE','p','IGCSE Physics','Grades 9 and 10','Electric circuits and safety','IG0625-4B','circ'],
'CHEM-IGH':['IGCSE','c','IGCSE Chemistry','Grades 9 and 10','Ionic and metallic bonding','CHIGH-3-2','mol'],
'BIO-IG0610':['IGCSE','b','IGCSE Biology','Grades 9 and 10','Transport in animals','IG0610-09','heart'],
'IBM-CORE':['IB','m','IB Diploma Maths','Grades 11 and 12','Trigonometry and 3D geometry','IBM-C05','tri'],
'IBPHY-SL':['IB','p','IB Physics','Grades 11 and 12','Kinematics','IBPHY-A1','vt'],
'CHEM-IBOX':['IB','c','IB Chemistry','Grades 11 and 12','Electron configurations and ionization','CHIBOX-S1-3','atom'],
MYP1:['MYP','m','IB MYP Maths 1','Grade 6','Geometric shapes','MYP1-T05','cube'],
MYP3:['MYP','m','IB MYP Maths 3','Grade 8','Triangles','MYP3-U2','tri'],
MYP5:['MYP','m','IB MYP Maths 5','Grade 10','Trigonometry','MYP5-C3','tri'],
CLS7:['Lower Secondary','m','Lower Secondary Maths','Stage 7','Shapes and angles','CLS7-CH08','cube'],
CLS8:['Lower Secondary','m','Lower Secondary Maths','Stage 8','Area, volume and surface area','CLS8-CH09','cube'],
'ALPHY-AS':['A Level','p','A Level Physics','Grade 11','Kinematics','AL9702-02','vt'],
'ALCHEM-AS':['A Level','c','A Level Chemistry','Grade 11','Atomic structure','AL9701-01','atom'],
'ALM-MECH':['A Level','m','A Level Maths: Mechanics','Grades 11 and 12','Newton’s laws of motion','ALM-MECH-C3','force'],
'CBSE10-L3':['CBSE','m','CBSE Maths','Class 10','Quadratic equations','CBSE10L3-CH04','para'],
CBSE12:['CBSE','m','CBSE Maths','Class 12','Application of derivatives','CBSE12-CH06','tan'],
'SCI-CBSE8':['CBSE','p','CBSE Science','Class 8','Exploring forces','SCI8-05','force'],
'JEE-PHY11':['JEE','p','JEE Main Physics','Class 11','Laws of motion','JEE-P04','force'],
'JEE-CHEM11':['JEE','c','JEE Main Chemistry','Class 11','Structure of the atom','JEE-C03','atom'],
'NEET-PHY':['NEET','p','NEET Physics','Classes 11 and 12','Friction and circular motion','NPHY-CH05','force'],
'NEET-CHEM':['NEET','c','NEET Chemistry','Classes 11 and 12','Chemical bonding','NCHE-CH03','mol'],
'NEET-BIO':['NEET','b','NEET Biology','Classes 11 and 12','Cell: the unit of life','NBIO-CH08','cell'],
ICSE10:['ICSE and ISC','m','ICSE Maths','Class 10','Quadratic equations','ICSE10-CH05','para'],
ICSE10P:['ICSE and ISC','p','ICSE Physics','Class 10','Force and moments','ICSE10P-CH01','beam'],
ICSE10C:['ICSE and ISC','c','ICSE Chemistry','Class 10','Acids, bases and salts','ICSE10C-CH03','flask'],
ISC12P:['ICSE and ISC','p','ISC Physics','Class 12','Current electricity','ISC12P-CH03','circ'],
'MW-G3':['Grades 3 to 5','m','Maths Worlds','Grade 3','Fraction Island','MW-G3-03','frac'],
'MW-G5':['Grades 3 to 5','m','Maths Worlds','Grade 5','Fraction Galaxy','MW-G5-02','frac'],
'OLY-MATH-6':['Olympiads and contests','m','Maths Olympiad','Class 6','Fractions','OM6-CH12','frac'],
'USC-G68':['Olympiads and contests','m','Math contests','Grades 6 to 8','Geometry and measurement','UCM-M4','cube']};
const SUB={m:'Maths',p:'Physics',c:'Chemistry',b:'Biology'};
const HOME={US:['SAT','ACT','AP','US'],CA:['Ontario','AP'],IN:['CBSE','ICSE and ISC','JEE','NEET'],GB:['A Level','IGCSE']};
const A='stroke="#1E1B4B" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"', C='stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"', T='font-family="inherit" font-weight="700" fill="#1E1B4B" text-anchor="middle"';
const PIC={
para:`<path d="M10 44H70M40 8V68" ${A}/><path d="M18 14C26 66 54 66 62 14" ${C}/><circle cx="40" cy="53" r="4" fill="#1E1B4B"/>`,
tri:`<path d="M14 60H66V16Z" fill="currentColor" fill-opacity=".22"/><path d="M14 60H66V16Z" ${A}/><path d="M58 60v-8h8M26 60a13 13 0 0 0-3.500-8" ${C.replace('3.4','2.6')}/>`,
tan:`<path d="M10 64H70M14 70V10" ${A}/><path d="M16 60C34 60 46 48 56 14" ${C}/><path d="M28 66L64 24" stroke="#1E1B4B" stroke-width="2" stroke-dasharray="4 4"/><circle cx="46" cy="45" r="4.500" fill="#1E1B4B"/>`,
bars:`<path d="M10 66H70" ${A}/><path d="M16 66V42h10v24zM30 66V26h10v40zM44 66V34h10v32zM58 66V52h10v14z" fill="currentColor"/>`,
line:`<path d="M10 58H70M20 70V10" ${A}/><path d="M14 64L64 16" ${C}/><circle cx="30.500" cy="48" r="4" fill="#1E1B4B"/><circle cx="51" cy="28.500" r="4" fill="#1E1B4B"/>`,
force:`<path d="M8 60H72" ${A}/><rect x="16" y="34" width="28" height="25" rx="3" fill="currentColor" fill-opacity=".3" stroke="#1E1B4B" stroke-width="2.4"/><path d="M46 46H68M61 39l7 7-7 7" ${C}/><path d="M30 32V14M25 19l5-5 5 5" ${A}/>`,
circ:`<path d="M34 20H14V60H28M52 60H66V20H46" ${A}/><path d="M34 10V30M46 15V25" ${C}/><rect x="28" y="53" width="24" height="14" rx="2" fill="currentColor" fill-opacity=".3" stroke="#1E1B4B" stroke-width="2.4"/>`,
vt:`<path d="M12 64H70M16 68V10" ${A}/><path d="M16 64L32 26H52L64 64" fill="currentColor" fill-opacity=".25"/><path d="M16 62L32 26H52L64 62" ${C}/>`,
atom:`<circle cx="40" cy="40" r="7" fill="#1E1B4B"/><circle cx="40" cy="40" r="18" ${C.replace('3.4','2')}/><circle cx="40" cy="40" r="30" ${C.replace('3.4','2')}/><g fill="currentColor"><circle cx="40" cy="22" r="4.500"/><circle cx="40" cy="58" r="4.500"/><circle cx="18.800" cy="18.800" r="4.500"/><circle cx="61.200" cy="18.800" r="4.500"/><circle cx="18.800" cy="61.200" r="4.500"/></g>`,
mol:`<path d="M40 34L20 56M40 34L60 56" ${A}/><circle cx="40" cy="30" r="15" fill="currentColor"/><circle cx="18" cy="58" r="10" fill="#fff" stroke="#1E1B4B" stroke-width="2.4"/><circle cx="62" cy="58" r="10" fill="#fff" stroke="#1E1B4B" stroke-width="2.4"/>`,
flask:`<path d="M24 48H56L64 62Q66 68 60 68H20Q14 68 16 62Z" fill="currentColor" fill-opacity=".45"/><path d="M32 10H48M35 10V32L16 62Q14 68 20 68H60Q66 68 64 62L45 32V10" ${A}/><circle cx="34" cy="57" r="3" fill="#1E1B4B"/><circle cx="46" cy="60" r="2.200" fill="#1E1B4B"/>`,
heart:`<path d="M40 66C10 46 12 16 28 16C36 16 40 24 40 26C40 24 44 16 52 16C68 16 70 46 40 66Z" fill="currentColor" fill-opacity=".3" stroke="#1E1B4B" stroke-width="2.4"/><path d="M12 42H28L34 32L42 52L48 42H68" ${C}/>`,
cell:`<ellipse cx="40" cy="40" rx="30" ry="25" fill="currentColor" fill-opacity=".2" stroke="#1E1B4B" stroke-width="2.4"/><circle cx="36" cy="38" r="10" fill="currentColor"/><circle cx="36" cy="38" r="3.500" fill="#1E1B4B"/><path d="M52 50q5-5 9 0M52 28q5 5 9 1" ${A}/>`,
cube:`<path d="M18 28L42 20L62 30L38 40Z" fill="currentColor" fill-opacity=".2"/><path d="M18 28L38 40V66L18 54Z" fill="currentColor" fill-opacity=".45"/><path d="M18 28L42 18L62 30L38 40ZM18 28V54L38 66V40M38 66L62 56V30" ${A}/>`,
frac:`<path d="M40 40V12A28 28 0 1 1 12 40Z" fill="currentColor"/><circle cx="40" cy="40" r="28" ${A}/><path d="M40 12V68M12 40H68" ${A}/>`};
PIC.beam=`<rect x="8" y="40" width="64" height="7" rx="2" fill="currentColor"/><path d="M36 48L26 68H46Z" fill="currentColor" fill-opacity=".3" stroke="#1E1B4B" stroke-width="2.4"/><rect x="10" y="18" width="22" height="21" rx="2" fill="#fff" stroke="#1E1B4B" stroke-width="2.4"/><rect x="56" y="26" width="13" height="13" rx="2" fill="#fff" stroke="#1E1B4B" stroke-width="2.4"/>`;
const pic=k=>`<svg viewBox="0 0 80 80" aria-hidden="true">${PIC[k]}</svg>`;
const mix=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* n cards: all from different exams or boards, with Maths, Physics and Chemistry in every set, at most two from the visitor's own country, and outside India at most one Indian exam */
function pick(n,country,ok){ let r=[]; for(let i=0;i<30&&r.length<n;i++) r=pick1(n,country,ok); try{ sessionStorage.setItem('sp_show',JSON.stringify(r)); }catch(e){} return r; }
function pick1(n,country,ok){ const ids=Object.keys(P).filter(k=>!ok||ok(k)), H=HOME[country]||[]; let last=[]; try{ last=JSON.parse(sessionStorage.getItem('sp_show')||'[]'); }catch(e){}
 const slots=mix(['m','p','c','m',Math.random()<.4?'b':'p','m'].slice(0,n)), out=[], fam={}, IND=k=>country!=='IN'&&HOME.IN.includes(P[k][0]); let home=0,ind=0;
 slots.forEach((s,i)=>{ const L=mix(ids.filter(k=>P[k][1]===s&&!fam[P[k][0]]&&!(ind&&IND(k))&&!out.some(z=>P[z][6]===P[k][6]))), fr=L.filter(k=>!last.includes(k)), Z=fr.length?fr:L, h=Z.filter(k=>H.includes(P[k][0])), o=Z.filter(k=>!H.includes(P[k][0]));
  const k=(i<2&&home<2&&h[0])||o[0]||h[0]; if(!k) return; if(IND(k)) ind++; if(H.includes(P[k][0])) home++; fam[P[k][0]]=1; out.push(k); }); return out; }
const lev=k=>{ const s=P[k],n=SUB[s[1]]; return s[2].includes(n)?s[3]:n+', '+s[3]; };
window.SHOW={lev,P,SUB,pic,pick,mix};
const st=document.createElement('style'); st.textContent=`.sw-m{--sw:#5B3FD6;--sb:#EDE9FC}.sw-p{--sw:#8F5200;--sb:#FFF0CC}.sw-c{--sw:#0F7A55;--sb:#DDF3E8}.sw-b{--sw:#C2410C;--sb:#FFE7DC}`; document.head.appendChild(st);
})();
