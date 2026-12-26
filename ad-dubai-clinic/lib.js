// Liquid-glass engine: refraction, frosted blur, 3D glass icons, Arabic kinetic type. Everything is a pure function of time.
import * as THREE from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
export {THREE};
THREE.ColorManagement.enabled=false;
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const prog=(t,a,d)=>clamp((t-a)/d);
export const eo=x=>1-Math.pow(1-x,4);
export const eio=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2;
export const spring=(t,a,f=1.55,z=5.2)=>{t-=a;return t<=0?0:1-Math.exp(-z*t)*Math.cos(2*Math.PI*f*t)};
const VS=`varying vec2 vUv;varying vec3 vN,vP,vO;void main(){vUv=uv;vO=position;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`;
const FSQ=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const BLUR=`
vec4 cub(float v){vec4 n=vec4(1.,2.,3.,4.)-v;vec4 s=n*n*n;float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x;return vec4(x,y,z,6.-x-y-z)/6.;}
vec3 bic(sampler2D m,vec2 uv,float l){l=max(l,0.);if(l<.6)return textureLod(m,uv,l).rgb;vec2 ts=vec2(textureSize(m,int(l)));vec2 p=uv*ts-.5,f=fract(p);p-=f;vec4 x=cub(f.x),y=cub(f.y);vec4 c=p.xxyy+vec2(-.5,1.5).xyxy;vec4 s=vec4(x.xz+x.yw,y.xz+y.yw);vec4 o=(c+vec4(x.yw,y.yw)/s)/ts.xxyy;float sx=s.x/(s.x+s.y),sy=s.z/(s.z+s.w);
return mix(mix(textureLod(m,o.yw,l).rgb,textureLod(m,o.xw,l).rgb,sx),mix(textureLod(m,o.yz,l).rgb,textureLod(m,o.xz,l).rgb,sx),sy);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
export const shared={uBack:{value:null},uRes:{value:new THREE.Vector2(W,H)},uT:{value:0}};
// ---------- animated liquid background (rendered small, always smooth)
const flowMat=new THREE.ShaderMaterial({vertexShader:FSQ,depthTest:false,depthWrite:false,uniforms:{t:{value:0},c0:{value:new THREE.Color()},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()},c3:{value:new THREE.Color()}},fragmentShader:`varying vec2 vUv;uniform float t;uniform vec3 c0,c1,c2,c3;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.6+n(p*2.03+7.)*.28+n(p*4.1+3.)*.12;}
void main(){vec2 p=vUv*vec2(1.,1.78);vec2 q=vec2(fb(p*1.5+t*.10),fb(p*1.5+5.2-t*.08));vec2 r=vec2(fb(p*1.3+2.6*q+t*.07),fb(p*1.3+2.6*q+8.3));float f=fb(p*1.2+2.8*r);
vec3 c=mix(c0,c1,smoothstep(.25,.75,f));c=mix(c,c2,smoothstep(.45,.95,r.x*1.15)*.85);c=mix(c,c3,smoothstep(.62,.9,q.y*1.1)*.75);
float ri=pow(1.-abs(fract(f*3.+t*.03)-.5)*2.,14.);c+=ri*c2*.05;gl_FragColor=vec4(c,1.);}`});
// ---------- full-frame photo with focus pull and grade
const loader=new THREE.TextureLoader();
export const T={};
export async function tex(n){const x=await loader.loadAsync('img/'+n+'.jpg');x.generateMipmaps=true;x.minFilter=THREE.LinearMipmapLinearFilter;x.anisotropy=8;x.colorSpace=THREE.NoColorSpace;T[n]=x;return x}
const photoMat=new THREE.ShaderMaterial({vertexShader:FSQ,depthTest:false,depthWrite:false,uniforms:{m:{value:null},ar:{value:1},z:{value:1},o:{value:new THREE.Vector2()},l:{value:0},tint:{value:new THREE.Color(0x06123f)},d:{value:0},db:{value:0},dt:{value:0}},fragmentShader:`varying vec2 vUv;uniform sampler2D m;uniform float ar,z,l,d,db,dt;uniform vec2 o;uniform vec3 tint;${BLUR}
void main(){vec2 p=vUv-.5;float a=${(W/H).toFixed(5)};p*=ar>a?vec2(a/ar,1.):vec2(1.,ar/a);p=p/z+.5+o;vec3 c=bic(m,p,l);c=mix(c,c*c*(3.-2.*c),.35);
float k=clamp(d+db*smoothstep(.62,0.,vUv.y)+dt*smoothstep(.62,1.,vUv.y),0.,1.);gl_FragColor=vec4(mix(c,tint+c*.10,k),1.);}`});
const copyMat=new THREE.ShaderMaterial({vertexShader:FSQ,depthTest:false,depthWrite:false,uniforms:{m:{value:null}},fragmentShader:`varying vec2 vUv;uniform sampler2D m;void main(){gl_FragColor=vec4(texture2D(m,vUv).rgb,1.);}`});
// ---------- glass panel
const G1=new THREE.PlaneGeometry(1,1,6,6);
export function panel(w,h,r,o={}){
  const pad=70,m=new THREE.ShaderMaterial({vertexShader:VS,transparent:true,depthTest:false,depthWrite:false,uniforms:{...shared,sz:{value:new THREE.Vector2(w,h)},R:{value:r},pad:{value:pad},
    tint:{value:new THREE.Color(o.tint??0xffffff)},ta:{value:o.ta??.10},lod:{value:o.lod??4.2},ref:{value:o.ref??70},a:{value:1},sw:{value:-1},sh:{value:o.sh??.35},rim:{value:o.rim??1},gold:{value:o.gold??0}},
  fragmentShader:`varying vec2 vUv;varying vec3 vN,vP;uniform sampler2D uBack;uniform vec2 uRes,sz;uniform float R,pad,ta,lod,ref,a,sw,sh,rim,gold;uniform vec3 tint;${BLUR}
