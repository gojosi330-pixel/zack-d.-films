import numpy as np, wave, json
mp=json.load(open('map.json'));M=lambda v:float(np.interp(v,mp['s'],mp['a']))
sr=48000;n=int(sr*51.5);t=np.arange(n)/sr;rg=np.random.default_rng(5);o=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);x=x[:n-i];o[i:i+len(x)]+=x*g
def lp(x,k): 
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(f/(1+(q/k)**4),len(x))
for k,ch in enumerate([(110,164.8,220,261.6),(87.3,174.6,220,261.6),(130.8,196,246.9,329.6),(98,196,246.9,293.7)]*4):
    d=4.2;x=np.arange(int(d*sr))/sr;e=np.clip(x/.8,0,1)*np.clip((d-x)/.9,0,1)
    if k*3.9<50: put(sum(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*1.004*x) for f in ch)*e,k*3.9,.022)
x=np.arange(int(.3*sr))/sr;kick=np.sin(2*np.pi*(48*x+18*(1-np.exp(-x*30))/30*2))*np.exp(-x*16)
for b in np.arange(0,47.5,.975): put(kick,b,.30);put(kick,b+.26,.18)
def whoosh(at,d=.6,g=.5):
    m=int(d*sr);z=rg.normal(size=m);u=np.linspace(0,1,m);put((lp(z,900)*(1-u)+lp(z,3500)*u)*np.sin(np.pi*u)**2,at,g)
def pop(at,f=620,g=.22):
    x=np.arange(int(.16*sr))/sr;put(np.sin(2*np.pi*(f*x+f*2*x*x))*np.exp(-x*32),at,g)
for a in(3.95,6.8,8.1,8.8,11.5,14.8,20.3,23.8,30.8,36.3):whoosh(M(a))
for a in(9.3,10,13.4,16.4,29):pop(M(a))
put(kick,M(4.45),.9);pop(M(14.3),300,.35)
x=np.arange(int(.5*sr))/sr
for a in(31.4,32.1):put(np.sin(2*np.pi*880*x)*np.exp(-x*9),M(a),.12)
x=np.arange(int(2.5*sr))/sr
for i,f in enumerate((523.3,659.3,784,1046.5)):put(np.sin(2*np.pi*f*x)*np.exp(-x*2.4),M(36.8)+i*.13,.09)
o*=np.clip((51.5-t)/.8,0,1);o=np.tanh(o*1.2)*.8
w=wave.open('sfx.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
