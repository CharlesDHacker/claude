// Hybrid renderer: 3D sets (three.js) + 2D toon characters on lit cards + bloom + punch captions, title card, graphics.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SETS, makeSerpent } from './sets3d.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeDrawn } from './drawn.js';
import { expandActs, actFx } from './acts.js';
import { KITSETS } from './kitsets.js';
import { fgLeafTex } from './kit.js';
import { puff } from './drawtex.js';
import { chibiActor, chibiAll, PROPS } from './chibi3d.js';
import { heroActor, heroAll } from './hero3d.js'; const liveH = new Set();
import './opcast.js';
import { PROPS3D, setPropEnv } from './props3d.js';
import { fx2, camFx } from './fx2.js';
import { moApply } from './mocap.js';
import { placeThings } from './things3d.js'; const THALL = new Set();
Object.assign(SETS, KITSETS);

const W = 1080, H = 1920, glc = document.getElementById('gl'), oc = document.getElementById('ov'), O = oc.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;   // hard, drawn-looking cast shadows
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .98; R.outputColorSpace = THREE.SRGBColorSpace;
const cam = new THREE.PerspectiveCamera(45, W / H, .05, 600);
const comp = new EffectComposer(R); comp.setSize(W, H); const rp = new RenderPass(new THREE.Scene(), cam); comp.addPass(rp);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .32, .35, 1.0); comp.addPass(bloom); comp.addPass(new OutputPass());
// colour grade (display space): split-tone (cool shadows, warm highlights), a gentle S-curve, a little extra saturation, soft vignette and fine grain
const GRADE = new ShaderPass({ uniforms: { tDiffuse: { value: null }, amt: { value: 1 }, warm: { value: new THREE.Vector3(1.04, 1.0, .94) }, cool: { value: new THREE.Vector3(.94, .98, 1.06) }, sat: { value: 1.14 }, con: { value: .2 }, vig: { value: .22 }, grain: { value: .018 }, seed: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float amt, sat, con, vig, grain, seed; uniform vec3 warm, cool; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = c.rgb; float l = dot(x, vec3(.2126, .7152, .0722));
      vec3 g = x * mix(cool, warm, smoothstep(.15, .85, l)); g = mix(vec3(dot(g, vec3(.2126, .7152, .0722))), g, sat);
      g = mix(g, g * g * (3.0 - 2.0 * g), con); vec2 d = vUv - .5; g *= 1.0 - vig * dot(d, d) * 2.0; g += (h(vUv * 1080.0) - .5) * grain;
      gl_FragColor = vec4(mix(x, g, amt), c.a); }` });
comp.addPass(GRADE);
{ const pm = new THREE.PMREMGenerator(R); setPropEnv(pm.fromScene(new RoomEnvironment(), .04).texture); }
const DR = makeDrawn(R, W, H); comp.insertPass(DR.pass, 1);
// depth of field for close-ups (the reference blurs the set behind a close face): the depth pre-pass respects card alpha, so only the drawn figure is in focus, not its rectangle
const BOK = new BokehPass(new THREE.Scene(), cam, { focus: 5, aperture: .004, maxblur: .01 }); BOK.enabled = false; comp.insertPass(BOK, 2);
{ const dm = new Map(), base = BOK.materialDepth; BOK.render = function (renderer, writeBuffer, readBuffer) { const sc = this.scene, swaps = [];
    sc.traverse(ob => { if (ob.isPoints || ob.isSprite || ob.isLine) { if (ob.visible) { swaps.push([ob, null]); ob.visible = false; } return; } if (!ob.isMesh || !ob.visible) return; const m = ob.material; if (!m || Array.isArray(m)) return;
      if (m.transparent && !m.map) { swaps.push([ob, null]); ob.visible = false; return; }
      let d = base; if (m.map && (m.transparent || m.alphaTest)) { d = dm.get(m.map); if (!d) { d = base.clone(); d.map = m.map; d.alphaTest = .5; d.side = THREE.DoubleSide; dm.set(m.map, d); } } swaps.push([ob, m]); ob.material = d; });
    const oc = new THREE.Color(); renderer.getClearColor(oc); const oa = renderer.getClearAlpha(), au = renderer.autoClear; renderer.autoClear = false; renderer.setClearColor(0xffffff); renderer.setClearAlpha(1); renderer.setRenderTarget(this.renderTargetDepth); renderer.clear(); renderer.render(sc, this.camera);
    swaps.forEach(([ob, m]) => { if (m) ob.material = m; else ob.visible = true; });
    this.uniforms.tColor.value = readBuffer.texture; this.uniforms.nearClip.value = this.camera.near; this.uniforms.farClip.value = this.camera.far; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); renderer.clear(); this.fsQuad.render(renderer);
    renderer.setClearColor(oc); renderer.setClearAlpha(oa); renderer.autoClear = au; }; } R.shadowMap.autoUpdate = false;   // painted-world pass sits between the 3D render and the bloom
let EP = null; const built = {}; let envTex = null;
// bronze needs something to reflect: a soft studio environment, warmed, only on the bell
const getSet = n => { if (built[n]) return built[n]; const st = built[n] = SETS[n](); if (st.bell) { st.heatLight = new THREE.PointLight(0xff3a10, 0, 9, 1.4); st.heatLight.position.set(0, 1.8, 1.3); st.scene.add(st.heatLight); st.bell.traverse(x => { if (x.isMesh) x.receiveShadow = false; }); } return st; };

// ---------- animated values: {a,b,t0,t1,e} | {osc:[c,amp,hz,ph]} | {k:[[t,v],..],e} ----------
const E = { lin: x => x, io: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, o: x => 1 - Math.pow(1 - x, 3), i: x => x * x * x };
const cl = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
function av(v, lt) { if (v == null || typeof v !== 'object' || Array.isArray(v)) return v; if (v.osc) { const [c, a, hz, ph] = v.osc; return c + a * Math.sin(lt * hz * Math.PI * 2 + (ph || 0)); }
  if (v.k) { const K = v.k, f = E[v.e || 'io']; if (lt <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (lt <= K[i + 1][0]) { const fe = typeof K[i + 1][2] === 'string' && E[K[i + 1][2]] || f, dd = K[i + 1][0] - K[i][0]; return dd > 1e-9 ? lerp(K[i][1], K[i + 1][1], fe((lt - K[i][0]) / dd)) : K[i + 1][1]; } return K[K.length - 1][1]; }
  if ('a' in v) { const k = cl((lt - (v.t0 || 0)) / ((v.t1 ?? 1) - (v.t0 || 0))); return lerp(v.a, v.b, (E[v.e || 'io'])(k)); } return v; }

// Host acting (Kon and Mio, JP19 on): pose keys snap in on a damped spring (a little anticipation the other way, an overshoot,
// a settle) instead of easing, every key gives the body a squash-and-stretch pop, expression keys (ek: [[t, 'happy'], ...])
// switch the face on the word, and body actions (ak: [[t, 'jump' | 'laugh' | 'dance' | 'spin' | 'shiver' | 'lean' | 'shrink' |
// 'bounce' | 'hop' | 'wag' | 'perk', dur, {opts}], ...]) are drawn by toon() / kitsune() from A.__ak = [name, secondsSinceStart, dur, opts].
const springK = x => x <= 0 ? 0 : 1 - Math.exp(-11 * x) * (Math.cos(18 * x) + .61 * Math.sin(18 * x));
function hostKeys(A, lt, extra) {
  if (!extra) { const P = A.poses; let i = -1; while (i < P.length - 1 && lt >= P[i + 1][0]) i++;
    if (i < 0) { A.arms = P[0][1]; A.arms2 = null; A.mix = null; }
    else { const x = lt - P[i][0], prev = i > 0 ? P[i - 1][1] : P[i][1]; A.arms = prev; A.arms2 = P[i][1]; A.mix = springK(x); A.mixRaw = 1; A.__pk = x; }
    const nx = P[i + 1]; if (nx && nx[0] - lt < .1 && i >= 0) { const a = (.1 - (nx[0] - lt)) / .1; A.arms = P[i][1]; A.arms2 = nx[1]; A.mix = -.14 * Math.sin(a * Math.PI); A.mixRaw = 1; }   // anticipation
    A.hands = null; return; }
  if (A.ek) { let e = null, te = -9; for (const k of A.ek) if (lt >= k[0]) { e = k[1]; te = k[0]; } if (e) { A.expr = e; A.__ek = lt - te; if (A.__pk == null || A.__ek < A.__pk) A.__pk = A.__ek; } }
  if (A.ak) { let best = null; for (const k of A.ak) { const d = k[2] || .6; if (lt >= k[0] - .14 && lt < k[0] + d + .45) best = [k[1], lt - k[0], d, k[3] || {}]; } A.__ak = best; }
}
const avAll = (o, lt) => { const r = {}; for (const k in o) { const v = o[k]; r[k] = Array.isArray(v) ? v.map(x => av(x, lt)) : av(v, lt); } return r; };
function voice(who, T) { for (const l of EP.lines) if (l.who === who && T >= l.t0 && T < l.t1) { const f = (T - l.t0) * 30, i = Math.floor(f); return lerp(l.env[i] || 0, l.env[i + 1] || 0, f - i); } return 0; }

// ---------- character cards: the toon rig draws each frame; the card casts a real shadow and takes the set's light ----------
const KIND = { draw: { cw: 900, ch: 640, px: 330, y: 560, s: 1, fu: 1.5 }, drawT: { cw: 1400, ch: 1250, px: 1000, y: 1180, s: 1 }, toon: { cw: 860, ch: 1560, px: 860, y: 1500, s: .98 }, toonW: { cw: 1720, ch: 1900, px: 860, y: 1640, s: .98 }, stick: { cw: 1100, ch: 1500, px: 1000, y: 1380, s: 1 }, paper: { cw: 1300, ch: 1500, px: 1000, y: 1380, s: 1 }, paperW: { cw: 3400, ch: 2300, px: 1000, y: 1900, s: 1 }, mio: { cw: 820, ch: 1120, px: 690, y: 1090, s: 1.15 }, kon: { cw: 860, ch: 700, px: 430, y: 670, s: 1.3, fu: 1.17 } };
const cards = {};
function card(key, kind) { if (cards[key]) return cards[key]; const K = KIND[kind], cv = document.createElement('canvas'); cv.width = K.cw; cv.height = K.ch; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .06, side: THREE.DoubleSide }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: .5 });
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({ color: 0x140c08, transparent: true, opacity: .38, depthWrite: false })); blob.rotation.x = -Math.PI / 2;
  return (cards[key] = { K, cv, g: cv.getContext('2d'), tx, m, mat, blob }); }
const SCR = document.createElement('canvas'); SCR.width = SCR.height = 8; const SCRG = SCR.getContext('2d');
function drawCard(c, A, kind, T, set, a1) { const g = c.g, K = c.K; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, K.cw, K.ch); const t = T + (A.ph || 0);
  if (A.halo) { const hx = K.cw / 2, hy = K.y - K.px * K.s * (A.haloY || .8), R0 = K.px * K.s * .2 * (A.halo === 1 ? 1 : A.halo), sp = T * .4; g.save(); g.translate(hx, hy); g.globalCompositeOperation = 'source-over';   // a sun halo behind the head: soft gold glow, a ring, slowly turning rays
    const gr = g.createRadialGradient(0, 0, R0 * .2, 0, 0, R0 * 1.7); gr.addColorStop(0, 'rgba(255,246,200,.95)'); gr.addColorStop(.45, 'rgba(255,214,110,.55)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R0 * 1.7, 0, 7); g.fill();
    g.rotate(sp); g.fillStyle = 'rgba(255,220,120,.5)'; for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(-R0 * .06, -R0 * 1.02); g.lineTo(0, -R0 * (1.5 + .15 * (i % 2))); g.lineTo(R0 * .06, -R0 * 1.02); g.fill(); }
    g.lineWidth = R0 * .06; g.strokeStyle = '#f2b83a'; g.beginPath(); g.arc(0, 0, R0, 0, 7); g.stroke(); g.lineWidth = R0 * .02; g.strokeStyle = '#7a4a10'; g.beginPath(); g.arc(0, 0, R0 * 1.04, 0, 7); g.stroke(); g.restore(); }
  const talk = A.mute ? 0 : A.chatter ? A.chatter * Math.max(0, Math.sin(T * 8.3 + (A.ph || 0) * 3)) * (Math.sin(T * 1.7 + (A.ph || 0)) > -.1 ? 1 : 0) : voice(A.who || (kind === 'mio' ? 'mio' : kind === 'kon' ? 'kon' : A.c), T);
  if (kind === 'stick' || kind.startsWith('paper')) { const oo = Object.assign({}, A, { x: K.cw / 2, y: K.y, s: K.s, t, talk });
    if (A.hold) { if (!c.front) { const cv = document.createElement('canvas'); cv.width = K.cw; cv.height = K.ch; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; c.front = { g: cv.getContext('2d'), tx, m: new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .06, side: THREE.DoubleSide })) }; }
      c.front.g.setTransform(1, 0, 0, 1, 0, 0); c.front.g.clearRect(0, 0, K.cw, K.ch); oo.__front = c.front.g; }
    (kind.startsWith('paper') ? window.paper2D : window.stick2D)(g, oo); c.anch = oo.__anch; c.post = oo.__post; if (kind.startsWith('paper') && A.__actfx && A.__actfx.length && a1) { const lt = A.__lt, memo = {}; // action effects; past() re-poses the rig a moment earlier on a scratch canvas to trail fast limbs
      const past = dt => memo[dt] || (memo[dt] = (() => { const B = avAll(a1, lt - dt); if (a1.mo) { moApply(B, a1.mo, lt - dt, null); B.face = A.face; } B.__lt = lt - dt; B.__view = A.__view; B.p = A.p; const ob = Object.assign({}, B, { x: K.cw / 2, y: K.y, s: K.s, t: t - dt, talk: 0 }); SCRG.setTransform(1, 0, 0, 1, 0, 0); window.paper2D(SCRG, ob); return { an: ob.__anch, feet: ob.__feet }; })());
      c.hits = actFx(g, A, lt, T, oo.__anch, oo.__feet, past); } else c.hits = null; { const PS = (window.PAPER || {})[A.c]; if (PS && PS.worn && window.wornFx) window.wornFx(g, oo.__anch, K, A.c, PS.skin, A.worn ?? PS.worn); } if (c.front) c.front.tx.needsUpdate = true; }
  else if (kind === 'drawT') window[A.fn](g, Object.assign({}, A, { x: K.cw / 2, y: K.y, s: 1, t, talk }));
  else if (kind === 'draw') window[A.fn](g, Object.assign({}, A, { x: K.cw / 2, y: K.y, s: K.s * (A.ds || .62), t, talk }));
  else if (kind === 'kon') kitsune(g, Object.assign({}, A, { x: K.cw / 2, y: K.y, s: K.s, t, talk }));
  else { const L = typeof TOON !== 'undefined' && TOON[A.c], chunky = kind === 'toon' && (A.chunky ?? EP.chunky) && L && L.kind !== 'kid';
    if (!chunky) toon(g, Object.assign({}, A, { c: kind === 'mio' ? (A.toon || 'mio') : A.c, x: K.cw / 2, y: K.y, s: K.s, t, talk }));   // A.toon: another kid host on Mio's card (e.g. 'zib')
    else { const tg = fcv('chunk', K.cw, K.ch); tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, K.cw, K.ch); toon(tg, Object.assign({}, A, { x: K.cw / 2, y: K.y, s: K.s, t, talk })); chunkyWarp(g, tg.canvas, K, L.h || 1); } }
  if (A.hearts) for (let i = 0; i < 5; i++) { const q = ((T * .45 + i / 5) % 1), x = K.cw / 2 + K.px * K.s * (.14 + Math.sin(i * 2.3 + T) * .08), y = K.y - K.px * K.s * (.78 + q * .3), s2 = 18 + i % 2 * 8; g.save(); g.globalAlpha = Math.sin(q * Math.PI); g.translate(x, y); g.scale(s2 / 20, s2 / 20); g.fillStyle = '#ff4a6a'; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-20, -8, -10, -24, 0, -12); g.bezierCurveTo(10, -24, 20, -8, 0, 6); g.fill(); g.restore(); }
  if (A.headOnly && c.anch && c.anch.head) { const cut = c.anch.head[1] + c.anch.headR * 1.95; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, cut, c.K.cw, c.K.ch - cut); }
  if (A.finish !== false) finish(c, set, A);
  if (c.post) { c.post(g); c.post = null; }
  // hologram: A.holo = 1 tints the figure cyan with scanlines (its colours still show through); 'sil' makes it a solid glowing silhouette
  if (A.holo) { const sil = A.holo === 'sil', hc = A.holoCol || '#5af0ff', K2 = c.K; g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = sil ? .96 : .5; g.fillStyle = hc; g.fillRect(0, 0, K2.cw, K2.ch);
    g.globalAlpha = sil ? .3 : .22; g.fillStyle = '#04202c'; const off = Math.floor(T * 40) % 10; for (let y = off; y < K2.ch; y += 10) g.fillRect(0, y, K2.cw, 3); if (sil) { g.globalAlpha = .5; g.fillStyle = '#e8ffff'; g.fillRect(0, (T * 300) % K2.ch, K2.cw, 14); } g.restore(); }
  if (A.aura > .01) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = Math.min(1, A.aura) * .75; g.fillStyle = A.auraCol || '#ff5a3a'; g.fillRect(0, 0, c.K.cw, c.K.ch); g.restore(); }
  c.tx.needsUpdate = true; }

// drawn finish on every character card (playbook: characters read as 2.5D like the references):
//  hard cel shadow on the side away from the set's light, crisp rim light on the lit side, a heavier outer ink contour and a thin light "sticker" rim
const FIN = {}; const fcv = (k, w, h) => { const c = FIN[k] || (FIN[k] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d'); };
function silhouette(gx, src, col, dx = 0, dy = 0) { gx.globalCompositeOperation = 'source-over'; gx.clearRect(0, 0, gx.canvas.width, gx.canvas.height); gx.drawImage(src, dx, dy); gx.globalCompositeOperation = 'source-in'; gx.fillStyle = col; gx.fillRect(0, 0, gx.canvas.width, gx.canvas.height); gx.globalCompositeOperation = 'source-over'; }
// 3D props on 2D stick characters: a hat on the head anchor, a weapon in the right hand, placed in world space each frame
// (a slot given an array of prop names holds them all, fanned: Zoro's three hip swords)
function stickProps(c, A, scene, h) { const S = (window.PAPER || {})[A.c] || (window.STICK || {})[A.c] || {}, an = c.anch; c.m.updateMatrixWorld(true); c.props = c.props || {};
  const w = (p) => c.m.localToWorld(new THREE.Vector3(p[0] / c.K.cw - .5, .5 - p[1] / c.K.ch, 0)), yaw = c.m.rotation.y, unit = h / c.K.px * c.K.s, fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const want = { hat: A.hat === undefined ? S.hat : A.hat, held: A.hold, mask: A.mask === undefined ? S.mask : A.mask, hip: A.hip === undefined ? S.hip : A.hip };
  ['hat', 'held', 'mask', 'hip'].forEach(slot => { const nm = want[slot], cur = c.props[slot]; if (cur && String(cur.name) !== String(nm)) { cur.g.parent && cur.g.parent.remove(cur.g); c.props[slot] = null; }
    const mk = nm && (Array.isArray(nm) ? (host, o) => nm.forEach((n, i) => { const sub = new THREE.Group(), q = i - (nm.length - 1) / 2; (PROPS3D[n] || PROPS[n])(sub, o); sub.rotation.set(q * .12, 0, q * .1); sub.position.set(q * .02, q * -.012, q * .028); host.add(sub); }) : (PROPS3D[nm] || PROPS[nm]));; if (mk && !c.props[slot]) { const host = new THREE.Group(); mk(host, (slot === 'hat' ? S.hatOpt : slot === 'held' ? A.holdOpt : slot === 'mask' ? A.maskOpt : S.hipOpt) || {}); c.props[slot] = { name: nm, g: host }; } });
  const vis = c.m.visible, put = (g, p, k) => { g.position.copy(p); g.scale.setScalar(k); g.visible = vis; scene.add(g); };
  if (c.props.hat) { const g = c.props.hat.g, Rw = an.headR * unit, k = Rw * 1.3 / .34;
    if (S.hatBack && an.back) { if (an.side) { const face = an.flip ? -1 : 1, right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));   // in profile: hanging on the back, crown pointing backward, seen edge-on
        g.rotation.set(0, yaw, face * (Math.PI / 2 - .25), 'YXZ'); put(g, w(an.back).add(right.multiplyScalar(-face * Rw * .15)).add(fwd.clone().multiplyScalar(-.02)), k); }
      else { g.rotation.set(-Math.PI / 2 + .25, yaw, -an.tilt * .4, 'YXZ'); put(g, w(an.back).add(fwd.clone().multiplyScalar(-Rw * .55)), k); } }   // front: on the back behind the head, the brim peeking around head and shoulders
    else { g.rotation.set(-.2, yaw, -an.tilt, 'YXZ'); put(g, w(an.head), k); } }
  if (c.props.mask) { const g = c.props.mask.g, R = an.headR * unit, side = A.maskSide; if (side) { g.rotation.set(-.1, yaw + side * .9, -an.tilt + side * .35, 'YXZ'); put(g, w(an.head).add(new THREE.Vector3(side * R * .55, -R * .15, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw)), R * .85 / .16); }
    else { g.rotation.set(0, yaw, -an.tilt, 'YXZ'); put(g, w(an.face).add(fwd.clone().multiplyScalar(R * .35)), R * .95 / .16); } }
  if (c.front) { c.front.m.visible = !!(c.props.held && vis); if (c.front.m.visible) { c.front.m.position.copy(c.m.position).add(fwd.clone().multiplyScalar(.07)); c.front.m.quaternion.copy(c.m.quaternion); c.front.m.scale.copy(c.m.scale); c.front.m.material.color.copy(c.mat.color); scene.add(c.front.m); } }
  if (c.props.held) { const g = c.props.held.g, side = an.hand[0] < c.K.cw / 2 ? -1 : 1, swing = ['sword', 'slash', 'punch', 'point', 'reach', 'thrust'].includes(A.arms), th = A.holdAlong ? an.handAng + (A.holdRot || 0) : A.holdAng != null ? A.holdAng : swing ? an.handAng + side * -Math.PI / 2 + (A.holdRot || 0) * -side : -Math.PI / 2 + side * (.3 + (A.holdRot || 0)), z = Math.atan2(-Math.cos(th), -Math.sin(th));
    g.rotation.set(0, yaw + (A.propYaw ?? .55) * -side, z, 'YXZ'); put(g, w(an.hand).add(fwd.clone().multiplyScalar(.035)), h / 1.4 * (A.propS || 1)); }
  if (c.props.hip) { const g = c.props.hip.g, side = an.hip[0] < c.K.cw / 2 ? -1 : 1; g.rotation.set(0, yaw + side * .9, Math.PI + side * 1.15, 'YXZ'); put(g, w(an.hip).add(fwd.clone().multiplyScalar(-.03)), h / 1.4); } }
function finish(c, set, A) { const K = c.K, cv = c.cv, g = c.g, W = K.cw, H = K.ch, d = set.rimDir || 1, u = K.fu || 1;   // d > 0: light from the viewer's right
  const sh = fcv('sh', W, H), rm = fcv('rm', W, H), ol = fcv('ol', W, H);
  // cel shadow: silhouette minus itself shifted toward the light leaves a hard crescent on the shadow side
  silhouette(sh, cv, set.shade || 'rgba(70,40,110,.34)'); sh.globalCompositeOperation = 'destination-out'; sh.drawImage(cv, d * 34 * u, -8 * u); sh.globalCompositeOperation = 'source-over';
  // rim light: silhouette minus itself shifted away from the light, thin
  silhouette(rm, cv, set.rimCol || set.rim || 'rgba(255,230,200,.7)'); rm.globalCompositeOperation = 'destination-out'; rm.drawImage(cv, -d * 7 * u, 3 * u); rm.globalCompositeOperation = 'source-over';
  g.save(); g.globalCompositeOperation = 'source-atop'; g.drawImage(sh.canvas, 0, 0); g.globalAlpha = .85; g.drawImage(rm.canvas, 0, 0); g.restore();
  // outer contour: dilate the silhouette (ink), then a thin light sticker rim outside it, both drawn behind the figure
  ol.clearRect(0, 0, W, H); const ring = (r, col) => { const tmp = fcv('tmp', W, H); silhouette(tmp, cv, col); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ol.drawImage(tmp.canvas, Math.cos(a) * r, Math.sin(a) * r); } };
  ring(9 * u, 'rgba(255,246,228,.92)'); ring(4.5 * u, '#160c08');
  g.save(); g.globalCompositeOperation = 'destination-over'; g.drawImage(ol.canvas, 0, 0); g.restore(); }

// chunky proportions for the story cast (big head, short stubby body), done as a smooth vertical warp of the drawn figure so every pose,
// prop and side view comes along: body units u (0 at the feet, up positive) map to u' piecewise; width scales from 1.1x (body) to 1.45x (head)
const CH_U = [[0, 0], [440, 250], [690, 430], [1200, 430 + 510 * 1.45]];
const chMap = u => { for (let i = 1; i < CH_U.length; i++) if (u <= CH_U[i][0]) { const [a0, b0] = CH_U[i - 1], [a1, b1] = CH_U[i]; return b0 + (b1 - b0) * (u - a0) / (a1 - a0); } return CH_U[CH_U.length - 1][1]; };
const chSx = u => u < 620 ? 1.1 : u > 720 ? 1.45 : 1.1 + .35 * (u - 620) / 100;
function chunkyWarp(dst, src, K, Lh) { const k = K.s * Lh, cx = K.cw / 2, step = 3;
  for (let v = 0; v < K.y; v += step) { const uTop = (K.y - v) / k, uBot = (K.y - v - step) / k, yTop = K.y - chMap(uTop) * k, yBot = K.y - chMap(Math.max(0, uBot)) * k, sx = chSx((uTop + uBot) / 2);
    if (yBot < -50) continue; dst.drawImage(src, 0, v, K.cw, step, cx - K.cw * sx / 2, yTop, K.cw * sx, Math.max(1, yBot - yTop) + .6); }
  dst.drawImage(src, 0, K.y, K.cw, K.ch - K.y, 0, K.y, K.cw, K.ch - K.y); }

// ---------- 2D graphics ----------
const FONT_C = "900 76px Nunito", FONT_T = "900 84px 'Inter Display', Inter";
function wordsLayout(words, font) { O.font = font; const sp = O.measureText(' ').width; let w = 0; const L = words.map(([tx]) => { const ww = O.measureText(tx).width; const r = { tx, ww }; w += ww + sp; return r; }); return { L, w: w - sp, sp }; }
const COL = { base: '#ffffff', o: '#ffd23f', r: '#ff4a36', y: '#ffd23f' };
function caption(T) { for (const l of EP.lines) { if (T < l.t0 - .05 || T > l.t1 + .25) continue; const cap = (l.caps || []).find(c => T >= c.t0 && T < c.t1 + .2); if (!cap) continue;
    const vis = cap.words.filter(w => T >= w[2] - .04); if (!vis.length) return; const lay = wordsLayout(cap.words, FONT_C); let maxW = 900, sc = Math.min(1, maxW / lay.w); let x = 540 - lay.w * sc / 2; const y = 1210;
    O.save(); O.textBaseline = 'middle'; O.lineJoin = 'round'; cap.words.forEach((w, i) => { const r = lay.L[i]; if (T >= w[2] - .04) { const age = T - w[2], pop = 1 + Math.max(0, .12 - age * 1.2); O.save(); O.translate(x + r.ww * sc / 2, y); O.scale(sc * pop, sc * pop); O.font = FONT_C;
      O.shadowColor = 'rgba(0,0,0,.55)'; O.shadowBlur = 18; O.shadowOffsetY = 6; O.lineWidth = 16; O.strokeStyle = '#140c0a'; O.strokeText(r.tx, -r.ww / 2, 0); O.shadowColor = 'transparent'; O.fillStyle = COL[w[1]] || '#fff'; O.fillText(r.tx, -r.ww / 2, 0); O.restore(); }
      x += (r.ww + lay.sp) * sc; }); O.restore(); return; } }
function titleCard(T) { const tc = EP.title; if (!tc || T > tc.t1) return; const k = cl((T - tc.t0) / .25), out = cl((tc.t1 - T) / .25), a = Math.min(k, out); if (a <= 0) return;
  O.save(); O.globalAlpha = a; O.textAlign = 'center'; O.lineJoin = 'round'; const pop = 1 + (1 - E.o(k)) * .3;
  [[tc.text, 70, '#ffffff', 250], [tc.sub, 92, null, 350]].forEach(([s, size, col, y], i) => { O.save(); O.translate(540, y); O.scale(pop, pop); O.font = `900 ${size}px 'Inter Display', Inter`; let w = O.measureText(s).width, sc = Math.min(1, 940 / w); O.scale(sc, sc);
    O.shadowColor = 'rgba(0,0,0,.6)'; O.shadowBlur = 24; O.shadowOffsetY = 8; O.lineWidth = 18; O.strokeStyle = '#120a08'; O.strokeText(s, 0, 0); O.shadowColor = 'transparent';
    if (col) O.fillStyle = col; else { const g = O.createLinearGradient(0, -size * .7, 0, size * .2); g.addColorStop(0, '#ffb43a'); g.addColorStop(1, '#ff3a26'); O.fillStyle = g; } O.fillText(s, 0, 0); O.restore(); }); O.restore(); }
function label(text, lt) { const a = Math.min(cl(lt / .3), 1); if (a <= 0) return; O.save(); O.globalAlpha = a; O.textAlign = 'center'; O.font = "500 50px Garamond"; O.letterSpacing = '8px'; O.shadowColor = 'rgba(0,0,0,.7)'; O.shadowBlur = 16;
  O.fillStyle = '#f6e6c0'; O.fillText(text, 540, 520); O.fillStyle = 'rgba(246,230,192,.8)'; O.fillRect(540 - 120 * a, 548, 240 * a, 3); O.restore(); }
function impact(sh, lt) { const im = sh.o.impact; if (!im) return; const at = im.at || 0, age = lt - at; if (age < 0 || age > (im.d || 1.6)) return; const k = E.o(cl(age / .18)), sc = (im.s || 1.6) * (1.6 - .6 * k);
  O.save(); O.translate(540, im.y || 880); O.rotate(-.06); O.scale(sc, sc); O.textAlign = 'center'; O.textBaseline = 'middle'; O.font = "900 96px 'Inter Display', Inter"; O.lineJoin = 'round'; O.globalAlpha = cl((im.d || 1.6) - age) * 2;
  O.lineWidth = 22; O.strokeStyle = '#120a08'; O.strokeText(im.text, 0, 0); O.fillStyle = im.col || '#ff3a26'; O.fillText(im.text, 0, 0); O.restore(); }
// sword arcs: o.slashes = [[t0, cx, cy, r, a0, a1, col], ...] in screen pixels; a white-hot crescent that sweeps a0 -> a1 then fades
function slashes(sh, lt) { (sh.o.slashes || []).forEach(([t0, cx, cy, r, a0, a1, col]) => { const age = lt - t0; if (age < 0 || age > .42) return; const k = E.o(cl(age / .11)), fade = 1 - cl((age - .1) / .32), aH = a0 + (a1 - a0) * k, aT = a0 + (a1 - a0) * Math.max(0, k - .75 - (1 - fade) * .25), n = 28, w = r * .16;
  O.save(); O.globalAlpha = fade; O.shadowColor = col || '#9ad8ff'; O.shadowBlur = 40; O.beginPath();
  for (let i = 0; i <= n; i++) { const a = aT + (aH - aT) * i / n; O.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  for (let i = n; i >= 0; i--) { const u = i / n, a = aT + (aH - aT) * u; const rr = r - w * Math.pow(u, .7) * (1 - .3 * u); O.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  O.closePath(); O.fillStyle = col || '#bfe8ff'; O.fill(); O.shadowBlur = 0; O.globalAlpha = fade * .95; O.lineWidth = 5; O.strokeStyle = '#ffffff'; O.beginPath(); for (let i = 0; i <= n; i++) { const a = aT + (aH - aT) * i / n; O.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)); } O.stroke(); O.restore(); }); }

// fight hits (from the reference at 20 fps): o.hits = [[t, pos, scale, col], ...]; pos = [px, py] on screen or [x, y, z] in the world.
// 0-.07 s impact frame (inverted colours, done in frame()), then a jagged starburst, two expanding rings, radial lines and debris flying out
const HITPOS = (p) => { if (p.length === 2) return p; const v = new THREE.Vector3(p[0], p[1], p[2]).project(cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; };
function hitFx(sh, lt) { (sh.o.hits || []).forEach(([t0, pos, sc = 1, col = '#ffe14a']) => { const a = lt - t0; if (a < 0 || a > .7) return; const [cx, cy] = HITPOS(pos), r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(Math.round(t0 * 1000) + 11);
  O.save(); O.translate(cx, cy); O.scale(sc, sc);
  // rings
  [0, .07].forEach((d, i) => { const k = cl((a - d) / .45); if (k <= 0 || k >= 1) return; O.globalAlpha = 1 - k; O.lineWidth = 14 * (1 - k) + 2; O.strokeStyle = i ? col : '#ffffff'; O.beginPath(); O.ellipse(0, 0, 60 + 360 * E.o(k), (60 + 360 * E.o(k)) * .62, -.2, 0, 7); O.stroke(); });
  // radial lines
  if (a < .28) { O.globalAlpha = 1 - a / .28; O.strokeStyle = '#ffffff'; O.lineCap = 'round'; for (let i = 0; i < 16; i++) { const an = r() * 6.283, d0 = 90 + a * 600 + r() * 60, d1 = d0 + 120 + r() * 220; O.lineWidth = 3 + r() * 7; O.beginPath(); O.moveTo(Math.cos(an) * d0, Math.sin(an) * d0); O.lineTo(Math.cos(an) * d1, Math.sin(an) * d1); O.stroke(); } }
  // starburst
  if (a < .34) { const k = a < .05 ? a / .05 : 1 - (a - .05) / .29, R0 = 150 * (.6 + .6 * Math.min(1, a / .05)) ; O.globalAlpha = Math.min(1, k * 1.4); O.rotate(t0 * 3); O.beginPath(); for (let i = 0; i < 24; i++) { const rr = i % 2 ? R0 * (.34 + r() * .12) : R0 * (.8 + r() * .5), an = i / 24 * 6.283; O.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } O.closePath();
    O.fillStyle = col; O.fill(); O.lineWidth = 8; O.strokeStyle = '#ffffff'; O.stroke(); O.beginPath(); O.arc(0, 0, R0 * .3, 0, 7); O.fillStyle = '#ffffff'; O.fill(); O.rotate(-t0 * 3); }
  // debris
  O.globalAlpha = 1 - cl((a - .35) / .35); for (let i = 0; i < 10; i++) { const an = r() * 6.283, sp = 500 + r() * 700, x = Math.cos(an) * sp * a, y = Math.sin(an) * sp * a + 900 * a * a, s2 = 8 + r() * 14; O.save(); O.translate(x, y); O.rotate(a * 12 + i); O.fillStyle = i % 3 ? '#f4efe6' : col; O.strokeStyle = '#1a1010'; O.lineWidth = 3; O.beginPath(); O.moveTo(-s2, -s2 * .6); O.lineTo(s2, -s2 * .3); O.lineTo(s2 * .4, s2); O.closePath(); O.fill(); O.stroke(); O.restore(); }
  O.restore(); }); }

// streaks: o.streaks = [[t0, x0, y0, x1, y1, width, col], ...] screen px; a tapered stroke whose head races x0 -> x1 in .08 s, then fades (a fist or needle passing)
function streakFx(sh, lt) { (sh.o.streaks || []).forEach(([t0, x0, y0, x1, y1, w = 30, col = '#ffffff']) => { const a = lt - t0; if (a < 0 || a > .45) return; const k = E.o(cl(a / .08)), fade = 1 - cl((a - .08) / .37), hx = x0 + (x1 - x0) * k, hy = y0 + (y1 - y0) * k, tx = x0 + (x1 - x0) * Math.max(0, k - .9 + (1 - fade)), ty = y0 + (y1 - y0) * Math.max(0, k - .9 + (1 - fade));
  const dx = hx - tx, dy = hy - ty, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; O.save(); O.globalAlpha = fade; O.beginPath(); O.moveTo(tx, ty); O.lineTo(hx + nx * w / 2, hy + ny * w / 2); O.lineTo(hx + dx / L * w * .6, hy + dy / L * w * .6); O.lineTo(hx - nx * w / 2, hy - ny * w / 2); O.closePath(); O.fillStyle = col; O.fill(); O.lineWidth = 3; O.strokeStyle = 'rgba(20,10,10,.6)'; O.stroke(); O.restore(); }); }

// a beam of light from above (God Usopp): o.beam = {k, x}
function beamFx(b) { if (!b || !(b.k > .01)) return; const x = b.x ?? 540, w = b.w ?? 420; O.save(); O.globalCompositeOperation = 'lighter'; const g = O.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,248,210,${.55 * b.k})`); g.addColorStop(.8, `rgba(255,240,190,${.22 * b.k})`); g.addColorStop(1, 'rgba(255,240,190,0)');
  O.fillStyle = g; O.beginPath(); O.moveTo(x - w * .35, 0); O.lineTo(x + w * .35, 0); O.lineTo(x + w, H); O.lineTo(x - w, H); O.fill(); for (let i = 0; i < 30; i++) { const yy = (i * 97 + performance.now() * 0) % H, xx = x + Math.sin(i * 7.3) * w * .6 * (yy / H); O.fillStyle = `rgba(255,255,230,${.6 * b.k})`; O.beginPath(); O.arc(xx, (yy + (b.t || 0) * 60 * (1 + i % 3)) % H, 3 + i % 3, 0, 7); O.fill(); } O.restore(); }
