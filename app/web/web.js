'use strict';
// Only in the browser / iPhone version. The owner's panel and client files stay in the Android app: a page has no phone lock.
V.admin=V.clients=()=>'<h1>الإدارة</h1><p class="lead">إدارة العيادة تنفتح من تطبيق الأندرويد بس.</p>';
{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),app=navigator.standalone||matchMedia('(display-mode:standalone)').matches,h=V.home;
V.home=()=>{const x=h();return !ios||app||load('nohint',0)?x:x.replace('</section>','</section><div class="alert hint"><b>خلي التطبيق على شاشتك</b><ol class="steps"><li>افتح هاي الصفحة بـ Safari، واضغط زر المشاركة (مربع بيه سهم لفوگ).</li><li>اختار «إضافة إلى الشاشة الرئيسية» وبعدها «إضافة».</li></ol><button class="btn out" data-nohint>تمام، اخفيها</button></div>')};
document.addEventListener('click',e=>{if(e.target.closest('[data-nohint]')){save('nohint',1);render(1)}})}
render(1);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
// a page left open, or an app started from the home screen, asks whether the site has a newer version. Each version is offered once per visit, so a slow cache cannot make it ask again and again
const newer=async()=>{try{const v=+(await(await fetch('version.txt',{cache:'no-store'})).text());if(v>(window.WEBV||0)&&sessionStorage.offered!==String(v)){sessionStorage.offered=v;appUpdated()}}catch{}};
newer();document.addEventListener('visibilitychange',()=>{if(!document.hidden)newer()});
setInterval(()=>{if(!document.hidden)newer()},60000);
