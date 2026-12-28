# final mix: narrator always on top; music ducks beneath; transitions and clip effects stay quieter than the voice
import numpy as np,subprocess,wave
from captions import P
sr=48000;D=60.;n=int(sr*D);I=lambda t:int(round(t*sr));db=lambda x:10**(x/20)
def conv(a,k):
    N=2**int(np.ceil(np.log2(len(a)+len(k))));r=np.fft.irfft(np.fft.rfft(a,N)*np.fft.rfft(k,N),N);o=(len(k)-1)//2;return r[o:o+len(a)]
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12);pk=lambda x:max(rms(x[i:i+I(.1)]) for i in range(0,max(1,len(x)-I(.1)),I(.02)))
def fade(x,a,b):
    x=x.copy();a,b=I(a),I(b);x[:a]*=np.linspace(0,1,a)[:,None];x[len(x)-b:]*=np.linspace(1,0,b)[:,None];return x
def put(o,x,t,g=0):
    i=I(max(0,t));x=x[:max(0,n-i)];o[i:i+len(x)]+=x*db(g)
v=load('audio/v1.mp3');vo=np.zeros((n,2));ends=[p[0] for p in P[1:]]+[38.6]
l1=load('audio/line1.mp3');put(vo,fade(l1*np.sqrt((v[:I(2.62)]**2).mean()/(l1**2).mean()),.02,.05),.7)   # re-recorded opening sentence, matched in level
for (a,b,t,*_),nx in list(zip(P,ends))[1:]:
    lead=.09;e=min(b+.16,(b+nx)/2+.05,len(v)/sr);put(vo,fade(v[I(max(0,a-lead)):I(e)],.02,.05),t-min(lead,a))
f=np.fft.rfft(vo,axis=0);q=np.fft.rfftfreq(n,1/sr);f*=(1/(1+(70/np.maximum(q,1))**6)*(1+.18*np.exp(-((q-3800)/1800)**2)+.22*np.exp(-((q-130)/60)**2)))[:,None];vo=np.fft.irfft(f,n,axis=0)
# a little room for the inside-the-body part, dry afterwards
act=np.abs(vo[:,0])>.01;vo*=db(-17)/rms(vo[act]);vo=np.tanh(vo*1.25)/1.25;V=pk(vo)
# music: dark half, then the finale moved forward so its hit lands on the clinic reveal, looped on its own beat
m=load('audio/music.mp3');mu=np.zeros((n,2));mono=m.mean(1)[::12];s2=sr//12
A=mono[int(45*s2):int(50.5*s2)];best=max((float(np.dot(A[:int(L_)],mono[int(45*s2)+k:int(45*s2)+k+int(L_)])/np.sqrt(np.sum(mono[int(45*s2)+k:int(45*s2)+k+int(L_)]**2)+1e-9)),k) for L_ in [4.5*s2] for k in range(int(4.*s2),int(7.2*s2)))
per=best[1]/s2;R=round(13.2/per);print('loop period',round(per,3),'x',R)
hit=44.45+np.argmax([rms(m[I(44.+u):I(44.+u)+I(.05)]) for u in np.arange(0,1.2,.02)])*0;x=.08
seq=[(42.3,45+per)]+[(45,45+per)]*(R-1)+[(45,61.0)];t=30.05-(hit-42.3)
put(mu,fade(m[:I(28.2)],.01,1.1),0)
for k,(a,b) in enumerate(seq):
    y=m[I(a)-(I(x) if k else 0):I(b)];w=np.linspace(0,np.pi/2,I(x))[:,None]
    if k:y=y.copy();y[:I(x)]*=np.sin(w)
    if k<len(seq)-1:y=y.copy();y[-I(x):]*=np.cos(w)
    put(mu,y,t-(x if k else 0));t+=b-a
print('music ends',round(t,2));mu*=db(-17)/rms(mu[np.abs(mu[:,0])>.004])
e=np.abs(vo[:,0]);k=I(.05);e=conv(e,np.ones(k)/k);k=I(1.1);h=np.hanning(k);d=np.clip(conv((e>.012).astype(float),h/h.sum())*1.4,0,1);mu*=(db(-8.5)*(1-d)+db(-13.5)*d)[:,None]
# effects that came with the generated clips
fx=np.zeros((n,2));c1=load('clips/c1.mp4');c2=load('clips/c2.mp4');put(fx,fade(c1,.05,.4),0,-11);put(fx,fade(c2[:I(10.5)],.2,.2),15.08,-2);put(fx,fade(c2[I(12.2):],.1,.4),25.48,-8)
fx*=(1-d+d*db(-5))[:,None]
S={k:load(f'audio/{k}.mp3') for k in('boom','whoosh','clink','cuff','heart','shimmer','beep')}
for k in S:S[k]*=V/pk(S[k])
b=S['boom'];bh=np.argmax([rms(b[i:i+I(.05)]) for i in range(0,len(b)-I(.05),I(.01))])*.01;w=S['whoosh'];wh=np.argmax([rms(w[i:i+I(.05)]) for i in range(0,len(w)-I(.05),I(.01))])*.01
put(fx,fade(S['heart'][:I(3.4)],.01,.5),0,-3);put(fx,fade(S['heart'][:I(5.2)],.3,1.2),15.4,-9);put(fx,fade(S['heart'][:I(4)],.3,1.),20.6,-10)
put(fx,b,3.0-bh,-13);put(fx,b,27.7-bh,-20);put(fx,b,52.8-bh,-20)
for t,g in((15.08,-9),(18.1,-13),(21.1,-13),(24.2,-14),(30.05,-9),(32.0,-13),(34.5,-10),(37.1,-10),(39.7,-10),(45.4,-10),(47.6,-11),(50.2,-10)):put(fx,fade(w,.02,.4),t-wh,g-11)
put(fx,fade(S['cuff'][:I(2.6)],.1,.4),18.1,-15);put(fx,S['beep'],18.6,-14);put(fx,S['beep'],21.65,-14);put(fx,fade(S['cuff'][:I(2.4)],.1,.4),34.6,-17)
for t in(30.2,39.9,45.4,53.0):put(fx,S['shimmer'],t,-20)
for t in(37.9,53.0,55.0,55.3,55.75):put(fx,S['clink'],t,-19)
end=np.clip((D-np.arange(n)/sr)/1.2,0,1)[:,None];o=(vo+mu+fx)*end;o=np.tanh(o*1.1)/1.1
z=wave.open('out/mix.wav','wb');z.setnchannels(2);z.setsampwidth(2);z.setframerate(sr);z.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes())
L=lambda x:20*np.log10(x);g=lambda x,m_:L(rms(x[m_]));on=e>.02;print('under voice dB: voice %.1f music %.1f effects %.1f'%(g(vo,on),g(mu,on),g(fx,on)))
for t0,*_ in[(t,) for t in(3,15.08,27.7,30.05,34.5,37.1,39.7,45.4,47.6,50.2,52.8)]:print('transition %.1f  effects %.1f  music %.1f  voice %.1f'%(t0,L(pk(fx[I(t0-.3):I(t0+.4)])),L(pk(mu[I(t0-.3):I(t0+.4)])),L(V)))