// a wanted poster framed around the shot: o.poster = {k, name, from, to, flip}; the 3D scene shows through the photo window
function posterFx(p) { if (!p || !(p.k > .01)) return; const k = E.o(Math.min(1, p.k)), pw = 860, ph = 1250, px = 540 - pw / 2, py = 960 - ph / 2 + (1 - k) * 600; O.save(); O.globalAlpha = Math.min(1, p.k * 1.5);
  O.fillStyle = '#f2e2b8'; O.beginPath(); O.rect(0, 0, W, H); O.rect(px + 90, py + 250, pw - 180, 640); O.fill('evenodd');
  O.strokeStyle = '#5a3a1a'; O.lineWidth = 8; O.strokeRect(px + 90, py + 250, pw - 180, 640); O.fillStyle = 'rgba(120,80,30,.18)'; for (let i = 0; i < 40; i++) { O.beginPath(); O.arc((i * 211) % W, (i * 389) % H, 30 + (i % 5) * 20, 0, 7); O.fill(); }
  O.textAlign = 'center'; O.fillStyle = '#3a2410'; O.font = "900 190px 'Inter Display', Inter"; O.fillText('WANTED', 540, py + 210); O.font = "800 44px 'Inter Display', Inter"; O.fillText('DEAD OR ALIVE', 540, py + 950);
  O.font = "900 96px 'Inter Display', Inter"; O.fillText(p.name || '', 540, py + 1060); const sw = p.flip ?? 0; O.font = "900 84px 'Inter Display', Inter";
  if (sw < 1) { O.globalAlpha = Math.min(1, p.k * 1.5) * (1 - sw); O.fillText('฿ ' + (p.from || ''), 540, py + 1160); }
  if (sw > 0) { O.globalAlpha = Math.min(1, p.k * 1.5) * sw; O.save(); O.translate(540, py + 1160); O.scale(1 + (1 - sw) * .6, 1 + (1 - sw) * .6); O.fillStyle = '#b81a1a'; O.fillText('฿ ' + (p.to || ''), 0, 0); O.restore(); }
  O.restore(); }
