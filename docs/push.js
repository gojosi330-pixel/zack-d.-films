'use strict';
// Only in the browser / iPhone version: the clinic's answers ring on the phone while the site is closed. On the iPhone this needs the site on the home screen (iOS 16.4+).
// The browser's own push address is registered with Firebase Cloud Messaging, and its token is kept as "pushw" beside the customer's account; ring() in chat.js sends to it.
// Offered once the founder has loaded the key (pushon). On a phone that signs out the address is dropped.
const WP={app:'1:242748487731:android:3a1c4dfcd9855f9bafcb46',vapid:'BDOU99-h67HcA6JeFXHbSNMu7e2yNNu3RzoMj8TM4W88jITfq7ZmPvIM1Iv-4_l2LxQcYwhqby2xGpWwzjfAnG4',fis:'https://firebaseinstallations.googleapis.com',reg:'https://fcmregistrations.googleapis.com',...(window.__WP||{})};
const wios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),whome=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
const wcan=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,wfor=()=>ready()&&!!acct()&&!isAdmin()&&!!load('pushon',0);
const b6d=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
let wbusy=0;
async function wreg(){if(wbusy||!wfor()||!wcan()||Notification.permission!=='granted')return false;wbusy=1;
 try{const sw=await navigator.serviceWorker.ready,sub=await sw.pushManager.getSubscription()||await sw.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b6d(WP.vapid)}),o=load('ptw',{});
  if(o.a===acct()&&o.e===sub.endpoint&&Math.abs(Date.now()-o.t)<20*864e5)return true;
  const go=async(u,b,h)=>{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':C.chatKey,...h},body:JSON.stringify(b)});if(!r.ok)throw Error('push '+r.status);return r.json()},id=crypto.getRandomValues(new Uint8Array(17));id[0]=0x70|id[0]&15;
  const f=await go(`${WP.fis}/v1/projects/${PROJ()||'dubai-clinic-e7488'}/installations`,{fid:b6u(id).slice(0,22),authVersion:'FIS_v2',appId:WP.app,sdkVersion:'w:0.6.4'}),j=sub.toJSON();
  const r=await go(`${WP.reg}/v1/projects/${PROJ()||'dubai-clinic-e7488'}/registrations`,{web:{endpoint:j.endpoint,auth:j.keys.auth,p256dh:j.keys.p256dh}},{'x-goog-firebase-installations-auth':'FIS '+f.authToken.token});
  if(typeof r.token!=='string'||!r.token||!acct())throw Error('push');const s=await token('cauth'),w=await fetch(url('index/'+s.u,s.t),{method:'PATCH',body:JSON.stringify({pushw:r.token})});if(!w.ok)throw Error('db');
  set0('ptw',{a:acct(),e:sub.endpoint,t:Date.now()});return true}catch{return false}finally{wbusy=0}}
const wdrop=async()=>{if(!load('ptw',0)||acct())return;localStorage.removeItem('ptw');try{await(await(await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe()}catch{}};
// what the chat and the notifications page say about it
{const old=window.alertsUI;window.alertsUI=()=>{old();const x=$('#alr');if(!x||!wfor())return;
 x.innerHTML=wios&&!whome?'<div class="alert"><b>تريد يوصلك إشعار من ترد العيادة؟</b><p>خلي التطبيق على شاشتك الرئيسية، وافتحه منها.</p><button class="btn" data-hsgo style="margin-top:12px">شوفني شلون</button></div>'
 :!wcan()?wios?'<p class="note">الإشعارات تحتاج تحديث الآيفون (iOS 16.4 أو أحدث).</p>':''
 :Notification.permission==='granted'?load('ptw',{}).a===acct()?'<p class="note">إشعارات الرسائل شغالة ✓</p>':`<button class="btn" data-wpush style="margin-top:14px">${ic('bell')}فعّل إشعارات الرسائل</button>`
 :Notification.permission==='denied'?`<p class="note">الإشعارات مطفية. شغّلها من إعدادات ${wios?'الآيفون، الإشعارات، عيادة دبي':'المتصفح'}.</p>`
 :`<button class="btn" data-wpush style="margin-top:14px">${ic('bell')}فعّل إشعارات الرسائل</button>`}}
const wask=async b=>{if(b)b.disabled=true;let p=Notification.permission;try{if(p!=='granted')p=await Notification.requestPermission()}catch{}const ok=p==='granted'&&await wreg();$('#wask')?.remove();if(b)b.disabled=false;alertsUI();toast(ok?'اشتغلت الإشعارات ✓':p==='granted'?'ما اشتغلت هسه، جرب بعد شوية':'الإشعارات بقت مطفية')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-wpush]');if(b)wask(b);else if(e.target.closest('[data-wlater]')){set0('wlater',Date.now());$('#wask')?.remove()}});
// asked once after the first message, when it makes sense; "later" is kept for a month
const wtell=()=>{if(!wfor()||!wcan()||wios&&!whome||Notification.permission!=='default'||$('.sheet')||Date.now()-load('wlater',0)<30*864e5)return;sheet('wask','فعّل الإشعارات','حتى يوصلك رد العيادة حتى لو التطبيق مسدود.',`<button class="btn" data-wpush>فعّل الإشعارات</button><button class="btn out" data-wlater>بعدين</button>`)};
document.addEventListener('submit',e=>{if(e.target.classList.contains('comp')&&$('#tx'))setTimeout(wtell,2500)});
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data==='chat')location.hash='chat'});
// the founder's switch is read from the database a moment after the page opens
{const s=window.saved;window.saved=k=>{s?.(k);if(k==='pushon')setTimeout(()=>{alertsUI();wreg().then(r=>{if(r)alertsUI()})})}}
setTimeout(wreg,2500);setInterval(wdrop,3000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){wreg();alertsUI()}});
