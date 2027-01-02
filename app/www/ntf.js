'use strict';
// ---- the bell at the top: its red number, the page of notifications, and the strip that slides in when a message comes while the app or the site is open
const ago=t=>{const m=Math.floor((Date.now()-t)/6e4),h=Math.floor(m/60),c=(n,a,b,p,s)=>n===1?a:n===2?b:n<11?`${n} ${p}`:`${n} ${s}`;return m<1?'هسه':m<60?'قبل '+c(m,'دقيقة','دقيقتين','دقايق','دقيقة'):h<24?'قبل '+c(h,'ساعة','ساعتين','ساعات','ساعة'):vwhen(t)};
// what the other side sent last; "last" is theirs only while nobody has answered after it
const ntl=()=>isAdmin()?Object.entries(inbox||{}).filter(([k,c])=>c&&c.last&&c.lastC&&/^[\w-]+$/.test(k)).map(([k,c])=>({k,n:S(c.name,60)||'زبون',t:c.lastC,x:c.lastC>=(c.lastA||0)?S(c.last,80):'دزلك رسالة',nw:c.lastC>(c.seenA||0)})).sort((a,b)=>b.t-a.t).slice(0,60)
 :cinfo?.lastA&&cinfo.last?[{k:'',n:'عيادة دبي التمريضية',t:cinfo.lastA,x:cinfo.lastA>=(cinfo.lastC||0)?S(cinfo.last,80):'ردت على رسالتك',nw:cinfo.lastA>(cinfo.seenC||0)}]:[];
const nface=r=>r.k?`<span class="av" aria-hidden="true"><i>${esc([...r.n][0]||'ز')}</i></span>`:'<span class="av" aria-hidden="true"><i><img src="logo.svg" alt=""></i></span>';
const nrow=r=>`<button class="nr ${r.nw?'nw':''}" data-go="chat${r.k?'/'+r.k:''}">${nface(r)}<div><b>${esc(r.n)}</b><p>${esc(r.x)}</p><small>${ago(r.t)}</small></div>${r.nw?'<i class="nd" title="جديدة"></i>':''}</button>`;
const nlist=()=>{const L=ntl(),a=L.filter(r=>r.nw),b=L.filter(r=>!r.nw);return(isAdmin()?inbox:cinfo)?(a.length?`<h2>جديدة</h2>${a.map(nrow).join('')}`:'')+(b.length?`<h2>${a.length?'قبل':'شفتهن'}</h2>${b.map(nrow).join('')}`:'')||`<div class="n0">${ic('bell')}<b>ماكو إشعارات بعد</b><p>${isAdmin()?'من يدزلك زبون رسالة أو يتفاعل وياك، تطلع هنا.':'من ترد عليك العيادة أو تتفاعل وياك، يطلع هنا.'}</p></div>`:'<p class="note">دتنفتح...</p>'};
V.ntf=()=>{if(!ready()||!isAdmin()&&!acct())return V.home();if(isAdmin()&&locked())return LOCK;setTimeout(count);return`<h1>الإشعارات</h1><div id="alr"></div><div id="nl">${nlist()}</div>`};
let nmark=-1,nwho='',ntm;
// called after every look at the clinic's database
window.ntfNew=()=>{const x=$('#ntf');if(!x)return;const on=ready()&&(isAdmin()||!!acct()),L=on?ntl():[],n=L.filter(r=>r.nw).length,who=on?(isAdmin()?'a':'c')+(load(AK(),{})?.u||''):'';x.hidden=!on;const b=x.querySelector('b');b.textContent=n>99?'99+':n;b.hidden=!n;x.setAttribute('aria-label',n?`الإشعارات، ${n} جديدة`:'الإشعارات');
 const p=$('#nl');if(p&&p.dataset.h!==nlist()){p.innerHTML=p.dataset.h=nlist()}
 if(who!==nwho){nwho=who;nmark=-1}if(!on||!(isAdmin()?inbox:cinfo))return;const top=Math.max(0,...L.map(r=>r.t)),f=L.find(r=>r.nw&&r.t>nmark);if(nmark>=0&&f)nshow(f);nmark=Math.max(nmark,top)};