float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=(vUv-.5)*(sz+2.*pad);float d=sd(p,sz*.5,R);vec2 e=vec2(1.,0.);vec2 g=normalize(vec2(sd(p+e,sz*.5,R)-d,sd(p+e.yx,sz*.5,R)-d)+1e-5);
float aa=fwidth(d);float in_=smoothstep(aa,-aa,d);
float ds=sd(p+vec2(0.,26.),sz*.5,R);float shd=sh*exp(-max(ds,0.)*.045)*(1.-in_)*smoothstep(pad,pad*.4,d);
float bev=clamp(1.+d/38.,0.,1.);float lens=bev*bev*bev;
vec2 uv=gl_FragCoord.xy/uRes;vec2 of=-g*lens*ref/uRes;float l=mix(lod,1.6,lens);
vec3 c;c.r=bic(uBack,uv+of*1.22,l).r;c.g=bic(uBack,uv+of,l).g;c.b=bic(uBack,uv+of*.80,l).b;
float lu=dot(c,vec3(.3,.6,.1));c=mix(vec3(lu),c,1.28);
c=mix(c,tint,ta);c+=.10*smoothstep(-.1,1.,p.y/sz.y+.5)*ta*2.;
vec2 L=normalize(vec2(-.55,.83)+vN.xy*2.5);float nl=dot(g,L);float edge=smoothstep(-5.,-1.2,d)*in_;
float hi=pow(max(nl,0.),2.5)+.65*pow(max(-nl,0.),4.);vec3 rc=mix(vec3(1.),vec3(1.,.80,.40),gold);
c+=edge*(hi*1.25+.16)*rim*rc;c+=lens*in_*(.16*max(nl,0.)+.05)*rc;
float q=p.x/sz.x+.35*p.y/sz.x;float s=exp(-pow((q-sw)*7.,2.))+.5*exp(-pow((q-sw+.16)*22.,2.));c+=s*.30;
float A=in_+(1.-in_)*shd;gl_FragColor=vec4(mix(vec3(.01,.03,.12),c,in_),A*a);}`});
  const x=new THREE.Mesh(G1,m);x.scale.set(w+2*pad,h+2*pad,1);const g=new THREE.Group();g.add(x);g.m=m.uniforms;g.pw=w;g.ph=h;return g}
// ---------- photo inset with rounded corners
export function inset(name,w,h,r){const t=T[name],ar=t.image.width/t.image.height;const m=new THREE.ShaderMaterial({vertexShader:VS,transparent:true,depthTest:false,depthWrite:false,uniforms:{m:{value:t},sz:{value:new THREE.Vector2(w,h)},R:{value:r},ar:{value:ar},z:{value:1},a:{value:1},o:{value:new THREE.Vector2()}},fragmentShader:`varying vec2 vUv;uniform sampler2D m;uniform vec2 sz,o;uniform float R,ar,z,a;float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=(vUv-.5)*sz;float d=sd(p,sz*.5,R),aa=fwidth(d);vec2 u=vUv-.5;float A=sz.x/sz.y;u*=ar>A?vec2(A/ar,1.):vec2(1.,ar/A);vec3 c=texture2D(m,u/z+.5+o).rgb;c+=smoothstep(-4.,-1.,d)*.35;gl_FragColor=vec4(c,smoothstep(aa,-aa,d)*a);}`});const x=new THREE.Mesh(G1,m);x.scale.set(w,h,1);x.m=m.uniforms;return x}
// ---------- text
const SS=1.6,cv=document.createElement('canvas').getContext('2d');
export const font=(s,w=900)=>`${w} ${s}px Cairo`;
export function draw(w,h,fn,ss=SS){const c=document.createElement('canvas');c.width=Math.ceil(w*ss);c.height=Math.ceil(h*ss);const x=c.getContext('2d');x.scale(ss,ss);fn(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.premultiplyAlpha=true;
  const m=new THREE.ShaderMaterial({vertexShader:VS,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:t},a:{value:1},g:{value:1}},fragmentShader:`varying vec2 vUv;uniform sampler2D m;uniform float a,g;void main(){vec4 c=texture2D(m,vUv,-.4);gl_FragColor=vec4(c.rgb*g,c.a)*a;}`});
  const x2=new THREE.Mesh(G1,m);x2.scale.set(w,h,1);const G=new THREE.Group();G.add(x2);G.m=m.uniforms;G.w=w;G.h=h;return G}
export function text(s,o={}){const sz=o.size??80;cv.font=font(sz,o.weight);cv.direction=o.ltr?'ltr':'rtl';if('letterSpacing'in cv)cv.letterSpacing=(o.ls??0)+'px';const w=cv.measureText(s).width,p=sz*.35;
  const g=draw(w+2*p,sz*1.9,(x,W_,H_)=>{x.font=font(sz,o.weight);x.direction=o.ltr?'ltr':'rtl';if('letterSpacing'in x)x.letterSpacing=(o.ls??0)+'px';x.textAlign='center';x.textBaseline='alphabetic';
    if(o.shadow){x.shadowColor=o.shadow;x.shadowBlur=sz*.22*SS;x.shadowOffsetY=sz*.05*SS}
    let f=o.color??'#fff';if(Array.isArray(f)){const q=x.createLinearGradient(0,H_*.25,0,H_*.8);f.forEach((c,i)=>q.addColorStop(i/(f.length-1),c));f=q}x.fillStyle=f;x.fillText(s,W_/2,H_*.63)});g.tw=w;return g}
// words laid out right to left, each animated on its own
export function line(s,o={}){const sz=o.size??80;cv.font=font(sz,o.weight);cv.letterSpacing='0px';const sp=cv.measureText(' ').width*1.05,g=new THREE.Group();const ws=s.split(' ').map((w,i)=>text(w,{...o,color:o.colors?.[i]??o.color}));const tot=ws.reduce((a,b)=>a+b.tw,0)+sp*(ws.length-1);let x=tot/2;for(const w of ws){w.bx=x-w.tw/2;w.position.x=w.bx;x-=w.tw+sp;g.add(w)}g.words=ws;g.tw=tot;
  g.anim=(t,at,out=1e9,st=.09)=>{const L=Array.isArray(at)?at:ws.map((_,i)=>at+i*st);ws.forEach((w,i)=>{const k=eo(prog(t,L[i]-.08,.55)),q=eo(prog(t,out+i*.02,.3));w.position.y=-sz*.75*(1-k)+q*sz*.5;w.position.z=(1-k)*-180;w.rotation.x=(1-k)*-1.0;w.m.a.value=clamp(k*1.3)*(1-q);w.visible=w.m.a.value>.002})};return g}
export function fit(s,max,o){let z=o.size;for(;;){cv.font=font(z,o.weight);if(cv.measureText(s).width*1.02<=max||z<24)break;z-=2}return line(s,{...o,size:z})}
// ---------- 3D glass / metal materials
const ENV=`vec3 env(vec3 r){vec3 c=mix(vec3(.04,.10,.30),vec3(.62,.82,1.),smoothstep(-.5,.95,r.y));
float a=smoothstep(.20,.12,abs(r.x-.52))*smoothstep(-.35,-.1,r.y)*smoothstep(.95,.7,r.y);float b=smoothstep(.10,.05,abs(r.x+.66))*smoothstep(-.6,-.3,r.y)*smoothstep(.8,.5,r.y);float d=smoothstep(.72,.86,r.y)*smoothstep(.5,.2,abs(r.x));
return c+vec3(1.9)*a+vec3(1.4)*b+vec3(1.5)*d+vec3(1.1,.75,.3)*smoothstep(.75,.95,-r.y);}`;
export function glass(o={}){return new THREE.ShaderMaterial({vertexShader:VS,transparent:true,side:THREE.FrontSide,uniforms:{...shared,tint:{value:new THREE.Color(o.tint??0x9fd0ff)},ta:{value:o.ta??.28},lod:{value:o.lod??1.8},k:{value:o.k??120},curve:{value:o.curve??0},rad:{value:o.rad??200},a:{value:1},em:{value:o.em??0}},fragmentShader:`varying vec3 vN,vP,vO;uniform sampler2D uBack;uniform vec2 uRes;uniform vec3 tint;uniform float ta,lod,k,curve,rad,a,em;${BLUR}${ENV}
void main(){vec3 n=normalize(vN);n=normalize(n+curve*vec3(vO.xy/rad,0.));vec3 v=normalize(vP);float nv=max(dot(n,-v),0.);vec2 uv=gl_FragCoord.xy/uRes;vec2 of=-n.xy*k*(1.2-nv*.5)/uRes;
vec3 c=vec3(bic(uBack,uv+of*1.25,lod).r,bic(uBack,uv+of,lod).g,bic(uBack,uv+of*.78,lod).b);
c=mix(c,c*tint*1.25+tint*.16,clamp(ta*2.,0.,1.));c=mix(c,tint,ta*.55);
float f=.05+.95*pow(1.-nv,3.6);vec3 r=reflect(v,n);c=mix(c,env(r),clamp(f*.85+.07,0.,1.));vec3 r2=reflect(v,normalize(n*vec3(-1.,-1.,1.)));c+=env(r2)*.055*tint;
c+=pow(max(dot(r,normalize(vec3(.45,.75,.6))),0.),90.)*2.2;c+=pow(max(dot(r,normalize(vec3(-.6,.3,.75))),0.),40.)*.5;c+=tint*em;gl_FragColor=vec4(c,a);}`})}
export function metal(col=0xf4c24a){return new THREE.ShaderMaterial({vertexShader:VS,transparent:true,uniforms:{col:{value:new THREE.Color(col)},a:{value:1},em:{value:0}},fragmentShader:`varying vec3 vN,vP;uniform vec3 col;uniform float a,em;${ENV}
void main(){vec3 n=normalize(vN),v=normalize(vP);vec3 r=reflect(v,n);float f=pow(1.-max(dot(n,-v),0.),4.);vec3 e=env(r);float l=dot(e,vec3(.33));gl_FragColor=vec4(mix(col*(.28+l*.72),e,f*.5)+col*em,a);}`})}
// ---------- geometry helpers
const svg=new SVGLoader();
export function ext(d,mat,o={}){const s=o.s??4,cx=o.cx??50,cy=o.cy??50;const P=svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];const b=o.b??5;
  const g=new THREE.ExtrudeGeometry(P.toShapes(true),{depth:o.dp??12,bevelEnabled:true,bevelThickness:o.bt??b*1.2,bevelSize:b,bevelOffset:-b*(o.bo??.5),bevelSegments:10,curveSegments:22});
  g.translate(-cx,-cy,-(o.dp??12)/2);g.scale(s,-s,s);const i=g.attributes.position;/* y flip reverses winding */for(let k=0;k<i.count;k+=3){for(const a of['position','normal','uv']){const A=g.attributes[a],n=A.itemSize;for(let j=0;j<n;j++){const q=A.array[(k+1)*n+j];A.array[(k+1)*n+j]=A.array[(k+2)*n+j];A.array[(k+2)*n+j]=q}}}
  const nn=g.attributes.normal;for(let k=0;k<nn.count;k++){const v=new THREE.Vector3(nn.getX(k)/s,-nn.getY(k)/s,nn.getZ(k)/s);/* scale() already transformed normals; rebuild below */}
  g.computeVertexNormals();smooth(g,o.ang??.55);const m=new THREE.Mesh(g,mat);m.position.z=o.z??0;return m}
// weld normals across faces that meet at a shallow angle, so bevels look like polished glass
function smooth(g,ang){const p=g.attributes.position,n=g.attributes.normal,M=new Map(),a=new THREE.Vector3(),b=new THREE.Vector3();const key=i=>`${Math.round(p.getX(i)*20)},${Math.round(p.getY(i)*20)},${Math.round(p.getZ(i)*20)}`;for(let i=0;i<p.count;i++){const k=key(i);(M.get(k)??M.set(k,[]).get(k)).push(i)}const out=new Float32Array(n.array.length),c=Math.cos(ang);for(const L of M.values())for(const i of L){a.fromBufferAttribute(n,i);const s=new THREE.Vector3();for(const j of L){b.fromBufferAttribute(n,j);if(a.dot(b)>c)s.add(b)}s.normalize();out.set([s.x,s.y,s.z],i*3)}n.array.set(out)}
export function tube(pts,r,mat,o={}){const s=o.s??4;const v=pts.map(p=>new THREE.Vector3((p[0]-50)*s,(50-p[1])*s,(p[2]??0)*s));let c;if(o.sharp){c=new THREE.CurvePath();for(let i=1;i<v.length;i++)c.add(new THREE.LineCurve3(v[i-1],v[i]))}else c=new THREE.CatmullRomCurve3(v,!!o.closed);const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TubeGeometry(c,o.n??160,r*s,12,!!o.closed),mat));if(!o.closed)for(const q of o.sharp?v:[v[0],v.at(-1)]){const b=new THREE.Mesh(new THREE.SphereGeometry(r*s,14,10),mat);b.position.copy(q);g.add(b)}return g}
export const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
export const rr=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`;
// ---------- renderer
export class Stage{
  constructor(canvas){const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.outputColorSpace=THREE.LinearSRGBColorSpace;r.autoClear=false;r.toneMapping=THREE.NoToneMapping;
    const mk=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:THREE.LinearFilter,...o});const mip={generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter};
    this.low=mk(180,320);this.A=mk(W,H,mip);this.B=mk(W,H,mip);this.C=[0,1].map(()=>mk(W,H,{depthBuffer:true,samples:4,type:THREE.HalfFloatType}));this.D=[0,1].map(()=>mk(270,480,{...mip,type:THREE.HalfFloatType}));
    this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.oc=new THREE.OrthographicCamera();
    this.br=new THREE.ShaderMaterial({vertexShader:FSQ,depthTest:false,uniforms:{m:{value:null}},fragmentShader:`varying vec2 vUv;uniform sampler2D m;void main(){vec3 c=min(texture2D(m,vUv).rgb,vec3(4.));gl_FragColor=vec4(max(c-1.02,0.),1.);}`});
    this.post=new THREE.ShaderMaterial({vertexShader:FSQ,depthTest:false,uniforms:{a:{value:null},b:{value:null},da:{value:null},db:{value:null},k:{value:-1},dir:{value:1},t:{value:0},fade:{value:0},wh:{value:0}},fragmentShader:`varying vec2 vUv;uniform sampler2D a,b,da,db;uniform float k,dir,t,fade,wh;${BLUR}
vec3 S(sampler2D m,sampler2D d,vec2 u,float ca){vec2 e=(u-.5)*ca;vec3 c=vec3(texture2D(m,u+e).r,texture2D(m,u).g,texture2D(m,u-e).b);c=min(c,vec3(1.6));return c+(bic(d,u,1.5)*.35+bic(d,u,3.)*.4+bic(d,u,4.4)*.45);}
void main(){vec2 u=vUv;vec3 c;float gl=0.;
if(k<0.)c=S(a,da,u,.0012);else{float w=.30;float x=dir>0.?u.x:1.-u.x;x+=(u.y-.5)*.16;float f=mix(-w-.1,1.1+w,k);float m=(x-f)/w;float in_=smoothstep(1.,.75,abs(m));
float n=13.;float cell=fract(u.x*n+u.y*.0);float s=cell*2.-1.;float bend=s*abs(s)*.5+s*.5;vec2 v=u;v.x-=bend*in_*.105;gl=in_*(pow(max(s,0.),9.)*.55+pow(max(-s,0.),16.)*.30-.05);
c=(x>f)?S(a,da,v,.002+in_*.006):S(b,db,v,.002+in_*.006);c+=gl+in_*exp(-m*m*26.)*.22;}
vec2 p=vUv-.5;c*=1.-dot(p,p)*.42;c+=(h21(gl_FragCoord.xy+fract(t)*91.)-.5)*.018;c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.)*.55);c=mix(c,vec3(1.),wh);c*=1.-fade;gl_FragColor=vec4(c,1.);}`})}
  fs(m,t){this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.q,this.oc)}
  scene(S,t,i){const r=this.r;S.update(t);shared.uT.value=t;const b=S.bg;
    if(b.photo){const u=photoMat.uniforms,x=T[b.photo];u.m.value=x;u.ar.value=x.image.width/x.image.height;u.z.value=b.z??1;u.o.value.set(b.x??0,b.y??0);u.l.value=b.l??0;u.d.value=b.d??0;u.db.value=b.db??0;u.dt.value=b.dt??0;u.tint.value.set(b.tint??0x06123f);this.fs(photoMat,this.A)}
    else{const u=flowMat.uniforms;u.t.value=(b.t0??0)+t*(b.sp??1);b.pal.forEach((c,j)=>u['c'+j].value.set(c));this.fs(flowMat,this.low);copyMat.uniforms.m.value=this.low.texture;this.fs(copyMat,this.A)}
    copyMat.uniforms.m.value=this.A.texture;this.fs(copyMat,this.B);shared.uBack.value=this.A.texture;S.cam.updateMatrixWorld();r.setRenderTarget(this.B);r.render(S.P,S.cam);
    r.setRenderTarget(this.C[i]);r.clear();copyMat.uniforms.m.value=this.B.texture;this.fs(copyMat,this.C[i]);shared.uBack.value=this.B.texture;r.setRenderTarget(this.C[i]);r.render(S.I,S.cam);
    this.br.uniforms.m.value=this.C[i].texture;this.fs(this.br,this.D[i])}
  out(t,k,dir,fade,wh){const u=this.post.uniforms;u.a.value=this.C[0].texture;u.b.value=this.C[1].texture;u.da.value=this.D[0].texture;u.db.value=this.D[1].texture;u.k.value=k;u.dir.value=dir;u.t.value=t;u.fade.value=fade;u.wh.value=wh;this.fs(this.post,null)}}
export function mkScene(){const cam=new THREE.PerspectiveCamera(2*Math.atan(H/2/2400)*180/Math.PI,W/H,100,9000);cam.position.z=2400;const S={P:new THREE.Scene(),I:new THREE.Scene(),cam,bg:{},update(){}};return S}
