import * as T from 'three';import{load}from'./lib.js';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from'three/addons/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
const $=i=>document.getElementById(i),DUR=51,V=(...a)=>new T.Vector3(...a);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
const R=new T.WebGLRenderer({canvas:$('c'),preserveDrawingBuffer:true});R.setSize(1080,1920,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
const S=new T.Scene(),cam=new T.PerspectiveCamera(34,1080/1920,.05,60);
const comp=new EffectComposer(R,new T.WebGLRenderTarget(1080,1920,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));const bl=new UnrealBloomPass(new T.Vector2(540,960),.5,.55,.95);comp.addPass(bl);comp.addPass(new OutputPass());
{const g=new T.Mesh(new T.SphereGeometry(30,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float k=normalize(p).y*.5+.5;gl_FragColor=vec4(mix(vec3(.002,.022,.008),vec3(.010,.082,.030),k),1.);}'}));S.add(g)}
{const pm=new T.PMREMGenerator(R),e=new T.Scene();e.background=new T.Color('#193520');for(const[p,c,s]of[[[0,7,2],'#ffffff',5],[[7,1,4],'#99ebae',3.5],[[-7,3,4],'#ffe9d0',4]]){const b=new T.Mesh(new T.BoxGeometry(s,s,s),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(2)}));b.position.set(...p);e.add(b)}S.environment=pm.fromScene(e,.04).texture;S.environmentIntensity=.55}
S.add(new T.HemisphereLight('#ddfbe4','#300a0a',.7));const key=new T.DirectionalLight('#fff0dc',2.6),rim=new T.DirectionalLight('#3ddc68',3),zap=new T.PointLight('#a9f5bc',0,12);S.add(key,key.target,rim,rim.target,zap);
// dust
const dg=new T.BufferGeometry(),dp=new Float32Array(900);let sd=5;const rn=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<900;i++)dp[i]=(rn()-.5)*12;dg.setAttribute('position',new T.BufferAttribute(dp,3));const dust=new T.Points(dg,new T.PointsMaterial({color:'#6bcc83',size:.022,transparent:true,opacity:.5}));S.add(dust);
const NO=`float h3(vec3 p){return sin(p.x*1.7+sin(p.y*2.3+p.z))*sin(p.y*1.9+sin(p.z*2.1+p.x))*sin(p.z*1.3+sin(p.x*1.9+p.y));}
`;
const [gH,gB,gP,gX]=await Promise.all(['heart','brain','body','hands'].map(load));
function heartMat(){const u={uT:{value:0},uV:{value:0},uA:{value:0},uC:{value:0},uPh:{value:9},uW:{value:0},uG:{value:0},uX:{value:0},uF:{value:0}};
 const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.33,clearcoat:.7,clearcoatRoughness:.25,transparent:true});m.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);const U='uniform float uT,uV,uA,uC,uPh,uW,uG,uX,uF;varying vec3 vP,vE;'+NO;
 s.vertexShader=U+'attribute vec3 ex;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vP=position;vE=ex;
 vec3 vc=vec3(.12,-.2,.05);float ap=clamp((.5-position.y)*.7,0.,1.);transformed=mix(transformed,vc,.13*uV*ex.y*(.55+.45*ap));float an=.10*uV*ex.y*ap;transformed.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*transformed.xz;
 transformed=mix(transformed,vec3(-.1,.5,0.),.10*uA*ex.z);
 transformed+=normal*uC*(ex.y+.6*ex.z)*.034*(h3(position*5.5+uT*vec3(13.,-11.,9.))+.6*h3(position*11.+uT*21.));`);
 s.fragmentShader=U+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 diffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.75));
 float gr=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(gr),vec3(.24,.26,.24),.5)*1.05,uG);`)
 .replace('#include <emissivemap_fragment>',`float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);
 float mu=vE.y+vE.z,pd=uPh-vE.x;totalEmissiveRadiance+=mu*uW*vec3(1.,.62,.12)*.8*(exp(-pow(pd/.05,2.))*1.7+step(0.,pd)*exp(-pd*9.)*.35);
 vec3 q=vP*3.2;float f=sin(q.x*2.1+2.4*h3(q*.9+uT*vec3(2.,3.,-2.5))*2.+uT*10.)+sin(q.y*2.6-uT*13.+3.*h3(q+uT*3.1))+sin(q.z*2.4+q.x+uT*8.);float w=smoothstep(1.05,1.75,f);
 totalEmissiveRadiance+=mu*uC*(vec3(1.,.16,.42)*w*1.9+vec3(1.,.6,.15)*smoothstep(1.7,2.3,f)*1.6);
 totalEmissiveRadiance+=vec3(.55,1.,.62)*uF*(.05+fr*1.3);totalEmissiveRadiance+=vec3(.14,.8,.3)*fr*.5*uX;`)
 .replace('#include <opaque_fragment>',`diffuseColor.a=mix(1.,.13+.75*fr,uX);\n#include <opaque_fragment>`)};return m}