// shown in the Android app too: many phones put their own notification away without showing it on the screen
function nshow(r){if(document.hidden||isAdmin()&&locked()||$('#msgs')&&(!r.k||room===r.k)||/^#(ntf|chat)$/.test(location.hash))return;$('#nb')?.remove();const d=document.createElement('button');d.id='nb';d.dataset.go='chat'+(r.k?'/'+r.k:'');d.setAttribute('role','alert');d.innerHTML=`${nface(r)}<div><b>${esc(r.n)}</b><p>${esc(r.x)}</p></div><small>هسه</small>`;document.body.append(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));navigator.vibrate?.(40);clearTimeout(ntm);ntm=setTimeout(()=>{d.classList.remove('on');setTimeout(()=>d.remove(),350)},5500)}
document.addEventListener('click',e=>{if(e.target.closest('#nb'))setTimeout(()=>$('#nb')?.remove())});
let ny=0;document.addEventListener('touchstart',e=>{if(e.target.closest?.('#nb'))ny=e.touches[0].clientY},{passive:true});document.addEventListener('touchmove',e=>{if(e.target.closest?.('#nb')&&ny-e.touches[0].clientY>18)$('#nb')?.remove()},{passive:true});
// ---- the emojis on a message: hold it, press it twice for a heart, or use the little face beside it
let rt,rhold=0,rl={k:'',t:0},rp=null;
const rclose=()=>$('#rb')?.remove();
function ropen(k){const el=document.querySelector(`.msg[data-k="${CSS.escape(k)}"]`),m=ms[k];if(!el||!m)return;rclose();const cur=reacts()[k]?.[mine()],d=document.createElement('div');d.id='rb';d.setAttribute('role','group');d.setAttribute('aria-label','تفاعل ويا الرسالة');
 d.innerHTML=RE.map(x=>`<button data-rx="${x}" aria-label="${x}" aria-pressed="${x===cur}">${x}</button>`).join('')+(m.p===true?'':`<button class="cp" data-rcopy>انسخ</button>`);d.dataset.k=k;document.body.append(d);
 const r=el.getBoundingClientRect(),h=d.offsetHeight,w=d.offsetWidth,hd=$('.who')?.getBoundingClientRect().bottom||70;d.style.top=(r.top-h-8>hd?r.top-h-8:Math.min(r.bottom+8,innerHeight-h-90))+'px';d.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px'}
function react(k,x){const u=room,m=ms[k];if(!m)return;if(!u)return toast('بعده ديتصل، لحظة');const del=reacts()[k]?.[mine()]===x,p={k:kid(),x:(del?RX0:x)+rkey(k),r:1,l:del?'':`تفاعل ${x} على رسالتك`};pend.push(p);deliver(p);if(!del&&!isAdmin()&&!pushed())NT()?.expect?.()}
const rmsg=e=>e.target.closest?.('.msg[data-k]');
document.addEventListener('pointerdown',e=>{clearTimeout(rt);rhold=0;if(!e.target.closest?.('#rb'))rclose();const m=rmsg(e);if(!m||e.button||e.target.closest('[data-re]'))return;rp=[e.clientX,e.clientY];rt=setTimeout(()=>{rhold=1;navigator.vibrate?.(15);ropen(m.dataset.k)},430)});
document.addEventListener('pointermove',e=>{if(rp&&Math.hypot(e.clientX-rp[0],e.clientY-rp[1])>10){clearTimeout(rt);rp=null}});
for(const t of['pointerup','pointercancel'])document.addEventListener(t,()=>{clearTimeout(rt);rp=null});
document.addEventListener('contextmenu',e=>{if(rmsg(e))e.preventDefault()});
addEventListener('scroll',()=>{clearTimeout(rt);rclose()},{passive:true});addEventListener('hashchange',rclose);
document.addEventListener('click',e=>{const t=e.target;if(rhold&&rmsg(e)){rhold=0;e.stopPropagation();e.preventDefault();return}
 const b=t.closest('[data-rx],[data-rcopy],[data-re]');if(b){const k=$('#rb')?.dataset.k;if(b.dataset.re)return ropen(b.dataset.re);rclose();if(b.dataset.rx)return react(k,b.dataset.rx);const a=document.createElement('textarea');a.value=ms[k]?.x||'';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return toast(ok?'انتسخت الرسالة':'ما انتسخت')}
 const m=rmsg(e);if(!m||t.closest('button,a'))return;const n=Date.now(),k=m.dataset.k;if(rl.k===k&&n-rl.t<380){rl.t=0;if(reacts()[k]?.[mine()]!=='❤️')react(k,'❤️')}else rl={k,t:n}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')rclose()});
