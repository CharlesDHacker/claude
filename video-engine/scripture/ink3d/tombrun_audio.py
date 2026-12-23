# Sound for the tomb run test: footsteps on the run cycle, falling stone, rumble, timer ticks, whoosh, slide scrape, door slam, breathing room at the end.
import numpy as np, subprocess, sys
SR=44100; N=int(9.6*SR); out=np.zeros((N,2)); rng=np.random.default_rng(4)
def load(n,g,mx=3.):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'audio/sfx4/{n}.wav','-ac','2','-ar',str(SR),'-t',str(mx),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float); return a/max(1e-6,np.abs(a).max())*g
def put(a,t,pan=0.):
    i=int(t*SR)
    if i<0 or i>=N: return
    a=a[:N-i]; out[i:i+len(a)]+=a*[1-max(0,pan),1+min(0,pan)]
def lp(x,f): 
    X=np.fft.rfft(x,axis=0); fr=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(1/(1+(fr/f)**4))[:,None],len(x),axis=0)
def noise(d): return rng.standard_normal((int(d*SR),2))
def step(g):
    d=.13; t=np.arange(int(d*SR))/SR; b=np.sin(2*np.pi*(150*np.exp(-t*30)+58)*t)*np.exp(-t*38); n=lp(noise(d),2600)[:,0]*np.exp(-t*60)*1.6; x=(b+n)*g; return np.stack([x,x],1)
T=.56; k=0
while k*T/2<5.1:
    put(step(.5 if not 3.9<=k*T/2<4.65 else .22),k*T/2+.02,.2*(-1)**k); k+=1
ru=lp(noise(9.6),95); e=np.interp(np.arange(N)/SR,[0,.5,3.8,4.4,5.9,6.4,8,8.9],[.5,1,.8,.9,1.2,.25,.08,.03]); out+=ru/np.abs(ru).max()*e[:,None]*.5
st=load('impact_medium',.3,1.); hv=load('impact_heavy',.34,1.2)
for i in range(13):
    t=-.2+i*.31+.79
    if t<3.9: put(hv if i%3==0 else st,t,(.6 if i%2 else -.6))
put(hv,5.25,.4); put(load('whoosh_fast',.4),2.22); put(load('whoosh_fast',.34),4.56)
for t in np.arange(3.0,5.0,.5):   # the timer beeps
    d=.09; tt=np.arange(int(d*SR))/SR; b=np.sign(np.sin(2*np.pi*1250*tt))*np.minimum(1,(d-tt)*60)*(.2 if 3.9<=t<4.65 else .07); put(np.stack([b,b],1),t)
s=noise(1.2); sc=lp(s,3200)-lp(s,500); tt=np.arange(len(sc))/SR; put(sc/np.abs(sc).max()*(np.minimum(1,tt*18)*np.exp(-tt*2.6))[:,None]*.6,5.12)
g=noise(1.6); gr=lp(g,420); tt=np.arange(len(gr))/SR; put(gr/np.abs(gr).max()*(.5+.5*np.sin(tt*70))[:,None]*.42,4.4)   # stone grinding down
put(load('impact_deep',.95),5.97); put(load('boom',.75),5.97); put(load('impact_heavy',.6),5.98)
for i in range(9): put(st*(.32-.03*i),6.15+i*.17+rng.random()*.1,rng.random()*1.2-.6)
put(load('impact_soft',.5) if __import__('os').path.exists('audio/sfx4/impact_soft.wav') else st*1.5,8.57); put(load('impact_medium',.35,.6),8.57)
for t in np.arange(6.62,8.15,.4833):   # panting: a short breathy in and out
    for dt,f0,g in [(0,1900,.10),(.23,1100,.13)]:
        x=noise(.2); x=lp(x,f0)-lp(x,f0*.35); q=np.arange(len(x))/len(x); put(x/np.abs(x).max()*(np.sin(np.pi*q)**1.5)[:,None]*g,t+dt)
put(load('drum_big',.5),0); out=np.tanh(out*1.15); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',sys.argv[1]],input=out.astype(np.float32).tobytes(),check=True)
