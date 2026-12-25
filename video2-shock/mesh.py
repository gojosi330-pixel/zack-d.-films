import numpy as np,json,sys
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates,gaussian_filter
A=np.array
def grid(lo,hi,h):
    ax=[np.arange(l,u,h,dtype='f4') for l,u in zip(lo,hi)];return np.stack(np.meshgrid(*ax,indexing='ij'),-1)
def rotz(d): c,s=np.cos(np.radians(d)),np.sin(np.radians(d));return A([[c,-s,0],[s,c,0],[0,0,1]],'f4')
def ell(P,c,r,rz=0):
    q=(P-A(c,'f4'))@rotz(rz);r=A(r,'f4');k=np.linalg.norm(q/r,axis=-1);return (k-1)*r.min()*.5+(k-1)*r.mean()*.5
def cap(P,a,b,ra,rb=None):
    rb=ra if rb is None else rb;a,b=A(a,'f4'),A(b,'f4');d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def cr(pts,n=8):
    p=A(pts,'f4');p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            o.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    o.append(p[-2]);return A(o)
def tube(P,pts,ra,rb=None,n=5):
    q=cr(pts,n);rb=ra if rb is None else rb;r=np.linspace(ra,rb,len(q));d=None
    for i in range(len(q)-1):
        e=cap(P,q[i],q[i+1],r[i],r[i+1]);d=e if d is None else np.minimum(d,e)
    return d
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def noise(P,f,seed):
    rg=np.random.default_rng(seed);n=gaussian_filter(rg.normal(size=(48,48,48)).astype('f4'),1.0,mode='wrap');n/=n.std();return map_coordinates(n,np.moveaxis(P*f%48,-1,0),order=1,mode='grid-wrap')
