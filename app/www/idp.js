// ---- "Sign in with Google": an easier door to the same customer account. The account stays the one with the mobile number (the database rules and the admins' list
// depend on it): Google is linked to it once, after that one tap is enough. Google's page opens in the browser and comes back through g.html.
// The Google email is never asked for: Firebase would join it to an account with the same email (the founder's) and drop that account's password.
const GID='242748487731-pjc3jbmhn2agmld8bkecc07p5u8i10me.apps.googleusercontent.com',SITE='https://dubai-nursing-clinic.github.io/',GPAGE=EP.g||SITE+'g.html',GURL=EP.ga||'https://accounts.google.com/o/oauth2/v2/auth';
// GOPEN: the return address is registered with Google (Google Cloud > Credentials > Web client > Authorized redirect URIs)
const GOPEN=true,gon=()=>ready()&&(GOPEN||!!EP.g)&&(window.Native?!!window.Native.gtake:!!EP.g||location.href.startsWith(SITE)),rnd=()=>[...crypto.getRandomValues(new Uint8Array(20))].map(x=>x.toString(16).padStart(2,'0')).join('');
const jwt=t=>{try{return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))}catch{return{}}};
const sha=async s=>crypto.subtle?[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join(''):'';
let gg=null;// a Google person without an account yet: {c: Google's answer, j: temporary account, has: the number has an account}
async function gstart(){const n=rnd(),h=await sha(n),s=(window.Native?'a':'w')+rnd();set0('gst',{s,n,h,b:back,t:Date.now()});
 location.href=GURL+'?'+new URLSearchParams({client_id:GID,redirect_uri:GPAGE,response_type:'id_token',scope:'openid profile',nonce:h||n,state:s,prompt:'select_account'})}
const idp=(g,idToken)=>post(`${EP.id}/v1/accounts:signInWithIdp?key=${C.chatKey}`,{postBody:new URLSearchParams({id_token:g.c,providerId:'google.com',...(g.h?{nonce:g.n}:{})}).toString(),requestUri:GPAGE,returnSecureToken:true,...(idToken?{idToken}:{})});
async function gback(q){const r=new URLSearchParams(q),s=load('gst',null);localStorage.removeItem('gst');if(!q||acct()||chief())return;
 if(r.get('error'))return toast('ما كمل الدخول بـ Google');
 // only an answer to a question asked on this phone a moment ago counts
 const c=r.get('id_token')||'',p=jwt(c);if(!s||s.s!==r.get('state')||Date.now()-s.t>9e5||p.nonce!==(s.h||s.n))return toast('ما كمل الدخول، جرب مرة ثانية');
 back=s.b==='chat'?'chat':'home';toast('لحظة، دندخلك...');
 try{const g={c,n:s.n,h:s.h},j=await idp(g),m=S(jwt(j.idToken).email,80);
  if(m.endsWith(MAIL(''))&&okTel(m.split('@')[0])){await into(j,m.split('@')[0],false,S(p.name,60));return}
  if(m)return toast('هذا الحساب يدخل بالإيميل وكلمة السر');
  gg={...g,j};gm='g';f.name=f.name||S(p.name,60);gp='';if(location.hash==='#login')render();else location.hash='login'}
 catch(x){toast(x.code?'ما صار الدخول بـ Google، ادخل برقمك وكلمة السر':'ماكو إنترنت، جرب بعد شوية')}}
async function genter(){const nm=f.name.trim(),t=tel0(f.tel),p=dig(gp),b=$('#g-go');if(!nm)return err('اكتب اسمك.','g-name');if(!okTel(t))return err('رقم الموبايل مو كامل، لازم يبدي بـ 07 ويكون 11 رقم.','g-tel');if(gg.has===t&&p.length<6)return err('اكتب كلمة سر حسابك.','g-pass');err('');b.disabled=true;
 const A=`${EP.id}/v1/accounts:`,K='?key='+C.chatKey;
 try{if(gg.has!==t){const j=await post(A+'signUp'+K,{idToken:gg.j.idToken,email:MAIL(t),password:rnd(),returnSecureToken:true});gg=null;return await into(j,t,true,nm)}
  // the number has an account: its password proves it is theirs, then Google is moved to it
  let j=await post(A+'signInWithPassword'+K,{email:MAIL(t),password:p,returnSecureToken:true}),ok=true;
  try{await post(A+'delete'+K,{idToken:gg.j.idToken}).catch(e=>{if(!/USER_NOT_FOUND/.test(e.message))throw e});const l=await idp(gg,j.idToken);if(l.localId===j.localId&&l.refreshToken)j=l;else ok=false}catch{ok=false}
  gg=null;await into(j,t,false,nm);if(!ok)toast('دخلت. بس Google بعده ما انربط بحسابك')}
 catch(x){b.disabled=false;const m=x.message||'';if(m.startsWith('EMAIL_EXISTS')){gg.has=t;gp='';render();return err('هذا الرقم عنده حساب. اكتب كلمة سره مرة وحدة حتى نربطه بـ Google.','g-pass')}
  if(/TOKEN_EXPIRED|INVALID_ID_TOKEN|USER_NOT_FOUND|CREDENTIAL_TOO_OLD/.test(m)){gg=null;gm='old';render();return err('طال الوقت. اضغط «ادخل بـ Google» مرة ثانية.')}
  err(!x.code?'ماكو إنترنت، جرب بعد شوية.':/INVALID/.test(m)?'كلمة السر غلط.':m.startsWith('TOO_MANY')?'محاولات هواي. انتظر شوية وجرب مرة ثانية.':m.startsWith('USER_DISABLED')?'هذا الحساب موقوف. اتصل بالعيادة.':'ما صار، جرب بعد شوية.')}}
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
{const old=window.GATE;window.GATE=()=>{if(gm==='g'&&!gg)gm='old';
 if(gm==='g'){const h=gg.has&&gg.has===tel0(f.tel);return`<form id="gate"><h1>باقي رقمك بس</h1><p class="lead">حتى تعرفك العيادة وترد عليك. مرة وحدة بس.</p><label for="g-name">الاسم</label><input id="g-name" data-f="name" maxlength="60" autocomplete="name" value="${esc(f.name)}"><label for="g-tel">رقم الموبايل</label><input id="g-tel" data-f="tel" type="tel" dir="ltr" maxlength="22" autocomplete="tel" placeholder="07" style="text-align:right" value="${esc(f.tel)}">${h?'<label for="g-pass">كلمة السر</label><input id="g-pass" type="password" dir="ltr" maxlength="60" autocomplete="current-password" style="text-align:right"><button type="button" class="see" data-see>شوف كلمة السر</button>':''}<div class="err" id="err" role="alert"></div><button class="btn" id="g-go">كمّل وادخل</button><button type="button" class="btn out" data-gm="old" style="margin-top:10px">رجوع</button><p class="note">اسمك ورقمك ووقت دخولك ورسائلك تنحفظ بسيرفر العيادة، ويشوفها كادر العيادة بس.</p></form>`}
 const x=old();return gon()?x.replace(/(<p class="lead">.*?<\/p>)/,`$1<button type="button" class="gbtn" data-google>${GLOGO}ادخل بـ Google</button><p class="or">أو برقمك</p>`):x}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-google]');if(b){b.disabled=true;gstart().catch(()=>toast('ما صار، جرب بعد شوية'));setTimeout(()=>{b.disabled=false},4000)}});
// the answer: left by g.html in the browser, handed over by the app on Android (also called by it when the app is already open)
window.gtake=()=>{let q='';try{if(window.Native)q=window.Native.gtake?.()||'';else{q=sessionStorage.gret||'';sessionStorage.removeItem('gret')}}catch{}if(q)gback(q)};setTimeout(gtake);