// speed lines toward a point (flight, impacts): o.speed = {k, cx, cy}
function speedLines(sp, T) { if (!sp || !(sp.k > .01)) return; O.save(); O.globalAlpha = sp.k; O.strokeStyle = 'rgba(255,255,255,.55)'; const r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(Math.floor(T * 24) + 7);
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, d0 = 520 + r() * 300, d1 = d0 + 300 + r() * 500; O.lineWidth = 2 + r() * 5; O.beginPath(); O.moveTo((sp.cx ?? 540) + Math.cos(a) * d0, (sp.cy ?? 960) + Math.sin(a) * d0); O.lineTo((sp.cx ?? 540) + Math.cos(a) * d1, (sp.cy ?? 960) + Math.sin(a) * d1); O.stroke(); } O.restore(); }
function vignette() { const g = O.createRadialGradient(540, 960, 600, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,4,2,.42)'); O.fillStyle = g; O.fillRect(0, 0, W, H); }
// explainer map: the chase route from the inn to the river to Dojo-ji, drawn on an aged map
function mapOverlay(k, T) { O.save(); O.fillStyle = 'rgba(10,6,4,.55)'; O.fillRect(0, 0, W, H); O.translate(540, 980); O.rotate(-.03); const w = 900, h = 1180;
  const pg = O.createLinearGradient(0, -h / 2, 0, h / 2); pg.addColorStop(0, '#f2e2bc'); pg.addColorStop(1, '#dcc496'); O.fillStyle = pg; O.shadowColor = 'rgba(0,0,0,.6)'; O.shadowBlur = 40; O.fillRect(-w / 2, -h / 2, w, h); O.shadowColor = 'transparent';
  O.strokeStyle = '#8a6a3a'; O.lineWidth = 6; O.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
  O.fillStyle = '#9ec4d8'; O.beginPath(); O.moveTo(-w / 2 + 26, -h / 2 + 26); O.lineTo(-w / 2 + 26, h / 2 - 26); O.lineTo(-210, h / 2 - 26); O.bezierCurveTo(-260, 300, -180, 160, -260, 40); O.bezierCurveTo(-330, -120, -220, -300, -300, -h / 2 + 26); O.closePath(); O.fill();
  O.fillStyle = 'rgba(120,90,50,.7)'; for (let i = 0; i < 16; i++) { const x = -60 + (i % 4) * 110 + (i % 2) * 40, y = -470 + Math.floor(i / 4) * 230; O.beginPath(); O.moveTo(x - 46, y + 30); O.lineTo(x, y - 34); O.lineTo(x + 46, y + 30); O.closePath(); O.fill(); }
  O.strokeStyle = '#5a9ac0'; O.lineWidth = 16; O.lineCap = 'round'; O.beginPath(); O.moveTo(380, 120); O.bezierCurveTo(220, 160, 80, 60, -40, 140); O.bezierCurveTo(-140, 200, -200, 200, -250, 230); O.stroke();
  const P = { inn: [-170, -380], river: [-20, 130], temple: [160, 360], kumano: [300, -470] };
  const anchin = [P.inn, [80, -420], P.kumano, [320, -100], [120, 40], P.river, [140, 260], P.temple], kiyo = [P.inn, [-120, -160], [-60, 0], P.river, [100, 250], P.temple];
  const path = (pts, prog, col, dash, wid) => { O.save(); O.strokeStyle = col; O.lineWidth = wid; O.setLineDash(dash); O.beginPath(); let total = 0; const segs = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); total += d; }
    let left = total * prog; O.moveTo(...pts[0]); let end = pts[0]; for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / segs[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; O.lineTo(...end); left -= segs[i - 1]; } O.stroke(); O.restore(); return end; };
  const ea = path(anchin, cl(k * 1.15), '#4a4a5a', [18, 14], 8), ek = path(kiyo, cl(k * 1.15 - .25), '#e0322a', [], 12);
  O.fillStyle = '#4a4a5a'; O.beginPath(); O.arc(...ea, 18, 0, 7); O.fill(); if (k > .22) { O.fillStyle = '#e0322a'; O.beginPath(); O.arc(...ek, 20 + Math.sin(T * 12) * 3, 0, 7); O.fill(); }
  O.font = "800 38px Nunito"; O.textAlign = 'center'; [['THE INN', P.inn], ['HIDAKA RIVER', [P.river[0] + 40, P.river[1] - 40]], ['DŌJŌ-JI', P.temple], ['KUMANO', P.kumano]].forEach(([s, p]) => { O.fillStyle = '#3a2614'; O.beginPath(); O.arc(p[0], p[1], 12, 0, 7); O.fill(); O.fillText(s, p[0], p[1] - 30); });
  O.font = "900 30px Nunito"; O.fillStyle = '#e0322a'; O.fillText('KIYOHIME', -300, 520); O.fillStyle = '#4a4a5a'; O.fillText('ANCHIN', 300, 520); O.restore(); }
