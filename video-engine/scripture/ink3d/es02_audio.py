# ES02 sound: narration + effects on the word + music bed. python3 ink3d/es02_audio.py -> build/es02.mix.wav
import numpy as np, subprocess, json, sys
TX=json.load(open('ink3d/es02.words.json')); END=TX['end']+1.35; SR=44100; N=int(END*SR); rng=np.random.default_rng(7); fx=np.zeros((N,2)); vo=np.zeros((N,2)); w=lambda l,i: TX['lines'][l-1]['w'][i][1]; L=lambda l: TX['lines'][l-1]['t']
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
for l in TX['lines']: put(raw(f"audio/es02/nar_a/{l['id']}.wav"),l['t'],to=vo)

def roar(a,b,g,g1=None):   # the avalanche itself: low rumble plus hiss, swelling from g to g1
    x=noise(b-a); q=np.arange(len(x))/len(x); g1=g if g1 is None else g1; y=(norm(lp(x,120))*.9+norm(lp(x,900)-lp(x,300))*.2)*.5*(g+(g1-g)*q)[:,None]; y*=(.8+.2*np.sin(q*len(x)/SR*19))[:,None]; f=int(.12*SR); y[:f]*=np.linspace(0,1,f)[:,None]; y[-f:]*=np.linspace(1,0,f)[:,None]; put(y,a)
def crunch(t,g=.3,d=.16):  # boot or shovel in snow
    x=noise(d); q=np.arange(len(x))/SR; y=norm(lp(x,3800)-lp(x,700))*(np.exp(-q*22)*(.5+.5*np.sign(np.sin(q*190))))[:,None]*g; put(y,t)
def crack(t,g=.6,G=.75):   # sharp split that runs away through the snow
    x=noise(.5); q=np.arange(len(x))/SR; y=norm(lp(x,5200)-lp(x,900))*(np.exp(-q*30)+.35*np.exp(-q*7)*(np.sin(q*240)>.55))[:,None]*g*G; put(y,t); put(load('impact_medium',.3*g,.4),t); put(load('boom',.3*g),t+.03)
def ping(t,g=.16,f=1480):
    q=np.arange(int(.3*SR))/SR; b=np.sin(2*np.pi*f*q)*np.exp(-q*13)*g; put(np.stack([b,b],1),t)
def runs(a,b,T,g=.3):
    for k in range(int((b-a)/T)): crunch(a+k*T,g*(.85+.3*rng.random()))