const H=new T.Group();S.add(H);const hM=heartMat(),hm=new T.Mesh(gH,hM);hm.renderOrder=5;hm.frustumCulled=false;H.add(hm);
// conduction system
const cu={uPh:{value:9},uO:{value:0}},cM=new T.ShaderMaterial({uniforms:cu,transparent:true,depthWrite:false,vertexShader:'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uPh,uO;varying float v;void main(){float d=uPh-v;float p=exp(-pow(d/.045,2.))*3.+step(0.,d)*exp(-d*5.)*1.2;gl_FragColor=vec4(vec3(1.,.78,.25)*(.5+p),uO*(.55+min(p,.45)));}'});
const cond=new T.Group();H.add(cond);const SA=V(-.66,.78,.16),AV=V(-.12,.3,.08);
function path(ps,t0,t1,r){const c=new T.CatmullRomCurve3(ps),g=new T.TubeGeometry(c,40,r,8),n=g.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=mix(t0,t1,Math.floor(i/9)/40);g.setAttribute('a',new T.BufferAttribute(a,1));const m=new T.Mesh(g,cM);m.renderOrder=3;cond.add(m)}
path([SA,V(-.5,.6,.3),V(-.3,.42,.22),AV],0,.12,.016);path([SA,V(-.7,.5,.0),V(-.45,.3,-.05),AV],0,.13,.014);path([SA,V(-.35,.75,.1),V(.1,.62,-.2),V(.45,.55,-.3)],0,.14,.014);
path([AV,V(.0,.1,.18),V(.08,-.1,.22)],.18,.24,.024);const Lb=V(.12,-.2,.22);path([V(.08,-.1,.22),V(.2,-.5,.2),V(.42,-.95,.12),V(.72,-.75,.0),V(.82,-.3,-.1)],.24,.44,.018);path([V(.08,-.1,.22),V(.1,-.45,.4),V(.25,-.85,.35),V(-.2,-.7,.5),V(-.5,-.3,.5)],.24,.44,.018);
for(let i=0;i<14;i++){const k=i/14,l=i%2,b=l?V(mix(.25,.8,k),mix(-.55,-.4,k)-.4*Math.sin(k*3),.1):V(mix(.2,-.5,k),mix(-.75,-.3,k),.42);path([b,b.clone().add(V((l?.1:-.06)+rn()*.08-.04,.12+rn()*.1,rn()*.2-.1)),b.clone().add(V((l?.17:-.12)+rn()*.1-.05,.26+rn()*.12,rn()*.3-.15))],.34+k*.1,.42+k*.1,.008)}
{const g=new T.SphereGeometry(.075,24,16),a=new Float32Array(g.attributes.position.count);g.translate(...SA.toArray());g.setAttribute('a',new T.BufferAttribute(a,1));const m=new T.Mesh(g,cM);m.renderOrder=4;cond.add(m);const g2=new T.SphereGeometry(.05,20,14);g2.translate(...AV.toArray());g2.setAttribute('a',new T.BufferAttribute(new Float32Array(g2.attributes.position.count).fill(.15),1));const m2=new T.Mesh(g2,cM);m2.renderOrder=4;cond.add(m2)}
// pads
const pads=new T.Group();S.add(pads);const PP=[V(-1.35,1.05,.75),V(1.4,-.95,.55)];
PP.forEach((p,i)=>{const g=new T.Group();g.position.copy(p);g.lookAt(0,-.1,-.2);const a=new T.Mesh(new T.CapsuleGeometry(.27,.22,8,28),new T.MeshPhysicalMaterial({color:'#eaf5ed',roughness:.4,clearcoat:.4}));a.scale.z=.12;const b=new T.Mesh(new T.CapsuleGeometry(.2,.2,8,28),new T.MeshPhysicalMaterial({color:'#3ddc68',roughness:.3,emissive:'#135a25'}));b.scale.z=.14;b.position.z=-.012;const cb=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,-.03),V(0,i?-.3:.3,-.25),V(i?-.3:.3,i?-1.4:1.4,-.3),V(i?-.5:.5,i?-4:4,-.2)]),40,.035,10),new T.MeshStandardMaterial({color:'#f3f7f4',roughness:.5}));g.add(a,b,cb);pads.add(g)});
// lightning
const bolts=new T.Group();S.add(bolts);const bM=new T.MeshBasicMaterial({color:new T.Color(1.9,4.2,2.2)});
function zapAt(t,amp){bolts.children.forEach(c=>c.geometry.dispose());bolts.clear();if(amp<=.02)return;sd=1000+Math.floor(t*22)*97;for(let i=0;i<20;i++)rn();for(let k=0;k<7;k++){const a=PP[k%2].clone(),b=V((rn()-.5)*1.1,(rn()-.6)*1.3,.62),p=[];for(let i=0;i<=11;i++){const u=i/11,j=Math.sin(u*Math.PI)*.26;p.push(a.clone().lerp(b,u).add(V((rn()-.5)*j*2,(rn()-.5)*j*2,(rn()-.5)*j+.15*Math.sin(u*3.1))))}const c=new T.CatmullRomCurve3(p,false,'catmullrom',.05);bolts.add(new T.Mesh(new T.TubeGeometry(c,44,(k<3?.017:.008)*amp,5),bM))}}
// body scene
const B=new T.Group();S.add(B);const cU={uK:{value:0}},CP='pz-=uK*exp(-(px*px*.9+(py-.35)*(py-.35)*1.3))*smoothstep(-.5,.55,pz);';
const defo=m=>{m.onBeforeCompile=s=>{s.uniforms.uK=cU.uK;s.vertexShader='uniform float uK;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;{float px=position.x,py=position.y,pz=position.z;'+CP+'transformed.z=pz;}')};return m};
const pM=new T.ShaderMaterial({uniforms:cU,transparent:true,depthWrite:false,vertexShader:'uniform float uK;varying vec3 n,v;void main(){vec3 p=position;float px=p.x,py=p.y,pz=p.z;'+CP+'p.z=pz;vec4 m=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(mix(vec3(.05,.34,.14),vec3(.42,1.,.55),f*f),.10+.8*pow(f,2.4));}'});
const pb=new T.Mesh(gP,pM);pb.renderOrder=20;B.add(pb);
const bone=defo(new T.MeshPhysicalMaterial({color:'#efe6d0',roughness:.5,transparent:true,opacity:.55}));
const bn=(ps,r)=>{const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps),36,r,8),bone);m.renderOrder=8;B.add(m)};
for(let i=0;i<8;i++)for(const s of[-1,1]){const w=[.72,.9,1.0,1.05,1.07,1.05,1.0,.9][i],y=1.0-i*.24,p=[];for(let j=0;j<=10;j++){const a=mix(.12,2.95,j/10);p.push(V(s*w*Math.sin(a),y-.34*Math.sin(a*.55)*(1+i*.07)+(j==10?.08:0),-.6*Math.cos(a)*1.0-.03))}bn(p,.042)}
bn([V(0,.95,.6),V(0,.3,.64),V(0,-.35,.6)],.085);for(let i=0;i<15;i++){const m=new T.Mesh(new T.SphereGeometry(.12,14,10),bone);m.scale.set(1.2,.72,1);m.position.set(0,1.95-i*.25,-.42);m.renderOrder=7;B.add(m)}
const h2M=heartMat(),h2=new T.Mesh(gH,h2M);h2.scale.setScalar(.40);h2.position.set(.14,.4,.12);h2.renderOrder=6;h2.frustumCulled=false;B.add(h2);
const bu={uD:{value:0},uT:{value:0},uL:{value:1}},brM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.4,clearcoat:.5});brM.onBeforeCompile=s=>{Object.assign(s.uniforms,bu);const U='uniform float uD,uT,uL;varying vec3 vP,vE;'+NO;s.vertexShader=U+'attribute vec3 ex;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vP=position;vE=ex;');s.fragmentShader=U+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.7));float dd=uD*1.25-vE.x;float dk=smoothstep(-.02,.1,dd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.055,.05)*(.6+vE.y),dk);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.22,.12)*exp(-pow(dd/.05,2.))*1.1*step(.01,uD);float nf=smoothstep(.45,.8,h3(vP*7.+uT*vec3(1.5,2.,1.))*1.6);totalEmissiveRadiance+=vec3(.25,.95,.4)*nf*uL*(1.-dk)*.9;')};
const br=new T.Mesh(gB,brM);br.scale.setScalar(.56);br.position.set(0,2.68,-.02);br.renderOrder=6;B.add(br);
const vesM=new T.MeshPhysicalMaterial({color:'#c22630',transparent:true,opacity:.3,roughness:.2,depthWrite:false}),flow=[];
for(const s of[-1,1]){flow.push(new T.CatmullRomCurve3([V(.1,.55,.12),V(.1,.95,.12),V(s*.16,1.35,.05),V(s*.2,1.9,.1),V(s*.2,2.35,.05),V(s*.26,2.8,.12),V(s*.2,3.1,0)]));flow.push(new T.CatmullRomCurve3([V(.1,.95,.12),V(s*.5,1.15,.02),V(s*1.35,.95,-.05),V(s*1.85,-.9,-.1),V(s*2.05,-3,.05)]))}flow.push(new T.CatmullRomCurve3([V(.12,.95,.1),V(.18,.6,-.25),V(.1,-.8,-.25),V(0,-3,-.1)]));
flow.forEach(c=>{const m=new T.Mesh(new T.TubeGeometry(c,60,.06,12),vesM);m.renderOrder=9;B.add(m)});
const NF=300,cel=new T.InstancedMesh(new T.SphereGeometry(.036,10,8),new T.MeshStandardMaterial({color:'#ff2a35',emissive:'#ff1620',emissiveIntensity:1.6,roughness:.4}),NF);cel.renderOrder=10;cel.frustumCulled=false;B.add(cel);
const hd=new T.Mesh(gX,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.25}));hd.renderOrder=30;B.add(hd);
const bed=new T.Mesh(new T.BoxGeometry(6.6,9,.3),new T.MeshPhysicalMaterial({color:'#11471e',roughness:.55}));bed.position.set(0,-.3,-1.0);B.add(bed);
// survival hearts
const G10=new T.Group();S.add(G10);const g10=[];for(let i=0;i<10;i++){const m=heartMat(),o=new T.Mesh(gH,m);o.frustumCulled=false;o.scale.setScalar(.34);o.position.set((i%2?.72:-.72),1.45-Math.floor(i/2)*1.0,0);G10.add(o);g10.push([o,m])}
// timing
const BT=[8.35,9.2,10.05,10.9,11.75],BR=[32.95,33.8,34.65],SH=[[4.17,.55],[6.2,.5],[31.35,.55],[37.05,.45]];
const pulse=(d,a,b)=>d<0?0:ss(0,a,d)*(1-ss(a,b,d));
const last=(L,t)=>{let r=99;for(const b of L)if(t>=b)r=t-b;return r};
const VF=t=>(t>=4.9&&t<6.3)||(t>=12.5&&t<18.3)||(t>=29.95&&t<31.4);
function ecg(t){if(VF(t))return .55*Math.sin(t*31+1.7*Math.sin(t*5.1))*(.65+.4*Math.sin(t*3.3))+.25*Math.sin(t*47+Math.sin(t*7));let y=.012*Math.sin(t*40)*Math.sin(t*13);const g=(d,c,w,a)=>a*Math.exp(-(((d-c)/w)**2));for(const b of[...BT,...BR]){const d=t-b;if(d>-.1&&d<.8&&t<34.99)y+=g(d,.06,.03,.16)+g(d,.2,.009,-.14)+g(d,.23,.012,1.05)+g(d,.26,.011,-.28)+g(d,.47,.05,.27)}for(const[s,l]of SH)if(t>s&&t<s+.16&&s>4)y+=1.3*Math.sin((t-s)*40);return y}
const mc=$('mon').getContext('2d');function mon(t,o,t0){$('mon').style.opacity=o;if(o<=0)return;const w=960,h=190;mc.clearRect(0,0,w,h);mc.fillStyle='#051c0be6';mc.fillRect(0,0,w,h);mc.strokeStyle='#38cd5d1c';mc.lineWidth=1;mc.beginPath();for(let x=0;x<w;x+=32){mc.moveTo(x,0);mc.lineTo(x,h)}for(let y=0;y<h;y+=32){mc.moveTo(0,y);mc.lineTo(w,y)}mc.stroke();const bad=VF(t)||(t>=35&&t<39.5)||(t>=6.2&&t<8)||(t>=29.9&&t<32.85);mc.strokeStyle=mc.shadowColor=bad?'#ff4d5e':'#3ddc68';mc.shadowBlur=16;mc.lineWidth=5;mc.lineJoin='round';mc.beginPath();const SP=2.6;for(let x=0;x<=w-26;x+=2){const q=t-(w-26-x)/w*SP;if(q<t0)continue;const y=h*.6-ecg(q)*82;mc.lineTo(x,y)}mc.stroke();mc.fillStyle='#fff';mc.beginPath();mc.arc(w-26,h*.6-ecg(t)*82,8,0,7);mc.fill();mc.shadowBlur=0}
const CH=[[0,.9,'هل تعتقد أن'],[.9,2.4,'*الصدمة الكهربائية*'],[2.42,3.46,'*تُشغّل* القلب'],[3.48,4.75,'*المتوقف؟*'],[4.95,5.9,'الحقيقة:'],[6.15,7.6,'هي *توقفه!*'],[8,9.85,'في قلبك *منظّم طبيعي*'],[10.05,10.95,'يرسل *إشارة*'],[10.95,12.2,'مع كل *نبضة*'],[12.5,14.1,'وفي *الرجفان البطيني*'],[14.25,15.4,'تعمّ *الفوضى*'],[15.55,16.6,'فيرتجف القلب'],[16.6,18,'ولا يضخ *الدم*'],[18.35,19.5,'خلال *ثوانٍ*'],[19.65,20.9,'يغيب *الوعي*'],[21.05,22.3,'وبعد *دقائق*'],[22.45,23.9,'يتلف *الدماغ*'],[24.1,25.1,'*الإنعاش* يدفع الدم'],[25.1,26.45,'إلى *الدماغ*'],[26.55,28.35,'*100 إلى 120* ضغطة'],[28.35,29.9,'في *الدقيقة*'],[30.2,31.25,'ثم توقف *الصدمة*'],[31.25,32.6,'*الفوضى*'],[32.7,33.6,'ليستعيد *المنظّم*'],[33.6,34.9,'*القيادة*'],[35.15,36.8,'أما *الخط المستقيم*'],[36.95,38.9,'فلا تنفعه *الصدمة!*'],[39.5,41.45,'كل *دقيقة* بلا إنعاش'],[41.55,42.6,'تقلل *النجاة*'],[42.6,44.4,'حتى *10%*'],[44.5,46,'*ابدأ الإنعاش فورًا!*']].map(([a,b,x])=>[a,b,x.replace(/\*(.+?)\*/g,'<span style="color:#ffe14a">$1</span>')]);
let ed='M0 40';for(let x=0;x<960;x+=160)ed+=`H${x+60}l10 -10 10 10h8l10 -34 14 58 12 -34 8 10H${x+160}`;for(const e of['e0','e1']){$(e).setAttribute('d',ed);$(e).setAttribute('pathLength',1)}$('e1').setAttribute('stroke-dasharray','1');
function lab(id,p,o,dx=0,dy=0){const e=$(id);e.style.opacity=o;if(o<=0)return;const v=p.clone().project(cam),h=e.offsetWidth/2+30;e.style.left=cl((v.x+1)*540+dx,h,1080-h)+'px';e.style.top=(1-v.y)*960+dy+'px'}
// shots: t0,t1,[target,dist,yaw,pitch]x2
const SHOT=[[0,4.75,[0,-.05,0],[5.7,-.5,.12],[0,-.1,0],[4.7,.25,.05]],[4.75,7.95,[0,-.1,0],[4.6,.45,.0],[0,.0,0],[5.6,.1,.08]],[7.95,12.45,[-.25,.35,0],[3.7,-.35,.1],[.1,.05,0],[5.0,.3,.05]],[12.45,18.25,[.1,-.2,0],[4.1,.5,-.05],[0,-.05,0],[5.2,-.45,.12]],[18.25,20.95,[0,1.0,0],[7.6,.25,.0],[0,1.75,0],[5.6,.05,.02]],[20.95,24.0,[0,2.68,0],[2.9,.95,.18],[0,2.66,0],[2.3,.45,.12]],[24.0,30.0,0],[30.0,35.0,[0,-.05,0],[5.1,-.35,.08],[0,.05,0],[4.6,.25,.05]],[35.0,39.35,[0,-.1,0],[4.4,.35,.1],[0,-.05,0],[5.3,-.1,.05]],[39.35,60,[0,.05,0],[11,.0,.0],[0,.05,0],[10,.0,.0]]];
window.renderAt=t=>{
 const s=SHOT.find(q=>t>=q[0]&&t<q[1]),n=SHOT.indexOf(s),u=(t-s[0])/(Math.min(s[1],46)-s[0]),e=ss(0,1,u)*.6+cl(u)*.4;cam.up.set(0,1,0);
 let zp=0,zt=9;for(const[a,l]of SH)if(t>=a&&t<a+l){zt=t-a;zp=(1-zt/l)*(t<4?.7:.85)}
 const lying=n==6,bodySc=n>=4&&n<=6,ten=n==9,big=!bodySc&&!ten;
 if(lying){cam.up.set(0,0,1);const k=ss(24,30,t);cam.position.set(mix(6.6,5.4,k),mix(-3.4,.2,k),mix(3.2,3.7,k));cam.lookAt(0,mix(.75,1.15,k),mix(.0,.1,k));cam.fov=50}else{cam.fov=34;const a=s[2],b=s[4],p=s[3],q=s[5],tg=V(mix(a[0],b[0],e),mix(a[1],b[1],e),0),d=mix(p[0],q[0],e)*(big?1.78:n==4?1.62:1.4),y=mix(p[1],q[1],e),x=mix(p[2],q[2],e),sk=zp*.05;tg.x+=Math.sin(t*91)*sk;tg.y+=Math.sin(t*77)*sk+(big?d*.012:-d*.03);cam.position.set(tg.x+Math.sin(y)*Math.cos(x)*d,tg.y+Math.sin(x)*d,Math.cos(y)*Math.cos(x)*d);cam.lookAt(tg)}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(lying){key.position.set(3,-4,8);rim.position.set(-6,4,2)}else{key.position.set(-3,5,6);rim.position.set(4,2,-5)}
 H.visible=pads.visible=big;B.visible=bodySc;G10.visible=ten;bolts.visible=big;
 const sin=t<30?BT:BR,ph=last(sin,t),vf=VF(t)?1:0,h=hM.u;
 const v=pulse(ph-.27,.13,.42),at=pulse(ph-.06,.09,.26);
 h.uT.value=t;h.uV.value=v;h.uA.value=at;h.uC.value=t<4.9?0:vf;h.uPh.value=ph<1.2?ph:9;h.uW.value=1;const x=n==2?ss(8.0,8.6,t)*(1-ss(12.0,12.4,t)):n==7?.75*ss(32.3,32.8,t)*(1-ss(33.9,34.6,t)):0;h.uX.value=x;
 h.uG.value=n==0?.62:n==1?ss(6.4,7.0,t)*.6:n==7?(t<31.4?0:.55*ss(31.5,31.9,t)*(1-ss(32.8,33.6,t))):n==8?.72:0;h.uF.value=zp*(n==8?.25:.8);
 cu.uPh.value=ph<1.2?ph:9;cu.uO.value=x;cond.visible=x>.01;
 pads.visible=n==0||n==1||n==7||n==8;zapAt(t,big?zp*(.75+.25*Math.sin(t*120)):0);zap.intensity=zp*9;zap.position.set(0,.4,1.8);
 $('fl').style.opacity=zt<.13&&big&&t>4.8?(1-zt/.13)*.75:0;
 // body
 const PER=60/110,cn=Math.max(0,(t-24.25)/PER),cf=cn%1,k=lying&&t>24.25?(cf<.45?ss(0,.45,cf):1-ss(.45,.95,cf)):0,ci=Math.floor(cn);
 cU.uK.value=k*.36;hd.visible=lying;hd.position.set(-.05,.35,.86-k*.33+(1-ss(23.8,24.25,t))*1.2);h2.scale.set(.4*(1+.1*k),.4*(1+.06*k),.4*(1-.42*k));h2.position.z=.12-k*.12;
 const q=h2M.u;q.uT.value=t;q.uC.value=bodySc?.8:0;q.uX.value=0;bone.opacity=n==5?0.0:.5;bed.visible=n!=5;
 const fl=lying?.045*(ci+ss(.05,.7,cf)):n==4?.28*(1-Math.exp(-(t-18.25)*1.4)):0,dim=lying?1:n==4?1-ss(19.2,20.6,t):0;const o=new T.Object3D();
 for(let i=0;i<NF;i++){const c=flow[i%3==0?0:i%3==1?2:(i%9==2?1:i%9==5?3:4)],L=c==flow[0]||c==flow[2],w=((i*.6180339+fl*(L?1.6:.9))%1);c.getPoint(w,o.position);o.position.x+=Math.sin(i*2.1)*.022;o.position.z+=Math.cos(i*1.3)*.022;o.scale.setScalar(n==5?0:lying?1:mix(.55,1,dim));o.updateMatrix();cel.setMatrixAt(i,o.matrix)}cel.instanceMatrix.needsUpdate=true;cel.material.emissiveIntensity=lying?1.2+k:.1+1.5*dim;cel.material.color.set(dim>.5||lying?'#ff2a35':'#6a2430');
 pb.visible=n!=5;br.visible=bodySc;bu.uT.value=t;bu.uL.value=n==4?1-ss(19.3,20.5,t):n==5?.5*(1-ss(21,22.5,t)):.35+.65*ss(25,28,t);bu.uD.value=n==5?mix(.12,.92,ss(21.4,23.8,t)):lying?.0:0;flow.length;vesM.visible=n!=5;h2.visible=n!=5;hd.material.visible=true;
 // ten
 if(ten){const ls=i=>41.65+i*.27;let nleft=10;g10.forEach(([o,m],i)=>{const r=9-i,d=ss(ls(r),ls(r)+.25,t);if(t>ls(r)+.1)nleft--;const z=m.u,p=(t+i*.07)%.85;z.uV.value=(1-d)*pulse(p-.1,.13,.42);z.uA.value=(1-d)*pulse(p,.08,.2);z.uG.value=d;z.uPh.value=d>0?9:p;z.uW.value=.5;z.uF.value=pulse(t-ls(r),.06,.3)*.5;const back=ss(44.6,45.3,t);z.uG.value=d*(1-back);if(back>0){z.uV.value=back*pulse(p-.1,.13,.42)}o.scale.setScalar(.34*(1-.22*d*(1-back)))});$('cnt').textContent=''}
 dust.rotation.y=t*.02;bl.strength=.45+zp*.12;
 comp.render();
 const fd=(a,b)=>ss(a,a+.25,t)*(1-ss(b-.25,b,t));
 mon(t,Math.max(fd(4.95,7.9),fd(8,12.45),fd(12.45,18.2),fd(30.05,34.95),fd(35.05,39.3)),n==1?4.9:n==2?8:n==3?12.5:n==7?29.95:35);
 lab('l1',SA.clone().add(V(0,0,.1)),Math.max(fd(8.7,11.9),fd(33,34.8)),-60,-120);lab('l2',V(0,-1.75,.3),fd(13.0,18),0,20);
 lab('l3',V(0,1.75,.4),fd(19.7,20.95),0,120);lab('l4',V(.2,2.95,.4),fd(22.5,23.95),120,-150);lab('l5',V(0,2.7,.7),fd(25.3,29.8),0,-230);lab('l6',V(0,-1.75,.4),fd(38.0,39.3),0,0);lab('l7',V(0,-1.75,.4),fd(33.5,34.95),0,0);
 const bg=$('big');let bt='',bo=0,b0=0;for(const[a,b,x]of[[6.2,7.85,'توقفه!'],[37.35,39.2,'✗']])if(t>=a&&t<b){bt=x;b0=a;bo=fd(a-.15,b)}bg.textContent=bt;bg.style.opacity=bo;bg.style.top=bt=='✗'?'560px':'500px';bg.style.fontSize=bt=='✗'?'420px':'200px';bg.style.transform=`scale(${1+.8*(1-ss(b0,b0+.22,t))})`;
 const cc=$('cnt');if(lying&&t>24.4){cc.innerHTML=`<div style="text-align:left;padding-left:80px;line-height:1">${ci+1}<div style="font-size:44px;color:#fff;margin-top:14px">ضغطة</div></div>`;cc.style.opacity=.95*fd(24.4,29.95);cc.style.top='330px';cc.style.transform=`scale(${1+.05*k})`}else if(ten&&t<46){const m=cl(Math.floor((t-41.65)/.27)+1,0,10);cc.innerHTML=t>44.45?'<span dir="rtl" style="color:#fff;font-size:84px">كل ثانية تفرق</span>':`<span dir="rtl" style="font-size:92px;color:${m?'#ff4d5e':'#3ddc68'}">الدقيقة ${m}</span>`;cc.style.top='262px';cc.style.transform='';cc.style.opacity=fd(39.6,46.1)}else cc.style.opacity=0;
 const c=CH.find(z=>t>=z[0]&&t<z[1]),ce=$('cap');ce.innerHTML=c?c[2]:'';ce.style.top=ten?'1440px':'1340px';if(c)ce.style.transform=`scale(${mix(.8,1,ss(c[0],c[0]+.13,t))})`;
 $('e1').setAttribute('stroke-dashoffset',1-t/DUR);const f=ss(45.9,46.35,t);$('out').style.opacity=f;$('op').setAttribute('stroke-dashoffset',1-ss(46.1,47.6,t));$('brand').style.opacity=.92*(1-f);$('ecg').style.opacity=1-f;
};
await document.fonts.load('900 40px Cairo','نص');await document.fonts.load('900 40px Cairo','Go');renderAt(0);window.ready=true;
