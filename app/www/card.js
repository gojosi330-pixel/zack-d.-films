'use strict';
// ---- a tidy PDF of one visit to hand to the patient. It is made on the phone and sent nowhere by itself, and it needs no saving first.
// What is only for the staff (source, rating, consent, contact after the visit) is left out; the staff's notes go in only when they are ticked.
const PW=1488,PH=2105,PM=96,PC={blue:'#1668dc',deep:'#0a2a78',ink:'#101216',soft:'#4a5060',pale:'#eef5ff',line:'#d5e3f8',gold:'#c08a12'};
// the clinic's mark, drawn from its own outlines: a picture file would make the canvas unreadable inside the Android app
const LOGO=[['blue','M583 127L830 130C985 133 1085 240 1085 365C1085 495 990 592 860 592L730 590C742 566 755 550 772 536L840 533C925 528 980 470 978 372C976 275 915 218 815 216L703 218L703 393C650 396 612 425 588 470L583 470Z'],['blue','M596 598C594 500 640 424 720 416C770 414 800 434 850 430C856 446 820 466 760 462C757 466 757 470 760 473C800 482 850 470 880 434C900 414 925 406 946 384C946 424 920 462 890 480C850 505 800 500 740 512C670 526 630 552 596 598Z'],['deep','M833 250C840 292 886 312 886 354C886 384 862 404 835 404C806 404 784 384 784 354C784 312 826 292 833 250Z']];
const DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],dlong=s=>{const x=dshow(s);if(!x)return'';const[y,m,d]=s.split('-').map(Number);return DAYS[new Date(y,m-1,d).getDay()]+' '+x};
async function cardPages(c,v,notes){await Promise.all([500,700,900].map(w=>document.fonts.load(`${w} 40px Cairo`,'عيادة Dubai 07')));
 const pages=[];let g,y;const F=(w,s)=>{g.font=`${w} ${s}px Cairo, sans-serif`},R=PW-PM,W=PW-2*PM;
 const T=(t,x,yy,w,s,col,al='right',dir='rtl')=>{F(w,s);g.fillStyle=col;g.textAlign=al;g.direction=dir;g.fillText(t,x,yy)};
 const box=(x,yy,w,h,r,fill,stroke)=>{g.beginPath();g.moveTo(x+r,yy);g.arcTo(x+w,yy,x+w,yy+h,r);g.arcTo(x+w,yy+h,x,yy+h,r);g.arcTo(x,yy+h,x,yy,r);g.arcTo(x,yy,x+w,yy,r);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2.5;g.stroke()}};
 // lines that fit a width; a word longer than the line is cut
 const wrap=(t,w,wt,s)=>{F(wt,s);const L=[];for(const p of String(t).split('\n')){let l='';for(let q of p.trim().split(/\s+/)){while(g.measureText(q).width>w){let n=q.length;while(n>1&&g.measureText(q.slice(0,n)).width>w)n--;if(l){L.push(l);l=''}L.push(q.slice(0,n));q=q.slice(n)}const j=l?l+' '+q:q;if(l&&g.measureText(j).width>w){L.push(l);l=q}else l=j}L.push(l)}while(L.length&&!L[L.length-1])L.pop();return L};
 const page=()=>{const k=document.createElement('canvas');k.width=PW;k.height=PH;g=k.getContext('2d');pages.push(k);g.fillStyle='#fff';g.fillRect(0,0,PW,PH);g.fillStyle=PC.blue;g.fillRect(0,0,PW,20);g.fillStyle=PC.gold;g.fillRect(0,20,PW,5);
  g.save();g.translate(R-172,76);g.scale(172/520,172/520);g.translate(-574,-118);for(const[f,d]of LOGO){g.fillStyle=PC[f];g.fill(new Path2D(d))}g.restore();
  T('عيادة دبي التمريضية',R-206,146,900,58,PC.ink);T('DUBAI NURSING CLINIC',R-206,204,700,32,PC.blue,'right','ltr');
  T(dshow(v.d)||dshow(iso(now())),PM,140,700,36,PC.ink,'left','ltr');if(v.n)T('زيارة رقم '+v.n,PM,194,500,31,PC.soft,'left');
  g.fillStyle=PC.line;g.fillRect(PM,278,W,3);y=344};
 const room=h=>{if(y+h>PH-200)page()};
 const sec=t=>{room(200);y+=18;g.fillStyle=PC.gold;g.fillRect(R-10,y,10,46);T(t,R-30,y+37,900,38,PC.deep);y+=84};
 // label and value pairs, two in a row; a long value takes the whole row
 const grid=L=>{L=L.filter(x=>x[1]);const cw=(W-36)/2;for(let i=0;i<L.length;){F(700,36);const wide=x=>g.measureText(x[1]).width>cw-56,one=wide(L[i])||i+1>=L.length||wide(L[i+1]),row=one?[L[i]]:[L[i],L[i+1]];i+=row.length;const w=one?W:cw,ls=row.map(x=>wrap(x[1],w-56,700,36)),h=82+Math.max(...ls.map(l=>l.length))*50;room(h);
   row.forEach((x,j)=>{const x0=R-w-j*(cw+36);box(x0,y,w,h-14,20,'#fff',PC.line);T(x[0],x0+w-28,y+40,500,27,PC.soft);ls[j].forEach((t,n)=>/^[\d\s+,/-]+$/.test(t)?T(t,x0+w-28,y+84+n*50,700,36,PC.ink,'right','ltr'):T(t,x0+w-28,y+84+n*50,700,36,PC.ink))});y+=h+6}};
 page();
 {const n=wrap(c.name,W-80,900,54),h=104+n.length*70;box(PM,y,W,h,28,PC.pale);T('اسم المراجع',R-40,y+56,500,29,PC.soft);n.forEach((t,i)=>T(t,R-40,y+122+i*70,900,54,PC.ink));y+=h+26}
 grid([['رقم الهاتف',c.tel],['العمر',c.age&&c.age+' سنة'],['المنطقة',c.area],['نوع الزيارة',v.k]]);
 if(v.s||v.p||v.a){sec('الخدمة المقدمة');grid([['الخدمة',v.s],['مقدم الخدمة',v.p],['المبلغ',v.a&&mshow(v.a)+' دينار']])}
 if(c.ill||c.allergy||c.meds){sec('معلومات طبية');grid([['الحساسية',c.allergy],['الأمراض المزمنة',c.ill],['الأدوية الحالية',c.meds]])}
 if(dshow(v.f)){room(190);y+=18;box(PM,y,W,156,28,PC.blue);T('موعد المتابعة',R-44,y+62,500,32,'#fff');T(dlong(v.f),R-44,y+120,900,48,'#fff');y+=180}
 if(notes&&v.x){sec('ملاحظات');for(const t of wrap(v.x,W,500,34)){room(54);T(t,R,y+34,500,34,PC.ink);y+=54}y+=14}
 pages.forEach((k,i)=>{g=k.getContext('2d');g.fillStyle=PC.line;g.fillRect(PM,PH-176,W,3);T('للاستفسار والحجز، اتصال أو واتساب',R,PH-122,500,29,PC.soft);T(C.phone,R,PH-68,900,42,PC.blue,'right','ltr');T(C.area+(C.street?'، '+C.street:''),PM,PH-122,500,29,PC.soft,'left');T(pages.length>1?`صفحة ${i+1} من ${pages.length}`:C.hours||'',PM,PH-70,700,30,PC.ink,'left')});
 return pages}
