'use strict';
// ---- the clinic's daily accounts, for the founder and the admins only (rules: "fin"): one record per day, in whole Iraqi dinars.
// i = the day's whole income, w = salaries, x = expenses, n = notes. What is left is always worked out, never stored.
// A change is kept on the phone first (finq) and sent field by field, so two people can fill the same day.
const MN=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'],FN=['i','w','x'],DK=/^\d{4}-\d\d-\d\d$/;
const frec=r=>{const o={};for(const k of FN){const v=Math.floor(Number(r?.[k]));o[k]=v>0&&v<1e10?v:0}o.n=S(r?.n,500);return o},fempty=r=>!r.i&&!r.w&&!r.x&&!r.n,net=r=>r.i-r.w-r.x;
const iqd=v=>`<bdi dir="ltr">${v<0?'-':''}${mshow(String(Math.abs(v)))}</bdi>`,fobj=k=>{const o=load(k,{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}};
const fday=(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,fsum=L=>L.reduce((a,r)=>{for(const k of FN)a[k]+=r[k];return a},{i:0,w:0,x:0,n:''});
// fc = the clinic's copy as last seen; what has not been sent yet lies over it
const fall=()=>{const o={};for(const[d,r]of Object.entries(fobj('fc')))if(DK.test(d))o[d]=frec(r);for(const[d,c]of Object.entries(fobj('finq')))if(DK.test(d))o[d]=frec({...o[d],...c});for(const d in o)if(fempty(o[d]))delete o[d];return o};
let fv='m',fs='',fer='',fbusy=0,fagain=0,fgot={};
const FL=[['i','الدخل الكلي'],['w','رواتب الموظفين'],['x','الصرفيات']];
const fsay=()=>{const q=Object.keys(fobj('finq')).length;return fer==='rules'?(owner()?'محفوظة بهذا الموبايل بس. حتى يشوفها باقي الأدمنية، لازم تنشر القواعد الجديدة (الزر بصفحة الإدارة).':'محفوظة بهذا الموبايل بس، لحد ما صاحب العيادة ينشر القواعد الجديدة.'):q?(fer?'محفوظة بموبايلك، وتوصل للعيادة وحدها من يرجع الإنترنت.':'دتنحفظ عند العيادة...'):fer?'ماكو إنترنت. هاي آخر نسخة بموبايلك.':fgot[fs.slice(0,4)]?'كلشي محفوظ عند العيادة ✓':'دنجيب الحسابات...'};
const ftot=(t,s)=>`<div class="fnet"><span>${t}</span><b class="${net(s)<0?'neg':''}">${iqd(net(s))}<small>دينار عراقي</small></b></div>`;
const frow=(h,r,a,c='')=>`<tr ${a} class="${c}"><th scope="row">${h}</th>${r?FN.map(k=>`<td>${iqd(r[k])}</td>`).join('')+`<td class="${net(r)<0?'neg':'net'}">${iqd(net(r))}</td>`:'<td>-</td>'.repeat(4)}</tr>`;
const ftab=(h,rows,s)=>`<div class="ftw"><table class="ft"><thead><tr><th>${h}</th><th>الدخل</th><th>الرواتب</th><th>الصرفيات</th><th>الصافي</th></tr></thead><tbody>${rows}</tbody><tfoot>${frow('المجموع',s,'')}</tfoot></table></div>`;
// what the boxes hold now
const fread=()=>{const o={};for(const k of FN)o[k]=+money($('#f-'+k).value)||0;o.n=$('#f-n').value.trim();return o};
V.fin=()=>{if(!desk())return V.admin();if(locked())return LOCK;if(!DK.test(fs))fs=iso(Date.now());if(ready()&&isAdmin())setTimeout(fsync);
 const[y,m,d]=fs.split('-').map(Number),all=fall(),td=iso(Date.now()),head=`<h1>الحسابات</h1><p class="lead">تطلع للأدمنية بس. كل المبالغ بالدينار العراقي.</p><p class="note" id="fst" role="status" style="margin-top:6px">${fsay()}</p><button class="btn out" data-go="emp" style="margin-top:12px">${ic('cal')}حضور الموظفين ودخلهم</button><div class="seg"><button data-fv="m" aria-pressed="${fv==='m'}">الشهر</button><button data-fv="y" aria-pressed="${fv==='y'}">السنة</button></div>`;
 const nav=(t,a,b)=>`<div class="fnav"><button data-fmove="-1" aria-label="${a}">${ic('left')}</button><b>${t}</b><button data-fmove="1" aria-label="${b}">${ic('left')}</button></div>`;
 if(fv==='y'){const M=MN.map((_,i)=>fsum(Object.keys(all).filter(k=>k.startsWith(fday(y,i+1,1).slice(0,8))).map(k=>all[k]))),s=fsum(M);return`${head}${nav('سنة '+y,'السنة الي قبلها','السنة الي بعدها')}${ftot('صافي سنة '+y,s)}${ftab('الشهر',M.map((r,i)=>frow(`${i+1}<small>${MN[i]}</small>`,r.i||r.w||r.x?r:null,`data-fm="${i+1}" tabindex="0"`)).join(''),s)}<p class="note">اضغط على أي شهر حتى تشوف أيامه.</p>`}
 const dr=fobj('fdr')[fs],r=all[fs]||frec(),v=dr||r,last=Object.keys(all).filter(k=>k<fs&&all[k].w).sort().pop(),nd=new Date(y,m,0).getDate(),D=[...Array(nd)].map((_,i)=>fday(y,m,i+1)),s=fsum(D.filter(k=>all[k]).map(k=>all[k]));
 return`${head}${nav(`${MN[m-1]} ${y}`,'الشهر الي قبله','الشهر الي بعده')}
<div class="fbox" id="fbox"><div class="fd"><b>${DAY[new Date(y,m-1,d).getDay()]} ${d}/${m}/${y}</b>${fs===td?'<span>اليوم</span>':`<button data-fday="${td}">ارجع لليوم</button>`}</div>${FL.map(([k,l])=>`<div class="fr"><label for="f-${k}">${l}</label><input id="f-${k}" inputmode="numeric" maxlength="13" dir="ltr" placeholder="0" autocomplete="off" value="${v[k]?mshow(String(v[k])):''}"></div>${k==='w'&&last&&!v.w?`<button class="see" data-fw="${all[last].w}">نفس رواتب ${last.split('-').slice(1).reverse().map(Number).join('/')}: ${iqd(all[last].w)}</button>`:''}`).join('')}
<div class="fr sum"><span>الصافي</span><b id="f-net" class="${net(v)<0?'neg':''}" role="status">${iqd(net(v))}</b></div><label for="f-n">ملاحظات</label><textarea id="f-n" rows="2" maxlength="500">${esc(v.n)}</textarea><div class="err" id="err" role="alert">${dr?'بعدك ما حفظت هاليوم.':''}</div><button class="btn" data-fsave>احفظ اليوم</button></div>
${ftot(`صافي شهر ${m}`,s)}${ftab('اليوم',D.map((k,i)=>frow(`${i+1}<small>${DAY[new Date(y,m-1,i+1).getDay()]}</small>`,all[k]||null,`data-fday="${k}" tabindex="0"`,k===fs?'on':'')+(all[k]?.n?`<tr class="fn" data-fday="${k}"><td colspan="5">${esc(all[k].n)}</td></tr>`:'')).join(''),s)}<p class="note">اضغط على أي يوم حتى تكتب بيه أو تعدله. إذا فرغت كل خاناته وحفظت، ينمسح.</p>`};
const fdraw=()=>{if(!/^#fin/.test(location.hash))return;const x=$('#fst');if(typing()){if(x)x.textContent=fsay();return}const y=scrollY;render(1);scrollTo(0,y)};
// the founder is told when the rules in Firebase are older than the app's: "fin" is the newest part of them
let rold=false;const rprobe=()=>{if(chief()&&load('rv',0)!==2)rq('GET','fin',undefined,'&orderBy="$key"&limitToFirst=1').then(()=>{save('rv',2);rold=false}).catch(e=>{const o=e.code===401||e.code===403;if(o!==rold){rold=o;if(location.hash==='#admin'&&!$('.sheet')&&!typing())render(1)}})};
async function fsync(){if(!ready()||!isAdmin())return;if(fbusy){fagain=1;return}fbusy=1;const was=JSON.stringify(fall())+fsay(),y=(fs||iso(Date.now())).slice(0,4);
 try{for(const[d,c]of Object.entries(fobj('finq'))){await rq('PATCH','fin/'+d,{...c,t:NOW});
   const Q=fobj('finq'),F=fobj('fc');F[d]=frec({...F[d],...c});for(const k in c)if(Q[d]&&Q[d][k]===c[k])delete Q[d][k];if(Q[d]&&!Object.keys(Q[d]).length)delete Q[d];save('fc',F);save('finq',Q)}
  const g=await rq('GET','fin',undefined,`&orderBy="$key"&startAt="${y}-01-01"&endAt="${y}-12-31"`),F=fobj('fc');if(!isAdmin())return;for(const k in F)if(k.startsWith(y))delete F[k];for(const[k,r]of Object.entries(g||{}))if(DK.test(k))F[k]=frec(r);save('fc',F);fgot[y]=1;fer=''}
 catch(e){fer=e.code===401||e.code===403?'rules':'net'}
 finally{fbusy=0;if(was!==JSON.stringify(fall())+fsay())fdraw();if(fagain){fagain=0;setTimeout(fsync,200)}}}
const fsave=()=>{const o=fread(),r=fall()[fs]||frec(),Q=fobj('finq'),c={};for(const k of[...FN,'n'])if(o[k]!==r[k])c[k]=o[k];if(fempty(o)&&fempty(r))return err('اكتب مبلغ أو ملاحظة بالأول.','f-i');
 if(Object.keys(c).length){Q[fs]={...Q[fs],...c};if(!save('finq',Q))return}const D=fobj('fdr');delete D[fs];save('fdr',D);const y=scrollY;render(1);scrollTo(0,y);toast(fempty(o)?'انمسح اليوم':'انحفظ اليوم، والصافي '+mshow(String(Math.abs(net(o))))+(net(o)<0?' بالناقص':''))};
const fto=(d,up)=>{fs=d;render(1);if(up)$('#fbox')?.scrollIntoView({block:'center'})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-fv],[data-fmove],[data-fday],[data-fm],[data-fsave],[data-fw]');if(!b)return;const d=b.dataset;
 if(d.fv){fv=d.fv;render(1)}else if(d.fday)fto(d.fday,1);else if(d.fm){fv='m';const y=fs.slice(0,4),t=iso(Date.now());fs=fday(y,d.fm,1);if(t.startsWith(fs.slice(0,8)))fs=t;render()}
 else if(d.fmove){const[y,m]=fs.split('-').map(Number),n=fv==='y'?new Date(y+ +d.fmove,m-1,1):new Date(y,m-1+ +d.fmove,1),t=iso(Date.now());if(n.getFullYear()<2020||n.getFullYear()>2099)return;let k=iso(n);if(t.startsWith(k.slice(0,8)))k=t;fto(k)}
 else if(d.fw){const i=$('#f-w');i.value=mshow(d.fw);i.dispatchEvent(new Event('input',{bubbles:true}));b.remove()}else if('fsave'in d)fsave()});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('tr[tabindex]')){e.preventDefault();e.target.click()}});
