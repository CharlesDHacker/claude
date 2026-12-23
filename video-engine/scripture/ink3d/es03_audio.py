# ES03 sound: narration + effects on the word + music bed. python3 ink3d/es03_audio.py -> build/es03.mix.wav
import numpy as np, subprocess, json, sys
TX=json.load(open('ink3d/es03.words.json')); END=TX['end']+1.35; SR=44100; N=int(END*SR); rng=np.random.default_rng(7); fx=np.zeros((N,2)); vo=np.zeros((N,2)); w=lambda l,i: TX['lines'][l-1]['w'][i][1]; L=lambda l: TX['lines'][l-1]['t']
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
if not TX.get('standin'):
  for l in TX['lines']: put(raw(f"audio/es03/nar_a/{l['id']}.wav"),l['t'],to=vo)

def ping(t,g=.16,f=1480):
    q=np.arange(int(.3*SR))/SR; b=np.sin(2*np.pi*f*q)*np.exp(-q*13)*g; put(np.stack([b,b],1),t)
def scrape(t,g=.2,d=.13):   # spoon on old concrete
    x=noise(d); q=np.arange(len(x))/len(x); put(norm(lp(x,4200)-lp(x,1100))*(np.sin(np.pi*q)*(.6+.4*np.sign(np.sin(q*160))))[:,None]*g,t)
def clang(t,g=.6):          # cell door: iron ring plus a heavy thud
    q=np.arange(int(1.1*SR))/SR; x=sum(a*np.sin(2*np.pi*f*q)*np.exp(-q*k) for f,k,a in [(311,3.4,1),(467,4.2,.8),(743,5.5,.6),(1187,8,.45),(1913,12,.3)]); x=x/np.abs(x).max()*g*.5; put(np.stack([x,x],1),t); put(load('impact_deep',g*.9),t); put(load('bonk_metal',g*.5,.7),t)
def buzz(a,b,g=.16):        # small motor under load
    q=np.arange(int((b-a)*SR))/SR; f=172+16*np.sin(q*9)+9*np.sin(q*31); p=2*np.pi*np.cumsum(f)/SR; x=np.sign(np.sin(p))*.5+np.sin(p*2.01)*.4+.35*lp(noise(b-a),3000)[:len(q),0]; e=np.minimum(1,np.minimum(q*12,(q[-1]-q)*14)); x=lp(np.stack([x,x],1),2400); put(norm(x)*(e*g)[:,None],a)
def reeds(a,b,g=.15):       # our own little waltz on squeezebox reeds, bellows breathing in and out
    N8=[(72,1),(76,1),(79,1),(77,1),(74,1),(71,1),(72,2),(67,1),(69,1),(72,1),(76,1),(74,1),(71,1),(67,1),(72,3)]; t=a; k=0; s=.17
    while t<b-.05:
        n,l=N8[k%len(N8)]; d=min(l*s,b-t); q=np.arange(int(d*SR))/SR; x=0
        for m,am in ((n,1),(n-12,.45),(n-(8 if n%12 in(4,11) else 5),.35)):
            for det in (.996,1.005): f=440*2**((m-69)/12)*det; x=x+am*sum(np.sin(2*np.pi*f*h*q)/h for h in range(1,8))
        e=np.minimum(1,np.minimum(q*45,(d-q)*30))*(.8+.2*np.sin(2*np.pi*(t-a+q)*1.02)); x=x/6*e*g; put(np.stack([x,x],1),t); t+=d; k+=1