// a PDF whose pages are pictures, so that Arabic looks the same on every phone
function cardPdf(J){const e=new TextEncoder(),out=[],at=[];let n=0;const w=x=>{const b=typeof x==='string'?e.encode(x):x;out.push(b);n+=b.length},obj=(i,s)=>{at[i]=n;w(`${i} 0 obj\n`);s();w('\nendobj\n')},N=J.length;w('%PDF-1.4\n%\u00e2\u00e3\n');
 obj(1,()=>w('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>w(`<</Type/Pages/Count ${N}/Kids[${J.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`));
 J.forEach((b,i)=>{const p=3+i*3,s='q 595 0 0 842 0 0 cm /I Do Q';obj(p,()=>w(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${p+1} 0 R>>>>/Contents ${p+2} 0 R>>`));obj(p+1,()=>{w(`<</Type/XObject/Subtype/Image/Width ${PW}/Height ${PH}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`);w(b);w('\nendstream')});obj(p+2,()=>w(`<</Length ${s.length}>>stream\n${s}\nendstream`))});
 const x=n,k=3+N*3;w(`xref\n0 ${k}\n0000000000 65535 f \n`);for(let i=1;i<k;i++)w(String(at[i]).padStart(10,'0')+' 00000 n \n');w(`trailer<</Size ${k}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);const r=new Uint8Array(n);let o=0;for(const b of out){r.set(b,o);o+=b.length}return r}
// ---- the preview, then share or save
let card=null;const APPLE=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform);
const cardDraw=async()=>{const m=card,P=await cardPages(m.c,m.v,m.notes);if(card!==m)return;const J=P.map(k=>k.toDataURL('image/jpeg',.9));m.b=cardPdf(J.map(j=>un64(j.split(',')[1])));$('#cdp').innerHTML=J.map((j,i)=>`<img src="${j}" alt="صفحة ${i+1}">`).join('');document.querySelectorAll('#card [data-cdo]').forEach(b=>b.disabled=false)};
const cardOpen=(c,v)=>{card={c,v,notes:false,n:('بطاقة '+c.name).replace(/[\\/:*?"<>|\n]+/g,' ').trim().slice(0,70)+'.pdf'};const old=window.Native&&!Native.pdf,sh=window.Native?!old:(()=>{try{return!!navigator.canShare?.({files:[new File(['x'],'a.pdf',{type:'application/pdf'})]})}catch{return false}})(),x=document.createElement('div');x.id='card';x.className='sheet cards';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.setAttribute('aria-labelledby','cardt');
 x.innerHTML=`<div><h1 id="cardt">ملف PDF للمريض</h1><div id="cdp" class="cdp" aria-live="polite"><p>ديتجهز...</p></div>${v.x?CK('cdn','ضيف ملاحظات الكادر للملف',''):''}${old?'<p>حتى تدزه أو تحفظه، حدّث التطبيق مرة وحدة.</p><button class="btn" data-cdup>حدّث التطبيق</button>':`${sh?'<button class="btn" data-cdo="share" disabled>دزه للمريض</button>':''}${window.Native||!sh||!APPLE?`<button class="btn ${sh?'out':''}" data-cdo="save" disabled>احفظه بالموبايل</button>`:''}`}<button class="btn out" data-cdx>رجوع</button></div>`;document.body.append(x);x.querySelector('[data-cdx]').focus();cardDraw().catch(()=>{if($('#cdp'))$('#cdp').innerHTML='<p>ما تجهز الملف، جرب مرة ثانية.</p>'})};
const cardEnd=()=>{card=null;$('#card')?.remove()};
const cardForm=()=>{const g=k=>$('#c-'+k)?.value.trim()||'',c={name:g('name'),tel:tel0(g('tel')),age:dig(g('age')).replace(/\D/g,''),area:g('area'),ill:g('ill'),allergy:g('allergy'),meds:g('meds')};if(!c.name)return err('اكتب الاسم حتى يطلع بالملف.','c-name');err('');cardOpen(c,vread('v-'))};
addEventListener('hashchange',cardEnd);
document.addEventListener('change',e=>{if(e.target.id==='cdn'&&card){card={...card,notes:e.target.checked};document.querySelectorAll('#card [data-cdo]').forEach(b=>b.disabled=true);cardDraw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&card)cardEnd()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('cardnew'in d){if(desk())cardForm()}
 else if(d.card){const[ci,t]=d.card.split('.'),c=clients().find(x=>x.id===ci),v=c?.visits?.find(x=>x.t===+t);if(v)cardOpen({...c,age:ageOf(c.born)},{...v,d:v.d||iso(v.t)})}
 else if('cdx'in d)cardEnd();
 else if('cdup'in d){cardEnd();go('update')}
 else if(d.cdo&&card?.b){const{n,b:p}=card;if(window.Native)return void Native.pdf(n,bin64(p),d.cdo==='share');const f=new Blob([p],{type:'application/pdf'});
  if(d.cdo==='share'){try{await navigator.share({files:[new File([f],n,{type:'application/pdf'})]})}catch(q){if(q.name!=='AbortError')toast('ما اندز الملف، جرب مرة ثانية')}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);toast('انحفظ بالتنزيلات')}}});
