'use strict';
// ---- a customer's own profile and readings, kept with their account, so they come back after signing in on another phone or
// when the browser has emptied its storage (Safari does after a week away; the iPhone home-screen app also starts empty).
// Only the account itself can read or write its copy (rules: "mine"). keep = the customer agreed: new accounts are told on sign-up, others press a button.
const MF=PF.map(x=>x[0]),set0=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},mineOn=()=>ready()&&!!acct()&&!chief();
const meOf=o=>Object.fromEntries(MF.map(k=>[k,S(o?.[k],200)])),fin=Number.isFinite,arr=a=>Array.isArray(a)?a:[];
const logOf=a=>arr(a).filter(r=>r&&fin(r.t)&&fin(r.a)&&(r.k==='sg'||r.k==='bp'&&fin(r.b))).map(r=>r.k==='bp'?{k:'bp',t:r.t,a:r.a,b:r.b,c:fin(r.c)?r.c:0}:{k:'sg',t:r.t,a:r.a,m:S(r.m,20)});
let sbusy=0,sagain=0;
async function sync(){if(!mineOn())return;if(sbusy){sagain=1;return}sbusy=1;let y={};
 try{const s=await token('cauth'),u=s.u;y=load('sy',{});
  // somebody else signed in on this phone: the readings of the one before are put aside until they return
  if(y.u&&y.u!==u){const o=load('others',{});o[y.u]={log:load('log',[]),logx:load('logx',[]),y};const p=o[u]||{};delete o[u];set0('others',o);set0('log',arr(p.log));set0('logx',arr(p.logx));localStorage.removeItem('med');/* the profile on screen was emptied for the other person, so an empty field here is not a change */y={...p.y,me:null,u,keep:p.y?.keep||load('keepnew',0)}}
  y.u=u;if(load('keepnew',0)){y.keep=1;localStorage.removeItem('keepnew')}set0('sy',y);if(!y.keep)return;
  const r=await fetch(url('mine/'+u,s.t));if(!r.ok)throw 0;const j=await r.json();if(acct()===''||load('cauth',{}).u!==u)return;let d={};try{d=JSON.parse(j?.d||'{}')||{}}catch{}
  // a field changed here since the last time wins, everything else comes from the account; readings of both sides are joined
  const a=meOf(load('me',{})),b=meOf(y.me),c=j?meOf(d.me):a,me=Object.fromEntries(MF.map(k=>[k,a[k]!==b[k]?a[k]:c[k]]));me.tel=acct();me.name=me.name||a.name||c.name;
  const x=[...new Set([...arr(d.logx),...arr(load('logx',[]))])].filter(fin).slice(-400),m=new Map([...logOf(d.log),...logOf(load('log',[]))].map(r=>[r.t+r.k,r])),L=[...m.values()].filter(r=>!x.includes(r.t)).sort((p,q)=>p.t-q.t).slice(-1000);
  const was=JSON.stringify([a,logOf(load('log',[]))]);set0('me',me);set0('log',L);set0('logx',x);f.name=me.name;f.tel=me.tel;
  const n=JSON.stringify({me,log:L,logx:x});if(n!==j?.d){const w=await fetch(url('mine/'+u,s.t),{method:'PUT',body:JSON.stringify({d:n,t:NOW})});if(!w.ok)throw 0}
  const ok=y.ok;y=load('sy',{});if(y.u===u)set0('sy',{...y,me,ok:1});
  if((!ok||was!==JSON.stringify([me,L]))&&/^#(me|health)/.test(location.hash)&&!typing())render(1)
 }catch{if(y.u&&y.ok&&load('sy',{}).u===y.u)set0('sy',{...load('sy',{}),ok:0})}finally{sbusy=0;if(sagain){sagain=0;setTimeout(sync,300)}}}
window.saved=k=>{if(k==='me'||k==='log'||k==='acct')setTimeout(sync)};
// what the profile and readings pages say about where the information is
window.KEEP=()=>{if(!ready()||chief())return'';const y=load('sy',{});
 if(!acct())return`<div class="alert"><b>خلي معلوماتك ما تروح</b><p>سوي حساب برقمك، ومعلوماتك وقياساتك تنحفظ بيه. ترجعلك إذا بدلت موبايلك أو انمسح المتصفح.</p><button class="btn" data-keepin="new">سوي حساب</button><button class="btn out" data-keepin="old" style="margin-top:10px">عندي حساب</button></div>`;
 if(!y.keep)return`<div class="alert"><b>خلي معلوماتك ما تروح</b><p>هسه محفوظة بهذا الجهاز بس. احفظها بحسابك، وترجعلك من تدخل برقمك من أي موبايل.</p><button class="btn" data-keepon>احفظها بحسابي</button></div>`;
 return y.ok?'<p class="note">معلوماتك وقياساتك محفوظة بحسابك ✓ إذا بدلت موبايلك، ادخل بنفس رقمك وكلمة سرك وترجع.</p>':'<p class="note">بعدها ما انحفظت بحسابك. تنحفظ وحدها من يرجع الاتصال.</p>'};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('keepon'in d){set0('sy',{...load('sy',{}),keep:1});b.disabled=true;sync().then(()=>{if(!typing())render(1);toast(load('sy',{}).ok?'انحفظت بحسابك ✓':'ما وصلت هسه، تنحفظ وحدها بعد شوية')})}
 else if(d.keepin){gm=d.keepin;back=location.hash.slice(1)||'me';go('login')}
 else if('cout'in d&&!acct())localStorage.removeItem('med')});
// what is typed is kept at once: an iPhone drops a page that is left, and the text with it
document.addEventListener('input',e=>{const i=e.target.id;if(i?.startsWith('m-')&&$('#m-name'))set0('med',Object.fromEntries(MF.map(k=>[k,$('#m-'+k).value])));else if(e.target.dataset.f==='name'||e.target.dataset.f==='tel')set0(e.target.dataset.f,e.target.value)});
navigator.storage?.persist?.().catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});sync();
if(/^#(me|health)/.test(location.hash))render(1);
