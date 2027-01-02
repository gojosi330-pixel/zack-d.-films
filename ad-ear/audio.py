# voice on top, one unbroken stretch of music under it, very quiet effects (about 20 dB below the voice peak)
import numpy as np,subprocess,wave
from timeline import P,D,OPEN
sr=48000;n=int(sr*D);I=lambda t:int(round(t*sr));db=lambda x:10**(x/20)
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def conv(a,k):
    N=2**int(np.ceil(np.log2(len(a)+len(k))));r=np.fft.irfft(np.fft.rfft(a,N)*np.fft.rfft(k,N),N);o=(len(k)-1)//2;return r[o:o+len(a)]
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12);pk=lambda x:max(rms(x[i:i+I(.1)]) for i in range(0,max(1,len(x)-I(.1)),I(.02)))
def fade(x,a,b):
    x=x.copy();a,b=I(a),I(b);x[:a]*=np.linspace(0,1,a)[:,None];x[len(x)-b:]*=np.linspace(1,0,b)[:,None];return x
def put(o,x,t,g=0):
    i=I(max(0,t));x=x[:max(0,n-i)];o[i:i+len(x)]+=x*db(g)
V3={k:load(f'audio/{k}.mp3') for k in 'ac'};lev=lambda v:rms(v[np.abs(v[:,0])>.02]);vo=np.zeros((n,2))
for f,a,b,t,*_ in P:
    v=V3[f];A=max(0,a-.08);B=min(b+.12,len(v)/sr);put(vo,fade(v[I(A):I(B)]*lev(V3['a'])/lev(v),.02,.05),t-(a-A))
# soften the voice: a touch of warmth, less edge
f=np.fft.rfft(vo,axis=0);q=np.fft.rfftfreq(n,1/sr);f*=(1/(1+(70/np.maximum(q,1))**6)*(1+.16*np.exp(-((q-190)/90)**2)-.16*np.exp(-((q-3300)/1100)**2)-.22*np.exp(-((q-7000)/1800)**2)))[:,None];vo=np.fft.irfft(f,n,axis=0)
act=np.abs(vo[:,0])>.01;vo*=db(-17)/rms(vo[act]);vo=np.tanh(vo*1.2)/1.2;V=pk(vo)
m=load('../ad-dubai-clinic/audio/music.mp3');mu=np.zeros((n,2));put(mu,fade(m[I(8):I(8+D)],.8,1.5),0);mu*=db(-17)/rms(mu)
# what the patient hears: the music goes dull when his ear is blocked, opens a little while we clean, then comes back clear
F=np.fft.rfft(mu,axis=0);w=np.fft.rfftfreq(n,1/sr);dull=np.fft.irfft(F/np.sqrt(1+(w/260)**8)[:,None],n,axis=0);dull*=rms(mu)/rms(dull)*db(-1.5)
T_=np.arange(n)/sr;c=np.interp(T_,[0,2.3,3.1,27.2,31.4,OPEN-.1,OPEN+.25,D],[1,1,0,0,.22,.22,1,1])[:,None];mu=mu*np.sqrt(c)+dull*np.sqrt(1-c)
e=conv(np.abs(vo[:,0]),np.ones(I(.05))/I(.05));h=np.hanning(I(1.4));d=np.clip(conv((e>.012).astype(float),h/h.sum())*1.4,0,1);mu*=(db(-9)*(1-d)+db(-13)*d)[:,None]
F='../ad-warning-inside/audio/';S={k:load(F+k+'.mp3') for k in('whoosh','clink','cuff','shimmer','beep')}
for k in S:S[k]*=V/pk(S[k])
w=S['whoosh'];wh=np.argmax([rms(w[i:i+I(.05)]) for i in range(0,len(w)-I(.05),I(.01))])*.01;fx=np.zeros((n,2));T=(5.2,8.8,13.2,17.7,21.7,32.9,36.8,39.0,42.0)
for t in T:put(fx,fade(w,.02,.4),t-wh,-22)
for t in(1.0,6.9,11.05,11.6,18.6,24.2,27.3,33.3,33.42,33.54,37.95,39.9,42.65,45.9):put(fx,S['clink'],t,-23)
for t in(5.4,5.75,6.1):put(fx,S['beep'],t,-24)
for t in(OPEN,42.2):put(fx,S['shimmer'],t,-21)
k=np.arange(I(2.2))/sr;put(fx,(np.sin(2*np.pi*2900*k)*np.sin(np.pi*k/2.2)*V*db(-26))[:,None]*np.ones(2),15.2)   # the ringing, barely there
o=np.tanh((vo+mu+fx)*1.1)/1.1;z=wave.open('out/mix.wav','wb');z.setnchannels(2);z.setsampwidth(2);z.setframerate(sr);z.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes())
L=lambda x:20*np.log10(x)
for t in T:print('transition %.1f: effects %.1f below voice peak, music %.1f below'%(t,L(V)-L(pk(fx[I(t-.3):I(t+.4)])),L(V)-L(pk(mu[I(t-.3):I(t+.4)]))))