// macro: her hand at the water, scales spreading from the wrist to the fingertips
function scalesOverlay(k, T) { O.save(); const g = O.createRadialGradient(540, 1150, 100, 540, 1150, 900); g.addColorStop(0, 'rgba(10,20,40,0)'); g.addColorStop(1, 'rgba(4,8,20,.7)'); O.fillStyle = g; O.fillRect(0, 0, W, H);
  O.translate(560 + Math.sin(T * 1.7) * 14, 1500 + Math.sin(T * 1.1) * 18); O.rotate(-.18 + Math.sin(T * .9) * .05); O.scale(1 + Math.sin(T * .6) * .04, 1 + Math.sin(T * .6) * .04); const hand = new Path2D('M-170 520 C-190 300 -200 120 -150 -40 C-130 -120 -150 -260 -120 -330 C-100 -370 -60 -360 -60 -300 L-50 -120 C-40 -300 -30 -420 0 -440 C40 -450 50 -400 40 -300 L30 -120 C50 -330 80 -420 120 -400 C150 -390 140 -320 120 -230 L95 -100 C120 -240 160 -290 190 -270 C220 -250 200 -180 180 -110 C150 0 140 80 170 200 C180 320 170 430 150 520 Z');
  O.fillStyle = '#f6e2d0'; O.fill(hand); O.save(); O.clip(hand); const front = 520 - k * 1050; for (let row = 0; row < 40; row++) for (let col = 0; col < 12; col++) { const x = -200 + col * 36 + (row % 2) * 18, y = 520 - row * 26; if (y < front) continue;
    const age = cl((y - front) / 120); const gr = O.createLinearGradient(x, y - 18, x, y + 10); gr.addColorStop(0, '#d8f6e4'); gr.addColorStop(1, '#4aa07c'); O.globalAlpha = age; O.fillStyle = gr; O.beginPath(); O.arc(x, y, 19, Math.PI, 0); O.fill(); O.strokeStyle = '#1e4a38'; O.lineWidth = 3; O.stroke(); }
  O.globalAlpha = 1; const gl = O.createLinearGradient(0, front - 60, 0, front + 40); gl.addColorStop(0, 'rgba(160,255,210,0)'); gl.addColorStop(.5, 'rgba(160,255,210,.55)'); gl.addColorStop(1, 'rgba(160,255,210,0)'); O.fillStyle = gl; O.fillRect(-260, front - 60, 520, 100); O.restore();
  O.save(); O.clip(hand); const sy = 520 - ((T * 420) % 1300); const sg = O.createLinearGradient(0, sy - 90, 0, sy + 90); sg.addColorStop(0, 'rgba(200,255,230,0)'); sg.addColorStop(.5, 'rgba(220,255,240,.5)'); sg.addColorStop(1, 'rgba(200,255,230,0)'); O.fillStyle = sg; O.fillRect(-260, sy - 90, 520, 180); O.restore();   
  O.lineWidth = 7; O.strokeStyle = '#2a1810'; O.stroke(hand); O.restore(); }
// explainer: time under the sea vs time on land ('days'), or the shrine's dates as a timeline ('timeline')
function yearsOverlay(k, T, mode) { O.save(); O.fillStyle = `rgba(6,14,30,${.62 * cl(k * 6)})`; O.fillRect(0, 0, W, H); const br = 1 + .025 * Math.sin(T * 2.1); O.translate(540 + Math.sin(T * 1.3) * 10, 960 + Math.sin(T * 1.7) * 12); O.rotate(Math.sin(T * .9) * .012); O.scale(br, br); O.translate(-540, -960);   // never still
  for (let i = 0; i < 26; i++) { const q = ((T * .18 + i / 26) % 1), x = 120 + ((i * 397) % 840), y = 1800 - q * 1700; O.globalAlpha = .35 * Math.sin(q * Math.PI); O.fillStyle = mode === 'timeline' ? '#ffd23f' : '#bff4ff'; O.beginPath(); O.arc(x + Math.sin(T * 2 + i) * 14, y, 5 + (i % 3) * 3, 0, 7); O.fill(); } O.globalAlpha = 1; O.textAlign = 'center'; O.textBaseline = 'middle'; O.lineJoin = 'round';
  const txt = (s, x, y, size, col, a = 1) => { O.globalAlpha = a; O.font = `900 ${size}px Nunito`; O.lineWidth = size * .2; O.strokeStyle = '#120a08'; O.strokeText(s, x, y); O.fillStyle = col; O.fillText(s, x, y); O.globalAlpha = 1; };
  const panel = (y0, y1, c0, c1) => { const g = O.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); O.fillStyle = g; O.beginPath(); O.roundRect(90, y0, 900, y1 - y0, 40); O.fill(); O.lineWidth = 8; O.strokeStyle = '#120a08'; O.stroke(); };
  if (mode === 'timeline') { const a = cl(k * 3), b = E.io(cl((k - .25) / .55)); panel(380, 1000, '#f6e6c4', '#e0c896'); O.globalAlpha = a; O.lineWidth = 14; O.strokeStyle = '#3a2614'; O.beginPath(); O.moveTo(190, 700); O.lineTo(890, 700); O.stroke();
    O.strokeStyle = '#e0322a'; O.lineWidth = 18; O.beginPath(); O.moveTo(190, 700); O.lineTo(190 + 700 * b, 700); O.stroke(); [[190, '478', 'LEFT'], [890, '825', 'CAME HOME']].forEach(([x, yr, lab], i) => { if (i && b < .98) return; O.fillStyle = '#3a2614'; O.beginPath(); O.arc(x, 700, 22, 0, 7); O.fill(); txt(yr, x, 590, 92, '#ffd23f'); txt(lab, x, 800, 44, '#ffffff'); });
    O.font = "900 40px Nunito"; txt('TANGO, JAPAN', 540, 450, 44, '#ffffff', a); txt(Math.round(347 * b) + ' YEARS', 540, 900, 96 * (1 + Math.max(0, .15 - (k - .8) * .8)), '#e0322a', cl((k - .3) * 4)); O.restore(); return; }
  // days vs years
  const a1 = cl(k * 4); panel(300, 720, '#2a8ab8', '#145a7a'); txt('UNDER THE SEA', 540, 380, 52, '#ffffff', a1);
  for (let i = 0; i < 3; i++) { const on = cl((k - .08 - i * .1) * 8), x = 360 + i * 180; O.globalAlpha = on; O.fillStyle = '#ffd23f'; O.beginPath(); O.arc(x, 520, 46 * (.6 + .4 * on), 0, 7); O.fill(); O.lineWidth = 7; O.strokeStyle = '#120a08'; O.stroke();
    for (let r = 0; r < 8; r++) { const an = r / 8 * Math.PI * 2 + T; O.beginPath(); O.moveTo(x + Math.cos(an) * 58, 520 + Math.sin(an) * 58); O.lineTo(x + Math.cos(an) * 74, 520 + Math.sin(an) * 74); O.lineWidth = 8; O.strokeStyle = '#ffd23f'; O.stroke(); } O.globalAlpha = 1; }
  txt(Math.min(3, Math.floor(cl((k - .05) / .35) * 3.99)) + ' DAYS', 540, 650, 72, '#ffd23f', a1);
  const a2 = cl((k - .45) * 5), yrs = Math.round(300 * E.i(cl((k - .5) / .42))); panel(1330, 1760, '#e8a868', '#b8683a'); txt('UP ON LAND', 540, 1410, 52, '#ffffff', a2);
  txt(String(yrs), 540, 1560, 170 * (1 + (yrs === 300 ? Math.max(0, .2 - (k - .92) * 2) : 0)), yrs === 300 ? '#e0322a' : '#ffffff', a2); txt('YEARS', 540, 1690, 56, '#ffffff', a2); O.restore(); }
