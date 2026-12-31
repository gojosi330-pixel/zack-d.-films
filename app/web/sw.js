// Newest pages when online, the last saved ones when offline. Other sites (chat, content) are left alone.
const N='clinic-__V__',F=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('clinic-')&&x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)||/\/(app(\/.*)?|download|ocr\/.*|iphone\..*)$/.test(new URL(r.url).pathname))return;
 e.respondWith((async()=>{const c=await caches.open(N);try{const x=await fetch(r.url,{cache:'no-cache',...(AbortSignal.timeout?{signal:AbortSignal.timeout(6000)}:{})});if(x.ok)return x.redirected&&r.mode==='navigate'?Response.redirect(x.url):x;throw 0}catch{return await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await c.match('./'))||Response.error()}})())});
