# picture edit: python3 cut.py <first frame> <last frame> -> fr/cut/%04d.jpg  (24 fps, 1440 frames)
import numpy as np,cv2,sys,os,subprocess,functools
W,H,F=1080,1920,24
import glob
def cover(im,z=1.,cx=.5,cy=.5,sh=0):
    h,w=im.shape[:2];s=max(W/w,H/h)*z;x=np.clip(cx*w-W/s/2,0,w-W/s);y=np.clip(cy*h-H/s/2,0,h-H/s)
    r=cv2.warpAffine(im,np.float32([[s,0,-x*s],[0,s,-y*s]]),(W,H),flags=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT)
    if sh:r=cv2.addWeighted(r,1+sh,cv2.GaussianBlur(r,(0,0),2.2),-sh,0)
    return r
caps={}
def clip(n,i):
    i=int(max(0,min(i,361)));c=caps.get(n)
    if c is None or c[1]>i or i-c[1]>60:
        v=cv2.VideoCapture(f'clips/{n}.mp4');v.set(cv2.CAP_PROP_POS_FRAMES,i);c=caps[n]=[v,i-1,None]
    while c[1]<i:
        ok,f=c[0].read()
        if not ok:break
        c[1]+=1;c[2]=f
    return c[2]
def frac(n,x):
    a=clip(n,int(x)).copy();k=x-int(x)
    return a if k<.02 else cv2.addWeighted(a,1-k,clip(n,int(x)+1),k,0)
