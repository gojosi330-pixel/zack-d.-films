# Replace the garbled reading on the glucose meter with 285 mg/dL, tracked per frame.
import cv2,numpy as np,glob,sys
from PIL import Image,ImageDraw,ImageFont
from numpy.linalg import inv
src,dst=sys.argv[1:3]
W,H=600,900
SEG={'2':'abged','8':'abcdefg','5':'afgcd'}
def lcd():
    im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
    w,h,t,g=140,330,30,7
    for i,c in enumerate('285'):
        x=62+i*170;y=250;m=h//2
        P={'a':[(x+g,y),(x+w-g,y),(x+w-g-t,y+t),(x+g+t,y+t)],
           'd':[(x+g,y+h),(x+w-g,y+h),(x+w-g-t,y+h-t),(x+g+t,y+h-t)],
           'g':[(x+g+t//2,y+m),(x+g+t,y+m-t//2),(x+w-g-t,y+m-t//2),(x+w-g-t//2,y+m),(x+w-g-t,y+m+t//2),(x+g+t,y+m+t//2)],
           'f':[(x,y+g),(x+t,y+g+t),(x+t,y+m-g-t//2),(x,y+m-g)],
           'e':[(x,y+m+g),(x+t,y+m+g+t//2),(x+t,y+h-g-t),(x,y+h-g)],
           'b':[(x+w,y+g),(x+w-t,y+g+t),(x+w-t,y+m-g-t//2),(x+w,y+m-g)],
           'c':[(x+w,y+m+g),(x+w-t,y+m+g+t//2),(x+w-t,y+h-g-t),(x+w,y+h-g)]}
        for s in SEG[c]: d.polygon(P[s],fill=235)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',74)
    d.text((W-60,720),'mg/dL',font=f,fill=200,anchor='ra')
    return np.asarray(im,np.float32)/255
ink=lcd()
m=Image.new('L',(W,H),0);ImageDraw.Draw(m).rounded_rectangle((22,26,W-22,H-26),30,fill=255)
mask=cv2.GaussianBlur(np.asarray(m,np.float32)/255,(0,0),9)
fs=sorted(glob.glob(src+'/*.png'));R=[]
for f in fs:
    im=cv2.imread(f);h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    a=((h[...,0]>15)&(h[...,0]<34)&(h[...,1]>70)&(h[...,2]>185)).astype(np.uint8);a[:,:400]=0
    a=cv2.morphologyEx(cv2.morphologyEx(a,3,np.ones((31,31))),2,np.ones((25,25)))
    c,_=cv2.findContours(a,0,2)
    if not c: R.append(None);continue
    r=cv2.minAreaRect(max(c,key=cv2.contourArea));R.append((*r[0],max(r[1])))
idx=[i for i,r in enumerate(R) if r]
A=np.array([R[i] for i in idx]);k=np.array([1,2,3,2,1])/9
sm=np.stack([np.convolve(np.pad(A[:,j],2,'edge'),k,'valid') for j in range(3)],1)
Q=np.array([(508,558),(596.6,562.4),(556.4,691.6),(469.4,681)],np.float32);c0=np.array([533.1,621.7])
n=0
for i,(cx,cy,s) in zip(idx,sm):
    im=cv2.imread(fs[i]).astype(np.float32)
    q=((Q-c0)*s/148.6+[cx,cy]).astype(np.float32)
    M=cv2.getPerspectiveTransform(np.array([(0,0),(W,0),(W,H),(0,H)],np.float32),q)
    face=cv2.warpPerspective(im,inv(M),(W,H),flags=cv2.INTER_LINEAR)
    # clean background: brightest local tone, heavily smoothed
    bg=cv2.GaussianBlur(cv2.dilate(cv2.resize(face,(60,90),interpolation=cv2.INTER_AREA),np.ones((13,13))),(0,0),9)
    bg=np.minimum(cv2.resize(bg,(W,H)),252)
    p=bg*(1-ink[...,None]*.88)+np.array([10,45,75],np.float32)*ink[...,None]*.88
    P=cv2.warpPerspective(cv2.GaussianBlur(p,(0,0),2.2),M,(im.shape[1],im.shape[0]),flags=cv2.INTER_AREA)
    a=cv2.warpPerspective(mask,M,(im.shape[1],im.shape[0]),flags=cv2.INTER_AREA)[...,None]
    n+=1;cv2.imwrite(f'{dst}/{n:03d}.png',np.clip(im*(1-a)+P*a,0,255).astype(np.uint8))
print(n,'from frame',idx[0]+1)