// the Moko Shurai Ekotoba: a scroll unrolls to show a mounted samurai and the Mongol bomb bursting (drawn in the scroll's own flat ink style)
function scrollOverlay(k, T) { O.save(); O.fillStyle = `rgba(10,6,4,${.6 * cl(k * 5)})`; O.fillRect(0, 0, W, H); const u = E.o(cl(k * 1.6)), w = 960 * u, x0 = 540 - w / 2, y0 = 420, h = 640;
  for (let i = 0; i < 26; i++) { const q = ((T * .2 + i / 26) % 1), x = 100 + ((i * 397) % 880), y = 1800 - q * 1700; O.globalAlpha = .4 * Math.sin(q * Math.PI); O.fillStyle = '#ffd23f'; O.beginPath(); O.arc(x + Math.sin(T * 2 + i) * 16, y, 4 + (i % 3) * 3, 0, 7); O.fill(); } O.globalAlpha = 1;
  { const z = 1 + .035 * Math.sin(T * .9); O.translate(540, 760); O.scale(z, z); O.rotate(Math.sin(T * .8) * .015); O.translate(-540, -760); }
  O.translate(Math.sin(T * 1.2) * 12, Math.sin(T * 1.6) * 12); O.fillStyle = '#efe0bc'; O.fillRect(x0, y0, w, h); O.save(); O.beginPath(); O.rect(x0, y0, w, h); O.clip();
  O.strokeStyle = 'rgba(120,90,50,.25)'; O.lineWidth = 2; for (let i = 0; i < 30; i++) { O.beginPath(); O.moveTo(x0, y0 + i * 22); O.lineTo(x0 + w, y0 + i * 22 + 6); O.stroke(); }
  const ink = '#2a1a10', cx = 540; O.lineWidth = 6; O.strokeStyle = ink; O.lineJoin = 'round';
  // horse and rider (left), arrows, and the bomb bursting (right)
  O.fillStyle = '#c8a070'; O.beginPath(); O.ellipse(cx - 200, y0 + 430, 130, 60, 0, 0, 7); O.fill(); O.stroke(); [[-290, 0], [-240, 10], [-150, 10], [-110, 0]].forEach(([dx]) => { O.beginPath(); O.moveTo(cx + dx, y0 + 470); O.lineTo(cx + dx - 10, y0 + 580); O.stroke(); });
  O.beginPath(); O.moveTo(cx - 90, y0 + 400); O.quadraticCurveTo(cx - 40, y0 + 330, cx - 20, y0 + 360); O.lineTo(cx - 70, y0 + 430); O.stroke(); O.fillStyle = '#c8342a'; O.beginPath(); O.moveTo(cx - 250, y0 + 380); O.lineTo(cx - 170, y0 + 380); O.lineTo(cx - 180, y0 + 260); O.lineTo(cx - 240, y0 + 260); O.closePath(); O.fill(); O.stroke();
  O.fillStyle = '#f2d8b0'; O.beginPath(); O.arc(cx - 210, y0 + 230, 34, 0, 7); O.fill(); O.stroke(); O.fillStyle = '#1a1618'; O.beginPath(); O.arc(cx - 210, y0 + 216, 38, Math.PI, 0); O.fill(); O.stroke();
  const pulse = 1 + .08 * Math.sin(T * 9); O.save(); O.translate(cx + 210, y0 + 300); O.scale(pulse, pulse); O.fillStyle = '#e0542a'; O.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 60 : 130, a = i / 16 * Math.PI * 2; O.lineTo(Math.cos(a) * r, Math.sin(a) * r); } O.closePath(); O.fill(); O.stroke();
  O.fillStyle = '#ffd23f'; O.beginPath(); O.arc(0, 0, 46, 0, 7); O.fill(); O.fillStyle = '#1a1618'; O.beginPath(); O.arc(0, 0, 20, 0, 7); O.fill(); O.restore();
  for (let i = 0; i < 5; i++) { O.beginPath(); O.moveTo(cx - 60 + i * 30, y0 + 120 + i * 20); O.lineTo(cx + 120 + i * 20, y0 + 220 + i * 14); O.stroke(); }
  O.restore(); [x0, x0 + w].forEach(x => { O.fillStyle = '#6a3a1e'; O.fillRect(x - 14, y0 - 30, 28, h + 60); O.strokeStyle = ink; O.lineWidth = 5; O.strokeRect(x - 14, y0 - 30, 28, h + 60); });
  O.textAlign = 'center'; O.font = '900 46px Nunito'; O.lineWidth = 10; O.strokeStyle = '#120a08'; O.globalAlpha = cl((k - .45) * 4); O.strokeText('MŌKO SHŪRAI EKOTOBA', 540, y0 - 110); O.fillStyle = '#ffd23f'; O.fillText('MŌKO SHŪRAI EKOTOBA', 540, y0 - 110);
  O.font = '800 36px Nunito'; O.strokeText('c. 1293 · still survives', 540, y0 - 58); O.fillStyle = '#fff'; O.fillText('c. 1293 · still survives', 540, y0 - 58); O.restore(); }
function endCard(T) { const ec = EP.endCard; if (!ec || T < ec.t0) return; const k = E.o(cl((T - ec.t0) / .3)); O.save(); O.globalAlpha = k; O.textAlign = 'center'; O.font = "900 54px Nunito"; O.lineJoin = 'round'; O.lineWidth = 12; O.strokeStyle = '#120a08';
  O.strokeText(ec.text, 540, 1500); O.fillStyle = '#fff'; O.fillText(ec.text, 540, 1500); const bw = 420, bh = 96, y = 1560; O.translate(540, y + bh / 2); O.scale(.8 + .2 * k, .8 + .2 * k); O.fillStyle = '#e0322a'; O.beginPath(); O.roundRect(-bw / 2, -bh / 2, bw, bh, 26); O.fill();
  O.lineWidth = 6; O.strokeStyle = '#fff'; O.stroke(); O.fillStyle = '#fff'; O.font = "900 50px Nunito"; O.fillText('FOLLOW  🔔', 0, 18); O.restore(); }

