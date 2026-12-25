import * as T from 'three';
const $=i=>document.getElementById(i),DUR=40;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:true});R.setSize(1080,1920,false);
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.shadowMap.enabled=true;
const S=new T.Scene();S.background=new T.Color('#0a3b49');S.fog=new T.Fog('#0a3b49',14,34);
const cam=new T.PerspectiveCamera(36,1080/1920,.05,80);
S.add(new T.HemisphereLight('#d9fbff','#3a1a1a',1.5));
const key=new T.DirectionalLight('#fff1dd',3.2);key.position.set(-3,8,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7});key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key);
const rim=new T.DirectionalLight('#25e0c8',1.6);rim.position.set(5,3,-5);S.add(rim);
const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.5,...o});
const add=(g,m,p=S)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
// tissue
const W=16,D=4;
function layer(y0,y1,m){const o=add(new T.BoxGeometry(W,y1-y0,D),m);o.position.set(0,(y0+y1)/2,-D/2);return o}
layer(-9,-.55,M('#e9b949',{roughness:.7}));layer(.55,.74,M('#e9b949',{roughness:.7}));
const derm=layer(.74,1.0,M('#d9797a',{roughness:.6}));
const sg=new T.BoxGeometry(W,.14,D,160,1,40);const skin=add(sg,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,clearcoat:.15}));skin.position.set(0,1.07,-D/2);
const sp0=sg.attributes.position.array.slice();sg.setAttribute('color',new T.BufferAttribute(new Float32Array(sp0.length),3));
// fat lobules on the cut face
{const g=new T.SphereGeometry(1,16,12),m=M('#f3cb62',{roughness:.55}),I=new T.InstancedMesh(g,m,900),o=new T.Object3D();let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
for(let i=0;i<900;i++){o.position.set((r()-.5)*W,-.85-r()*6,-.04);const k=.12+r()*.13;o.scale.set(k*1.2,k,.07);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.receiveShadow=true;S.add(I)}
// vein: back half tube
const vo=add(new T.CylinderGeometry(.55,.55,W,64,1,true,Math.PI/2,Math.PI),M('#7a1420',{side:T.DoubleSide,roughness:.35}));vo.rotation.z=Math.PI/2;
// orient: want z<0 half
vo.geometry.computeBoundingBox();
{const g=new T.CylinderGeometry(.55,.55,W,64,1,true);g.rotateZ(Math.PI/2);const p=g.attributes.position,ix=g.index.array,k=[];for(let i=0;i<ix.length;i+=3){if((p.getZ(ix[i])+p.getZ(ix[i+1])+p.getZ(ix[i+2]))/3<0)k.push(ix[i],ix[i+1],ix[i+2])}g.setIndex(k);vo.geometry=g;vo.rotation.z=0}
for(const y of[-.55,.55]){const o=add(new T.BoxGeometry(W,.1,.12),M('#5d7fc4',{roughness:.35,clearcoat:.5}));o.position.set(0,y,0)}
// red cells
const pr=[];for(let i=0;i<=14;i++){const r=i/14;pr.push(new T.Vector2(r*.13,(.022+.034*Math.sin(Math.pow(r,1.6)*Math.PI*.8))*(i==14?.35:1)))}
const top=pr.slice(),lat=[...top.map(v=>new T.Vector2(v.x,-v.y)),...top.slice().reverse()];
const N=210,cells=new T.InstancedMesh(new T.LatheGeometry(lat,22),M('#e3222f',{roughness:.3,clearcoat:.4,side:T.DoubleSide}),N);S.add(cells);cells.frustumCulled=false;
let sd=99;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const cd=[...Array(N)].map(()=>{const r=Math.sqrt(rn())*.4,a=rn()*Math.PI;return{x:rn()*W,y:Math.cos(a)*r,z:-Math.sin(a)*r-.02,v:1.5*(1-r*r*3),a:rn()*6,b:rn()*6,w:.5+rn()}});
// device. axis from corner C upward-left
const A=28*Math.PI/180,C=new T.Vector3(-.75,-.08,.03),U=new T.Vector3(-Math.cos(A),Math.sin(A),0),LC=4.4;
const dev=new T.Group();S.add(dev);
const steel=new T.MeshStandardMaterial({color:'#dfe8ee',metalness:.75,roughness:.22});
{ // env map for metal
const pm=new T.PMREMGenerator(R),e=new T.Scene();e.background=new T.Color('#4c6a74');for(const[p,c,s]of[[[0,6,0],'#ffffff',5],[[6,1,4],'#bfeef0',3],[[-6,2,3],'#ffffff',3]]){const b=new T.Mesh(new T.BoxGeometry(s,s,s),new T.MeshBasicMaterial({color:c}));b.position.set(...p);e.add(b)}S.environment=pm.fromScene(e,.04).texture;S.environmentIntensity=.55}
// needle group local: +Y = up axis (away from tip); tip at y=0
const nd=new T.Group();dev.add(nd);
{const g=new T.CylinderGeometry(.05,.05,5.2,24,40);g.translate(0,2.6,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)<.14){}}
// bevel: shear bottom ring
for(let i=0;i<p.count;i++)if(p.getY(i)<.001)p.setY(i,(p.getX(i)+.05)*2.6);g.computeVertexNormals();add(g,steel,nd);
const lum=add(new T.CylinderGeometry(.18,.18,.5,32),M('#ffffff'),nd);lum.position.y=5.05;}
const cham=add(new T.CylinderGeometry(.24,.24,1.25,40),M('#dff6ff',{transparent:true,opacity:.3,roughness:.05,depthWrite:false}),nd);cham.position.y=5.9;cham.castShadow=false;
const capm=add(new T.CylinderGeometry(.27,.27,.18,40),M('#ffffff'),nd);capm.position.y=6.6;
const fb=add(new T.CylinderGeometry(.19,.19,1,32),M('#d3121f',{emissive:'#7a0008',emissiveIntensity:.5}),nd);
// catheter
const cm=M('#7ff5e4',{transparent:true,opacity:.62,roughness:.15,clearcoat:1,emissive:'#0c8f80',emissiveIntensity:.35});
let cat=add(new T.BufferGeometry(),cm,dev);
const hub=new T.Group();dev.add(hub);const hm=M('#ff5fa2',{roughness:.3,clearcoat:.6});
{const o=add(new T.CylinderGeometry(.24,.11,.8,40),hm,hub);o.position.y=.3;const r=add(new T.CylinderGeometry(.29,.29,.1,40),hm,hub);r.position.y=.7;for(const s of[-1,1]){const w=add(new T.BoxGeometry(.5,.05,.75),hm,hub);w.position.set(0,.3,s*.48);w.rotation.z=Math.PI/2}}
const ivg=new T.Group();dev.add(ivg);
const ivm=M('#e8ffff',{transparent:true,opacity:.45,roughness:.1,depthWrite:false});
const ivc=new T.CatmullRomCurve3([new T.Vector3(0,.6,0),new T.Vector3(0,1.5,0),new T.Vector3(-.4,3,0),new T.Vector3(-.4,6,0)]);
{add(new T.TubeGeometry(ivc,60,.13,20),ivm,ivg);const o=add(new T.CylinderGeometry(.2,.2,.5,32),M('#ffffff'),ivg);o.position.y=1}
const drug=new T.InstancedMesh(new T.SphereGeometry(.05,14,10),new T.MeshStandardMaterial({color:'#ffe14a',emissive:'#ffc400',emissiveIntensity:.9}),90);drug.frustumCulled=false;S.add(drug);
// path param s: s<0 on axis (distance |s| from corner), s>0 along vein, filleted
const F=.55;function path(s){if(s<=-F)return C.clone().addScaledVector(U,-s);if(s>=F)return C.clone().add(new T.Vector3(s,0,0));const k=(s+F)/(2*F),a=C.clone().addScaledVector(U,F),b=C.clone().add(new T.Vector3(F,0,0));return a.multiplyScalar((1-k)**2).addScaledVector(C,2*k*(1-k)).addScaledVector(b,k*k)}
const Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),U);nd.quaternion.copy(Q);hub.quaternion.copy(Q);ivg.quaternion.copy(Q);
class PC extends T.Curve{constructor(a,b,st){super();this.a=a;this.b=b;this.st=st}getPoint(t){const s=mix(this.a,this.b,t);return this.st?C.clone().addScaledVector(U,-s):path(s)}}
const CAP=[[.2,3.7,'هل تعتقد|أن *الإبرة* تبقى|داخل *وريدك*|بعد تركيب *الكانيولا؟*'],[4,6.7,'الجواب: *لا!*|وهذا ما يحدث|*تحت جلدك*'],[7.2,11.3,'*الكانيولا* قطعتان|إبرة *معدنية*|وحولها أنبوب|بلاستيكي *مرن*'],[11.8,14.5,'تخترق الإبرة *الجلد*|ثم *جدار الوريد*'],[15,18.7,'وحين يظهر *الدم*|في الحجرة الشفافة|يعرف الممرض|أنه *وصل*'],[19.2,23,'يتقدم قليلًا|ثم ينزلق *الأنبوب* وحده|إلى داخل *الوريد*'],[23.6,27.1,'بعدها تُسحب|الإبرة *بالكامل*|ويبقى *الأنبوب المرن* فقط'],[27.6,30.5,'ومنه يصل *الدواء*|مباشرةً إلى *مجرى الدم*'],[31,36.2,'لكن *انتبه!*|*ألم* أو *احمرار*|أو *تورم* حول الموضع؟|أخبر الممرض *فورًا*']];
const chunks=[];for(const[a,b,x]of CAP){const p=x.split('|'),n=p.map(q=>q.replace(/\*/g,'').length+3),tot=n.reduce((q,w)=>q+w);let t=a;p.forEach((q,i)=>{const e=t+(b-a)*n[i]/tot;chunks.push([t,e,q.replace(/\*(.+?)\*/g,'<span style="color:#ffe14a">$1</span>')]);t=e})}
let ed='M0 40';for(let x=0;x<960;x+=160)ed+=`H${x+60}l10 -10 10 10h8l10 -34 14 58 12 -34 8 10H${x+160}`;$('e0').setAttribute('d',ed);$('e1').setAttribute('d',ed);for(const e of['e0','e1'])$(e).setAttribute('pathLength',1);$('e1').setAttribute('stroke-dasharray','1');
function lab(id,p,o,dx=0,dy=0){const v=p.clone().project(cam),e=$(id);e.style.opacity=o;const h=e.offsetWidth/2+30;e.style.left=cl((v.x+1)*540+dx,h,1080-h)+'px';e.style.top=(1-v.y)*960+dy+'px'}
// camera keys: t, target xyz, distance, yaw, pitch
const K=[[0,-.3,.1,0,6,.5,.08],[3.9,-.5,.2,0,7.5,-.15,.15],[4.3,-1.2,.7,0,11,-.1,.2],[7.1,-1,.6,0,11.5,.1,.2]],K2=[[7.1,-3.4,21.9,0,16.5,.3,.12],[11.7,-3.4,21.9,0,15.3,-.2,.08]],
K3=[[11.7,-1.9,1.2,0,10.5,-.3,.3],[13.2,-1.3,.6,0,8.2,-.05,.2],[14.9,-1,.3,0,7.6,.05,.12],[16.2,-4.8,2.6,0,8.6,.15,.12],[18.8,-4.8,2.6,0,8,.2,.12],[20,-.8,.3,0,8.6,.1,.15],[23.2,-.1,.2,0,8,-.15,.12],[24.4,-1.6,.8,0,11.5,-.1,.15],[27.4,-1,.6,0,11,.1,.15],[28.6,-.2,.3,0,8.6,.3,.15],[30.8,.9,.1,0,7.6,.35,.12],[32,-2,.9,-.4,10.5,.2,.5],[36.4,-2,1,-.4,9.3,-.1,.5],[41,-2,1,-.4,9,0,.5]];
function ck(k,t){let i=0;while(i<k.length-2&&t>k[i+1][0])i++;const a=k[i],b=k[i+1],u=ss(a[0],b[0],t);return a.map((v,j)=>mix(v,b[j],u))}
window.renderAt=t=>{
 const part=t>=7.1&&t<11.7;let tip,catT,out=0,ndVis=true,fill=0,iv=0;
 // tip = needle tip path param (axis only); catT = catheter tip param
 if(t<7.1){tip=.12;catT=1.7;fill=.8;out=t<4?0:9*ss(4.0,5.0,t);}
 else if(part){tip=.05;catT=-.25;out=5*ss(8.1,8.7,t)*(1-ss(8.8,9.5,t))}
 else{tip=mix(-5.5,-.05,ss(11.8,14.5,t));tip+=.13*ss(19.2,20.2,t);catT=Math.min(tip-.28,99);catT=mix(catT,1.9,ss(20.3,22.8,t));fill=ss(15.1,17.2,t);out=9.5*ss(23.8,25.8,t);iv=ss(27.0,27.8,t)}
 dev.position.set(0,part?20:0,0);
 const ndo=t<7.1?.0:0;nd.position.copy(C).addScaledVector(U,-tip+out+ndo);nd.visible=out<9;if(part)nd.position.add(new T.Vector3(Math.sin(A),Math.cos(A),0).multiplyScalar(1.7*ss(8.55,8.95,t)));
 // hub sits LC behind the catheter tip
 const st=catT<.0;const hs=catT-LC;hub.position.copy(C).addScaledVector(U,-hs);ivg.position.copy(hub.position).addScaledVector(U,6*(1-iv));ivg.visible=iv>.01;
 cat.geometry.dispose();cat.geometry=new T.TubeGeometry(new PC(hs,catT,st),90,.085,20,false);
 fb.visible=fill>.01;fb.scale.y=Math.max(.01,1.15*fill);fb.position.y=5.32+1.15*fill/2;
 const o=new T.Object3D();cd.forEach((c,i)=>{const x=((c.x+t*c.v)%W)-W/2;o.position.set(x,c.y,c.z);o.rotation.set(c.a+t*c.w,c.b+t*c.w*.6,0);o.scale.setScalar(1);o.updateMatrix();cells.setMatrixAt(i,o.matrix)});cells.instanceMatrix.needsUpdate=true;
 for(let i=0;i<90;i++){const age=(t-27.7)-i*.05,s=hs-1.2+age*3.4;let v=age>0&&t<36.5&&iv>.9;if(v){const e=s-catT;let p=s<catT?path(s):path(catT).add(new T.Vector3(e*.8,Math.sin(i*2.4)*.3*cl(e),-.12+Math.cos(i*1.7)*.12*cl(e)));o.position.copy(p);o.scale.setScalar(s<catT?.9:1.3);v=p.x<8}if(!v)o.scale.setScalar(0);o.rotation.set(0,0,0);o.updateMatrix();drug.setMatrixAt(i,o.matrix)}drug.instanceMatrix.needsUpdate=true;
 const inf=ss(31.6,33.6,t),pul=.85+.15*Math.sin(t*7),P=sg.attributes.position,Co=sg.attributes.color,ex=C.x+U.x*(1.1-C.y)/U.y;
 const c0=new T.Color('#e8b08c'),c1=new T.Color('#e0222c'),c=new T.Color();
 for(let i=0;i<P.count;i++){const x=sp0[i*3],y=sp0[i*3+1],z=sp0[i*3+2],d=Math.hypot(x-ex,(z+D/2-D/2)-D/2),g=Math.exp(-d*d/1.1);P.setY(i,y+(y>0?.32*inf*g:0));c.copy(c0).lerp(c1,cl(inf*g*1.15*pul));Co.setXYZ(i,c.r,c.g,c.b)}
 P.needsUpdate=Co.needsUpdate=true;sg.computeVertexNormals();
 const k=ck(part?K2:t<7.1?K:K3,t),tg=new T.Vector3(k[1],k[2]-k[4]*.05,k[3]);cam.position.set(tg.x+Math.sin(k[5])*Math.cos(k[6])*k[4]*1.25,tg.y+Math.sin(k[6])*k[4]*1.25,tg.z+Math.cos(k[5])*Math.cos(k[6])*k[4]*1.25);cam.lookAt(tg);cam.updateMatrixWorld();
 key.position.set(tg.x-3,tg.y+8,7);key.target.position.copy(tg);key.target.updateMatrixWorld();
 R.render(S,cam);
 const up=new T.Vector3(0,20,0),fd=(a,b)=>ss(a,a+.25,t)*(1-ss(b-.25,b,t));
 lab('l1',nd.position.clone().add(dev.position).addScaledVector(U,2.2),fd(9.3,11.7),80,-130);
 lab('l2',C.clone().add(dev.position).addScaledVector(U,2),fd(10,11.7),-40,150);
 lab('l3',new T.Vector3(.9,0,0),fd(13.4,15),0,-10);
 lab('l4',nd.position.clone().addScaledVector(U,5.9),fd(16.4,19),0,-150);
 lab('l5',path(1.9).add(new T.Vector3(.6,0,0)),fd(29,31),0,-190);
 const b=$('big');b.style.opacity=fd(4.45,6.6);b.style.transform=`scale(${1+.8*(1-ss(4.45,4.75,t))})`;
 const q=chunks.find(z=>t>=z[0]&&t<z[1]);const e=$('cap');e.innerHTML=q?q[2]:'';if(q)e.style.transform=`scale(${mix(.8,1,ss(q[0],q[0]+.13,t))})`;
 $('e1').setAttribute('stroke-dashoffset',1-t/DUR);
 const f=ss(36.5,37,t);$('out').style.opacity=f;$('op').setAttribute('stroke-dashoffset',1-ss(36.7,38.2,t));$('brand').style.opacity=.92*(1-f);$('ecg').style.opacity=1-f;
};
await document.fonts.load('900 40px Cairo','نص');await document.fonts.load('900 40px Cairo','Go');renderAt(0);window.ready=true;
