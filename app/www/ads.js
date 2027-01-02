'use strict';
// ---- "our work": the clinic's photos and case films, moving by themselves on the home page. A press opens one, films with their sound.
// The files stand on the clinic's site (app/web/ad), not in the update, so the app stays light; without internet the part is simply not shown.
// p = photo, v = film: <name>.jpg its picture, <name>-p.mp4 a short silent piece for the page, <name>.mp4 the whole film
const ADB=window.Native?'https://dubai-nursing-clinic.github.io/app/ad/':'app/ad/',WORK='شغلنا';
const ADS=[['p1',WORK],['v1','حالة: ضغط الدم'],['p6',WORK],['p2',WORK],['v4','حالة: تخطيط القلب'],['p10',WORK],['p7',WORK],['v2','حالة: خياطة جرح'],['p8',WORK],['p4',WORK],['v3','حالة: تنظيف الأذن'],['p3',WORK],['p9',WORK],['p5',WORK]];
let adi=0,adt=0,adgone={};const adv=k=>k[0]==='v',adbox=()=>$('#ads'),adl=()=>ADS.filter(a=>!adgone[a[0]]);
const PLAY='<span class="apl" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.500v13l11-6.500Z"/></svg></span>';
const ADHTML=()=>{const L=adl();if(!L.length)return'';setTimeout(adgo);return`<div id="ads" role="group" aria-label="${WORK}"><div class="adw"><div class="adt">${L.map(([k,t],i)=>`<button class="ad" data-ad="${k}" style="right:${i*100}%" aria-label="${t}${adv(k)?'، شغّل الفيديو':'، كبّر الصورة'}"><span class="adc"><b>${t}</b>${adv(k)?'<small>اضغط وشوفه بالصوت</small>':''}</span>${adv(k)?PLAY:''}</button>`).join('')}</div></div><div class="add">${L.map(([,t],i)=>`<button data-adi="${i}" aria-label="${t}"></button>`).join('')}</div></div>`};
// the clinic's pages elsewhere, under "our work": one line each (name, what stands under it, address, colours, picture); Facebook and TikTok can follow
const SOC=[['انستغرام','d__u_bai','https://www.instagram.com/d__u_bai','linear-gradient(45deg,#f9a13a,#dd2a7b 55%,#8134af)','<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.700"/><path d="M16.700 7.300h.01"/>']];
const SOCIAL=()=>`<div class="soc">${SOC.map(([n,u,h,c,i])=>`<a href="${h}" target="_blank" rel="noopener"><span style="background:${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg></span><div><b>تابعنا على ${n}</b><small dir="ltr">@${u}</small></div>${ic('left')}</a>`).join('')}</div>`;
V.home=(h=>()=>{const x=h(),a='<h2>خدماتنا</h2>';return x.includes(a)?x.replace(a,()=>ADHTML()+SOCIAL()+a):x+ADHTML()+SOCIAL()})(V.home);
// shows slide adi: its picture and the next one's are fetched, the film piece plays only while it is in view
function adgo(){clearTimeout(adt);const w=adbox();if(!w)return;const S=[...w.querySelectorAll('.ad')],n=S.length;if(!n)return w.remove();adi=(adi%n+n)%n;
 for(const i of[adi,(adi+1)%n]){const s=S[i],k=s.dataset.ad;if(s.querySelector('img'))continue;const m=new Image();m.alt='';m.draggable=false;m.onerror=()=>{adgone[k]=1;const b=adbox();if(!b)return;if(!adl().length)return b.remove();b.outerHTML=ADHTML()};m.src=ADB+k+'.jpg';s.prepend(m)}
 w.querySelector('.adt').style.transform=`translateX(${adi*100}%)`;w.querySelectorAll('[data-adi]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===adi)));
 const seen=()=>{const r=w.getBoundingClientRect();return!document.hidden&&!$('#adv')&&r.bottom>120&&r.top<innerHeight-120},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 S.forEach((s,i)=>{s.classList.toggle('on',i===adi);if(i!==adi)s.querySelector('video')?.remove();s.tabIndex=i===adi?0:-1});
 const s=S[adi],k=s.dataset.ad;if(adv(k)&&!calm&&seen()&&!s.querySelector('video')){const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.addEventListener('playing',()=>v.classList.add('on'));v.onerror=()=>v.remove();v.src=ADB+k+'-p.mp4';s.insertBefore(v,s.querySelector('.adc'));v.play()?.catch(()=>v.remove())}
 if(!calm){const step=()=>{if(!w.isConnected)return;if(seen()&&!adx){adi++;adgo()}else{w.querySelector('video')?.remove();adt=setTimeout(wait,500)}},wait=()=>{if(!w.isConnected)return;if(seen())adgo();else adt=setTimeout(wait,500)};adt=setTimeout(step,adv(k)?5200:3800)}}
// a finger moves them too
let adx=null,adm=0;document.addEventListener('touchstart',e=>{const w=e.target.closest?.('.adw');if(!w)return;const t=e.touches[0];adx={x:t.clientX,y:t.clientY,w};adm=0},{passive:true});
document.addEventListener('touchmove',e=>{if(!adx)return;const t=e.touches[0],x=t.clientX-adx.x,y=t.clientY-adx.y;if(!adm&&Math.abs(x)<10&&Math.abs(y)<10)return;if(!adm)adm=Math.abs(x)>Math.abs(y)?1:2;if(adm===1){const r=adx.w.querySelector('.adt');r.style.transition='none';r.style.transform=`translateX(calc(${adi*100}% + ${x}px))`;adx.d=x}},{passive:true});
const adend=()=>{if(!adx)return;const d=adx.d||0,r=adx.w.querySelector('.adt');adx=null;if(r)r.style.transition='';if(adm===1){if(Math.abs(d)>45)adi+=d>0?1:-1;adgo();setTimeout(()=>adm=0,350)}};document.addEventListener('touchend',adend);document.addEventListener('touchcancel',adend);
// the big view; the phone's back button closes it
const adshut=()=>{const v=$('#adv');if(!v)return;v.querySelector('video')?.pause();v.remove();document.body.style.overflow='';adgo()};
function adopen(k){const t=ADS.find(a=>a[0]===k)?.[1];if(!t||$('#adv'))return;const d=document.createElement('div');d.id='adv';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',t);
 d.innerHTML=`<div class="adh"><b>${t}</b><button data-adx aria-label="سد"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>${adv(k)?`<video controls playsinline controlslist="nodownload" poster="${ADB+k}.jpg" src="${ADB+k}.mp4"></video>`:`<img src="${ADB+k}.jpg" alt="${t}">`}<p role="status"></p>`;
 document.body.append(d);document.body.style.overflow='hidden';history.pushState({adv:1},'');d.querySelector('[data-adx]').focus();const v=d.querySelector('video');adbox()?.querySelector('video')?.remove();if(v){v.onerror=()=>{d.querySelector('p').textContent='ما انفتح الفيديو. تأكد من الإنترنت وجرب مرة ثانية.'};v.play()?.catch(()=>{})}}
addEventListener('popstate',adshut);addEventListener('hashchange',adshut);addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#adv'))history.back()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('#adv video')?.pause()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ad],[data-adi],[data-adx]');if(!b)return;const d=b.dataset;if('adx'in d)history.back();else if(d.adi){adi=+d.adi;adgo()}else if(adm!==1)adopen(d.ad)});
// the page may have been drawn before this file came; the files after it are needed too, so not earlier than this
document.addEventListener('DOMContentLoaded',()=>{if(/^(#home)?$/.test(location.hash)&&!adbox()&&!typing())render(1)});
