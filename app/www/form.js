'use strict';
// ---- the clinic's paper form "استمارة تسجيل ومتابعة المراجع" on the screen: the same boxes in the same order.
// What belongs to the person is kept in the client file (CX, next to PF); what belongs to one visit is kept in that visit (VX).
const SRC=['صيدلية دبي العلمية','وسائل التواصل','ترشيح شخص','المرور بالمكان'];
const CX=[['src',200],['srcx',200],['ok1',1],['ok2',1]],VX=[['d',10],['n',12],['k',20],['s',120],['p',60],['a',12],['f',10],['r',30],['o',600],['cd',10],['cr',20],['cn',300]];
// one visit reduced to the known boxes
const vrec=v=>{const o={t:Number(v?.t)||0,x:S(v?.x,4000)};if(Number(v?.e))o.e=Number(v.e);for(const[k,n]of VX){const s=S(v?.[k],n);if(s)o[k]=s}return o};
const iso=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},dshow=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')?s.split('-').map(Number).reverse().join('/'):'';
const money=a=>dig(a).replace(/\D/g,'').slice(0,9).replace(/^0+(?=\d)/,''),mshow=a=>a.replace(/\B(?=(\d{3})+$)/g,',');
const ageOf=b=>okBorn(b)&&b?String(new Date().getFullYear()-b):'';
const FI=(id,l,v,a='')=>`<div><label for="${id}">${l}</label><input id="${id}" value="${esc(v||'')}" ${a}></div>`,DT='type="date"';
// one choice of several; a second tap clears it
const CHS=(id,L,v,many)=>`<div class="chips" id="${id}" ${many?'data-many':''}>${L.map(x=>`<button type="button" class="chip" data-pick="${esc(x)}" aria-pressed="${many?(v||'').split('، ').includes(x):v===x}">${esc(x)}</button>`).join('')}</div>`;
const CK=(id,l,v)=>`<label class="ck" for="${id}"><input type="checkbox" id="${id}" ${v?'checked':''}><span>${l}</span></label>`;
const SEC=(n,t)=>`<h2 class="sec">${n?`<b>${n}</b>`:''}<span>${t}</span></h2>`;
const vTop=(v,x)=>`<div class="two">${FI(x+'d','التاريخ',v.d,DT)}${FI(x+'n','رقم الزيارة',v.n,'inputmode="numeric" maxlength="12"')}</div>`;
const vServ=(v,x)=>`<div class="two">${FI(x+'s','نوع الخدمة',v.s,'maxlength="120" list="svcs"')}${FI(x+'p','اسم مقدم الخدمة',v.p,'maxlength="60"')}${FI(x+'a','مبلغ الخدمة / دينار',v.a&&mshow(v.a),'inputmode="numeric" maxlength="14"')}${FI(x+'f','موعد المتابعة إن لزم',v.f,DT)}</div><datalist id="svcs">${C.services.map(s=>`<option value="${esc(s.name)}">`).join('')}</datalist><label for="${x}x">ملاحظات الكادر</label><textarea id="${x}x" rows="3" maxlength="4000" placeholder="شنو انسوّى، أو أي نص">${esc(v.x||'')}</textarea>`;
const vRate=(v,x)=>`${CHS(x+'r',['ممتاز','جيد','يحتاج إلى تحسين'],v.r)}<label for="${x}o">ملاحظة أو خدمة ترغب في توفيرها</label><textarea id="${x}o" rows="2" maxlength="600">${esc(v.o||'')}</textarea>`;
const vCall=(v,x)=>`<div class="lab">للكادر: التواصل بعد الزيارة</div><div class="two">${FI(x+'cd','تاريخ التواصل',v.cd,DT)}${FI(x+'cn','الملاحظة',v.cn,'maxlength="300"')}</div>${CHS(x+'cr',['تم الرد','لم يتم الرد'],v.cr)}`;
// the visit alone, for a client who is already in the files
const vForm=(v,x)=>`${vTop(v,x)}${vServ(v,x)}<div class="lab">رأي المراجع</div>${vRate(v,x)}${vCall(v,x)}`;
const cWho=(c,x)=>`${FI(x+'name','الاسم',c.name,'maxlength="60"')}${FI(x+'tel','رقم الهاتف / واتساب',c.tel,'type="tel" dir="ltr" maxlength="22" style="text-align:right"')}<div class="two">${FI(x+'age','العمر',ageOf(c.born),'inputmode="numeric" maxlength="3"')}${FI(x+'area','المنطقة',c.area,'maxlength="80"')}</div>`;
const cSrc=(c,x)=>`${CHS(x+'src',SRC,c.src,1)}${FI(x+'srcx','مصدر آخر',c.srcx,'maxlength="200"')}`;
const cOk=(c,x)=>`${CK(x+'ok1','أوافق على التواصل معي لمتابعة الخدمة وتقييمها.',c.ok1)}${CK(x+'ok2','أوافق على استلام أخبار العيادة وعروضها عبر واتساب.',c.ok2)}<p class="note" style="margin-top:6px">يمكن إيقاف الرسائل في أي وقت، وعدم الموافقة لا يؤثر على الخدمة.</p>`;
// not on the paper, but the allergy warning at the top of a file comes from here
const cMed=(c,x)=>`<details data-d="med" ${c.ill||c.allergy||c.meds?'open':''}><summary><span>معلومات طبية (إذا تحب)</span>${ic('left')}</summary><div>${PF.slice(4).map(([k,l,a])=>`<label for="${x}${k}">${l}</label><input id="${x}${k}" ${a} value="${esc(c[k]||'')}">`).join('')}</div></details>`;
const FIRST=['الزيارة الأولى','مراجع سابق'];
const newForm=(c,v)=>`${vTop(v,'v-')}${SEC('١','بيانات المراجع')}${cWho(c,'c-')}<div style="height:14px"></div>${CHS('v-k',FIRST,v.k)}${SEC('٢','الخدمة المقدمة')}${vServ(v,'v-')}${SEC('٣','كيف تعرّفت على العيادة؟')}${cSrc(c,'c-')}${SEC('٤','رأيك يساعدنا على التطوير')}${vRate(v,'v-')}${SEC('٥','موافقة التواصل، اختيارية')}${cOk(c,'c-')}${vCall(v,'v-')}${cMed(c,'c-')}`;
const infoForm=c=>`${SEC('','بيانات المراجع')}${cWho(c,'c-')}<div class="lab">كيف تعرّفت على العيادة؟</div>${cSrc(c,'c-')}<div class="lab">موافقة التواصل</div>${cOk(c,'c-')}${cMed(c,'c-')}`;
const picked=id=>[...document.querySelectorAll('#'+id+' [aria-pressed=true]')].map(b=>b.dataset.pick).join('، ');
// the person's boxes; old = the saved file, so that an unchanged age keeps the exact year of birth
const cread=(x,old)=>{const o={},g=k=>$('#'+x+k).value.trim();for(const k of['name','area','srcx','ill','allergy','meds'])o[k]=g(k);o.tel=tel0(g('tel'));const a=dig(g('age')).replace(/\s/g,'');o.src=picked(x+'src');o.ok1=$('#'+x+'ok1').checked?'1':'';o.ok2=$('#'+x+'ok2').checked?'1':'';if(!o.name)return err('اكتب الاسم.',x+'name');/* the number may come later */if((o.tel||g('tel'))&&!okTel(o.tel))return err('رقم الموبايل مو كامل، لازم يبدي بـ 07 ويكون 11 رقم. إذا ما عندك الرقم خلي الخانة فارغة.',x+'tel');if(a&&!(/^\d{1,3}$/.test(a)&&+a<=120))return err('تأكد من العمر، مثلاً 35.',x+'age');const was=ageOf(old?.born);o.born=a===was?old?.born||'':a?String(new Date().getFullYear()-a):'';return o};
const vread=x=>{const o={},g=k=>$('#'+x+k)?.value.trim()||'';for(const k of['d','n','s','p','f','o','cd','cn','x'])o[k]=g(k);o.n=dig(o.n);o.a=money(g('a'));for(const k of['r','cr','k'])if($('#'+x+k))o[k]=picked(x+k);return o};
// a form where only the date and the number are filled is not a visit
const vfull=v=>['s','p','a','f','r','o','cd','cr','cn','x'].some(k=>v[k]);
const vnew=c=>({d:iso(now()),n:String((c?.visits||[]).length+1),k:c?FIRST[1]:FIRST[0]});
const vshow=(v,ci)=>{const L=[['الخدمة',v.s],['مقدم الخدمة',v.p],['المبلغ',v.a&&mshow(v.a)+' دينار'],['موعد المتابعة',dshow(v.f)],['رأي المراجع',v.r],['ملاحظة المراجع',v.o],['التواصل',[dshow(v.cd),v.cr,v.cn].filter(Boolean).join('، ')]].filter(x=>x[1]);
 return`<div class="visit"><small>${[dshow(v.d)||day(v.t),v.n&&'زيارة رقم '+esc(v.n),esc(v.k||''),v.e&&'تعدلت'].filter(Boolean).join('، ')}</small>${L.map(([l,x])=>`<p><b>${l}:</b> ${esc(x)}</p>`).join('')}${v.x?`<p style="white-space:pre-wrap">${esc(v.x)}</p>`:''}<button class="see" data-ved="${ci}.${v.t}">عدّل الزيارة</button><button class="see" data-card="${ci}.${v.t}" style="margin-inline-start:18px">PDF للمريض</button></div>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;const on=b.getAttribute('aria-pressed')==='true',w=b.parentNode;if(!('many'in w.dataset))w.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',String(!on))});
document.addEventListener('change',e=>{if(/^(v|e)-a$/.test(e.target.id))e.target.value=mshow(money(e.target.value))});
