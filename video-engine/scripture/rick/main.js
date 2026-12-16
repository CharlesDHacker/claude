// Rick-style engine v2 runtime: realistic three.js sets + 2D characters composited with per-pixel depth.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Drawer, cl, ss, mix } from './lib/char.js';
import { Puppet } from './lib/puppet.js';
import { inkify, warmCool, celShading } from './lib/ink.js';
import { U } from './lib/tex.js';
import { TU } from './lib/toy.js';
import { Flat } from './lib/flat.js';

const W = 1080, H = 1920, FPS = 30;
const Q = new URLSearchParams(location.search);
const EPN = Q.get('ep') || 'mr04';
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); document.body.appendChild(renderer.domElement);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const camera = new THREE.PerspectiveCamera(38, W / H, .05, 900);
const dummy = new THREE.Scene();

const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
const renderPass = new RenderPass(dummy, camera); composer.addPass(renderPass);
// ---- TOY mode: white paper-sticker border around every character, occluded by the set ----
const MW = W / 2, MH = H / 2;
const maskRT = new THREE.WebGLRenderTarget(MW, MH, { type: THREE.HalfFloatType, depthBuffer: true });
const stickRT = new THREE.WebGLRenderTarget(MW, MH, { type: THREE.HalfFloatType, depthBuffer: false });
const envDepthMat = new THREE.ShaderMaterial({ vertexShader: 'varying float vz; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vz=-mv.z; gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying float vz; void main(){ gl_FragColor=vec4(0.,vz,0.,1.); }', side: THREE.DoubleSide });
const charDepthMat = new THREE.ShaderMaterial({ uniforms: { uFocal: TU.focal }, vertexShader: `uniform float uFocal; varying float vz; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vz=-mv.z; gl_Position=projectionMatrix*mv; }`, fragmentShader: 'varying float vz; void main(){ gl_FragColor=vec4(1.,vz,0.,1.); }', side: THREE.DoubleSide });
const hullMaskMat = new THREE.ShaderMaterial({ uniforms: { uFocal: TU.focal }, vertexShader: `uniform float uFocal; varying float vz; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); float d=-mv.z; float px=clamp(10.5*pow(max(d,.2)/1.6,-.55),3.2,13.); mv.xyz+=n*px*d/uFocal; vz=d; gl_Position=projectionMatrix*mv; }`, fragmentShader: 'varying float vz; void main(){ gl_FragColor=vec4(1.,vz,0.,1.); }', side: THREE.BackSide });
const stickMat = new THREE.ShaderMaterial({ uniforms: { tM: { value: maskRT.texture }, uPx: { value: new THREE.Vector2(1 / MW, 1 / MH) }, uK: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tM; uniform vec2 uPx; uniform float uK; varying vec2 vUv;
  void main(){ vec4 m=texture2D(tM,vUv); if(m.r>.5){ gl_FragColor=vec4(0.,0.,1.,1.); return; }
    float envZ=m.g; float best=0.; float sh=0.;
    for(int a=0;a<20;a++){ float an=float(a)*0.314159; vec2 d=vec2(cos(an),sin(an));
      for(int k=1;k<=7;k++){ float r=float(k)*1.35; vec4 q=texture2D(tM,vUv+d*r*uPx); if(q.r>.5){ float cz=q.g; float allow=clamp(7.2*pow(1.6/max(cz,.3),.6),2.4,10.)*uK; if(r<=allow+.5 && envZ>cz-.03){ best=max(best,clamp(allow+.6-r,0.,1.)); } } } }
    // soft lift shadow just outside the sticker (down-right)
    for(int k=1;k<=4;k++){ vec4 q=texture2D(tM,vUv+vec2(-1.,1.6)*float(k)*1.6*uPx); if(q.r>.5 && envZ>q.g-.03) sh=max(sh,.32*(1.-float(k)/5.)); }
    gl_FragColor=vec4(best,sh*(1.-best),0.,1.); }`, depthTest: false, depthWrite: false });
const stickQuad = new FullScreenQuad(stickMat);
const compMat = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, tS: { value: stickRT.texture }, uCol: { value: new THREE.Color(1, .98, .94) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse, tS; uniform vec3 uCol; varying vec2 vUv; void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; vec4 s=texture2D(tS,vUv); float a=s.r*(1.-s.b);
    c*=1.-s.g; c=mix(c, mix(uCol, uCol*c*1.4, .12), smoothstep(.15,.65,a)); gl_FragColor=vec4(c,1.); }`, depthTest: false, depthWrite: false });
const compQuad = new FullScreenQuad(compMat);
let toyScene = null; const maskHideCache = new WeakMap();
function maskHideList(scene) { let l = maskHideCache.get(scene); if (l) return l; l = []; scene.traverse(o => { if (o.userData.toyPart) return; const m = o.material && [].concat(o.material)[0]; if (o.isPoints || o.isSprite || o.isLineSegments2 || o.isLine2 || o.isLine || (m && (m.transparent || m.blending === THREE.AdditiveBlending))) l.push(o); }); maskHideCache.set(scene, l); return l; }
class StickerPass extends Pass { constructor() { super(); this.needsSwap = true; this.enabled = false; }
  render(r, wb, rb) { const scene = toyScene; if (!scene) return;
    const roots = scene.children.filter(o => o.userData.toy && o.visible); const hide = maskHideList(scene).filter(o => o.visible);
    const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null; const ac = r.autoClear;
    for (const o of hide) o.visible = false; for (const o of roots) o.visible = false;
    r.setRenderTarget(maskRT); r.setClearColor(new THREE.Color(0, 1, 0), 1); r.clear(); scene.overrideMaterial = envDepthMat; r.render(scene, camera);
    const vis = scene.children.map(o => o.visible); scene.children.forEach(o => { o.visible = !!o.userData.toy && roots.includes(o); });
    scene.overrideMaterial = null; const sw = []; for (const ro of roots) ro.traverse(o => { if (o.isMesh) { sw.push([o, o.material]); o.material = o.userData.hull ? hullMaskMat : charDepthMat; } });
    r.autoClear = false; r.render(scene, camera); r.autoClear = ac; for (const [o, m] of sw) o.material = m;
    scene.children.forEach((o, i) => o.visible = vis[i]); for (const o of roots) o.visible = true; for (const o of hide) o.visible = true;
    scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; r.setClearColor(0x000000, 1);
    r.setRenderTarget(stickRT); stickQuad.render(r);
    compMat.uniforms.tDiffuse.value = rb.texture; r.setRenderTarget(wb); compQuad.render(r); } }
const stickerPass = new StickerPass(); composer.addPass(stickerPass);
// hide shadow proxies + glass/particles before the depth pass so they never hide a character
class TogglePass extends Pass { constructor() { super(); this.needsSwap = false; this.list = []; } render() { for (const o of this.list) o.visible = false; } }
class RestorePass extends Pass { constructor(tp) { super(); this.needsSwap = false; this.tp = tp; } render() { for (const o of this.tp.list) o.visible = true; } }
const toggle = new TogglePass(); composer.addPass(toggle);
const bokeh = new BokehPass(dummy, camera, { focus: 3.5, aperture: .0006, maxblur: .006 }); composer.addPass(bokeh);
composer.addPass(new RestorePass(toggle));

// ---- ink + cel pass on the 3D stage: depth-edge ink lines (fading with distance) and soft cel banding ----
const edgeMat = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, tD: { value: null }, cNear: { value: .05 }, cFar: { value: 900 }, uInk: { value: new THREE.Color(.07, .045, .04) }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, tS: { value: stickRT.texture }, uToy: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `#include <packing>
  uniform sampler2D tDiffuse, tD, tS; uniform float cNear, cFar, uToy; uniform vec3 uInk; uniform vec2 uPx; varying vec2 vUv;
  float Z(vec2 u){ float d=unpackRGBAToDepth(texture2D(tD,u)); return d>.9999? 400. : -perspectiveDepthToViewZ(d,cNear,cFar); }
  void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float z0=Z(vUv);
    float e=0.; float rad=2.2;
    vec2 o[4]; o[0]=vec2(rad,0.); o[1]=vec2(-rad,0.); o[2]=vec2(0.,rad); o[3]=vec2(0.,-rad);
    float lap=0.; for(int i=0;i<4;i++){ float zi=Z(vUv+o[i]*uPx); lap+=zi-z0; }
    // silhouette where a neighbour is much nearer than the centre (outline drawn on the far side of a gap, plus creases)
    float rel=lap/(z0*.18+.05); e=smoothstep(.55,1.5,abs(rel));
    float far=smoothstep(14.,70.,z0); if(uToy>.5){ vec4 st=texture2D(tS,vUv); e*=1.-clamp(st.r*3.+st.b,0.,1.); }
    float l=dot(c,vec3(.299,.587,.114)); float N=5.; float q=(floor(l*N)+.5)/N; float k=smoothstep(0.,1.,fract(l*N)); 
    float qs=mix(floor(l*N)/N+.5/N, l, .55); float f=clamp(qs/max(l,.02),.7,1.35);
    vec3 cel=mix(c,c*f,.65*(1.-far)*(1.-uToy)); cel=mix(vec3(dot(cel,vec3(.333))),cel,1.14);
    vec3 ink=mix(uInk,c*.55,far*.8);
    c=mix(cel,ink,e*(1.-far*.7)*.92);
    gl_FragColor=vec4(c,1.); }`,
  depthTest: false, depthWrite: false,
});
const edgeQuad = new FullScreenQuad(edgeMat);
class EdgePass extends Pass { constructor() { super(); this.needsSwap = true; this.enabled = true; } render(r, wb, rb) { edgeMat.uniforms.tDiffuse.value = rb.texture; edgeMat.uniforms.tD.value = bokeh.renderTargetDepth.texture; edgeMat.uniforms.cNear.value = camera.near; edgeMat.uniforms.cFar.value = camera.far; r.setRenderTarget(wb); edgeQuad.render(r); } }
const edgePass = new EdgePass(); composer.addPass(edgePass); if (Q.get('noedge')) edgePass.enabled = false;
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .3, .5, .92); composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---- character overlay (depth tested against the scene) ----
let drawer = new Drawer(W, H);
const ctex = c => { const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
const tCol = ctex(drawer.A), tDep = ctex(drawer.D); tDep.minFilter = tDep.magFilter = THREE.NearestFilter;
const charMat = new THREE.ShaderMaterial({
  uniforms: { tCol: { value: tCol }, tDep: { value: tDep }, tScene: { value: bokeh.renderTargetDepth.texture }, zN: { value: 1 }, zF: { value: 10 }, cNear: { value: .05 }, cFar: { value: 900 }, bias: { value: .07 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `#include <packing>
  uniform sampler2D tCol, tDep, tScene; uniform float zN, zF, cNear, cFar, bias; varying vec2 vUv;
  void main(){ vec4 c=texture2D(tCol,vUv); if(c.a<.004) discard; float dz=texture2D(tDep,vUv).r;
    float sd=unpackRGBAToDepth(texture2D(tScene,vUv)); float sz=-perspectiveDepthToViewZ(sd,cNear,cFar); if(sd>.9999) sz=1e5;
    float cz=mix(zN,zF,dz);
    float vis=smoothstep(0.,bias*.6,sz-cz+bias);
    gl_FragColor=vec4(c.rgb,c.a*vis); }`,
  transparent: true, depthTest: false, depthWrite: false, blending: THREE.NormalBlending,
});
const charQuad = new FullScreenQuad(charMat);
class CharPass extends Pass { constructor() { super(); this.needsSwap = false; } render(r, wb, rb) { if (MOD && MOD.TOY) return; r.setRenderTarget(rb); const ac = r.autoClear; r.autoClear = false; charQuad.render(r); r.autoClear = ac; } }
composer.addPass(new CharPass());

// ---- final grade: vignette, grain, tint, flashes, captions ----
const capC = document.createElement('canvas'); capC.width = W; capC.height = H; const O = capC.getContext('2d');
const tCap = ctex(capC);
const grade = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, tCap: { value: tCap }, uVig: { value: .35 }, uGrain: { value: .035 }, uT: { value: 0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) }, uFade: { value: 0 }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uSat: { value: 1 }, uLift: { value: new THREE.Vector3(0, 0, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse, tCap; uniform float uVig, uGrain, uT, uFlash, uFade, uSat; uniform vec3 uFlashCol, uLift; uniform vec4 uTint; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb;
    float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat); c=mix(c,c*uTint.rgb,uTint.a); c=c+uLift*(1.-c);
    vec2 q=vUv-.5; q.x*=.75; float v=1.-uVig*smoothstep(.22,.72,length(q)); c*=v;
    float g=h(vUv*vec2(1080.,1920.)+fract(uT*7.13)*91.)-.5; c+=g*uGrain;
    c=mix(c,uFlashCol,uFlash); c*=1.-uFade;
    vec4 cap=texture2D(tCap,vUv); c=mix(c,cap.rgb,cap.a);
    gl_FragColor=vec4(c,1.); }`,
  depthTest: false, depthWrite: false,
});
const gradeQuad = new FullScreenQuad(grade);
class GradePass extends Pass { constructor() { super(); this.needsSwap = true; } render(r, wb, rb) { grade.uniforms.tDiffuse.value = rb.texture; r.setRenderTarget(this.renderToScreen ? null : wb); gradeQuad.render(r); } }
const gp = new GradePass(); gp.renderToScreen = true; composer.addPass(gp);

// ---- shadow proxies for drawn characters ----
const pmat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const limbG = new THREE.CylinderGeometry(.022, .022, 1, 8); limbG.translate(0, .5, 0);
const headG = new THREE.SphereGeometry(1, 20, 14), bodyG = new THREE.CapsuleGeometry(1, 1, 6, 14);
const proxyPool = [];
function proxySet(scene, i) {
  if (!proxyPool[i]) { const mk = g => { const m = new THREE.Mesh(g, pmat); m.castShadow = true; m.frustumCulled = false; return m; }; proxyPool[i] = { head: mk(headG), body: mk(bodyG), limbs: Array.from({ length: 10 }, () => mk(limbG)) }; }
  const p = proxyPool[i]; for (const m of [p.head, p.body, ...p.limbs]) if (m.parent !== scene) scene.add(m);
  return p;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z), UPV = V(0, 1, 0);
const segTo = (m, a, b) => { m.position.copy(a); const d = b.clone().sub(a); const L = d.length() || 1e-4; m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UPV, d.multiplyScalar(1 / L)); };
function placeProxies(p, S) {
  const sc = S.look.scale || 1;
  p.head.position.copy(S.head); p.head.scale.setScalar((S.look.headR || .26) * sc);
  const r = (S.look.bodyR || .17) * sc; const L = S.bodyTop.distanceTo(S.bodyBot);
  p.body.position.copy(S.bodyBot).lerp(S.bodyTop, .5); p.body.scale.set(r, Math.max(.01, L - r * 2) , r);
  p.body.quaternion.setFromUnitVectors(UPV, S.bodyTop.clone().sub(S.bodyBot).normalize());
  const segs = [['shoulderL', 'elbowL'], ['elbowL', 'handL'], ['shoulderR', 'elbowR'], ['elbowR', 'handR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['heelL', 'toeL'], ['heelR', 'toeR']];
  segs.forEach(([a, b], k) => { segTo(p.limbs[k], S[a], S[b]); p.limbs[k].scale.x = p.limbs[k].scale.z = k >= 8 ? 1.8 : 1; p.limbs[k].visible = true; });
  for (const m of [p.head, p.body]) m.visible = true;
}
function hideProxies(from) { for (let i = from; i < proxyPool.length; i++) { const p = proxyPool[i]; if (!p) continue; for (const m of [p.head, p.body, ...p.limbs]) m.visible = false; } }

// ---- captions & title (same look as earlier recaps) ----
const FONT_C = "900 76px Nunito";
const COL = { base: '#ffffff', o: '#ffd23f', r: '#ff4a36', y: '#ffd23f' };
function wordsLayout(words, font) { O.font = font; const sp = O.measureText(' ').width * 1.35; let w = 0; const L = words.map(([tx]) => { const ww = O.measureText(tx).width; w += ww + sp; return { tx, ww }; }); return { L, w: w - sp, sp }; }
function caption(T) { for (const l of EP.lines) { if (T < l.t0 - .05 || T > l.t1 + .25) continue; const cap = (l.caps || []).find(c => T >= c.t0 && T < c.t1 + .2); if (!cap) continue;
  const vis = cap.words.filter(w => T >= w[2] - .04); if (!vis.length) return; const lay = wordsLayout(cap.words, FONT_C); const sc = Math.min(1, 900 / lay.w); let x = 540 - lay.w * sc / 2; const y = 1210;
  O.save(); O.textBaseline = 'middle'; O.lineJoin = 'round'; cap.words.forEach((w, i) => { const r = lay.L[i]; if (T >= w[2] - .04) { const age = T - w[2], pop = 1 + Math.max(0, .12 - age * 1.2); O.save(); O.translate(x + r.ww * sc / 2, y); O.scale(sc * pop, sc * pop); O.font = FONT_C;
    O.shadowColor = 'rgba(0,0,0,.55)'; O.shadowBlur = 18; O.shadowOffsetY = 6; O.lineWidth = 16; O.strokeStyle = '#140c0a'; O.strokeText(r.tx, -r.ww / 2, 0); O.shadowColor = 'transparent'; O.fillStyle = COL[w[1]] || '#fff'; O.fillText(r.tx, -r.ww / 2, 0); O.restore(); }
    x += (r.ww + lay.sp) * sc; }); O.restore(); return; } }
const eo = k => 1 - Math.pow(1 - k, 3);
function titleCard(T) { const tc = EP.title; if (!tc || T > tc.t1) return; const k = cl((T - tc.t0) / .25), out = cl((tc.t1 - T) / .25), a = Math.min(k, out); if (a <= 0) return;
  O.save(); O.globalAlpha = a; O.textAlign = 'center'; O.lineJoin = 'round'; const pop = 1 + (1 - eo(k)) * .3;
  [[tc.text, 70, '#ffffff', 250], [tc.sub, 92, null, 350]].forEach(([s, size, col, y]) => { O.save(); O.translate(540, y); O.scale(pop, pop); O.font = `900 ${size}px 'Inter Display', Inter, Nunito`; const w = O.measureText(s).width, sc = Math.min(1, 940 / w); O.scale(sc, sc);
    O.shadowColor = 'rgba(0,0,0,.6)'; O.shadowBlur = 24; O.shadowOffsetY = 8; O.lineWidth = 18; O.strokeStyle = '#120a08'; O.strokeText(s, 0, 0); O.shadowColor = 'transparent';
    if (col) O.fillStyle = col; else { const g = O.createLinearGradient(0, -size * .7, 0, size * .2); g.addColorStop(0, '#ffb43a'); g.addColorStop(1, '#ff3a26'); O.fillStyle = g; } O.fillText(s, 0, 0); O.restore(); }); O.restore(); }

// ---- episode ----
let EP = null, MOD = null;
const SETC = {}; let curSet = null;
const SHOTC = {};
function shotAt(T) { let s = EP.shots[0]; for (const x of EP.shots) if (T >= x.t0 - 1e-6) s = x; return s; }
export function voiceEnv(who, T) { for (const l of EP.lines) if (l.who === who && T >= l.t0 && T < l.t1) { const f = (T - l.t0) * 30, i = Math.floor(f); return mix(l.env[i] || 0, l.env[i + 1] || 0, f - i); } return 0; }

function getSet(key, opt) {
  const id = key + JSON.stringify(opt || {});
  if (!SETC[id]) {
    // free the biggest unused sets so long renders stay in memory
    const ids = Object.keys(SETC); if (ids.length >= 3) { const old = ids[0]; disposeSet(SETC[old]); delete SETC[old]; }
    SETC[id] = MOD.SETS[key](renderer, opt || {}); if (MOD.PUPPET || MOD.TOY || MOD.FLAT) { if (!SETC[id].noWarm) warmCool(SETC[id], SETC[id].warm || {}); if (!SETC[id].noInk) { const r = inkify(SETC[id].scene, SETC[id].ink || {}); console.log('ink', key, r.n); } } snapshot(SETC[id]);
  }
  return SETC[id];
}
// snapshot a set's mutable state once; every cut restores it and removes objects shots added (fx, props)
function snapshot(S) {
  const objs = new Map(), mats = new Map();
  S.scene.traverse(o => {
    objs.set(o, { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible, I: o.isLight ? o.intensity : null, c: o.isLight ? o.color.clone() : null, n: o.isInstancedMesh ? o.count : null });
    if (o.material) for (const m of [].concat(o.material)) if (!mats.has(m)) mats.set(m, { c: m.color ? m.color.clone() : null, e: m.emissive ? m.emissive.clone() : null, ei: m.emissiveIntensity, op: m.opacity, v: m.visible });
  });
  S.__snap = { objs, mats, bg: S.scene.background && S.scene.background.isColor ? S.scene.background.clone() : null, fog: S.scene.fog ? { c: S.scene.fog.color.clone(), n: S.scene.fog.near, f: S.scene.fog.far, d: S.scene.fog.density } : null };
}
function restore(S) {
  const sn = S.__snap; if (!sn) return;
  const extra = []; S.scene.traverse(o => { if (!sn.objs.has(o)) extra.push(o); });
  for (const o of extra) if (o.parent && sn.objs.has(o.parent)) o.parent.remove(o);
  for (const [o, r] of sn.objs) { o.position.copy(r.p); o.quaternion.copy(r.q); o.scale.copy(r.s); o.visible = r.v; if (r.I !== null) { o.intensity = r.I; o.color.copy(r.c); } if (r.n !== null) o.count = r.n; o.updateMatrix(); }
  for (const [m, r] of sn.mats) { if (r.c) m.color.copy(r.c); if (r.e) m.emissive.copy(r.e); m.emissiveIntensity = r.ei; m.opacity = r.op; m.visible = r.v; }
  if (sn.bg) S.scene.background.copy(sn.bg); if (sn.fog) { S.scene.fog.color.copy(sn.fog.c); if (sn.fog.n !== undefined) { S.scene.fog.near = sn.fog.n; S.scene.fog.far = sn.fog.f; } if (sn.fog.d !== undefined) S.scene.fog.density = sn.fog.d; }
}
function disposeSet(s) { s.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { for (const m of [].concat(o.material)) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); } } }); if (s.dispose) s.dispose(); }

function getShot(id, T) {
  const def = MOD.SHOTS[id]; const sh = shotAt(T);
  let parts = Array.isArray(def) ? def : [def];
  const lt = T - sh.t0; let pi = 0; for (let i = 0; i < parts.length; i++) if (lt >= (parts[i].at || 0)) pi = i;
  const key = id + ':' + pi;
  if (!SHOTC[key]) {
    for (const k in SHOTC) delete SHOTC[k];
    for (const k in SETC) restore(SETC[k]);
    const p = parts[pi]; const dur = (pi < parts.length - 1 ? parts[pi + 1].at : sh.t1 - sh.t0 + 1) - (p.at || 0);
    SHOTC[key] = p.build({ T0: sh.t0 + (p.at || 0), dur: dur + .5, voice: voiceEnv, shotDur: sh.t1 - sh.t0, set: (k, o) => getSet(k, o), part: pi });
    SHOTC[key].T0 = sh.t0 + (p.at || 0);
  }
  return SHOTC[key];
}

window.renderFrame = (i, fmt = 'jpeg') => {
  const T = i / FPS; const sh = shotAt(T); const S = getShot(sh.at, T); const t = T - S.T0;
  const set = getSet(S.set, S.setOpt); const scene = set.scene;
  U.uT.value = T; U.uCloud.value = set.cloud || 0;
  renderPass.scene = scene; bokeh.scene = scene;
  // camera
  const c = S.cam(t); camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.tgt);
  if (c.roll) camera.rotateZ(c.roll);
  camera.fov = c.fov || 38; camera.near = c.near || .05; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // world + actors
  const ctx = { t, T, camPos: camera.position.clone(), actors: S.actors || {}, set };
  if (set.update) set.update(t, ctx, S);
  if (S.update) S.update(t, ctx);
  const poses = [];
  let pi = 0;
  if (MOD.TOY) {
    TU.focal.value = (H / 2) / Math.tan(camera.fov * Math.PI / 360);
    for (const a of Object.values(S.actors || {})) { if (a.hidden && a.hidden(t)) { a.toy.root.visible = false; continue; } a.toy.root.visible = true; a.update(t, ctx); }
    const rc = S.rim || set.toyRim || [.9, .8, .7]; TU.rim.value.setRGB(...rc);
    const ld = (S.rimDir || set.sunDir || new THREE.Vector3(0, 1, 0)).clone().transformDirection(camera.matrixWorldInverse); TU.rimDir.value.copy(ld);
    toyScene = scene; stickerPass.enabled = !Q.get('nostick'); edgeMat.uniforms.uToy.value = 1;
    if (set.stickCol) compMat.uniforms.uCol.value.setRGB(...set.stickCol); else compMat.uniforms.uCol.value.setRGB(1, .97, .93);
  }
  if (MOD.FLAT) { for (const a of Object.values(S.actors || {})) { if (a.hidden && a.hidden(t)) continue; const P = a.pose(t); P.look = a.look; P.light = set.charLight(new THREE.Vector3(P.x, 1, P.z), t, ctx); if (S.charLight) P.light = S.charLight(P, t, ctx) || P.light; poses.push(P);
      if (!a.noShadow && !set.drawn) { const p = proxySet(scene, pi++); const L = a.look, sc = L.scale || 1, hR = L.headR * sc; const bodyTop = (L.legL + L.bodyH) * sc + (P.y || 0);
        p.head.position.set(P.x, bodyTop + hR * .7, P.z); p.head.scale.setScalar(hR); p.body.position.set(P.x, (L.legL * sc + bodyTop) / 2, P.z); p.body.scale.set(L.bodyW * sc * .45, Math.max(.01, L.bodyH * sc - L.bodyW * sc * .9), L.bodyW * sc * .35); p.body.quaternion.identity(); p.head.visible = p.body.visible = true;
        p.limbs.forEach((m, j) => { if (j > 3) { m.visible = false; return; } const sd = j % 2 ? 1 : -1; m.position.set(P.x + sd * L.bodyW * sc * .22, 0, P.z); m.scale.set(1.4, L.legL * sc, 1.4); m.quaternion.identity(); m.visible = j < 2; }); } }
    hideProxies(pi); }
  for (const a of (MOD.TOY || MOD.FLAT) ? [] : Object.values(S.actors || {})) { if (a.hidden && a.hidden(t)) continue; a.camFn = () => camera.position; a.actors = S.actors; const P = a.pose(t, ctx); P.t = t; if (a.fxAt) { poses.push(...a.fxAt(t)); continue; } P.light = set.charLight(P.pelvis, t, ctx); if (S.charLight) P.light = S.charLight(P, t, ctx) || P.light; poses.push(P); if (!a.noShadow) placeProxies(proxySet(scene, pi++), P); }
  hideProxies(pi);
  if (S.after) S.after(t, ctx, poses);
  // shadows follow the action
  if (set.sun && set.followSun !== false) { const f = c.shadowAt || c.tgt; const d = set.sunDir; set.sun.position.copy(f).addScaledVector(d, 40); set.sun.target.position.copy(f); set.sun.target.updateMatrixWorld(); }
  toggle.list = [...(set.noDepth || []), ...(S.noDepth || []), ...(MOD.TOY ? [] : proxyPool).filter(Boolean).flatMap(p => [p.head, p.body, ...p.limbs]).filter(m => m.visible)];
  bokeh.uniforms.focus.value = c.focus || c.pos.distanceTo(c.tgt); bokeh.uniforms.aperture.value = c.aperture ?? set.aperture ?? .0006; bokeh.uniforms.maxblur.value = (MOD.PUPPET || MOD.TOY || MOD.FLAT) ? Math.min(c.maxblur ?? .006, .0018) : (c.maxblur ?? .006);
  edgePass.enabled = !set.drawn && !Q.get('noedge');
  bloom.strength = S.bloom ?? set.bloom ?? .3; bloom.threshold = set.bloomThr ?? .9; bloom.enabled = bloom.strength > 0;
  renderer.toneMappingExposure = (S.exposure ? S.exposure(t) : null) ?? set.exposure ?? 1;
  // characters
  if (!MOD.TOY) { drawer.setCam(camera); drawer.begin(i); drawer.drawAll(poses);
  tCol.needsUpdate = true; tDep.needsUpdate = true; }
  charMat.uniforms.zN.value = drawer.zN; charMat.uniforms.zF.value = drawer.zF; charMat.uniforms.cNear.value = camera.near; charMat.uniforms.cFar.value = camera.far;
  // grade + captions
  const G = Object.assign({ vig: .35, grain: .035, flash: 0, flashCol: [1, 1, 1], fade: 0, tint: [1, 1, 1, 0], sat: 1, lift: [0, 0, 0] }, set.grade || {}, S.grade ? S.grade(t) : {});
  const u = grade.uniforms; u.uVig.value = G.vig; u.uGrain.value = G.grain; u.uT.value = T; u.uFlash.value = G.flash; u.uFlashCol.value.setRGB(...G.flashCol); u.uFade.value = G.fade; u.uTint.value.set(...G.tint); u.uSat.value = G.sat; u.uLift.value.set(...G.lift);
  O.setTransform(1, 0, 0, 1, 0, 0); O.clearRect(0, 0, W, H);
  if (!Q.get('nocap')) { titleCard(T); caption(T); }
  if (set.overlay2d) set.overlay2d(O, t, camera);
  if (S.overlay2d) S.overlay2d(O, t, camera);
  tCap.needsUpdate = true;
  renderer.shadowMap.needsUpdate = true;
  composer.render();
  return fmt === 'none' ? '' : renderer.domElement.toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', .93);
};

// ---- framing QA: faces cut off, hidden behind props/other actors, backs of heads, caption overlap ----
const RC = new THREE.Raycaster();
window.analyze = (i) => {
  const T = i / FPS; const sh = shotAt(T); const S = getShot(sh.at, T); const t = T - S.T0;
  const set = getSet(S.set, S.setOpt); const scene = set.scene;
  const c = S.cam(t); camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.tgt); if (c.roll) camera.rotateZ(c.roll);
  camera.fov = c.fov || 38; camera.near = c.near || .05; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const ctx = { t, T, camPos: camera.position.clone(), actors: S.actors || {}, set };
  if (set.update) set.update(t, ctx, S); if (S.update) S.update(t, ctx);
  const poses = [];
  for (const [k, a] of Object.entries(S.actors || {})) { if (a.hidden && a.hidden(t)) continue; a.camFn = () => camera.position; a.actors = S.actors; const P = a.pose(t, ctx); P.key = k; poses.push(P); }
  scene.updateMatrixWorld(true);
  const skip = new Set([...(set.noDepth || []), ...(S.noDepth || [])]);
  const meshes = []; scene.traverse(o => { if (!(o.isMesh || o.isInstancedMesh) || o.isPoints || o.isLine || o.isSprite) return; let p = o, vis = true; while (p) { if (!p.visible || skip.has(p)) { vis = false; break; } p = p.parent; } if (!vis) return; const m = [].concat(o.material)[0]; if (!m || m.colorWrite === false || (m.transparent && m.opacity < .6) || m.blending === THREE.AdditiveBlending) return; meshes.push(o); });
  const f = (H / 2) / Math.tan(camera.fov * Math.PI / 360);
  const proj = v => { const q = v.clone().project(camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z]; };
  const camR = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), camU = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const info = poses.map(P => { const sc = P.look.scale || 1, HR = (P.look.headR || .26) * sc; const d = P.head.distanceTo(camera.position);
    const [x, y, z] = proj(P.head); const r = HR * f / d; const toCam = camera.position.clone().sub(P.head).normalize();
    const feet = [proj(P.toeL), proj(P.toeR), proj(P.heelL)]; const yb = Math.max(...feet.map(q => q[1]));
    return { P, n: P.key, x, y, r, d, z, behind: z > 1, face: P.hZ.dot(toCam), yb }; });
  const out = [];
  for (const A of info) {
    const fl = [];
    if (A.behind) { continue; }
    const offX = Math.max(0, A.r - A.x, A.x + A.r - W), offY = Math.max(0, A.r - A.y, A.y + A.r - H);
    if (A.x < -A.r || A.x > W + A.r || A.y < -A.r || A.y > H + A.r) { out.push({ n: A.n, off: 1, r: Math.round(A.r) }); continue; }
    const cut = Math.max(offX, offY) / (2 * A.r); if (cut > .15) fl.push('CUT' + Math.round(cut * 100));
    if (A.r > 360) fl.push('HUGE');
    if (A.face < -.15 && A.r > 70) fl.push('BACK' + Math.round(A.r));
    if (A.y > 1120 && A.y < 1300 && A.r < 160) fl.push('CAPTION');
    // scene occlusion of the face: 9 samples
    let hid = 0, N = 0; for (const [u, v] of [[0, 0], [.55, 0], [-.55, 0], [0, .55], [0, -.55], [.4, .4], [-.4, .4], [.4, -.4], [-.4, -.4]]) { const p = A.P.head.clone().addScaledVector(camR, u * A.P.look.headR * (A.P.look.scale || 1)).addScaledVector(camU, v * A.P.look.headR * (A.P.look.scale || 1)); const dir = p.clone().sub(camera.position); const L = dir.length(); RC.set(camera.position, dir.normalize()); RC.far = L - .3 * (A.P.look.headR || .26); RC.near = camera.near; const h = RC.intersectObjects(meshes, false); N++; if (h.length) hid++; }
    if (hid / N > .3) fl.push('PROP' + Math.round(100 * hid / N));
    // other actors in front of the face
    for (const B of info) { if (B === A || B.behind || B.d >= A.d - .1) continue; const dx = B.x - A.x, dy = B.y - A.y; const dist = Math.hypot(dx, dy);
      // head-on-head overlap, or body capsule covering the face
      let cov = dist < B.r + A.r * .5;
      if (!cov) { const [bx1, by1] = proj(B.P.bodyTop), [bx2, by2] = proj(B.P.bodyBot); const bw = (B.P.look.bodyR || .17) * (B.P.look.scale || 1) * f / B.d; const ax = A.x - bx1, ay = A.y - by1, ex = bx2 - bx1, ey = by2 - by1; const u = cl((ax * ex + ay * ey) / (ex * ex + ey * ey || 1), 0, 1); cov = Math.hypot(ax - u * ex, ay - u * ey) < bw + A.r * .5; }
      if (cov) fl.push('BY:' + B.n); }
    out.push({ n: A.n, x: Math.round(A.x), y: Math.round(A.y), r: Math.round(A.r), fl });
  }
  return { T: +T.toFixed(2), shot: sh.at, out };
};

(async () => {
  try {
    await document.fonts.load(FONT_C); await document.fonts.load("900 70px Nunito");
    EP = await (await fetch(`/build/${EPN}.timed.json`)).json();
    MOD = await import(`./${EPN}.js`);
    if (MOD.TOY) celShading();
    if (MOD.FLAT) { celShading(); drawer = new Flat(W, H); tCol.image = drawer.A; tDep.image = drawer.D; tCol.needsUpdate = tDep.needsUpdate = true; }
    if (MOD.PUPPET) { celShading(); drawer = new Puppet(W, H); tCol.image = drawer.A; tDep.image = drawer.D; tCol.needsUpdate = tDep.needsUpdate = true; }
    if (MOD.init) await MOD.init(renderer);
    window.TOTAL = EP.total; window.FPS = FPS; window.__ready = true;
  } catch (e) { console.error('INIT', e.message, e.stack); window.__err = e.message; }
})();
