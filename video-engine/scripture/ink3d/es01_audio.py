# ES01 sound: narration + effects on the word + music bed. python3 ink3d/es01_audio.py -> build/es01.mix.wav
import numpy as np, subprocess, json, sys
TX=json.load(open('ink3d/es01.words.json')); END=TX['end']+1.35; SR=44100; N=int(END*SR); rng=np.random.default_rng(7); fx=np.zeros((N,2)); vo=np.zeros((N,2)); w=lambda l,i: TX['lines'][l-1]['w'][i][1]; L=lambda l: TX['lines'][l-1]['t']
raw=lambda p,mx=9.: np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-t',str(mx),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def load(n,g,mx=3.):
    a=raw(f'audio/sfx4/{n}.wav',mx); f=min(len(a),int(.03*SR)); a[-f:]*=np.linspace(1,0,f)[:,None]; return a/max(1e-6,np.abs(a).max())*g
def put(a,t,pan=0.,to=None):
    to=fx if to is None else to; i=int(t*SR)
    if i<0: a=a[-i:]; i=0
    if i>=N: return
    a=a[:N-i]; to[i:i+len(a)]+=a*[1-max(0,pan),1+min(0,pan)]
def lp(x,f):
    X=np.fft.rfft(x,axis=0); fr=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(1/(1+(fr/f)**4))[:,None],len(x),axis=0)
noise=lambda d: rng.standard_normal((int(d*SR),2)); norm=lambda x: x/np.abs(x).max()
def step(g,f=58):
    d=.13; t=np.arange(int(d*SR))/SR; b=np.sin(2*np.pi*(150*np.exp(-t*30)+f)*t)*np.exp(-t*38); n=lp(noise(d),2600)[:,0]*np.exp(-t*60)*1.6; x=(b+n)*g; return np.stack([x,x],1)
def steps(a,b,T,g=.32):
    for k in range(int((b-a)/T)): put(step(g*(.9+.2*rng.random())),a+k*T,.2*(-1)**k)
def slam(t,g=1.): put(load('impact_deep',.75*g),t); put(load('boom',.5*g),t); put(load('impact_heavy',.45*g),t); [put(st*(.3-.04*i)*g,t+.18+i*.13+rng.random()*.07,rng.random()-.5) for i in range(5)]
def grind(t,d,g=.35): x=noise(d); q=np.arange(len(x))/len(x); y=norm(lp(x,430))*(.55+.45*np.sin(q*d*66))[:,None]*np.minimum(1,np.minimum(q*8,(1-q)*8))[:,None]*g; put(y,t)
def beep(t,g=.13,f=1250): d=.08; q=np.arange(int(d*SR))/SR; b=np.sign(np.sin(2*np.pi*f*q))*np.minimum(1,(d-q)*60)*g; put(np.stack([b,b],1),t)
def wind(a,b,g=.16): x=noise(b-a); q=np.arange(len(x))/SR; y=norm(lp(x,700)-lp(x,160))*(.6+.4*np.sin(q*2.3))[:,None]*g; f=int(.25*SR); y[:f]*=np.linspace(0,1,f)[:,None]; y[-f:]*=np.linspace(1,0,f)[:,None]; put(y,a)
def chink(t,g=.4):   # metal pick on stone
    q=np.arange(int(.22*SR))/SR; x=sum(np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,k in [(2310,30),(3470,38),(5120,52)]); x=x/np.abs(x).max()*g*.55; put(np.stack([x,x],1),t); put(load('impact_medium',g*.7,.5),t)
st=load('impact_medium',1.,.4); wf=lambda t,g=.3: put(load('whoosh_fast',g),t-.12); pop=lambda t,g=.35: put(load('cartoon_popup',g,.8),t)
for l in TX['lines']: put(raw(f"audio/es01/nar_a/{l['id']}.wav"),l['t'],to=vo)
# L01
slam(.27,.7); [put(st*.4,.75+i*.185,.3) for i in range(5)]; put(load('whoosh_medium',.4),w(1,4)-.12); put(load('drum_big',.6),w(1,5)+.28); put(load('rubber_stretch',.12,.7),w(1,7)); put(load('burst',.12,.4),w(1,10)); put(load('wahwah_horn',.16,1.2),w(1,15))
# L02
for i in range(3): slam(w(2,i)+.11,.72)
steps(w(2,3),w(2,8)-.1,.26,.2); grind(w(2,3),1.5,.16); put(load('impact_deep',.6),w(2,9)); put(load('impact_deep',.45),w(2,10))
# L03
wf(L(3),.4); steps(L(3)+.05,w(3,2),.28,.22); put(load('harp_gliss',.16,1.4),w(3,2)); put(load('balloon_inflate',.10,.7),w(3,3)+.1); [put(load('swish',.16,.3),w(3,7)+.05+i*.21) for i in range(3)]; put(load('pop_bubble',.45,.5),w(3,10)+.42); put(load('power_down',.14,.8),w(3,9))
[beep(w(3,11)+i*.25,.05+.015*i) for i in range(8)]; put(load('whoosh_medium',.3),w(3,14)-.05)
# L04
wf(L(4),.4); put(load('rubber_stretch',.28,.8),w(4,3)-.1); put(load('squeak_pop',.22,.6),w(4,4)); pop(w(4,3))
for n in range(20,40):
    h=(n+.62)/1.7
    if w(4,6)-.1<h<w(4,9): chink(h,.5)
