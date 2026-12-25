import numpy as np, wave
sr=48000;D=51;n=sr*D;rg=np.random.default_rng(5);o=np.zeros(n)
def put(x,at,g):
    i=int(at*sr);x=x[:max(0,n-i)];o[i:i+len(x)]+=x*g
def X(d): return np.arange(int(d*sr))/sr
def lp(x,k,hp=0):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(f/(1+(q/k)**4)*(1-np.exp(-(q/(hp+1))**2) if hp else 1),len(x))
def pad(ch,a,d,g):
    x=X(d);e=np.clip(x/1.0,0,1)*np.clip((d-x)/1.0,0,1);put(lp(sum(np.sin(2*np.pi*f*x+.3*np.sin(2*np.pi*.2*x))+.35*np.sign(np.sin(2*np.pi*f*1.003*x)) for f in ch),900)*e,a,g)
dk=[(73.4,110,146.8,174.6),(69.3,103.8,146.8,174.6),(58.3,116.5,146.8,174.6),(65.4,98,130.8,164.8)]
for k in range(10): pad(dk[k%4],k*4.0,4.9,.020)
for k,ch in enumerate([(87.3,130.8,174.6,220),(98,146.8,196,246.9),(65.4,130.8,196,261.6)]): pad(ch,39.4+k*3.6,4.9,.022)
def boom(at,g=.8):
    x=X(1.4);put(np.sin(2*np.pi*(34*x+22*(1-np.exp(-x*14))/14*2))*np.exp(-x*3.2),at,g)
def lub(at,g=.55):
    x=X(.3);k=np.sin(2*np.pi*(50*x+20*(1-np.exp(-x*30))/30*2))*np.exp(-x*17);put(k,at,g);put(k,at+.24,g*.6)
def whoosh(at,d=.6,g=.45):
    m=int(d*sr);z=rg.normal(size=m);u=np.linspace(0,1,m);put((lp(z,900)*(1-u)+lp(z,3500)*u)*np.sin(np.pi*u)**2,at,g)
def charge(at,d,g=.07):
    x=X(d);u=x/d;put(np.sin(2*np.pi*(350*x+900*x*x/d))*u**1.5+.3*np.sin(2*np.pi*(700*x+1800*x*x/d))*u**2,at,g)
def zap(at,g=.5):
    x=X(.6);z=rg.normal(size=len(x));c=lp(z,7000,900)*(rg.random(len(x)//400+1).repeat(400)[:len(x)]>.35);put(c*np.exp(-x*6),at,g*.55);put(np.sign(np.sin(2*np.pi*100*x))*np.exp(-x*8),at,g*.16);boom(at,.75)
def beep(at,d=.09,f=950,g=.07):
    x=X(d);put(np.sin(2*np.pi*f*x)*np.clip(x/.005,0,1)*np.clip((d-x)/.01,0,1),at,g)
for a in(8.35,9.2,10.05,10.9,11.75,32.95,33.8,34.65): lub(a+.18);beep(a+.23)
for a,d in((3.1,1.05),(5.1,1.1),(30.25,1.1),(36.2,.85)): charge(a,d)
for a in(4.17,6.2,31.35): zap(a)
zap(37.05,.28)
for a,b in((4.9,6.2),(12.5,18.2),(30,31.35)):
    x=X(b-a);z=lp(rg.normal(size=len(x)),160);z/=z.std();put(z*(.6+.4*np.sin(2*np.pi*7*x))*np.clip(x/.4,0,1)*np.clip((b-a-x)/.1,0,1),a,.085)
    for q in np.arange(a+.1,b-.1,.36): beep(q,.07,1250,.03)
beep(35.05,1.9,880,.045);beep(37.6,1.6,880,.035)
i=0
while 24.25+i*60/110<29.7:
    x=X(.22);put(np.sin(2*np.pi*(70*x+25*(1-np.exp(-x*25))/25*2))*np.exp(-x*18)+.08*lp(rg.normal(size=len(x)),1200)*np.exp(-x*30),24.25+i*60/110+.12,.75);i+=1
for i in range(10):
    x=X(.35);put(np.sin(2*np.pi*(520-32*i)*x)*np.exp(-x*11),41.65+i*.27,.17)
for a in(0,4.6,7.75,12.25,18.05,20.75,23.75,29.8,34.8,39.15,45.75): whoosh(a)
boom(0,.6);boom(20.95,.5);boom(44.55,.6)
for i,f in enumerate((523.3,659.3,784,1046.5)):
    x=X(2.5);put(np.sin(2*np.pi*f*x)*np.exp(-x*2.4),46.2+i*.13,.08)
o*=np.clip((D-np.arange(n)/sr)/.8,0,1);o=np.tanh(o*1.15)*.82
w=wave.open('sfx.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
