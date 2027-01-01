'use strict';
// Only in the browser / iPhone version. A page has no phone lock, so the founder's panel and client files ask for the account's own password (admins go straight in, as the founder asked):
// each time the page is opened, and again after it was left for five minutes. The messages stay open, as before.
let wun=false,wgone=0,wbusy=0;const WLOCK=()=>`<form id="wlock"><h1>إدارة العيادة</h1><p class="lead">اكتب كلمة سر حسابك، حتى محد غيرك يفتح ملفات الزبائن من هذا الجهاز.</p><input type="text" autocomplete="username" value="${esc(chief()?'':acct())}" hidden><label for="wp">كلمة السر</label><input id="wp" type="password" dir="ltr" maxlength="60" autocomplete="current-password" style="text-align:right"><div class="err" id="err" role="alert"></div><button class="btn">افتح</button></form>`;
for(const k of['admin','clients','team','push','pdf','ai','fin']){const v=V[k];V[k]=o=>owner()&&!wun&&(k!=='pdf'||(o||'')[0]==='c')?WLOCK():v(o)}
document.addEventListener('submit',async e=>{if(e.target.id!=='wlock')return;e.preventDefault();e.stopImmediatePropagation();const x=$('#wp').value,b=e.target.querySelector('.btn');if(!x)return err('اكتب كلمة السر.','wp');if(wbusy)return;wbusy=1;b.disabled=true;err('');
 try{let m=MAIL(acct()),u=load(AK(),{}).u;if(chief())m=JSON.parse(atob((await token()).t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).email;const j=await post(`${EP.id}/v1/accounts:signInWithPassword?key=${C.chatKey}`,{email:m,password:chief()?x:dig(x),returnSecureToken:true});if(j.localId!==u)throw{code:400,message:''};wun=true;render()}
 catch(q){const w=$('#wlock .btn');if(w){w.disabled=false;err(!q.code?'ماكو إنترنت، جرب بعد شوية.':/^TOO_MANY/.test(q.message||'')?'محاولات هواي. انتظر شوية وجرب مرة ثانية.':'كلمة السر غلط.','wp')}}finally{wbusy=0}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)wgone=Date.now();else if(wun&&wgone&&Date.now()-wgone>3e5){wun=false;if(/^#(admin|clients|team|push|pdf|ai|fin)/.test(location.hash))render()}});
// signing out locks again for whoever signs in next
document.addEventListener('click',e=>{if(e.target.closest('[data-out],[data-cout]'))setTimeout(()=>{if(!desk())wun=false})});
{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),app=navigator.standalone||matchMedia('(display-mode:standalone)').matches,h=V.home;
V.home=()=>{const x=h();return !ios||app||load('nohint',0)?x:x.replace('</section>','</section><div class="alert hint"><b>خلي التطبيق على شاشتك</b><video class="how" controls playsinline preload="none" poster="iphone.jpg?v=2" src="iphone.mp4?v=2"></video><ol class="steps"><li>افتح هاي الصفحة بـ Safari، واضغط زر المشاركة (مربع بيه سهم لفوگ). إذا ما لگيته، اضغط <b dir="ltr">•••</b> وبعدها «مشاركة».</li><li>انزل واختار «إضافة إلى الشاشة الرئيسية» وبعدها «إضافة».</li><li>افتحه من الشاشة وادخل برقمك وكلمة سرك، حتى ترجعلك معلوماتك.</li></ol><button class="btn out" data-nohint>تمام، اخفيها</button></div>')};
document.addEventListener('click',e=>{if(e.target.closest('[data-nohint]')){save('nohint',1);render(1)}})}
render(1);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
// a page left open, or an app started from the home screen, asks whether the site has a newer version. Each version is offered once per visit, so a slow cache cannot make it ask again and again
const newer=async()=>{try{const v=+(await(await fetch('version.txt',{cache:'no-store'})).text());if(v>(window.WEBV||0)&&sessionStorage.offered!==String(v)){sessionStorage.offered=v;appUpdated()}}catch{}};
newer();document.addEventListener('visibilitychange',()=>{if(!document.hidden)newer()});
setInterval(()=>{if(!document.hidden)newer()},60000);