# L01
roar(0,w(1,9)-.1,.35,.75); runs(.05,w(1,8)-.2,.24,.25); wf(w(1,4)+.12,.25); put(load('drum_big',.55),w(1,8)-.3); put(load('whoosh_slow',.35),w(1,7)-.2)
wf(w(1,9)-.1,.4); wind(w(1,9),L(3),.08); pop(w(1,10),.3); put(load('squeak_pop',.2,.5),w(1,11)); crack(w(1,15),.45)
# L02
put(load('swish',.3,.4),L(2)-.05); [pop(w(2,1)-.1+(w(2,4)+.25-w(2,1))*i/9,.13) for i in range(9)]; put(load('bonk_1',.2,.5),w(2,5)+.35)
h=w(2,9)+.1; crunch(h,.7,.25); crack(h+.02,.5); put(load('squeak_pop',.22,.6),w(2,12)); put(load('swish',.18,.3),w(2,14)); put(load('wahwah_horn',.07,.5),w(2,15)+.15)
# L03
crack(w(3,2),.8); crack(w(3,2)+.32,.35); grind(w(3,2)+.1,1.4,.22); roar(w(3,5)+.1,w(3,10),.2,.6); put(load('slidewhistle_down',.09,.8),w(3,5)+.15); [beep(w(3,7)+i*.2,.06) for i in range(5)]
wf(w(3,10),.4); roar(w(3,10),w(3,16),.8,.95); put(load('zip_in',.14,.8),w(3,11)); put(load('impact_deep',.5),w(3,13)+.35); roar(w(3,16),L(4)+.1,.6,1.); runs(w(3,16),w(3,19)+.2,.24,.3); put(load('reverse_whoosh',.4,1.),L(4)-.95)
# L04
slam(L(4)-.2,.35); roar(L(4),w(4,10),.55,.6); roar(w(4,10)-.12,w(5,2)+.1,.6,.05); [put(load('swish',.2,.3),w(4,1)+i*.42,(-1)**i*.4) for i in range(2)]; pop(w(4,2),.3); [crunch(w(4,3)+i*.21,.3,.2) for i in range(7)]; put(load('slidewhistle_up',.08,.8),w(4,6)); put(load('punch_swish',.25,.4),w(4,13))
# L05  (everything goes quiet)
put(load('tape_stop',.16,.9),w(5,2)-.15); put(load('impact_deep',.4),w(5,2)+.05); grind(w(5,4),1.1,.2); put(load('impact_heavy',.6,.8),w(5,8)+.02); [put(load('swish',.05,.3),w(5,9)+.1+i*.9) for i in range(3)]; [put(load('drum_big',.22,.4),w(5,9)+.2+i*.62) for i in range(4)]
# L06
put(load('rewind',.22,.6),L(6)-.1); [put(st*.06,L(6)+i*.09) for i in range(int((L(7)-L(6))/.09))]; put(load('squeak_pop',.25,.5),w(6,3)); put(load('slidewhistle_down',.12,.7),w(6,3)+.25); put(load('pop_bubble',.35,.5),w(6,8)); [crunch(w(6,9)+i*.14,.34,.13) for i in range(9)]; put(load('harp_gliss',.10,1.2),w(6,10))
# L07
put(load('record_scratch',.3,.7),L(7)-.02); put(load('gong',.24,2.),w(7,3)); pop(w(7,8)-.08,.35); [put(load('squeak_wood',.08,.3),w(7,11)+i*.3) for i in range(2)]; put(load('bonk_metal',.3,.7),w(7,16)+.3); put(load('bonk_1',.25,.5),w(7,16)-.04)
# L08
wf(L(8),.4); [crunch(L(8)+.1+i*.32,.42,.2) for i in range(5)]; pop(w(8,4),.25); put(load('burst',.25,.6),w(8,6)); put(load('harp_gliss',.14,1.3),w(8,6)+.1); [pop(w(8,7)-.05+i*(w(8,9)+.25-w(8,7))/9,.12) for i in range(9)]
put(load('power_down',.16,.9),w(8,11)+.45); [crunch(w(8,12)+i*.32,.32,.2) for i in range(8)]; [beep(w(8,12)+i*.13,.05) for i in range(6)]; put(load('impact_deep',.45),w(8,19)-.08)
# L09
put(load('swish',.3,.4),L(9)-.05); pop(w(9,4)+.1,.25); put(load('zip_away',.18,.5),w(9,4)+.35); put(st*.35,w(9,4)+.45); put(load('jump_cartoon',.12,.5),w(9,7)-.05); put(load('wink_sparkle',.15,1.),w(9,9)); [ping(w(9,9)+i*.42,.15) for i in range(4)]; wind(w(9,11),L(10),.08); runs(w(9,11),w(9,16),.42,.2)
[ping(w(9,11)+.1+x,.06+.008*k) for k,x in enumerate(np.cumsum([.36,.32,.28,.24,.2,.17]))]; put(load('whoosh_medium',.3),w(9,18)+.1); put(load('bonk_metal',.32,.6),w(9,19)); put(load('bonk_metal',.2,.6),w(9,19)+.08)
# L10
wf(L(10),.4); [crunch(w(10,2)+i*.24,.3,.18) for i in range(int((w(10,12)-w(10,2))/.24))]; put(load('balloon_inflate',.16,.7),w(10,4)-.1); put(load('bounce_rubberball',.35,.7),w(10,5)); pop(w(10,10),.3); [beep(w(10,12)+i*.11,.05,900+i*30) for i in range(11)]; put(load('wink_sparkle',.12,1.),w(10,17)+.1)
# L11
wind(L(11),END,.07); h=w(11,3)+.3; crunch(h,.6,.25); crack(h+.02,.6); roar(w(11,5),w(11,9)-.05,.1,.75); put(load('swish',.3,.4),w(11,9)-.05); put(load('rubber_stretch',.2,.6),w(11,9)+.1); put(load('pop',.25,.5),w(11,11)+.03); crunch(w(11,11),.5,.3); put(load('crowd_cheer',.10,1.6),w(11,11)+.2)
fr=TX['end']+.25; crunch(fr,.8,.3); crack(fr+.02,.9); put(load('record_scratch',.22,.6),fr+.05); roar(fr+.2,END,.08,.5); put(load('drum_big',.4),fr+.3)
def save(a,p): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',p],input=a.astype(np.float32).tobytes(),check=True)
save(vo,'build/es02.vo.wav'); mu=raw('build/es02.music0.wav',99)[:N]; m=np.zeros((N,2)); m[:len(mu)]=mu
q=np.arange(N)/SR; a,b=w(5,2)-.1,w(6,0)-.05; g=np.interp(q,[0,a-.02,a+.08,b-.1,b+.05,L(7)-.06,L(7),w(7,4)-.05,w(7,4)+.05,fr-.05,fr+.02,END-.2,END],[1,1,.12,.12,1,1,0,0,1,1,.2,.35,0]); save(m*g[:,None],'build/es02.music.wav')
subprocess.run([sys.executable,'tools/musicbed.py','build/es02.vo.wav','build/es02.music.wav','build/es02.bed.wav','9'],check=True)
bed=raw('build/es02.bed.wav',99)[:N]; talk=np.convolve(np.abs(vo[:,0])>.02,np.ones(4410)/4410,'same'); duck=1-.6*np.clip(talk*2,0,1); fx*=duck[:,None]; mix=np.tanh((bed+fx*.62)*1.02); save(mix,'build/es02.pre.wav'); save(fx*.62,'build/es02.fx.wav')
subprocess.run(['ffmpeg','-v','error','-y','-i','build/es02.pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100','build/es02.mix.wav'],check=True)
