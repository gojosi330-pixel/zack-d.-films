// Newest pages when online, the last saved ones when offline. Other sites (chat, content) are left alone.
const N='clinic-__V__',F=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('clinic-')&&x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)||/\/(app(\/.*)?|download|ocr\/.*|iphone\..*)$/.test(new URL(r.url).pathname))return;
 e.respondWith((async()=>{const c=await caches.open(N);try{const x=await fetch(r.url,{cache:'no-cache',...(AbortSignal.timeout?{signal:AbortSignal.timeout(6000)}:{})});if(x.ok)return x.redirected&&r.mode==='navigate'?Response.redirect(x.url):x;throw 0}catch{return await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await c.match('./'))||Response.error()}})())});
// The clinic has answered. iOS takes the permission away from an app that gets a push and shows nothing, so there it is always shown; elsewhere not while the app is on the screen.
self.addEventListener('push',e=>e.waitUntil((async()=>{const w=await self.clients.matchAll({type:'window'});if(w.some(c=>c.visibilityState==='visible')&&!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent))return;
 await self.registration.showNotification('عيادة دبي التمريضية',{body:'العيادة ردت على رسالتك. اضغط حتى تشوفها.',icon:'icon-192.png',badge:'icon-192.png',tag:'chat',renotify:true,lang:'ar',dir:'rtl'})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const w=(await self.clients.matchAll({type:'window'})).find(c=>c.url.startsWith(self.registration.scope));if(w){w.postMessage('chat');return w.focus()}return self.clients.openWindow('./#chat')})())});
