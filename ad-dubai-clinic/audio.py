# Final mix: narrator on top, music ducked beneath him, transition sounds always quieter than the voice.
import numpy as np,subprocess,wave
sr=48000;D=74.5;n=int(sr*D);S=lambda t:int(t*sr)
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/'+f,'-ar',str(sr),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
db=lambda x:10**(x/20)
def rms(x):return np.sqrt(np.mean(x**2)+1e-12)
def fade(x,a,b):
    x=x.copy();a,b=S(a),S(b);x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None];return x
# narrator: paragraphs re-spaced (cuts snap to the quietest point between sentences)
v=load('voice.mp3');B=[.33,4.70,12.14,24.17,40.36,46.50,50.56,54.40,60.69,65.80];O=[.35,.5,.7,.95,1.35,1.65,1.85,2.05,2.4]
def quiet(t):
    c=[(rms(v[S(u):S(u)+480]),u) for u in np.arange(t-.16,t+.1,.005)];return min(c)[1]
B=[0]+[quiet(b) for b in B[1:-1]]+[len(v)/sr];vo=np.zeros((n,2))
for a,b,o in zip(B,B[1:],O):
    x=fade(v[S(a):S(b)],.012,.02);i=S(a+o);x=x[:n-i];vo[i:i+len(x)]+=x
f=np.fft.rfft(vo,axis=0);q=np.fft.rfftfreq(n,1/sr);f*=(1/(1+(75/np.maximum(q,1))**6)*(1+.22*np.exp(-((q-3800)/1800)**2)))[:,None];vo=np.fft.irfft(f,n,axis=0)
# re-recorded phrases: (source, from, to, position of first sound in the mix, end of the old phrase to erase)
def onset(x,t,a=.35,b=.25):
    e=np.array([rms(x[S(u):S(u)+240]) for u in np.arange(t-b,t+a,.005)]);return t-b+.005*np.argmax(e>.02)
fx_v=load('fix.mp3')
for (a,b),old,ne in(((3.55,5.40),12.24,14.0),((10.95,12.85),24.24,25.92)):
    o=.7 if old<20 else .95;on=onset(v,old);ns=quiet(ne);p=fade(fx_v[S(a):S(b)],.01,.03);lead=onset(fx_v,a+.2)-a
    old_=v[S(on):S(on+1.4)];p*=rms(old_)/rms(fx_v[S(a+lead):S(a+lead+1.4)])
    i=S(on+o-lead);z0,z1=S(on+o-.04),S(ns+o);vo[z0:z1]=0;j=min(len(p),z1-i);p=fade(p[:j],.01,.03);vo[i:i+j]+=p;print('fix',round(on,3),'speech room',round(ns-on,2),'new',round(b-a-lead,2))
# hijama line, then the closing paragraph four seconds later
c=S(62.92);tail=vo[c-S(.1):n-S(4)].copy();vo[c-S(.1):]=0;vo[c-S(.1)+S(4):c-S(.1)+S(4)+len(tail)]=tail
h_=load('hijama.mp3');h_=fade(h_[S(4.60):S(8.36)],.02,.04);h_*=rms(v[S(47):S(50)])/rms(h_);i=S(4.60+58.48);vo[i:i+len(h_)]+=h_
act=np.abs(vo[:,0])>.01;vo*=db(-17)/rms(vo[act]);vo=np.tanh(vo*1.25)/1.25
# music: 10 s longer than supplied, by repeating four bars on the beat
m=load('music.mp3');bar=2.4;a,b,xf=27.2,27.2+4*bar,.12
best=max((float(np.sum(m[S(b+d):S(b+d)+S(1.5),0]*m[S(a):S(a)+S(1.5),0])),d) for d in np.arange(-.25,.25,.002))[1];b+=best
h,t=m[:S(b)+S(xf)].copy(),m[S(a):].copy();w=np.linspace(0,1,S(xf))[:,None];h[-S(xf):]*=np.cos(w*np.pi/2);t[:S(xf)]*=np.sin(w*np.pi/2)
mu=np.zeros((max(n,S(b)+len(t)),2));mu[:len(h)]+=h;mu[S(b):S(b)+len(t)]+=t;mu=mu[:n];mu*=db(-17)/rms(mu)
e=np.abs(vo[:,0]);k=S(.05);e=np.convolve(e,np.ones(k)/k,'same');tgt=(e>.012).astype(float);k=S(.35);d=np.convolve(tgt,np.hanning(k)/np.hanning(k).sum(),'same');d=np.clip(d*1.4,0,1);mu*=(db(-4)*(1-d)+db(-14.5)*d)[:,None]
# transitions and glass taps, scaled by loudness relative to the voice
fx=np.zeros((n,2));wh=load('whoosh.mp3');ck=load('clink.mp3')
pk=lambda x:max(rms(x[i:i+S(.1)]) for i in range(0,max(1,len(x)-S(.1)),S(.02)))
wh*=db(-17)/pk(wh);ck*=db(-17)/pk(ck);hit=np.argmax([rms(wh[i:i+S(.1)]) for i in range(0,len(wh)-S(.1),S(.02))])*.02
def put(x,at,g):
    i=S(max(0,at));x=x[:max(0,n-i)];fx[i:i+len(x)]+=x*db(g)
for c in(5.1,12.75,25.02,28.55,31.82,33.1,34.8,36.28,38.5,41.6,48.02,52.28,56.35,62.92,66.92):put(fade(wh,.03,.4),c-hit,-11)
for c in(14.5,15.95,17.55,18.67,19.8,21.07,22.67):put(fade(wh,.03,.4),c-hit,-15)
for c in(8.0,10.2,10.95,11.72,26.75,29.12,29.96,30.84,35.17,35.57,38.65,39.8,45.28,46.1,47.08,51.45,52.75,65.04,65.76,68.6)+(57.86,58.18,58.58,59.02,59.62,60.02,60.26,60.9,61.22,61.78,62.1):put(ck,c-.03,-13)
end=np.clip((D-np.arange(n)/sr)/1.4,0,1)[:,None];o=(vo+(mu+fx)*end);o=np.tanh(o*1.1)/1.1
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes())
L=lambda x:20*np.log10(pk(x));print('peak loudness (100 ms) dB: voice %.1f  transitions %.1f  music under voice %.1f'%(L(vo),L(fx),20*np.log10(rms(mu[d>.95]))),'cuts',np.round(B,2),'loop',round(best,3))