rd=functools.lru_cache(4)(lambda p:cv2.imread(p))
def seq(n,i,k):return rd(f'fr/{n}/{max(0,min(int(i),k-1)):03d}.jpg')
ez=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def glow(cx,cy,r,col):return (np.exp(-((xx-cx)**2+(yy-cy)**2)/(2*r*r))[...,None]*np.float32(col)[None,None])
FR=None
def facade(t):
    global FR
    if FR is None:
        a=cv2.imread('../ad-dubai-clinic/img/front.jpg');b=cv2.edgePreservingFilter(a,flags=1,sigma_s=22,sigma_r=.22);b=cv2.addWeighted(a,.35,b,.65,0)   # painted look, same family as the 3D shots
        h=cv2.cvtColor(b,cv2.COLOR_BGR2HSV).astype(np.float32);h[...,1]=np.clip(h[...,1]*1.18,0,255);b=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR);FR=cv2.resize(b,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
    k=float(np.clip(t/2.9,0,1));z=1+.2*k   # slow walk towards the door, anchored above the sign so the full name stays in frame
    f=cover(FR,z,.605,0,.2)
    return f,k
CL=None
def lobby(t):
    global CL
    if CL is None:CL=cv2.imread('ref/clinic3d.png')
    f=cover(CL,1.0+.34*ez(t/2.2)+.02*t,.5,.52,.2).astype(np.float32)
    x=-300+t*560;f+=np.exp(-(((xx-yy*.35)-x)/150)**2)[...,None]*np.float32([38,52,60]);return np.clip(f,0,255).astype(np.uint8)
def shot(n,t):
    i=t*F
    if n=='c1':return cover(clip('c1',i),1,sh=.35)
    if n=='c2':
        if 6.075<=t<9.2:   # corrected meter frames only, slowed to fill the shot (the dark-screen opening had a garbled reading)
            q=np.clip((t-6.075)/3.09*55,0,55);j=int(q);a=rd(f'fr/g2/{j+1:03d}.png');k=q-j
            if k>.05 and j<55:a=cv2.addWeighted(a,1-k,rd(f'fr/g2/{j+2:03d}.png'),k,0)
            return cover(a,1,sh=.35)
        if t>=10.4:return cover(frac('c2',min(361,(12.2+(t-10.4)*1.25)*F)),1,sh=.35)   # he stands up into the sunrise: the bridge to the clinic
        return cover(clip('c2',i),1,sh=.35)
    if n=='facade':
        return facade(t)[0]
    if n=='lobby':return lobby(t)
    if n=='cell':
        f=cover(frac('c1',146+t*F*.8),1.02+.05*t,.5,.52,.35).astype(np.float32)
        l=f.mean(2,keepdims=True);f=l*.12+f*.88;f=f*np.float32([.8,.92,1.16])+np.float32([6,8,18]);f+=glow(W/2,H*.44,620,[45,95,150])*(.5+.15*np.sin(t*5));return np.clip(f,0,255).astype(np.uint8)
    k={'explain':140,'welcome':62,'glucose':64,'shake':62,'walk':62,'bp':61}[n];z=1+.018*t
    return cover(seq(n,i,k),z,.5,.45)
def end(i):return rd(f'fr/ov/{i:04d}.jpg')
# name, start, transition into it (kind, seconds). Every hand-over continues the same movement: forward, into light.
T=[('c1',0,None,0),('c2',15.083,'amber',.36),('facade',27.6,'wash',.8),('lobby',30.05,'wash',.7),('welcome',32.0,'soft',.4),('bp',34.5,'push',.3),('glucose',37.1,'push',.3),('explain',39.7,'push',.3),('cell',45.4,'gold',.5),('shake',47.6,'gold',.5),('walk',50.2,'push',.3),('end',52.75,'light',.5)]
def zoom(f,z):return cover(f,z) if z>1.002 else f
def rblur(f,a):
    if a<.004:return f
    o=np.zeros_like(f,np.float32)
    for j in range(7):o+=cover(f,1+a*j/6)
    return (o/7).astype(np.uint8)
def frame(i):
    t=i/F;j=max(k for k,s in enumerate(T) if t>=s[1]-s[3]/2-1e-6);n,s,kind,d=T[j]
    get=lambda q,tt:end(max(i,1266)) if q[0]=='end' else shot(q[0],max(0,tt-q[1]+(q[3]/2 if q[0] not in('c2',) else 0)))
    B=get(T[j],t)
    if not kind or t>=s+d/2:return B
    k=(t-s+d/2)/d;e=ez(k);A=get(T[j-1],t)
    if kind=='wash':   # out into clean warm light, then in from it: the two pictures never overlap
        q=1-2*k if k<.5 else 2*k-1;P=A if k<.5 else B;m=float(ez(q));wl=np.float32([236,247,255]);g=np.clip(m*1.25-.25*np.clip(1-np.hypot((xx-W/2)/W,(yy-H*.45)/H),0,1),0,1)[...,None]
        return np.clip(P.astype(np.float32)*g+wl*(1-g),0,255).astype(np.uint8)
    if kind=='soft':return cv2.addWeighted(zoom(A,1+.10*e),1-e,zoom(B,1+.10*(1-e)),e,0)
    A=rblur(zoom(A,1+.45*k*k),.16*k);B=rblur(zoom(B,1+.28*(1-k)**2),.12*(1-k));o=cv2.addWeighted(A,1-e,B,e,0).astype(np.float32)
    col={'amber':[50,130,235],'light':[225,242,255],'push':[120,110,80],'gold':[80,185,250]}[kind];m={'amber':.6,'light':.5,'push':.22,'gold':.75}[kind]
    o+=(glow(W/2,H*.46,700,col)*.8+np.float32(col)*.45)*(m*np.sin(np.pi*k));return np.clip(o,0,255).astype(np.uint8)
V=(1-.26*np.clip(np.hypot((xx-W/2)/W,(yy-H/2)/H)*1.35-.35,0,1)**1.5)[...,None]
rng=np.random.default_rng(4);GR=[rng.normal(0,2.2,(H,W,1)).astype(np.float32) for _ in range(6)]
if __name__=='__main__':
    os.makedirs('fr/cut',exist_ok=True)
    L=[int(x) for x in sys.argv[2:]] if sys.argv[1]=='test' else range(int(sys.argv[1]),int(sys.argv[2])+1)
    for i in L:
        p=f'fr/cut/{i:04d}.jpg'
        if os.path.exists(p) and sys.argv[1]!='test':continue
        f=frame(i)
        if i<1266:
            t=i/F
            # heartbeat: a slight push on each beat in the dark half
            if t<3.1:
                b=(t%.86);f=zoom(f,1+.022*np.exp(-((b-.12)/.06)**2)+.012*np.exp(-((b-.34)/.06)**2))
            f=f.astype(np.float32)*V+GR[i%6];f=np.clip(f,0,255)
            o=cv2.imread(f'fr/ov/{i:04d}.png',-1).astype(np.float32);a=o[...,3:]/255;f=f*(1-a)+o[...,:3]*a
        cv2.imwrite(p,np.clip(f,0,255).astype(np.uint8),[1,95])