// the sum follows the typing; what is typed is kept at once, until it is saved
document.addEventListener('input',e=>{const i=e.target;if(!/^f-[iwxn]$/.test(i.id))return;if(i.id!=='f-n'&&i.selectionStart===i.value.length)i.value=i.value.trim()?mshow(money(i.value)):'';
 const o=fread(),x=$('#f-net'),D=fobj('fdr');x.innerHTML=iqd(net(o));x.className=net(o)<0?'neg':'';if(JSON.stringify(o)===JSON.stringify(fall()[fs]||frec()))delete D[fs];else D[fs]=o;save('fdr',D);err('')});
// an admin who is removed keeps nothing; who signs out leaves only what has not reached the clinic yet
const fwipe=a=>{for(const k of['fc','fdr',...(a?['finq']:[])])localStorage.removeItem(k);fgot={};fer=''};document.addEventListener('DOMContentLoaded',()=>{const w=window.csWipe;window.csWipe=()=>{w?.();fwipe(1)}});
document.addEventListener('click',e=>{if(e.target.closest('[data-out],[data-cout]'))setTimeout(()=>{if(!desk())fwipe()},50)});
setInterval(()=>{if(!document.hidden&&location.hash==='#fin')fsync()},20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(location.hash==='#fin'||Object.keys(fobj('finq')).length))fsync()});
if(Object.keys(fobj('finq')).length)setTimeout(fsync,1500);