put(load('spring_1',.28,.9),w(4,9)-.03); put(load('laugh_1',.42,1.1),w(4,10)-.02); put(st*.35,w(4,9)+.65)
# L05
wf(L(5),.4); steps(L(5)+.05,w(5,7)-.05,.21,.2); pop(w(5,5),.25)
for i in range(3):
    for n in range(30,42):
        h=(n+.62)/1.7-i*.21
        if w(5,7)-.05<h<w(5,10): chink(h,.24)
[put(st*.4,w(5,10)+i*.13,(i-2)*.3) for i in range(5)]; put(load('crowd_cheer',.12,1.4),w(5,10)); put(load('record_scratch',.26,.7),w(5,15)-.12); put(load('squeak_wood',.09,.6),w(5,18)); 
# L06
put(load('drum_big',.6),w(6,2)-.03); chink(w(6,4)+.08,.7); grind(w(6,4)+.1,1.1,.45); put(load('swish',.2,.3),w(6,7)+.05); put(load('gong',.28,2.2),w(6,10)); 
# L07
wf(L(7),.4); steps(L(7)+.05,w(7,8)-.1,.24,.3); put(load('impact_soft',.3) if __import__('os').path.exists('audio/sfx4/impact_soft.wav') else st*.3,w(7,8)+.15); put(load('reverse_whoosh',.36,1.),L(8)-.75)
# L08
[put(load('squeak_wood',.10,.3),L(8)+.15+i*.3,(-1)**i*.3) for i in range(7)]; [put(st*.16,L(8)+.3+i*.41,rng.random()-.5) for i in range(5)]; put(load('impact_medium',.6,.6),w(8,7)+.18); put(load('whoosh_medium',.28),w(8,10)-.1); put(load('zip_in',.16,.8),w(8,10)); pop(w(8,12)-.2,.25)
# L09
steps(L(9),w(9,5),.187,.17); put(load('wink_sparkle',.16,1.),w(9,5)); [put(load('swish',.06,.12),w(9,6)+i*.12) for i in range(6)]; pop(w(9,5)+.1,.25); grind(w(9,11),L(10)-w(9,11),.3); put(st*.4,w(9,13))
# L10
grind(L(10),.6,.7); put(load('whoosh_medium',.5),L(10)+.32); put(load('crash_cymbal',.18,1.6),w(10,1)); wind(w(10,1),L(11)-.05,.2); put(load('slidewhistle_flutter_drop',.10,1.),w(10,2)+.1); put(load('whoosh_slow',.4),w(10,4)+.1); pop(w(10,6),.3)
# L11
wf(L(11),.4); [put(load('impact_heavy',.24,.5),w(11,0)+.25+i*.36) for i in range(3)]; [put(load('bonk_1',.26,.5),w(11,0)+(.5+i*.33)/1.15) for i in range(6) if (.5+i*.33)/1.15<2.2]; wind(w(11,8)-.1,END,.14)
sl=w(11,13)+.42; put(load('whoosh_fast',.4),sl-.25); slam(sl,.95); put(load('rimshot',.22,1.),sl+.85)
sh=lp(noise(END),90); e=np.interp(np.arange(N)/SR,[0,.3,.5,4.6,4.9,5.8,7.5,w(10,1),w(10,1)+.1,END],[.25,.9,.35,.3,.8,.8,.18,.18,0,0]); fx+=norm(sh)*e[:,None]*.28
def save(a,p): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',p],input=a.astype(np.float32).tobytes(),check=True)
save(vo,'build/es01.vo.wav'); mu=raw('build/es01.music0.wav',99)[:N]; m=np.zeros((N,2)); m[:len(mu)]=mu
q=np.arange(N)/SR; a,b=w(5,15)-.12,w(6,2)-.03; g=np.interp(q,[0,a-.02,a+.06,b-.05,b+.02,sl-.1,sl,END-.4,END],[1,1,0,0,1,1,.35,.35,0]); save(m*g[:,None],'build/es01.music.wav')
subprocess.run([sys.executable,'tools/musicbed.py','build/es01.vo.wav','build/es01.music.wav','build/es01.bed.wav','9'],check=True)
bed=raw('build/es01.bed.wav',99)[:N]; talk=np.convolve(np.abs(vo[:,0])>.02,np.ones(4410)/4410,'same'); duck=1-.42*np.clip(talk*2,0,1); fx*=duck[:,None]; mix=np.tanh((bed+fx*.62)*1.02); save(mix,'build/es01.pre.wav'); save(fx*.62,'build/es01.fx.wav')
subprocess.run(['ffmpeg','-v','error','-y','-i','build/es01.pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100','build/es01.mix.wav'],check=True)