def out(name,D,lo,h,attr):
    v,f,n,_=marching_cubes(D,0);v=v*h+A(lo);
    g=[map_coordinates(x,(( v-A(lo))/h).T,order=1) for x in np.gradient(D)];n=np.stack(g,-1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    e=attr(v.astype('f4'));dat=np.hstack([v,n,e]).astype('<f4')
    open(name+'.bin','wb').write(A([len(v),len(f),dat.shape[1]],'<u4').tobytes()+dat.tobytes()+f.astype('<u4').tobytes());print(name,len(v),len(f))
def heart():
    lo,hi,h=(-1.5,-1.65,-1.15),(1.5,2.0,1.15),.021;P=grid(lo,hi,h)
    lad=[(.12,.42,.62),(.16,.1,.75),(.27,-.3,.75),(.42,-.7,.6),(.58,-1.05,.4)]
    rca=[(-.12,.42,.6),(-.45,.25,.62),(-.78,.0,.4),(-.85,-.2,.05)]
    br=[[(.17,.05,.75),(.42,-.15,.62),(.68,-.45,.4)],[(.25,-.25,.75),(.5,-.5,.55),(.72,-.75,.3)],[(.14,.3,.7),(.45,.18,.55),(.75,.05,.3)],[(-.45,.25,.62),(-.35,-.05,.72),(-.2,-.35,.74)],[(-.7,.08,.5),(-.55,-.3,.5),(-.25,-.65,.5)],[(.22,-.15,.78),(.05,-.4,.74),(.05,-.7,.66)]]
    def parts(P):
        lv=ell(P,(.27,-.32,-.05),(.66,1.0,.64),22);rv=ell(P,(-.18,-.22,.2),(.66,.84,.52),32)
        m=su(lv,rv,.10)
        ra=su(ell(P,(-.68,.42,.02),(.40,.46,.42)),ell(P,(-.42,.62,.36),(.27,.17,.16),-25),.12)
        la=su(ell(P,(.32,.52,-.32),(.52,.36,.38)),ell(P,(.62,.45,.18),(.25,.15,.17),-30),.12)
        ao=tube(P,[(-.05,.3,.1),(-.14,.85,.1),(-.08,1.25,.03),(.18,1.45,-.12),(.45,1.28,-.32),(.52,.85,-.5),(.5,.2,-.68),(.48,-.9,-.78)],.2,.15)
        for a,b in(((-.02,1.38,-.02),(-.2,1.95,.0)),((.17,1.5,-.12),(.13,1.95,-.1)),((.34,1.45,-.22),(.46,1.95,-.2))): ao=su(ao,cap(P,a,b,.075),.06)
        pu=su(tube(P,[(-.02,.3,.42),(.1,.7,.4),(.24,1.0,.18),(.4,1.08,-.1),(.95,1.12,-.3)],.2,.11),tube(P,[(.24,1.0,.12),(0,1.02,-.2),(-.6,1.0,-.3),(-1.0,1.05,-.32)],.15,.1),.08)
        vc=np.minimum(tube(P,[(-.66,.4,0),(-.66,1.0,0),(-.62,1.9,.02)],.165),tube(P,[(-.62,.2,-.12),(-.62,-.4,-.3),(-.58,-1.3,-.4)],.15))
        for s in(-1,1):
            for y in(.42,.66): la=su(la,cap(P,(.3,y,-.45),(.3+s*.85,y+.05,-.62),.085),.07)
        return m,ra,la,ao,pu,vc
    m,ra,la,ao,pu,vc=parts(P)
    n=noise(P,9,1)*.006+noise(P,22,2)*.0035
    M=su(m,su(ra,la,.05),.05)
    G=np.stack(np.gradient(M,h),-1)
    def proj(p):
        q=cr(p,8)
        for _ in range(12):
            i=((q-A(lo))/h).T;d=map_coordinates(M,i,order=1);g=np.stack([map_coordinates(G[...,k],i,order=1) for k in range(3)],-1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9;q=q-(d[:,None]-.004)*g*.8
        return q
    co=[(proj(lad),.036,.016),(proj(rca),.036,.022)]+[(proj(b),.024,.010) for b in br]
    def cor(P):
        d=None
        for q,a,b in co:
            r=np.linspace(a,b,len(q))
            for i in range(len(q)-1):
                e=cap(P,q[i],q[i+1],r[i],r[i+1]);d=e if d is None else np.minimum(d,e)
        return d
    c=cor(P);D=su(su(M,np.minimum(ao,np.minimum(pu,vc)),.035),1e3+0*M,.001)+n;D=su(D,c,.018)
    def attr(v):
        m,ra,la,ao,pu,vc=parts(v);c=cor(v);cols=[A(x,'f4') for x in([.62,.09,.09],[.60,.15,.15],[.60,.15,.15],[.85,.17,.14],[.22,.34,.72],[.20,.30,.62])]
        w=np.stack([np.exp(-np.maximum(d,-.02)*22) for d in(m,ra,la,ao,pu,vc)],-1);w/=w.sum(1,keepdims=True);C=w@np.stack(cols)
        gd=np.abs(m-np.minimum(ra,la));fat=np.exp(-(gd/.07)**2)*np.clip(noise(v,7,3)*.35+.55,0,1)*(np.minimum(np.minimum(ao,pu),vc)>.03);fat=np.maximum(fat,np.exp(-(np.maximum(c,0)/.045)**2)*np.clip(noise(v,8,4)*.3+.25,0,.7)*(c>.012))
        C=C*(1-fat[:,None])+A([.93,.70,.36])*fat[:,None];C*=(1+.10*noise(v,14,5))[:,None]
        k=np.clip(1-(c-.004)/.010,0,1)[:,None];C=C*(1-k)+A([.80,.05,.07])*k
        sa=A([-.66,.78,.16]);da=np.linalg.norm(v-sa,axis=1);apex=A([.55,-1.2,.1]);dv=np.linalg.norm(v-apex,axis=1)
        act=np.where(w[:,0]>.5,.52+dv*.16,da*.30);vw=w[:,0:1];aw=(w[:,1]+w[:,2])[:,None];return np.hstack([np.clip(C,0,1),act[:,None],vw,aw])
    out('heart',D,lo,h,attr)
def brain():
    lo,hi,h=(-1.0,-1.15,-1.2),(1.0,.95,1.2),.018;P=grid(lo,hi,h);q=P.copy();q[...,0]=np.abs(q[...,0])
    b=ell(q,(.36,.12,0),(.46,.62,.98));b=su(b,ell(q,(.5,-.2,.15),(.3,.28,.55)),.12)
    w=P+np.stack([noise(P,9,k)*.05 for k in(11,12,13)],-1);g=np.abs(noise(w,11.5,14));gy=gaussian_filter(np.minimum(g/.42,1),.8);b=b+.075*(1-gy)**1.3-.012*gy
    ce=ell(q,(.26,-.5,-.58),(.36,.27,.36))+.018*np.abs(np.sin(P[...,1]*42));st=cap(P,(0,-.35,-.25),(0,-1.1,-.42),.17,.12)
    D=np.minimum(su(b,st,.05),ce)
    def attr(v):
        i=((v-A(lo))/h).T;k=map_coordinates(gy,i,order=1);C=A([.55,.22,.24])*(1-k[:,None])+A([.95,.66,.62])*k[:,None];r=noise(v,3.2,17)*.18+np.linalg.norm(v-A([.3,.6,.5]),axis=1)*.45;return np.hstack([C,r[:,None],k[:,None],k[:,None]*0])
    out('brain',D,lo,h,attr)
def body():
    lo,hi,h=(-2.7,-3.3,-1.1),(2.7,3.6,1.25),.045;P=grid(lo,hi,h);q=P.copy();q[...,0]=np.abs(q[...,0])
    hd=su(ell(P,(0,2.55,0),(.6,.78,.72)),ell(P,(0,2.15,.18),(.42,.45,.48)),.2);hd=su(hd,cap(P,(0,2.5,.66),(0,2.32,.78),.07,.1),.1);hd=su(hd,ell(q,(.6,2.45,-.05),(.08,.2,.13)),.05)
    t=su(ell(P,(0,.05,-.05),(1.28,1.35,.74)),ell(P,(0,-1.6,-.05),(1.05,1.6,.62)),.5);t=su(t,cap(P,(0,1.2,-.1),(0,2.0,-.05),.36,.33),.28);t=su(t,cap(q,(.4,1.15,-.1),(1.45,.85,-.12),.3,.36),.3);t=su(t,ell(q,(.55,.35,.45),(.55,.42,.25)),.25)
    a=su(cap(q,(1.5,.8,-.12),(1.95,-1.0,-.15),.35,.27),cap(q,(1.95,-1.0,-.15),(2.1,-3.2,.05),.26,.18),.08);D=su(su(t,hd,.16),a,.12)
    out('body',D,lo,h,lambda v:np.hstack([np.ones((len(v),3)),v[:,1:2]*0,v[:,:2]*0]))
def hands():
    # pressing along -z; fingers point to -x; forearm rises +z
    lo,hi,h=(-1.5,-.75,-.3),(1.1,.8,3.3),.022;P=grid(lo,hi,h)
    def hand(ox,oy,oz,sg):
        d=su(ell(P,(ox,oy,oz),(.36,.33,.15)),ell(P,(ox+.25,oy,oz+.04),(.22,.24,.18)),.12)
        for i,(y,L) in enumerate(((-.24,.40),(-.085,.50),(.075,.48),(.22,.36))):
            a=(ox-.27,oy+y,oz+.05);b=(ox-.27-L*.55,oy+y*1.12,oz+.09);c=(ox-.27-L,oy+y*1.15,oz-.05);d=su(d,su(cap(P,a,b,.085,.078),cap(P,b,c,.078,.066),.02),.035)
        d=su(d,su(cap(P,(ox+.16,oy+sg*.24,oz),(ox-.08,oy+sg*.42,oz),.095,.085),cap(P,(ox-.08,oy+sg*.42,oz),(ox-.3,oy+sg*.44,oz-.02),.085,.07),.03),.06);return d
    A1=hand(0,0,0,1);B1=hand(.04,.03,.27,-1)
    A1=su(A1,cap(P,(.3,-.02,.08),(.62,-.28,1.0),.16,.2),.12);B1=su(B1,cap(P,(.34,.05,.36),(.55,.32,1.15),.165,.2),.12)
    D=su(A1,B1,.012)
    sl=su(cap(P,(.62,-.28,1.0),(.8,-.5,3.2),.25,.36),cap(P,(.55,.32,1.15),(.75,.52,3.2),.25,.36),.02);D=np.minimum(D,sl)
    out('hands',D,lo,h,lambda v:np.hstack([np.where((np.minimum(cap(v,(.62,-.28,1.0),(.8,-.5,3.2),.25,.36),cap(v,(.55,.32,1.15),(.75,.52,3.2),.25,.36))<.02)[:,None],A([.03,.30,.11]),A([.20,.74,.34])),np.zeros((len(v),3))]))
globals()[sys.argv[1]]()