// ---------- per frame ----------
const v3 = a => new THREE.Vector3(a[0], a[1], a[2]); const serp = {};
const FH = []; function frame(T) { FH.length = 0; const sh = EP.shots.find(s => T >= s.t0 && T < s.t1) || EP.shots[EP.shots.length - 1], lt = T - sh.t0, o = sh.o, set = getSet(o.set), scene = set.scene; window.__T = T; set.update && set.update(T, sh, lt);
  // camera
  const C = sh.cam3 || { p: [[0, 1.6, 8], [0, 1.6, 7]], l: [[0, 1, 0], [0, 1, 0]] }, dur = sh.t1 - sh.t0, kk = (E[C.e || 'io'])(cl(lt / dur)); const pts = (arr0) => { const arr = arr0.map(q => q.map(x => av(x, lt))); if (arr.length === 2) return v3(arr[0]).lerp(v3(arr[1]), kk); const f = kk * (arr.length - 1), i = Math.min(Math.floor(f), arr.length - 2); return v3(arr[i]).lerp(v3(arr[i + 1]), f - i); };
  const p = pts(C.p), l = pts(C.l);
  // follow camera: cam3.follow = actor key; the camera and its target travel with that actor's mocap ground travel (followK < 1 lags behind it)
  if (C.follow) { const fa = (o.actors || []).find(a => a.k === C.follow); if (fa && fa.mo) { const B = avAll(fa, lt), b0 = B.p.slice(); moApply(B, fa.mo, lt, null); const k = C.followK ?? 1, dx = (B.p[0] - b0[0]) * k, dz = (B.p[2] - b0[2]) * k; p.x += dx; p.z += dz; l.x += dx; l.z += dz; } }
  const hand = C.hand ?? .03; p.x += Math.sin(T * 1.7) * hand; p.y += Math.sin(T * 2.3 + 1) * hand * .7;
  let shake = 0; [...(sh.kicks || []), ...(o.hits || []).map(h => h[0])].forEach(k => { const a = lt - k; if (a >= 0 && a < .4) shake = Math.max(shake, (1 - a / .4) * .12); }); p.x += (Math.random() - .5) * shake; p.y += (Math.random() - .5) * shake;
  let whip = 0; if (sh.tr === 'whip' && lt < .22) whip = 1 - lt / .22; cam.position.copy(p); cam.lookAt(l); if (whip) cam.rotateY(whip * .35);
  const CF = camFx(sh, lt, dur); if (CF.rot) cam.rotateY(CF.rot);
  if (PORTAL && PORTAL.A === sh && PORTAL.tr === 'portal') { const tg = portalAt(sh, lt), e = PORTAL.e; cam.position.lerp(tg, (PORTAL.p.push ?? .55) * e); cam.lookAt(l.clone().lerp(tg, Math.min(1, e * 2.5))); }   // portal: push into the object
  cam.fov = av(C.fov ?? 42, lt) * CF.f * (PORTAL && PORTAL.A === sh && PORTAL.tr === 'portal' ? 1 - .25 * PORTAL.e : 1); if (SPIN) cam.rotateZ(SPIN * Math.PI * .9); cam.updateProjectionMatrix();
  // characters
  const live = new Set(), live3 = new Set(); (o.actors || []).forEach((a00, ai) => { const a0 = expandActs(a00), A = avAll(a0, lt); if (a0.mo) moApply(A, a0.mo, lt, cam.position); if (set.block && A.p && !A.noBlock && A.p[1] < .3) { const q = [A.p[0], A.p[1], A.p[2]]; set.block.forEach(([bx, bz, br]) => { const dx = q[0] - bx, dz = q[2] - bz, d = Math.hypot(dx, dz); if (d < br) { const k = br / (d || 1e-3); q[0] = bx + dx * k; q[2] = bz + (d ? dz * k : br); } }); A.p = q; } if (A.poses && (A.snap || EP.hostSnap)) hostKeys(A, lt); else if (A.poses) { const P = A.poses; let i = 0; while (i < P.length - 1 && lt >= P[i + 1][0]) i++; const nx = P[i + 1]; A.arms = P[i][1]; A.hands = null; if (nx && lt > nx[0] - .35) { A.arms2 = nx[1]; A.mix = (lt - (nx[0] - .35)) / .35; } else { A.arms2 = null; A.mix = null; } } if (A.ek || A.ak) hostKeys(A, lt, 1); A.__lt = lt; if (EP.lively !== false && A.lively == null && !a0.mo) A.lively = 1; if ((A.walk || A.run) && Array.isArray(a0.p) && a0.p.some(v => v && typeof v === 'object')) { let d = 0, q = a0.p.map(v => av(v, 0)); for (let u = 1 / 30; u <= lt + 1e-6; u += 1 / 30) { const r = a0.p.map(v => av(v, u)); d += Math.hypot(r[0] - q[0], r[2] - q[2]); q = r; } A.__dist = d; } if (A.lean == null) A.lean = a0.mo ? 0 : .014 * Math.sin(T * .9 + ai * 1.7); if (A.tilt == null) A.tilt = .025 * Math.sin(T * .6 + ai * 2.1); if (A.type === 'hero') { const ch = heroActor(A.k || A.c, A.c); liveH.add(ch); ch.root.scale.setScalar(A.h || 2); ch.root.position.set(A.p[0], A.p[1], A.p[2]);
      let fy = A.face; if (typeof fy === 'string' && fy !== 'cam') { const B = (o.actors || []).find(b => b.k === fy); fy = B ? avAll(B, lt).p : null; } if (Array.isArray(fy)) fy = Math.atan2(fy[0] - A.p[0], (fy.length > 2 ? fy[2] : fy[1]) - A.p[2]);
      ch.root.rotation.set(0, A.ry != null ? A.ry : typeof fy === 'number' ? fy : Math.atan2(cam.position.x - A.p[0], cam.position.z - A.p[2]) + (A.turn || 0), A.roll || 0);
      const talk = A.mute ? 0 : A.chatter ? A.chatter * Math.max(0, Math.sin(T * 8.3 + (A.ph || 0) * 3)) : voice(A.who || A.c, T); ch.update(A, T, talk); ch.root.visible = A.alpha == null || A.alpha > .02; scene.add(ch.root); return; }
    if (A.type === 'c3d') { const ch = chibiActor(A.k || A.c, A.c); live3.add(ch); ch.root.scale.setScalar((A.h || 1.3) / 1.3); ch.root.position.set(A.p[0], A.p[1], A.p[2]);
      ch.root.rotation.y = A.ry != null ? A.ry : Math.atan2(cam.position.x - A.p[0], cam.position.z - A.p[2]) + (A.turn || 0);
      const talk = A.mute ? 0 : A.chatter ? A.chatter * Math.max(0, Math.sin(T * 8.3 + (A.ph || 0) * 3)) : voice(A.who || A.c, T); ch.update(A, T, talk); ch.root.visible = A.alpha == null || A.alpha > .02; scene.add(ch.root); return; }
    const A_ = A, kind = A.type === 'paper' ? (A.wide ? 'paperW' : 'paper') : A.type === 'stick' ? 'stick' : A.type === 'mio' ? 'mio' : A.type === 'kon' ? 'kon' : A.type === 'draw' ? (A.tall ? 'drawT' : 'draw') : A.wide ? 'toonW' : 'toon', c = card(A.k || (kind + (A.c || '')), kind); live.add(c);
    if (kind.startsWith('paper') && (A.skel || window.SKEL3D)) { const az = Math.atan2(cam.position.x - A.p[0], cam.position.z - A.p[2]); let fy = A.face;
      if (typeof fy === 'string' && fy !== 'cam') { const B = (o.actors || []).find(b => b.k === fy); fy = B ? avAll(B, lt).p : null; } if (Array.isArray(fy)) fy = Math.atan2(fy[0] - A.p[0], (fy.length > 2 ? fy[2] : fy[1]) - A.p[2]);
      A.__view = typeof fy === 'number' ? Math.atan2(Math.sin(fy - az), Math.cos(fy - az)) : 0; }
    drawCard(c, A, kind, T, set, a0); const h = A.h || (kind === 'mio' ? 1.15 : kind === 'kon' ? .75 : 1.65), ph = h * c.K.ch / c.K.px, pw = ph * c.K.cw / c.K.ch;
    { const dz = Math.max(.1, cam.position.distanceTo(c.m.position)), spx = ph / (2 * dz * Math.tan(cam.fov * Math.PI / 360)) * H / c.K.ch, mf = spx > .5 ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; if (c.tx.minFilter !== mf) { c.tx.minFilter = mf; c.tx.needsUpdate = true; } } c.m.scale.set(pw, ph, 1); c.m.position.set(A.p[0], A.p[1] + ph / 2 - h * (c.K.ch - c.K.y) / c.K.px, A.p[2]); c.m.rotation.order = 'YXZ'; c.m.rotation.set(0, Math.atan2(cam.position.x - A.p[0], cam.position.z - A.p[2]), A.roll || 0);
    if (c.hits && c.hits.length) { c.m.updateMatrixWorld(true); const hp = h / c.K.px; c.hits.forEach(([t0, q, sz, col]) => { const wp = new THREE.Vector3(q[0] / c.K.cw - .5, .5 - q[1] / c.K.ch, 0).applyMatrix4(c.m.matrixWorld), top = wp.clone(); top.y += h; const a2 = wp.clone().project(cam), b2 = top.project(cam), px = Math.abs(a2.y - b2.y) * H / 2; FH.push([t0, [wp.x, wp.y, wp.z], sz * Math.max(.45, Math.min(2.6, px / 560)), col || '#ffe14a']); }); void hp; }
    c.mat.color.set(A.holo ? 0xffffff : (set.tint || 0xffffff)); c.m.castShadow = !A.holo; if (A.holo && A.alpha == null) { const fl = .72 + .1 * Math.sin(T * 13 + (A.ph || 0) * 5) + (Math.sin(T * 3.1 + (A.ph || 0)) > .97 ? -.3 : 0); c.mat.opacity = fl; c.m.visible = true; } else if (A.alpha != null) { c.mat.opacity = A.alpha; c.m.visible = A.alpha > .02; } else { c.mat.opacity = 1; c.m.visible = true; }
    if (kind === 'stick' || kind.startsWith('paper')) stickProps(c, A, scene, h);
    c.blob.scale.set(pw * .5, pw * .32, 1); c.blob.position.set(A.p[0], A.p[1] + .015, A.p[2]); c.blob.visible = c.m.visible && A.legs !== 'seat' && A.shadow !== false; scene.add(c.m); scene.add(c.blob); });
  Object.values(cards).forEach(c => { if (!live.has(c)) { c.m.visible = false; c.blob.visible = false; if (c.props) Object.values(c.props).forEach(p => p && (p.g.visible = false)); if (c.front) c.front.m.visible = false; } });
  chibiAll().forEach(c => { if (!live3.has(c)) c.root.visible = false; }); heroAll().forEach(c => { if (!liveH.has(c)) c.root.visible = false; }); liveH.clear();
  // the serpent
  Object.values(serp).forEach(s => s.grp.visible = false);
  if (o.serpent) { const S = avAll(o.serpent, lt), sk = o.set + (S.style || ''), s = serp[sk] || (serp[sk] = makeSerpent(scene, S.style)); s.grp.visible = true; const pts2 = [];
    // sky: a dragon swimming through the air, body trailing behind the head in big S-curves; x,y,z = head, dir = +1 flies right, len, amp, k = 0..1 how far the body is drawn in
    if (S.mode === 'sky') { const n = 70, L = S.len || 26, dir = S.dir || 1, A = S.amp || 2.2; for (let i = 0; i <= n; i++) { const u = i / n, b = (1 - u) * L;
        pts2.push([S.x - dir * b, S.y + Math.sin(u * 7 - T * 2.2) * A * (1 - u * .6) - b * (S.dive || 0), S.z + Math.cos(u * 5 - T * 1.6) * A * .9 * (1 - u * .5)]); } s.setPath(pts2, S.r || 1.1, .12); }
    else if (S.mode === 'coil') { const turns = 7 * S.k, n = 140; for (let i = 0; i <= n; i++) { const u = i / n, a = -turns * Math.PI * 2 * (1 - u) + T * .4, y = 1.2 + u * 3.3 * Math.max(.25, S.k); pts2.push([Math.cos(a) * 1.0, y, Math.sin(a) * 1.0]); } pts2.push([0, 4.9, .3]); s.setPath(pts2, .42, .05); }
    else if (S.mode === 'rise') { const k = S.k; for (let i = 0; i <= 40; i++) { const u = i / 40; pts2.push([S.x - 10 + u * 10, -2.6 + Math.sin(u * 3.2) * .9 + u * (2.6 + k * 4.2) * u, S.z + Math.sin(u * 5 + T * 2) * .9]); } s.setPath(pts2, .75, .08); }
    else { const x0 = S.x, n = 60; for (let i = 0; i <= n; i++) { const u = i / n; pts2.push([x0 - 14 + u * 14, .15 + Math.sin(u * 9 - T * 4) * .25, S.z + Math.sin(u * 7 - T * 3.2) * 1.4]); } s.setPath(pts2, .62, .06); }
    s.jaw.rotation.x = S.roar ? -.35 * Math.abs(Math.sin(T * 6)) : 0; }
  if (set.bell) set.bell.position.y = av(o.bellY ?? 2.45, lt); if (set.boat) { set.boat.position.x = av(o.boatX ?? 1.0, lt); set.boat.position.z = av(o.boatZ ?? 2.8, lt); set.boat.rotation.y = av(o.boatRot ?? 0, lt); }
  if (set.bell) { if (!set.ash) { set.ash = new THREE.Mesh(new THREE.SphereGeometry(.62, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a3634, roughness: 1 })); set.ash.scale.y = .28; set.ash.receiveShadow = true; scene.add(set.ash); } const ak = av(o.ash ?? 0, lt); set.ash.visible = ak > .01; set.ash.scale.set(ak, .28 * ak, ak); set.ash.position.y = .6; }
  serp2(o, set, scene, T, lt); clearView(scene, cam.position, l);
  // bombs: o.blasts = [[x, y, z, t0], ...] flash + dark smoke ring; storm: o.rain (0..1), o.lightning = [t, ...]
  BL.list.forEach(m => m.visible = false); Object.values(BL.fx).forEach(f => f.visible = false); let bi = 0; BL.flash = 0;
  (o.blasts || []).forEach(([bx, by, bz, bt]) => { const a = lt - bt; if (a < 0 || a > 2.2) return; BL.flash = Math.max(BL.flash, a < .12 ? 1 - a / .12 : 0);
    BL.mat = BL.mat || new THREE.MeshBasicMaterial({ map: puff(7), transparent: true, alphaTest: .3, toneMapped: false, fog: false, color: 0x6a5a5a });
    BL.fire = BL.fire || new THREE.SpriteMaterial({ map: glowTexE('rgba(255,170,60,1)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    for (let i = 0; i < 9; i++) { let m = BL.list[bi]; if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), BL.mat); BL.list.push(m); } bi++; scene.add(m); m.visible = true; const an = i / 9 * Math.PI * 2, r = E.o(cl(a / .8)) * 1.4;
      m.position.set(bx + Math.cos(an) * r, by + .2 + Math.abs(Math.sin(an)) * r * .6 + a * .4, bz + Math.sin(an) * r * .4); const sz = (.5 + .5 * E.o(cl(a / .6))) * (1 - cl((a - 1.4) / .8)) * 1.1; m.scale.set(sz, sz, 1); m.lookAt(cam.position); m.rotateZ(i); }
    let f = BL.fx[bi]; if (!f) { f = new THREE.Sprite(BL.fire); BL.fx[bi] = f; } scene.add(f); f.visible = a < .5; f.position.set(bx, by + .3, bz); f.scale.setScalar(4 * (1 - a / .5) + 1); });
  if (set.rain) { const rk = av(o.rain ?? 0, lt); set.rain.visible = rk > .01; set.rain.material.opacity = rk; }
  BL.light = 0; (o.lightning || []).forEach(lt0 => { const a = lt - lt0; if (a >= 0 && a < .35) BL.light = Math.max(BL.light, (a < .06 ? 1 : (1 - (a - .06) / .29)) * (a > .1 && a < .14 ? .3 : 1)); });
  // smoke burst (drawn puffs, camera-facing, masked like characters): o.smoke = { x, y, z, k: 0..1 growth, fade: 0..1, r, h, s, n }
  SMK.list.forEach(m => m.visible = false); if (set.box) set.box.visible = o.boxVis !== false;
  if (o.smoke) { const sm = avAll(o.smoke, lt), n = sm.n || 22; SMK.mat = SMK.mat || new THREE.MeshBasicMaterial({ map: puff(), transparent: true, alphaTest: .3, toneMapped: false, fog: false }); SMK.mat.opacity = 1 - (sm.fade || 0);
    if (sm.k > 0 && (sm.fade || 0) < .98) for (let i = 0; i < n; i++) { let m = SMK.list[i]; if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), SMK.mat); SMK.list.push(m); } scene.add(m); m.visible = true;
      const q = i / n, a = i * 2.39996 + T * .35, grow = E.o(cl(sm.k * 1.5 - q * .5)), rad = (.15 + q * .9) * (sm.r || 1.3) * grow * (1 + (sm.fade || 0) * .8);
      m.position.set(sm.x + Math.cos(a) * rad, sm.y + q * (sm.h || 2.4) * grow + Math.sin(T * 1.6 + i) * .06 + (sm.fade || 0) * q * 1.2, sm.z + .25 + Math.sin(a) * rad * .5);
      const sz = (.55 + (i % 3) * .22) * (sm.s || 1) * (.35 + .65 * grow) * (1 + .12 * Math.sin(T * 2.2 + i)) * (1 - (sm.fade || 0) * .5); m.scale.set(sz, sz, 1); m.lookAt(cam.position); m.rotateZ(i * 1.3 + T * .2); } }
  // foreground framing (playbook: a near element at a frame edge gives depth): o.fg = { side: 'tl'|'tr'|'bl'|'br', k: size }
  if (!FG.m) { FG.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: fgLeafTex(), transparent: true, alphaTest: .3, side: THREE.DoubleSide, fog: false, toneMapped: false })); FG.m.renderOrder = 10; }
  if (o.fg) { const f = o.fg, sx = /l/.test(f.side) ? -1 : 1, sy = /t/.test(f.side) ? 1 : -1, d = .7, hh = Math.tan(cam.fov * Math.PI / 360) * d, ww = hh * cam.aspect, k = f.k || 1;
    const fw = new THREE.Vector3(), up = cam.up.clone(); cam.getWorldDirection(fw); const rt = fw.clone().cross(up).normalize(), u2 = rt.clone().cross(fw).normalize();
    FG.m.position.copy(cam.position).addScaledVector(fw, d).addScaledVector(rt, sx * ww * .62).addScaledVector(u2, sy * hh * .78); FG.m.quaternion.copy(cam.quaternion);
    FG.m.rotateZ((sx * sy > 0 ? -.35 : .35) + Math.sin(T * 1.3) * .04); FG.m.scale.set(ww * 1.5 * k * -sx, ww * 1.5 * k * sy, 1); FG.m.visible = true; scene.add(FG.m); } else if (FG.m) FG.m.visible = false;
  if (set.bell) { const h = av(o.bellHeat ?? 0, lt), m = set.bell.userData.mat; m.emissive.setRGB(h * 1.0, h * .2, h * .04); m.emissiveIntensity = 1 + h * 1.5; if (set.heatLight) { set.heatLight.intensity = h * 40; set.heatLight.position.y = av(o.bellY ?? 2.45, lt) + 1.2; } }
  placeThings(scene, o.things, THALL);
  bloom.strength = av(o.bloom ?? EP.bloom ?? .32, lt); bloom.threshold = av(o.bloomT ?? EP.bloomT ?? 1.0, lt); GRADE.uniforms.seed.value = T * 13.1 % 100; GRADE.uniforms.amt.value = av(o.grade ?? EP.grade ?? 1, lt);
  { const dof = o.dof != null ? av(o.dof, lt) : 0; BOK.enabled = dof > .0001; if (BOK.enabled) { BOK.scene = scene; BOK.uniforms.focus.value = o.focus != null ? av(o.focus, lt) : cam.position.distanceTo(l); BOK.uniforms.aperture.value = dof; BOK.uniforms.maxblur.value = .012; } }
  DR.pass.uniforms.amt.value = av(o.drawn ?? (set.noDrawn ? 0 : EP.drawn ?? 1), lt);
  if (DR.pass.uniforms.amt.value > .01) { DR.pass.enabled = true; DR.prepass(scene, cam, [...Object.values(cards).map(c => c.m), ...Object.values(SC).map(c => c.m), ...(FG.m ? [FG.m] : []), ...SMK.list, ...BL.list], EP.shots.indexOf(sh)); } else DR.pass.enabled = false;
  R.shadowMap.needsUpdate = true; rp.scene = scene; comp.render();
  // overlays
  O.setTransform(1, 0, 0, 1, 0, 0); O.clearRect(0, 0, W, H); if (PORTAL && PORTAL.A === sh) { if (PORTAL.tr === 'portal') drawPortal(sh, lt); else if (PORTAL.tr === 'reveal') revealDraw(sh, lt); else if (PORTAL.tr === 'swipe') swipeDraw(!PORTAL.before); } vignette();
  if (BL.flash > 0) { O.fillStyle = `rgba(255,230,180,${BL.flash * .75})`; O.fillRect(0, 0, W, H); } if (BL.light > 0) { O.fillStyle = `rgba(230,240,255,${BL.light * .7})`; O.fillRect(0, 0, W, H); }
  if (o.ov) { const ov = avAll(o.ov, lt); if (ov.type === 'map') mapOverlay(ov.k, T); if (ov.type === 'scales') scalesOverlay(ov.k, T); if (ov.type === 'years') yearsOverlay(ov.k, T, ov.mode); if (ov.type === 'scroll') scrollOverlay(ov.k, T); }
  if (o.label && lt >= (o.labelAt || 0)) label(o.label, lt - (o.labelAt || 0)); impact(sh, lt); slashes(sh, lt); streakFx(sh, lt); hitFx(sh, lt); if (FH.length) hitFx({ o: { hits: FH } }, lt); if (o.beam) beamFx(Object.assign(avAll(o.beam, lt), { t: lt })); if (o.poster) posterFx(avAll(o.poster, lt)); if (o.speed) speedLines(avAll(o.speed, lt), T); fx2(O, glc, sh, lt, T, avAll);
  // alarm: o.red = t0 pulses a red vignette in from the edges (a realisation, a warning) and holds it
  if (o.red != null && lt >= o.red) { const a = lt - o.red, k = a < .12 ? a / .12 : Math.max(.55, 1 - (a - .12) * .6) + .08 * Math.sin(a * 9); const g = O.createRadialGradient(540, 960, 260, 540, 960, 1150); g.addColorStop(0, 'rgba(200,20,20,0)'); g.addColorStop(1, `rgba(190,10,16,${(.75 * k).toFixed(3)})`); O.fillStyle = g; O.fillRect(0, 0, W, H); }
  if (sh.tr === 'flash' && lt < .3) { O.fillStyle = `rgba(255,250,240,${(1 - lt / .3) * .9})`; O.fillRect(0, 0, W, H); }
  { const f = []; const sb = SPIN ? (1 - Math.abs(SPIN)) * 14 : 0; if (whip || CF.blur || sb) f.push(`blur(${(whip * 10 + CF.blur + sb).toFixed(1)}px)`); const gr = o.gray != null ? av(o.gray, lt) : 0; if (gr > .01) f.push(`grayscale(${gr.toFixed(2)}) contrast(${(1 + gr * .12).toFixed(2)})`);
    if ((o.hits || []).some(h => h[4] !== 'soft' && lt >= h[0] && lt < h[0] + .07)) f.push('invert(1) hue-rotate(180deg) contrast(1.4)'); glc.style.filter = f.length ? f.join(' ') : 'none'; }
  titleCard(T); caption(T); endCard(T); }
