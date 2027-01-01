# vo.wav is audio/voice.mp3 cut at its silences; pieces as (from, to, place in the ad) in seconds:
# (0,2.45,.4),(2.6,5.25,3.7),(5.40,7.17,7.4),(7.22,10.1,9.85),(10.2,13.18,13.55),(13.3,15.28,17.1),(15.34,16.9,19.3),(16.98,21.45,21.6),(21.55,26.45,26.35),(26.56,30.45,32.85),(30.6,35.2,38.35)
# voice on top, one stretch of music under it, very quiet effects (about 20 dB below the voice peak)
import numpy as np,subprocess,wave
R='/home/user/zack-d.-films/';D=45;sr=48000;n=sr*D;I=lambda t:int(round(t*sr));db=lambda x:10**(x/20)
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def conv(a,k):
    N=2**int(np.ceil(np.log2(len(a)+len(k))));r=np.fft.irfft(np.fft.rfft(a,N)*np.fft.rfft(k,N),N);o=(len(k)-1)//2;return r[o:o+len(a)]
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12);pk=lambda x:max(rms(x[i:i+I(.1)]) for i in range(0,max(1,len(x)-I(.1)),I(.02)))
def fade(x,a,b):
    x=x.copy();a,b=I(a),I(b);x[:a]*=np.linspace(0,1,a)[:,None];x[len(x)-b:]*=np.linspace(1,0,b)[:,None];return x
def put(o,x,t,g=0):
    i=I(max(0,t));x=x[:max(0,n-i)];o[i:i+len(x)]+=x*db(g)
vo=np.zeros((n,2));put(vo,load('vo.wav'),0)
f=np.fft.rfft(vo,axis=0);q=np.fft.rfftfreq(n,1/sr);f*=(1/(1+(70/np.maximum(q,1))**6)*(1+.12*np.exp(-((q-190)/90)**2)-.15*np.exp(-((q-7000)/1800)**2)))[:,None];vo=np.fft.irfft(f,n,axis=0)
act=np.abs(vo[:,0])>.01;vo*=db(-17)/rms(vo[act]);vo=np.tanh(vo*1.2)/1.2;V=pk(vo)
mu=np.zeros((n,2));put(mu,fade(load(R+'ad-dubai-clinic/audio/music.mp3')[I(3):I(3+D)],1.2,2.2),0);mu*=db(-17)/rms(mu)
e=conv(np.abs(vo[:,0]),np.ones(I(.05))/I(.05));h=np.hanning(I(1.4));d=np.clip(conv((e>.012).astype(float),h/h.sum())*1.4,0,1);mu*=(db(-12)*(1-d)+db(-13)*d)[:,None]
F=R+'ad-warning-inside/audio/';S={k:load(F+k+'.mp3') for k in('whoosh','clink','shimmer')}
for k in S:S[k]*=V/pk(S[k])
w=S['whoosh'];wh=np.argmax([rms(w[i:i+I(.05)]) for i in range(0,len(w)-I(.05),I(.01))])*.01;fx=np.zeros((n,2));T=(3.1,7.35,13.45,17.05,21.55,26.25,32.7,38.2)
for t in T:put(fx,fade(w,.02,.4),t-wh,-23)
for t in(6.75,10.3,11.55,12.25,17.95,19.8,35.35,35.95):put(fx,S['clink'],t,-24)
put(fx,S['shimmer'],38.4,-22)
o=np.tanh((vo+mu+fx)*1.1)/1.1;z=wave.open('mix.wav','wb');z.setnchannels(2);z.setsampwidth(2);z.setframerate(sr);z.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes())
L=lambda x:20*np.log10(x)
for t in T:print('%.1f: effects %.1f below voice, music %.1f'%(t,L(V)-L(pk(fx[I(t-.3):I(t+.4)])),L(V)-L(pk(mu[I(t-.3):I(t+.4)]))))
