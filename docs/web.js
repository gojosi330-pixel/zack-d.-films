'use strict';
// Only in the browser / iPhone version. The owner's panel and client files stay in the Android app: a page has no phone lock.
V.admin=V.clients=()=>'<h1>الإدارة</h1><p class="lead">إدارة العيادة تنفتح من تطبيق الأندرويد بس.</p>';
{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),app=navigator.standalone||matchMedia('(display-mode:standalone)').matches,h=V.home;
V.home=()=>{const x=h();return !ios||app||load('nohint',0)?x:x.replace('</section>','</section><div class="alert hint"><b>خلي التطبيق على شاشتك</b><ol class="steps"><li>افتح هاي الصفحة بـ Safari، واضغط زر المشاركة (مربع بيه سهم لفوگ).</li><li>اختار «إضافة إلى الشاشة الرئيسية» وبعدها «إضافة».</li></ol><button class="btn out" data-nohint>تمام، اخفيها</button></div>')};
document.addEventListener('click',e=>{if(e.target.closest('[data-nohint]')){save('nohint',1);render(1)}})}
render(1);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
