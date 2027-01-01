'use strict';
// Only in the browser / iPhone version.
// Staying signed in. A copy of the sign-in is kept in a cookie next to the normal storage: when somebody puts the site on the iPhone's screen, iOS (from 17.2)
// gives the new app the cookies of Safari but not its storage, so the app opens already signed in. It is rewritten at every visit, and signing out removes it.
// The founder's panel does not ask for the password again after signing in (asked for by the founder); signing out closes it.
const CK0=()=>{try{return JSON.parse(decodeURIComponent(document.cookie.match(/(?:^|; )dck=([^;]*)/)?.[1]||''))}catch{return null}};let ckw=null;
const ckeep=()=>{const c=load('cauth',null),a=load('aauth',null),o=acct()&&c?.r?{t:acct(),u:c.u,r:c.r,n:S(load('me',{}).name,40),s:staff()||load('staff',0)?1:0}:{};if(a?.r){o.au=a.u;o.ar=a.r}const v=Object.keys(o).length?encodeURIComponent(JSON.stringify(o)):'';if(v===ckw)return;ckw=v;document.cookie=`dck=${v}; path=/; max-age=${v?34560000:0}; secure; samesite=strict`};
{const k=CK0();if(k&&!load('cauth',null)&&!load('aauth',null)){const id=x=>typeof x==='string'&&/^[\w-]{4,128}$/.test(x),rt=x=>typeof x==='string'&&x.length>10&&x.length<3000;
 if(okTel(S(k.t,11))&&id(k.u)&&rt(k.r)){set0('cauth',{u:k.u,r:k.r});set0('acct',k.t);if(!load('me',{}).name)set0('me',{name:S(k.n,40),tel:k.t});if(k.s)set0('staff',1);set0('keepnew',1);f.name=load('me',{}).name||'';f.tel=k.t}
 if(id(k.au)&&rt(k.ar))set0('aauth',{u:k.au,r:k.ar});if(load('cauth',null)||load('aauth',null)){role();sync();count()}}}
ckeep();{const s=window.saved;window.saved=k=>{s?.(k);if(/^(cauth|aauth|acct|staff|me)$/.test(k))ckeep()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-out],[data-cout]'))setTimeout(ckeep)});setInterval(ckeep,3000);addEventListener('pagehide',ckeep);
{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),app=navigator.standalone||matchMedia('(display-mode:standalone)').matches,h=V.home;
V.home=()=>{const x=h();return !ios||app||load('nohint',0)?x:x.replace('</section>','</section><div class="alert hint"><b>خلي التطبيق على شاشتك</b><video class="how" controls playsinline preload="none" poster="iphone.jpg?v=2" src="iphone.mp4?v=2"></video><ol class="steps"><li>افتح هاي الصفحة بـ Safari، واضغط زر المشاركة (مربع بيه سهم لفوگ). إذا ما لگيته، اضغط <b dir="ltr">•••</b> وبعدها «مشاركة».</li><li>انزل واختار «إضافة إلى الشاشة الرئيسية» وبعدها «إضافة».</li><li>من اليوم افتحه من الشاشة. إذا طلب حسابك، ادخل مرة وحدة ويبقى مفتوح.</li></ol><button class="btn out" data-nohint>تمام، اخفيها</button></div>')};
// once, after signing in inside Safari: where the account stays open for good
if(ios&&!app){const g=window.GATE,v=window.saved;window.GATE=()=>g().replace('</form>','<p class="note">حتى ما يطلب حسابك كل مرة، افتح الموقع بـ Safari وخليه على الشاشة الرئيسية.</p></form>');
window.saved=k=>{v(k);if(k==='acct'&&!load('hsa',0))setTimeout(()=>{if($('.sheet')||!acct())return;set0('hsa',1);sheet('hs','خلي حسابك يبقى مفتوح','الآيفون يمسح حسابك من المتصفح إذا ما فتحت الموقع كم يوم. خليه على شاشتك حتى يبقى.','<button class="btn" data-hsgo>شوفني شلون</button><button class="btn out" data-hsno>بعدين</button>')},900)}}
document.addEventListener('click',e=>{if(e.target.closest('[data-nohint]')){save('nohint',1);render(1)}else if(e.target.closest('[data-hsno]'))$('#hs')?.remove();else if(e.target.closest('[data-hsgo]')){$('#hs')?.remove();localStorage.removeItem('nohint');go('home');setTimeout(()=>{render(1);$('.hint')?.scrollIntoView({block:'start'});scrollBy(0,-80)},60)}})}
render(1);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
// a page left open, or an app started from the home screen, asks whether the site has a newer version. Each version is offered once per visit, so a slow cache cannot make it ask again and again
const newer=async()=>{try{const v=+(await(await fetch('version.txt',{cache:'no-store'})).text());if(v>(window.WEBV||0)&&sessionStorage.offered!==String(v)){sessionStorage.offered=v;appUpdated()}}catch{}};
newer();document.addEventListener('visibilitychange',()=>{if(!document.hidden)newer()});
setInterval(()=>{if(!document.hidden)newer()},60000);