window.__load = async ep => { EP = ep; { const L = ep.look || {}, U = GRADE.uniforms; U.sat.value = L.sat ?? 1.14; U.con.value = L.con ?? .2; U.vig.value = L.vig ?? .22; if (L.warm) U.warm.value.set(...L.warm); if (L.cool) U.cool.value.set(...L.cool); }
  ep.shots.forEach(sh => (sh.o.actors || []).forEach(a => (a.acts || []).forEach(ac => { if (typeof ac[0] !== 'string') return; const m = ac[0].match(/^@([^+\-]+)([+-][\d.]+)?$/); let tw = null;
    if (m) for (const l of ep.lines) for (const c of l.caps || []) for (const w of c.words || []) { if (tw == null && w[2] >= sh.t0 - .05 && w[2] < sh.t1 && w[0].toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(m[1].toLowerCase())) tw = w[2]; }
    ac[0] = tw == null ? (console.error('acts: word not found in shot', ac[0]), 0) : Math.max(0, tw - sh.t0 + (m[2] ? +m[2] : 0)); }))); window.RICK_FACE = !!ep.rickFace; Object.keys(SETS).forEach(getSet); await Promise.all(window.__texLoads || []); await Promise.all(["900 76px Nunito", "800 38px Nunito", "900 84px 'Inter Display'", "900 84px Inter", "500 50px Garamond"].map(f => document.fonts.load(f))); };
// ---------- portal (match-cut zoom) transition ----------
// A shot with tr: 'portal' and portal: { at: [x, y, z] | on: actorKey (+ hy: fraction of its height, dx), r, dur, shape, aspect, rim, push, zoom } opens out of an object in the PREVIOUS shot:
// for the last `dur` seconds (default .7) of the previous shot the camera pushes into the point `at` (that shot's world coordinates:
// the ice a cow licks, a dish of water, an eye, a window), while the next shot's first frame shows inside the object's outline
// (shape 'circle' | 'ellipse' (aspect = height/width, opens to round) | 'drop' | 'diamond' | 'rect'), starting at radius r (screen px
// of the object, default 70) and growing, centring and scaling up until it fills the frame, so the cut lands seamlessly.
const PB = document.createElement('canvas'); PB.width = W; PB.height = H; const PBG = PB.getContext('2d'); let PORTAL = null;
function portalPath(P, cx, cy, r, e) { const sh = P.shape || 'circle'; O.beginPath();
  if (sh === 'ellipse') { const asp = (P.aspect ?? .45) + (1 - (P.aspect ?? .45)) * e; O.ellipse(cx, cy, r, r * asp, 0, 0, 7); }
  else if (sh === 'drop') { O.moveTo(cx, cy - r * 1.35); O.bezierCurveTo(cx + r * .9, cy - r * .3, cx + r, cy + r * .55, cx, cy + r); O.bezierCurveTo(cx - r, cy + r * .55, cx - r * .9, cy - r * .3, cx, cy - r * 1.35); }
  else if (sh === 'diamond') { O.moveTo(cx, cy - r * 1.2); O.lineTo(cx + r, cy); O.lineTo(cx, cy + r * 1.2); O.lineTo(cx - r, cy); O.closePath(); }
  else if (sh === 'rect') { const w = r * 1.1, h = r * (P.aspect ?? 1.3); O.roundRect(cx - w, cy - h, w * 2, h * 2, r * .12); }
  else if (sh === 'goo') { const T2 = window.__T || 0; for (let j = 0; j <= 72; j++) { const a = j / 72 * Math.PI * 2, rr = r * (1 + .07 * Math.sin(a * 6 + T2 * 4) + .04 * Math.sin(a * 11 - T2 * 6)); j ? O.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : O.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } O.closePath(); }   // a wobbly, goopy edge
  else O.arc(cx, cy, r, 0, 7); }
function portalAt(sh, lt) { const P = PORTAL.p; if (P.on) { const a = (sh.o.actors || []).find(x => x.k === P.on); if (a) { const A = avAll(a, lt), h = A.h || 1.6; return v3([A.p[0] + (P.dx || 0), A.p[1] + h * (P.hy ?? .9), A.p[2] + .08]); } } return v3(P.at || [0, 1, 0]); }
function drawPortal(sh, lt) { const P = PORTAL.p, e = PORTAL.e, q = portalAt(sh, lt).project(cam), sx = (q.x * .5 + .5) * W, sy = (-q.y * .5 + .5) * H, m = e * e * (3 - 2 * e),
    cx = sx + (W / 2 - sx) * m, cy = sy + (H / 2 - sy) * m, r0 = P.r ?? 70, r = r0 + (Math.hypot(W, H) * 1.05 - r0) * e * e, s = 1 + (P.zoom ?? .35) * (1 - m);
  O.save(); portalPath(P, cx, cy, r, e); O.clip(); O.translate(W / 2, H / 2); O.scale(s, s); O.drawImage(PB, -W / 2, -H / 2); O.restore();   // the next scene always fills the opening: a slight zoom that settles to 1
  if (P.swirl) { O.save(); O.translate(cx, cy); O.globalAlpha = Math.max(0, 1 - e * 1.1); O.strokeStyle = P.swirl; O.shadowColor = P.swirl; O.shadowBlur = 30; O.lineCap = 'round';   // a spinning vortex around the opening
    for (let k = 0; k < 5; k++) { O.lineWidth = 14 - k * 2; O.beginPath(); const a0 = k * 1.256 + (window.__T || 0) * 6; for (let j = 0; j <= 26; j++) { const a = a0 + j * .09, rr = r * (1.02 + j * .018); j ? O.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : O.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } O.stroke(); } O.restore(); }
  if (P.goo) { O.save(); O.globalAlpha = Math.max(0, 1 - e * 1.1); portalPath(P, cx, cy, r * 1.06, e); O.lineWidth = 34 * (1 - e) + 10; O.strokeStyle = '#3aa82a'; O.shadowColor = '#8aff3a'; O.shadowBlur = 40; O.stroke();
    portalPath(P, cx, cy, r * 1.02, e); O.lineWidth = 16 * (1 - e) + 5; O.strokeStyle = '#c8ff5a'; O.stroke(); O.restore(); }   // a thick lime-and-green goo rim
  O.save(); portalPath(P, cx, cy, r, e); O.globalAlpha = Math.max(0, 1 - e * 1.15); O.lineWidth = 6 + 16 * (1 - e); O.strokeStyle = P.rim || 'rgba(255,255,255,.95)'; O.shadowColor = P.rim || '#ffffff'; O.shadowBlur = 40; O.stroke(); O.restore(); }