def water(a,b,g=.12): x=noise(b-a); q=np.arange(len(x))/SR; y=norm(lp(x,1300)-lp(x,220))*(.45+.55*np.sin(q*2.6)**2)[:,None]*g; f=int(.2*SR); y[:f]*=np.linspace(0,1,f)[:,None]; y[-f:]*=np.linspace(1,0,f)[:,None]; put(y,a)
def splash(t,g=.2,d=.3): x=noise(d); q=np.arange(len(x))/SR; put(norm(lp(x,2600)-lp(x,300))*(np.minimum(1,q*60)*np.exp(-q*11))[:,None]*g,t)
def rows(a,b,g=.17): [splash(a+i*.77,g) for i in range(int((b-a)/.77)+1)]
whip=lambda t: wf(t,.32)
# L01
steps(.02,.42,.17,.3); clang(.08,.55); [put(load('bonk_metal',.1,.2),.55+i*.18) for i in range(4)]; pop(w(1,1)+.12,.25); wf(w(1,4)-.1,.3); water(w(1,4)-.1,w(1,6)-.1,.08); put(load('gong',.12,1.4),w(1,4)); whip(w(1,6)-.12)
[put(st*.2,w(1,6)+.05+i*.33) for i in range(4)]; h=w(1,9)+.18; put(load('impact_heavy',.5,.8),h); [put(st*(.25-.04*i),h+.2+i*.1) for i in range(4)]; put(load('squeak_pop',.16,.5),w(1,13))
# L02
whip(L(2)-.05); [scrape(w(2,1)+.1+i*.21,.2) for i in range(int((w(2,6)-w(2,1)-.1)/.21))]; g=w(2,6)+.32; put(load('bonk_metal',.32,.6),g); put(load('bonk_metal',.16,.5),g+.16); whip(w(2,8)-.08); put(load('wink_sparkle',.18,1.),w(2,9)-.05); ping(w(2,9)-.02,.1,2400)
put(load('swish',.25,.4),w(2,10)-.05); [chink(w(2,12)-.1+i*.08,.12) for i in range(3)]; put(load('slidewhistle_risefall',.05,.6),w(2,12)+.25)
# L03
whip(L(3)-.05); put(load('wahwah_horn',.08,.6),w(3,1)+.1); k=w(3,4)-.08; put(load('rubber_stretch',.16,.5),k-.4); put(load('burst',.24,.5),k); buzz(k+.1,w(3,7)-.05,.10); buzz(w(3,7)-.05,w(3,11)-.05,.085); grind(w(3,7),w(3,11)-w(3,7)-.1,.07)
put(load('swish',.25,.4),w(3,11)-.05); reeds(w(3,11),L(4)-.1,.15); buzz(w(3,17)-.05,L(4)-.1,.045); steps(w(3,17)-.05,w(3,17)+.25,.2,.2)
# L04
whip(L(4)-.05); [put(step(.3),L(4)+i*.4,.4-.2*i) for i in range(4)]; ping(w(4,3),.05,900); put(load('pop',.2,.4),w(4,9)); [put(load('squeak_wood',.05,.3),w(4,10)+.1)]; d=w(4,10)-.2; put(load('zip_away',.1,.4),d)
put(load('swish',.25,.4),w(4,11)-.1); put(load('poof',.28,.5),w(4,11)-.03); put(load('pop_bubble',.3,.4),w(4,12)-.03); [scrape(w(4,12)+.08+i*.12,.07,.09) for i in range(3)]; put(load('boing_spring',.14,.7),w(4,14)); pop(w(4,14)+.02,.3)
# L05
wf(L(5)-.05,.35); grind(L(5)+.05,w(5,4)-L(5),.14); put(st*.25,w(5,4)); [put(load('bonk_metal',.14,.25),w(5,5)+i*.19,(-1)**i*.3) for i in range(int((w(5,8)-w(5,5))/.19))]; put(load('slidewhistle_up',.06,.7),w(5,5)); whip(w(5,8)-.1); put(load('bonk_metal',.32,.6),w(5,8)-.02); wind(w(5,8),w(5,15),.07)
[put(step(.16),w(5,10)+i*.29,(-1)**i*.2) for i in range(int((w(5,15)-w(5,10))/.29))]; water(w(5,10),L(6),.07); put(load('punch_swish',.18,.4),w(5,15)); put(load('balloon_inflate',.13,.7),w(5,17)-.05); put(load('drum_big',.3,.6),w(5,17)); put(load('jump_cartoon',.07,.5),w(5,20)-.05); put(load('bounce_rubberball',.28,.6),w(5,20)+.37); pop(w(5,20),.25)
# L06
put(load('reverse_whoosh',.2,.7),L(6)-.5); [put(load('bonk_metal',.09,.2),L(6)+.35+i*.7) for i in range(4)]; [put(st*.07,w(6,6)+i*.12) for i in range(int((w(6,9)-w(6,6))/.12))]; put(load('impact_deep',.3),w(6,9)-.05); put(load('slidewhistle_down',.08,.8),w(6,12)); put(load('swish',.25,.4),w(6,14)-.05); pop(w(6,17)-.05,.25); [scrape(w(6,14)+.1+i*.16,.04,.09) for i in range(4)]; put(load('impact_medium',.4,.4),w(6,20))
# L07
wf(L(7)-.05,.35); put(load('drum_massive',.3,1.),L(7)); [put(load('drum_big',.2,.3),L(7)+.3+i*.24) for i in range(3)]; [put(load('pop_bubble',.07,.3),L(7)+.1+i*.37,rng.random()-.5) for i in range(int((w(7,10)-L(7))/.37))]; put(load('record_scratch',.2,.6),w(7,6)-.05); put(load('whoosh_slow',.22),w(7,7)); put(load('wahwah_horn',.07,.7),w(7,9))
whip(w(7,10)-.05); splash(w(7,10),.35,.45); water(w(7,10),L(8),.1); pop(w(7,11),.3); [put(load('squeak_wood',.05,.12),w(7,12)+i*.11) for i in range(8)]; put(load('grow_creak',.12,.8),w(7,12)+.1)
# L08
whip(L(8)-.05); put(load('gong',.16,1.6),w(8,2)); [put(st*(.16 if i%2 else .22),w(8,3)+i*.34) for i in range(int((w(8,9)-w(8,3))/.34))]; ping(w(8,8),.13,1320); wf(w(8,9)-.05,.3); [ping(w(8,9)+.1+i*.13,.035,900+140*i) for i in range(6)]; whip(w(8,13)-.05)
rows(w(8,13),w(8,19)-.3); water(w(8,13),L(9),.09); [put(st*.09,w(8,16)+i*.1) for i in range(int((w(8,19)-w(8,16))/.1))]; put(load('impact_deep',.35),w(8,18)); put(load('whoosh_slow',.22),w(8,19)-.1); [splash(w(8,19)+i*.36,.17,.35) for i in range(int((L(9)-w(8,19))/.36))]; put(load('slidewhistle_down',.04,.9),w(8,21)); pop(w(8,23)+.05,.14)
# L09
put(load('harp_gliss',.13,1.2),L(9)-.05); rows(L(9)+.1,w(9,4)-.3,.14); [put(st*.11,w(9,1)+i*.12) for i in range(int((w(9,3)-w(9,1))/.12))]; ping(w(9,3)+.08,.14,1760); water(L(9),L(10),.07); h=w(9,7); splash(h,.4,.5); put(st*.3,h); put(load('jump_cartoon',.1,.5),w(9,9)); put(load('crash_cymbal',.12,1.6),w(9,11)-.05); put(load('crowd_cheer',.09,1.5),w(9,11)); pop(w(9,12),.2)
# L10
put(load('reverse_whoosh',.2,.7),L(10)-.6); wind(L(10),w(10,9),.1); water(L(10),L(11),.07); rows(L(10),w(10,4)-.3,.1); put(load('gong',.09,2.),w(10,4)); [pop(w(10,4)+i*.16,.09) for i in range(3)]; put(load('swish',.25,.4),w(10,9)-.05); [splash(w(10,9)+.1+i*.42,.24,.3) for i in range(int((w(10,16)-w(10,9))/.42))]; splash(w(10,16),.3,.4); steps(w(10,17),w(10,19),.3,.22); put(load('drum_big',.25,.5),w(10,19)+.1)
# L11
whip(L(11)-.05); steps(L(11),L(11)+.5,.12,.2); put(load('squeak_pop',.18,.5),w(11,2)); [put(load('squeak_wood',.045,.12),w(11,4)+i*.11) for i in range(7)]; put(load('grow_creak',.1,.7),w(11,4)); whip(w(11,6)-.05); put(load('zip_in',.12,.6),w(11,6)); clang(TX['lines'][10]['w'][11][2]-.02,.55)
# L12
put(load('harp_gliss',.1,1.),L(12)-.05); water(L(12),END,.06); put(load('crowd_cheer',.09,1.2),w(12,5)); ping(w(12,5),.14,1568); ping(w(12,5)+.09,.14,2093); hit=w(12,6)+.12; put(load('impact_deep',.55),hit); put(load('record_scratch',.2,.6),hit-.02); put(load('drum_big',.3),hit+.05); steps(hit+.15,hit+.75,.15,.12); put(load('rimshot',.22,1.2),w(12,11)+.4); clang(TX['end']+.75,.6)
def save(a,p): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',p],input=a.astype(np.float32).tobytes(),check=True)
save(vo,'build/es03.vo.wav'); mu=raw('build/es03.music0.wav',99)[:N]; m=np.zeros((N,2)); m[:len(mu)]=mu
q=np.arange(N)/SR; g=np.interp(q,[0,w(3,11)-.1,w(3,11),L(4)-.1,L(4),hit-.06,hit,hit+.7,hit+.9,END-.25,END],[1,1,.12,.12,1,1,0,0,.8,.8,0]); save(m*g[:,None],'build/es03.music.wav')
if TX.get('standin'): bed=m*g[:,None]*.2+vo
else: subprocess.run([sys.executable,'tools/musicbed.py','build/es03.vo.wav','build/es03.music.wav','build/es03.bed.wav','9'],check=True); bed=raw('build/es03.bed.wav',99)[:N]
talk=np.convolve(np.abs(vo[:,0])>.02,np.ones(4410)/4410,'same'); duck=1-.6*np.clip(talk*2,0,1); fx*=duck[:,None]; mix=np.tanh((bed+fx*.62)*1.02); save(mix,'build/es03.pre.wav'); save(fx*.62,'build/es03.fx.wav')
subprocess.run(['ffmpeg','-v','error','-y','-i','build/es03.pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100','build/es03.mix.wav'],check=True)
print('mix',round(END,2),'s; effects peak',round(np.abs(fx).max(),2),'clipped',int((np.abs(fx)>1.5).sum()))