// ---------- more match-cut transitions (each needs the other shot's picture, PB) ----------
// tr: 'reveal' + reveal: { on | at (in THIS shot's world), hy, shape, aspect, r, dur }: the reverse of a portal: the previous scene
//   shrinks into an object of this shot (it was inside the ice all along) while this shot appears around it.
// tr: 'swipe' + swipe: { kind: 'cloud' | 'leaves' | 'wing' | 'ink' | 'smoke', dir: 1 | -1, col, dur }: something sweeps across the lens and
//   wipes the old scene off, the new one behind it ('ink' is a diagonal black brush stroke).
// tr: 'spin': the camera rolls out of the old shot and into the new one with a blur (pair it with a twirling thing on screen).
function revealDraw(sh, lt) { const P = PORTAL.p, e = PORTAL.e, q = portalAt(sh, lt).project(cam), sx = (q.x * .5 + .5) * W, sy = (-q.y * .5 + .5) * H, r0 = P.r ?? 70;
  let cx = W / 2, cy = H / 2, r, s = 1; const k = E.io(e);
  if (k < .45) { r = Math.hypot(W, H) * .55 + (520 - Math.hypot(W, H) * .55) * (k / .45); }
  else { const m = (k - .45) / .55; r = 520 + (r0 - 520) * m; cx = W / 2 + (sx - W / 2) * m; cy = H / 2 + (sy - H / 2) * m; s = r / 520; }
  O.save(); portalPath(P, cx, cy, r, 1 - e); O.clip(); O.translate(cx, cy); O.scale(s, s); O.drawImage(PB, -W / 2, -H / 2); O.restore();
  O.save(); portalPath(P, cx, cy, r, 1 - e); O.globalAlpha = Math.min(1, e * 2.5) * (1 - Math.max(0, e - .85) / .15); O.lineWidth = 6 + 10 * e; O.strokeStyle = P.rim || 'rgba(255,255,255,.95)'; O.shadowColor = P.rim || '#fff'; O.shadowBlur = 36; O.stroke(); O.restore(); }
const SW_PUFF = (g, x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); };
function swipeDraw(after) { const P = PORTAL.p, e = PORTAL.e, dir = P.dir || 1, kind = P.kind || 'cloud', ink = kind === 'ink';
  // the seam travels from off one side to off the other; the old picture is ahead of it, the new one behind it
  const x = -360 + (W + 720) * E.io(e), seamX = dir > 0 ? x : W - x, slant = ink ? 520 : 0;
  // before the cut PB is the NEW picture, shown on the side the seam has already passed; after the cut PB is the OLD one, still ahead of the seam
  const passed = !after, edge = (passed ? -dir : dir) > 0 ? W + 10 : -10, t0x = seamX + (dir > 0 ? slant : -slant), t1x = seamX - (dir > 0 ? slant : -slant);
  O.save(); O.beginPath(); O.moveTo(t0x, 0); O.lineTo(edge, 0); O.lineTo(edge, H); O.lineTo(t1x, H); O.closePath(); O.clip(); O.drawImage(PB, 0, 0); O.restore();
  // the thing that wipes: a wall of cloud puffs, falling leaves, a wing, smoke, or an ink brush stroke riding the seam
  const r = n => (Math.sin(n * 12.9898) * 43758.5453) % 1, col = P.col || (kind === 'smoke' ? '#d8d4dc' : kind === 'leaves' ? '#e86a2a' : kind === 'wing' ? '#6a4a3a' : '#ffffff');
  O.save(); O.shadowColor = 'rgba(0,0,0,.35)'; O.shadowBlur = 30;
  if (ink) { O.translate(seamX, H / 2); O.rotate(-Math.atan2(slant * 2, H)); O.fillStyle = '#120c0a'; O.beginPath(); O.moveTo(-90, -H * .75); for (let k = 0; k <= 24; k++) { const yy = -H * .75 + k * H * 1.5 / 24; O.lineTo(-90 - 40 * Math.abs(r(k + 1)), yy); } for (let k = 24; k >= 0; k--) { const yy = -H * .75 + k * H * 1.5 / 24; O.lineTo(90 + 50 * Math.abs(r(k + 40)), yy); } O.fill();
    O.fillStyle = 'rgba(18,12,10,.8)'; for (let k = 0; k < 14; k++) SW_PUFF(O, (r(k + 7) - .5) * 360, (r(k + 70) - .5) * H * 1.3, 8 + 18 * Math.abs(r(k + 3)), 'rgba(18,12,10,.85)'); }
  else if (kind === 'leaves') { for (let k = 0; k < 46; k++) { const yy = Math.abs(r(k + 1)) * H, xx = seamX + (r(k + 9)) * 260 * dir, a = r(k + 5) * 6 + e * 8; O.save(); O.translate(xx, yy); O.rotate(a); O.fillStyle = k % 3 ? col : '#f2b23a'; O.beginPath(); O.ellipse(0, 0, 60, 26, 0, 0, 7); O.fill(); O.strokeStyle = '#2a1a10'; O.lineWidth = 5; O.stroke(); O.restore(); } }
  else if (kind === 'wing') { O.fillStyle = col; O.translate(seamX, H / 2); O.scale(dir, 1); O.beginPath(); O.moveTo(-200, -H * .6); O.quadraticCurveTo(260, -H * .2, 120, H * .6); O.lineTo(-260, H * .6); O.closePath(); O.fill(); O.strokeStyle = '#1a1010'; O.lineWidth = 10; O.stroke();
    for (let k = 0; k < 9; k++) { O.beginPath(); O.moveTo(-200, -H * .5 + k * 120); O.quadraticCurveTo(0, -H * .45 + k * 120, 120, -H * .35 + k * 130); O.stroke(); } }
  else { for (let k = 0; k < 22; k++) { const yy = -80 + k * (H + 160) / 21, rr = 150 + 90 * Math.abs(r(k + 2)); SW_PUFF(O, seamX + r(k + 11) * 120 * dir, yy, rr, col); } O.shadowBlur = 0; O.strokeStyle = 'rgba(140,140,160,.5)'; O.lineWidth = 6; }
  O.restore(); }
function trAt(T) {   // which special transition (if any) covers time T: returns { N (the incoming shot), kind, e, side }
  for (const N of EP.shots) { const tr = N.tr, P = N[tr] || {}; if (!['portal', 'reveal', 'swipe', 'spin'].includes(tr)) continue; const D = P.dur ?? (tr === 'swipe' ? .55 : tr === 'spin' ? .5 : .7);
    if (tr === 'portal' && N.portal && T >= N.t0 - D && T < N.t0) return { N, tr, P, e: cl((T - (N.t0 - D)) / D), before: true };
    if (tr === 'reveal' && N.reveal && T >= N.t0 && T < N.t0 + D) return { N, tr, P, e: cl((T - N.t0) / D), before: false };
    if ((tr === 'swipe' || tr === 'spin') && T >= N.t0 - D / 2 && T < N.t0 + D / 2) return { N, tr, P, e: cl((T - (N.t0 - D / 2)) / D), before: T < N.t0 }; }
  return null; }
window.__frame = T => { PORTAL = null; const X = trAt(T);
  if (X && X.tr !== 'spin') { const prevT = X.N.t0 - 1e-4, nextT = X.N.t0 + 1e-4; frame(X.before ? nextT : prevT); PBG.clearRect(0, 0, W, H); PBG.drawImage(glc, 0, 0, W, H);
    PORTAL = { A: EP.shots.find(s => T >= s.t0 && T < s.t1), p: X.P, e: X.e, tr: X.tr, before: X.before }; }
  if (X && X.tr === 'spin') SPIN = (X.e - .5) * 2; else SPIN = 0;
  frame(T); PORTAL = null; SPIN = 0; R.getContext().finish(); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); };
let SPIN = 0;
window.__ready = true;

// ---------- clear the view: hide decor that sits between the camera and what it looks at ----------
function segDist(p, a, b) { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return [p.distanceTo(a.clone().add(ab.multiplyScalar(t))), t]; }
const _m0 = new THREE.Matrix4().makeScale(0, 0, 0);
function clearView(scene, cp, target) { const L = scene.userData.occ || [], a = cp.clone(), b = target.clone(); b.lerp(a, .08);
  for (const o of L) { if (o.obj) { const [d, t] = segDist(new THREE.Vector3(...o.c), a, b); o.obj.visible = !(d < o.r + .25 && t < .97); }
    else { let ch = false; for (let i = 0; i < o.pts.length; i++) { const [d, t] = segDist(new THREE.Vector3(...o.pts[i]), a, b), hide = d < o.r + .2 && t < .97; o.im.setMatrixAt(i, hide ? _m0 : o.base[i]); ch = true; } if (ch) o.im.instanceMatrix.needsUpdate = true; } } }
// ---------- the 2D serpent on cards: rising from the river, slithering, or coiled round the 3D bell (back card behind it, front card in front) ----------
const FG = {}, SMK = { list: [] }, BL = { list: [], fx: {}, flash: 0, light: 0 };
const _gle = {}; function glowTexE(col) { if (_gle[col]) return _gle[col]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(.3, col.replace(/[\d.]+\)$/, '.5)')); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (_gle[col] = t); }
const SC = {}; function scard(key) { if (SC[key]) return SC[key]; const cv = document.createElement('canvas'); cv.width = 900; cv.height = 1200; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .05, side: THREE.DoubleSide, toneMapped: false }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: .5 });
  return (SC[key] = { cv, g: cv.getContext('2d'), tx, m }); }
function serp2(o, set, scene, T, lt) { Object.values(SC).forEach(c => c.m.visible = false); const S0 = o.serp2; if (!S0) return; const S = avAll(S0, lt), back = scard('back');
  const place = (c, pos, w, h) => { c.m.visible = true; scene.add(c.m); c.m.position.copy(pos); c.m.scale.set(w, h, 1); c.m.lookAt(cam.position); c.tx.needsUpdate = true; };
  if (S.mode === 'rise' || S.mode === 'slither') { const g = back.g; g.clearRect(0, 0, 900, 1200); const k = S.k, P = [];
    if (S.mode === 'rise') for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([450 + Math.sin(u * 4.2 + T * 2.2) * 150 * (1 - u * .5) + (S.lean || 0) * u * 200, 1260 - u * (380 + k * 760)]); }
    else for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([60 + u * 760, 980 + Math.sin(u * 6 - T * 5) * 70 - u * 140 * k]); }
    serpent2D(g, P, { w: S.mode === 'rise' ? 92 : 70, t: T, roar: S.roar || 0 }); const Wd = S.w || 5.6; place(back, new THREE.Vector3(S.x || 0, S.mode === 'rise' ? (S.y ?? Wd * 2 / 3 - 1.0) : (S.y ?? Wd * 2 / 3 - .2), S.z || 0), Wd, Wd * 4 / 3); return; }
  // coil: project a 7-turn helix round the bell into two cards along the camera ray, the same size on screen
  const front = scard('front'), bc = new THREE.Vector3(0, av(o.bellY ?? 2.45, lt) + 1.15, 0), dir = bc.clone().sub(cam.position), d = dir.length(); dir.normalize();
  const el = Math.max(.16, Math.min(.5, (cam.position.y - bc.y) / d + .12)), W0 = 3.4, H0 = 4.53, px = 900 / W0, turns = 7 * S.k, N = 260, R0 = .95, run = [], pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = u * turns * Math.PI * 2 + T * .5, y = av(o.bellY ?? 2.45, lt) + .05 + u * 2.45 * Math.max(.3, S.k); pts.push([450 + Math.cos(a) * R0 * px, 600 - (y - bc.y) * px + Math.sin(a) * R0 * px * el, Math.sin(a)]); }
  const hd = pts[pts.length - 1]; for (let i = 1; i <= 6; i++) pts.push([hd[0] + i * 22, hd[1] - i * 38, 1]);
  [back, front].forEach(c => c.g.clearRect(0, 0, 900, 1200));
  serpent2D(back.g, pts.map(p => [p[0], p[1]]), { w: 46, t: T, roar: S.roar || 0, head: false, finStep: 16 });
  let cur = []; const flush = (lastU) => { if (cur.length > 3) serpent2D(front.g, cur, { w: 46, t: T, head: false, u0: cur.u0, u1: lastU, finStep: 16 }); cur = []; };
  pts.forEach((p, i) => { if (p[2] > 0) { if (!cur.length) cur.u0 = i / (pts.length - 1); cur.push([p[0], p[1]]); } else flush(i / (pts.length - 1)); }); flush(1);
  serpent2D(front.g, pts.slice(-10).map(p => [p[0], p[1]]), { w: 46, t: T, roar: S.roar || 0, u0: .96, u1: 1 });
  const heat = av(o.bellHeat ?? 0, lt); if (heat > .01) [back, front].forEach(c => { const g = c.g; g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(255,60,20,${heat * .45})`; g.fillRect(0, 0, 900, 1200); g.restore(); });
  place(back, cam.position.clone().add(dir.clone().multiplyScalar(d + 1.1)), W0 * (d + 1.1) / d, H0 * (d + 1.1) / d); place(front, cam.position.clone().add(dir.clone().multiplyScalar(d - 1.1)), W0 * (d - 1.1) / d, H0 * (d - 1.1) / d); }
