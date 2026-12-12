// Toy characters, built from the reference analysis: real 3D primitives (sphere head with no neck, pill body, rigid tube limbs,
// mitten-ball hands, rounded shoe tips), toon-shaded by the scene's own lights with coloured shadows and a rim, a thick navy
// inverted-hull outline on every piece (white sticker border is a screen pass in main.js), the face as a decal that slides
// around the head ball, hair as a helmet cap with a zig-zag fringe, clothes as prints on the body, accessories as 3D props.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;
export const TU = { focal: { value: 2800 }, ink: { value: new THREE.Color(0x07061c) }, rim: { value: new THREE.Color(0, 0, 0) }, rimDir: { value: V(0, 0, 1) } };
export const TOY_LAYER = 3;

// ---------- materials ----------
let GRAD = null;
function grad() { if (GRAD) return GRAD; const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]); GRAD = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; return GRAD; }
// map: 'cyl' (atan around y, v from y0..y1) or 'sph' (lat/long) projection computed from object-space position
export function toon(color, o = {}) {
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap: grad() });
  if (o.map) { m.map = o.map; }
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  if (o.alphaTest) { m.alphaTest = o.alphaTest; m.side = THREE.DoubleSide; }
  const proj = o.proj || null, y0 = o.y0 ?? -1, y1 = o.y1 ?? 1, rad = o.r ?? 1, gloss = o.gloss ?? 0;
  m.onBeforeCompile = sh => {
    sh.uniforms.uRim = TU.rim; sh.uniforms.uRimDir = TU.rimDir;
    sh.vertexShader = 'varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position;');
    let f = 'uniform vec3 uRim; uniform vec3 uRimDir; varying vec3 vOP;\n' + sh.fragmentShader;
    if (proj && o.map) {
      const uv = proj === 'sph' ? `vec3 pn=normalize(vOP); vec2 PUV=vec2(atan(pn.x,pn.z)/6.28318+.5, asin(clamp(pn.y,-1.,1.))/3.14159+.5);`
        : `vec2 PUV=vec2(atan(vOP.x,vOP.z)/6.28318+.5, (vOP.y-(${y0.toFixed(4)}))/(${(y1 - y0).toFixed(4)}));`;
      f = f.replace('#include <map_fragment>', `${uv} vec4 sampledDiffuseColor = texture2D(map, PUV); diffuseColor *= sampledDiffuseColor;`);
      if (o.alphaTest) f = f.replace('#include <alphatest_fragment>', `if (diffuseColor.a < ${o.alphaTest.toFixed(3)}) discard;`);
    }
    // rim light on the light-facing edge + optional gloss spot (masks, nose)
    f = f.replace('#include <opaque_fragment>', `{ vec3 vd=normalize(vViewPosition); float fr=1.-clamp(dot(normal,vd),0.,1.);
      float side=clamp(dot(normal,uRimDir)*.8+.35,0.,1.); outgoingLight += uRim*smoothstep(.55,.72,fr)*side*diffuseColor.rgb*1.6;
      ${gloss ? `vec3 hv=normalize(uRimDir+vd); outgoingLight += vec3(${gloss.toFixed(2)})*smoothstep(.93,.96,dot(normal,hv));` : ''} }
      #include <opaque_fragment>`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `toon${proj}${y0}${y1}${gloss}${o.alphaTest || 0}`;
  return m;
}
// constant-screen-width inverted hull (thicker in close-ups, never hairline in wides)
const HULLS = {};
export function hullMat(o = {}) {
  const k = (o.map ? 'm' : '') + (o.proj || '') + (o.y0 ?? '') + (o.k ?? 1);
  if (HULLS[k] && !o.map) return HULLS[k];
  const m = new THREE.ShaderMaterial({
    uniforms: { uFocal: TU.focal, uInk: TU.ink, uK: { value: o.k ?? 1 }, map: { value: o.map || null } },
    vertexShader: `uniform float uFocal, uK; varying vec3 vOP; void main(){ vOP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal);
      float d=-mv.z; float px=clamp(10.5*pow(max(d,.2)/1.6,-.55),3.2,13.)*uK; mv.xyz+=n*px*d/uFocal; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uInk; ${o.map ? 'uniform sampler2D map;' : ''} varying vec3 vOP; void main(){
      ${o.map ? (o.proj === 'sph' ? `vec3 pn=normalize(vOP); vec2 PUV=vec2(atan(pn.x,pn.z)/6.28318+.5, asin(clamp(pn.y,-1.,1.))/3.14159+.5); if(texture2D(map,PUV).a<.5) discard;` : '') : ''}
      gl_FragColor=vec4(uInk,1.); }`,
    side: THREE.BackSide,
  });
  if (!o.map) HULLS[k] = m; return m;
}
// mesh + its outline hull
export function part(parent, geo, material, o = {}) {
  const me = new THREE.Mesh(geo, material); me.castShadow = o.cast ?? true; me.receiveShadow = true; parent.add(me);
  if (o.hull !== false) { const h = new THREE.Mesh(geo, o.hullMat || hullMat({ k: o.k })); h.castShadow = false; h.receiveShadow = false; h.userData.hull = true; me.add(h); }
  if (o.p) me.position.set(...o.p); if (o.s) me.scale.set(...o.s); if (o.r) me.rotation.set(...o.r);
  return me;
}
const G = {};
const geo = (k, f) => G[k] || (G[k] = f());
const sphG = (seg = 32) => geo('sph' + seg, () => new THREE.SphereGeometry(1, seg, Math.round(seg * .7)));
const capG = (r, len) => geo('cap' + r + '_' + len, () => { const g = new THREE.CapsuleGeometry(r, len, 8, 20); return g; });
const cylG = (rt, rb, h, seg = 28) => geo(`cyl${rt}_${rb}_${h}_${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));

// ---------- canvas helpers ----------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t; }
const INK = '#0b0a20';

// ---------- face decal (equirect on the head ball; front = canvas x 512) ----------
// expression = { eyes, brows, mouth, blush, tears, sweat, lines, glow }
export const EXPR = {
  neutral: { eyes: 'dot', brows: 'flat', mouth: 'line' },
  calm: { eyes: 'dot', brows: 'soft', mouth: 'smile' },
  happy: { eyes: 'happy', brows: 'soft', mouth: 'open_smile', blush: .5 },
  grin: { eyes: 'dot', brows: 'up', mouth: 'grin' },
  bigsmile: { eyes: 'happy', brows: 'up', mouth: 'grin', blush: .4 },
  excited: { eyes: 'big', brows: 'up', mouth: 'open_smile', blush: .6, sparkle: 1 },
  surprised: { eyes: 'big', brows: 'up', mouth: 'o' },
  shock: { eyes: 'shock', brows: 'up', mouth: 'open', lines: 1 },
  scared: { eyes: 'shock', brows: 'worried', mouth: 'wobble', sweat: 1 },
  scream: { eyes: 'squeeze', brows: 'worried', mouth: 'open' },
  worried: { eyes: 'dot', brows: 'worried', mouth: 'frown', sweat: 1 },
  sad: { eyes: 'big', brows: 'worried', mouth: 'frown' },
  cry: { eyes: 'cry', brows: 'worried', mouth: 'wail', tears: 1 },
  sob: { eyes: 'squeeze', brows: 'worried', mouth: 'wail', tears: 1 },
  tearsmile: { eyes: 'happy', brows: 'worried', mouth: 'open_smile', tears: 1, blush: .5 },
  pain: { eyes: 'squeeze', brows: 'worried', mouth: 'teeth', sweat: 1 },
  tired: { eyes: 'half', brows: 'worried', mouth: 'frown' },
  determined: { eyes: 'dot', brows: 'angry', mouth: 'line' },
  angry: { eyes: 'dot', brows: 'angry', mouth: 'teeth' },
  yell: { eyes: 'dot', brows: 'angry', mouth: 'open' },
  stern: { eyes: 'dot', brows: 'angry', mouth: 'frown' },
  sly: { eyes: 'half', brows: 'angry', mouth: 'smirk' },
  closed: { eyes: 'closed', brows: 'soft', mouth: 'smile' },
  peace: { eyes: 'closed', brows: 'soft', mouth: 'open_smile' },
  glow: { eyes: 'glow', brows: 'angry', mouth: 'line' },
  gloom: { eyes: 'dot', brows: 'worried', mouth: 'frown', shade: 1 },
  embarrassed: { eyes: 'squeeze', brows: 'worried', mouth: 'wobble', blush: 1, sweat: 1 },
};
function drawFace(c, f, E, blink) {
  const x = c.getContext('2d'); const W = c.width, H = c.height; x.clearRect(0, 0, W, H);
  x.fillStyle = f.skin; x.fillRect(0, 0, W, H);
  // scale: 1 rad = W/(2PI) px at the equator
  const K = W / 6.2832, cx = W / 2, ey = H / 2 + (f.eyeY ?? .2) * K, sp = (f.eyeSp ?? .36) * K, eS = (f.eyeS ?? 1) * K;
  const my = H / 2 + (f.mouthY ?? .52) * K;
  x.lineCap = 'round'; x.lineJoin = 'round';
  if (f.hair) { const h = f.hair; x.fillStyle = f.fringeShade || 'rgba(150,60,70,.28)'; x.beginPath(); x.moveTo(0, 0);
    for (let i = 0; i <= 240; i++) { const u = i / 240, a = (u - .5) * 6.2832, front = Math.pow(Math.cos(a / 2), 2); let y = mix(H / 2 + (h.nape ?? .35) * K, H / 2 - (h.fringe ?? .12) * K, Math.pow(front, 1.2));
      const ph = ((u * (h.teeth ?? 7) * 6.2832) % 6.2832) / 6.2832, tri = 1 - Math.abs(ph * 2 - 1); y += (h.amp ?? .16) * K * (h.backTeeth ? 1 : front) * (tri - .5) * (h.zig === false ? 0 : 1); if (h.part && Math.abs(a) < .25) y -= (1 - Math.abs(a) / .25) * h.part * K; x.lineTo(u * W, y + .075 * K); }
    x.lineTo(W, 0); x.closePath(); x.fill(); }
  if (f.muzzle) { x.fillStyle = f.muzzle; x.beginPath(); x.ellipse(cx, my - .1 * K, .26 * K, .17 * K, 0, 0, 7); x.fill(); }
  if (f.paint) f.paint(x, K, cx, ey, my, sp);
  if (E.shade) { const g = x.createLinearGradient(0, H / 2 - .7 * K, 0, ey + .1 * K); g.addColorStop(0, 'rgba(40,20,60,.75)'); g.addColorStop(1, 'rgba(40,20,60,0)'); x.fillStyle = g; x.fillRect(0, 0, W, ey + .1 * K); }
  if (E.blush) { x.fillStyle = `rgba(255,120,140,${.55 * E.blush})`; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * (sp + .1 * K), ey + .2 * K, .12 * K, .06 * K, 0, 0, 7); x.fill(); } }
  if (f.scar) { x.strokeStyle = '#9a2a22'; x.lineWidth = .016 * K; const sx = cx - sp - .02 * K, sy = ey + .16 * K; x.beginPath(); x.moveTo(sx - .1 * K, sy); x.quadraticCurveTo(sx, sy + .03 * K, sx + .1 * K, sy - .01 * K); x.stroke(); for (const d of [-.06, 0, .06]) { x.beginPath(); x.moveTo(sx + d * K, sy - .035 * K); x.lineTo(sx + d * K + .01 * K, sy + .045 * K); x.stroke(); } }
  let eyes = blink ? 'closed' : E.eyes;
  if (blink && (E.eyes === 'happy' || E.eyes === 'squeeze' || E.eyes === 'closed')) eyes = E.eyes;
  const iris = f.iris || '#1a1428';
  for (const s of [-1, 1]) {
    const ex = cx + s * sp;
    x.save(); x.translate(ex, ey);
    const w = .095 * eS, h = .13 * eS;
    if (eyes === 'dot') { x.fillStyle = INK; x.beginPath(); x.ellipse(0, 0, w * .62, h * .72, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-w * .2, -h * .3, w * .2, 0, 7); x.fill(); if (f.lash) { x.strokeStyle = INK; x.lineWidth = .02 * K; x.beginPath(); x.moveTo(-w * .2 * s, -h * .7); x.lineTo(w * 1.0 * s, -h * .95); x.stroke(); } }
    else if (eyes === 'big' || eyes === 'cry' || eyes === 'shock' || eyes === 'glow') {
      const bw = w * 1.35, bh = h * 1.25;
      x.fillStyle = eyes === 'glow' ? '#ffe0e0' : '#ffffff'; x.beginPath(); x.ellipse(0, 0, bw, bh, 0, 0, 7); x.fill();
      const ir = eyes === 'shock' ? .32 : .72; x.fillStyle = eyes === 'glow' ? '#ff2a2a' : iris; x.beginPath(); x.ellipse(0, bh * .08, bw * ir, bh * ir * .95, 0, 0, 7); x.fill();
      if (eyes !== 'shock') { x.fillStyle = eyes === 'glow' ? '#ffd0d0' : INK; x.beginPath(); x.ellipse(0, bh * .1, bw * .32, bh * .36, 0, 0, 7); x.fill(); }
      x.fillStyle = '#fff'; x.beginPath(); x.arc(-bw * .3, -bh * .3, bw * .26, 0, 7); x.fill(); x.beginPath(); x.arc(bw * .25, bh * .3, bw * .11, 0, 7); x.fill();
      if (eyes === 'cry') { x.fillStyle = 'rgba(140,200,255,.55)'; x.beginPath(); x.ellipse(0, bh * .45, bw * .95, bh * .5, 0, 0, Math.PI); x.fill(); }
      x.strokeStyle = INK; x.lineWidth = .028 * K; x.beginPath(); x.ellipse(0, 0, bw, bh, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); x.lineWidth = .014 * K; x.beginPath(); x.ellipse(0, 0, bw, bh, 0, 0, 7); x.stroke();
      if (eyes === 'glow') { x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(0, 0, 0, 0, 0, bw * 2); g.addColorStop(0, 'rgba(255,60,60,.6)'); g.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = g; x.fillRect(-bw * 2, -bw * 2, bw * 4, bw * 4); x.globalCompositeOperation = 'source-over'; }
    }
    else if (eyes === 'happy') { x.strokeStyle = INK; x.lineWidth = .035 * K; x.beginPath(); x.arc(0, h * .25, w * .8, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    else if (eyes === 'closed') { x.strokeStyle = INK; x.lineWidth = .03 * K; x.beginPath(); x.arc(0, -h * .25, w * .8, Math.PI * .15, Math.PI * .85); x.stroke(); }
    else if (eyes === 'half') { x.fillStyle = INK; x.beginPath(); x.ellipse(0, h * .15, w * .62, h * .45, 0, 0, Math.PI); x.fill(); x.strokeStyle = INK; x.lineWidth = .028 * K; x.beginPath(); x.moveTo(-w * .9, 0); x.lineTo(w * .9, 0); x.stroke(); }
    else if (eyes === 'squeeze') { x.strokeStyle = INK; x.lineWidth = .035 * K; x.beginPath(); x.moveTo(-w * .8 * s, -h * .55); x.lineTo(w * .7 * s, 0); x.lineTo(-w * .8 * s, h * .55); x.stroke(); }
    x.restore();
    // brows
    const by = ey - .2 * eS * (eyes === 'big' || eyes === 'cry' || eyes === 'shock' ? 1.25 : 1), bx = ex;
    const b = blink ? E.brows : E.brows;
    if (b && b !== 'none' && !f.noBrows) { x.strokeStyle = f.brow || INK; x.lineWidth = .034 * K; x.beginPath();
      const t = { flat: [0, 0], soft: [.01, -.01], up: [-.05, -.02], worried: [.05, -.04], angry: [-.06, .05] }[b] || [0, 0];
      // t[0]: inner end rises(-)/drops(+) relative to outer; t[1]: overall shift
      const inner = bx - s * .06 * K, outer = bx + s * .1 * K;
      x.moveTo(inner, by + (t[1] - t[0]) * K * -1 + (b === 'angry' ? .05 * K : b === 'worried' ? -.04 * K : 0)); x.lineTo(outer, by + t[1] * K + (b === 'angry' ? -.02 * K : b === 'worried' ? .02 * K : 0)); x.stroke(); }
  }
  // mouth
  const m = E.mouth, mw = (f.mouthW ?? 1) * K;
  x.strokeStyle = INK; x.lineWidth = .026 * K; x.fillStyle = '#5a1020';
  const open = (w2, h2, round) => { x.beginPath(); if (round) x.ellipse(cx, my, w2, h2, 0, 0, 7); else { x.moveTo(cx - w2, my - h2 * .3); x.quadraticCurveTo(cx, my - h2 * .5, cx + w2, my - h2 * .3); x.quadraticCurveTo(cx + w2 * .9, my + h2 * 1.1, cx, my + h2); x.quadraticCurveTo(cx - w2 * .9, my + h2 * 1.1, cx - w2, my - h2 * .3); } x.fill(); x.save(); x.clip(); x.fillStyle = '#e8606a'; x.beginPath(); x.ellipse(cx, my + h2 * .9, w2 * .6, h2 * .5, 0, 0, 7); x.fill(); x.restore(); x.stroke(); };
  if (m === 'line') { x.beginPath(); x.moveTo(cx - .07 * mw, my); x.lineTo(cx + .07 * mw, my); x.stroke(); }
  else if (m === 'smile') { x.beginPath(); x.arc(cx, my - .07 * mw, .09 * mw, Math.PI * .2, Math.PI * .8); x.stroke(); }
  else if (m === 'frown') { x.beginPath(); x.arc(cx, my + .07 * mw, .07 * mw, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); }
  else if (m === 'open_smile') { x.beginPath(); x.moveTo(cx - .11 * mw, my - .02 * mw); x.quadraticCurveTo(cx, my + .2 * mw, cx + .11 * mw, my - .02 * mw); x.closePath(); x.fill(); x.save(); x.clip(); x.fillStyle = '#e8606a'; x.beginPath(); x.ellipse(cx, my + .1 * mw, .07 * mw, .05 * mw, 0, 0, 7); x.fill(); x.restore(); x.stroke(); }
  else if (m === 'grin') { x.beginPath(); x.moveTo(cx - .14 * mw, my - .03 * mw); x.quadraticCurveTo(cx, my + .2 * mw, cx + .14 * mw, my - .03 * mw); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.lineWidth = .012 * K; x.beginPath(); x.moveTo(cx - .12 * mw, my + .03 * mw); x.quadraticCurveTo(cx, my + .07 * mw, cx + .12 * mw, my + .03 * mw); x.stroke(); }
  else if (m === 'teeth') { const w2 = .12 * mw, h2 = .05 * mw; x.fillStyle = '#fff'; x.beginPath(); x.rect(cx - w2, my - h2, w2 * 2, h2 * 2); x.fill(); x.stroke(); x.lineWidth = .01 * K; x.beginPath(); x.moveTo(cx - w2, my); x.lineTo(cx + w2, my); for (let i = -3; i <= 3; i++) { x.moveTo(cx + i * w2 / 4, my - h2); x.lineTo(cx + i * w2 / 4, my + h2); } x.stroke(); }
  else if (m === 'open') open(.11 * mw, .12 * mw, false);
  else if (m === 'wail') open(.13 * mw, .1 * mw, false);
  else if (m === 'o') open(.045 * mw, .06 * mw, true);
  else if (m === 'smirk') { x.beginPath(); x.moveTo(cx - .1 * mw, my); x.quadraticCurveTo(cx + .02 * mw, my + .05 * mw, cx + .12 * mw, my - .05 * mw); x.stroke(); }
  else if (m === 'wobble') { x.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8; x.lineTo(cx - .1 * mw + u * .2 * mw, my + Math.sin(u * 12.6) * .015 * mw); } x.stroke(); }
  if (f.mouthPaint) f.mouthPaint(x, K, cx, my, E);
  if (E.tears) { x.fillStyle = 'rgba(120,190,255,.9)'; x.strokeStyle = '#3a6ac0'; x.lineWidth = .01 * K; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * sp - .03 * K, ey + .12 * K); x.quadraticCurveTo(cx + s * (sp + .06 * K), ey + .4 * K, cx + s * sp - .02 * K, ey + .75 * K); x.lineTo(cx + s * sp + .05 * K, ey + .75 * K); x.quadraticCurveTo(cx + s * (sp + .1 * K), ey + .35 * K, cx + s * sp + .04 * K, ey + .12 * K); x.fill(); x.stroke(); } }
  if (E.lines) { x.strokeStyle = 'rgba(40,30,80,.65)'; x.lineWidth = .012 * K; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(cx + i * .07 * K, H / 2 - .55 * K); x.lineTo(cx + i * .07 * K, H / 2 - .3 * K); x.stroke(); } }
  if (E.sweat) { x.fillStyle = '#9ad4ff'; x.strokeStyle = '#2a5aa0'; x.lineWidth = .012 * K; const sx = cx + sp + .25 * K, sy = H / 2 - .3 * K; x.beginPath(); x.moveTo(sx, sy - .1 * K); x.quadraticCurveTo(sx + .07 * K, sy + .03 * K, sx, sy + .06 * K); x.quadraticCurveTo(sx - .07 * K, sy + .03 * K, sx, sy - .1 * K); x.fill(); x.stroke(); }
}

// ---------- hair cap texture: top/back of the ball, zig-zag fringe over the forehead ----------
function drawHair(c, h) {
  const x = c.getContext('2d'), W = c.width, H = c.height, K = W / 6.2832, cx = W / 2; x.clearRect(0, 0, W, H);
  const line = [];
  for (let i = 0; i <= 240; i++) { const u = i / 240, px = u * W; const a = (u - .5) * 6.2832; // a=0 front
    const front = Math.pow(Math.cos(a / 2), 2); // 1 at front, 0 at back
    let y = mix(H / 2 + (h.nape ?? .35) * K, H / 2 - (h.fringe ?? .12) * K, Math.pow(front, 1.2));
    const tooth = h.teeth ?? 7, amp = (h.amp ?? .16) * K * (h.backTeeth ? 1 : front);
    const ph = ((u * tooth * 6.2832 / 1) % 6.2832) / 6.2832; const tri = 1 - Math.abs(ph * 2 - 1);
    y += amp * (tri - .5) * (h.zig === false ? 0 : 1);
    if (h.part && Math.abs(a) < .25) y -= (1 - Math.abs(a) / .25) * h.part * K;
    if (h.side) y += Math.sin(a) * h.side * K;
    line.push([px, y]); }
  x.beginPath(); x.moveTo(0, 0); for (const [px, y] of line) x.lineTo(px, y); x.lineTo(W, 0); x.closePath();
  x.fillStyle = h.col; x.fill();
  // highlight band + strands
  x.save(); x.clip();
  x.fillStyle = h.hi || 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(cx - .15 * K, H / 2 - .75 * K, .55 * K, .1 * K, -.15, 0, 7); x.fill();
  x.strokeStyle = h.strand || 'rgba(0,0,0,.35)'; x.lineWidth = .012 * K;
  for (let i = 0; i < 22; i++) { const u = (i + .5) / 22, px = u * W; const ly = line[Math.round(u * 240)][1]; x.beginPath(); x.moveTo(px + .05 * K, H / 2 - 1.2 * K); x.quadraticCurveTo(px, ly - .4 * K, px - .02 * K, ly - .12 * K); x.stroke(); }
  x.restore();
  x.strokeStyle = INK; x.lineWidth = .03 * K; x.beginPath(); line.forEach(([px, y], i) => i ? x.lineTo(px, y) : x.moveTo(px, y)); x.stroke();
  if (h.shadow !== false) { // hair casts a hard shadow band on the forehead (drawn into the face by the caller via faceShade)
  }
}
function patternCanvas(spec) {
  // body print in cylindrical coords: x 0..512 around (front = 256), y 0..512 bottom->top flipped (canvas top = body top)
  const c = canvas(512, 512), x = c.getContext('2d'); const W = 512, H = 512; const F = W / 2;
  x.fillStyle = spec.base; x.fillRect(0, 0, W, H);
  if (spec.paint) spec.paint(x, W, H, F);
  return c;
}

// ---------- the toy ----------
// spec: { headR, bodyR, bodyH, legL, armL, legR, armR, handR, skin, face:{...}, hair:{...}|null, body:{base, paint}, legs:{col, shoe, shoeCol, cuff}, arms:{col, sleeveL}, props(fn), scale }
export class Toy {
  constructor(spec) {
    this.spec = spec; const s = spec; const R = s.headR ?? .2;
    this.root = new THREE.Group(); this.root.name = s.name || 'toy'; this.root.userData.toy = true;
    const body = this.bodyG = new THREE.Group(); this.root.add(body);
    const legL = s.legL ?? .5, bR = s.bodyR ?? .15, bH = s.bodyH ?? .55;
    this.hipY = legL; this.bodyH = bH;
    // pelvis pivot (lean/tilt/squash happen here)
    this.pel = new THREE.Group(); this.pel.position.y = legL; body.add(this.pel);
    // body pill (front = +z), print projected around it
    const bodyMap = s.body ? ctex(patternCanvas(s.body)) : null; if (bodyMap) bodyMap.flipY = true;
    const capLen = Math.max(.01, bH - 2 * bR);
    const bm = toon(s.body?.tint || '#ffffff', { map: bodyMap, proj: 'cyl', y0: -bH / 2, y1: bH / 2 });
    this.torso = part(this.pel, capG(bR, +capLen.toFixed(3)), bm, { p: [0, bH / 2 - .02, 0], s: [1, 1, s.bodyZ ?? .82] });
    if (s.belly) this.torso.scale.x *= s.belly;
    // neckless head sits on the pill
    this.headPiv = new THREE.Group(); this.headPiv.position.y = bH - .02 + R * (s.headSink ?? .72); this.pel.add(this.headPiv);
    this.faceC = canvas(1024, 512); this.faceT = ctex(this.faceC);
    if (s.hair && s.face && !s.face.hair) s.face.hair = s.hair;
    const hm = toon('#ffffff', { map: this.faceT, proj: 'sph' });
    this.head = part(this.headPiv, sphG(48), hm, { s: [R, R * (s.headY ?? 1), R * (s.headZ ?? 1)] });
    if (s.hair) { const hc = canvas(1024, 512); drawHair(hc, s.hair); const ht = ctex(hc); this.hairM = toon('#ffffff', { map: ht, proj: 'sph', alphaTest: .5 });
      const hr = 1.045; const hair = part(this.headPiv, sphG(48), this.hairM, { s: [R * hr, R * hr * (s.headY ?? 1), R * hr * (s.headZ ?? 1)], hullMat: hullMat({ map: ht, proj: 'sph' }) }); this.hair = hair; }
    // shoulders / arms (rigid tube + mitten ball)
    const aL = s.armL ?? .34, aR = s.armR ?? .042, hR = s.handR ?? .065, sw = bR * (s.shoulderW ?? .95), sy = bH * (s.shoulderY ?? .78);
    this.arms = [-1, 1].map(sd => { const piv = new THREE.Group(); piv.position.set(sd * sw, sy, 0); this.pel.add(piv);
      const sleeve = s.arms?.col || s.skin; const am = toon(sleeve); part(piv, capG(aR, +(aL - 2 * aR).toFixed(3)), am, { p: [0, -aL / 2 + aR, 0] });
      if (s.arms?.cuff) part(piv, sphG(20), toon(s.arms.cuff), { p: [0, -aL + aR * 1.6, 0], s: [aR * 1.7, aR * 1.2, aR * 1.7] });
      const hand = new THREE.Group(); hand.position.y = -aL; piv.add(hand); part(hand, sphG(24), toon(s.handCol || s.skin), { s: [hR, hR * 1.05, hR * .95] });
      return { piv, hand, sd }; });
    // legs
    const lR = s.legR ?? .036;
    this.legs = [-1, 1].map(sd => { const piv = new THREE.Group(); piv.position.set(sd * bR * (s.hipW ?? .5), legL, 0); body.add(piv);
      const lc = s.legs?.col || s.skin; part(piv, capG(lR, +(legL - 2 * lR).toFixed(3)), toon(lc), { p: [0, -legL / 2 + lR, 0] });
      if (s.legs?.short) part(piv, capG(lR * 1.9, +(s.legs.short).toFixed(3)), toon(s.legs.shortCol), { p: [0, -s.legs.short / 2 - lR * .6, 0] });
      if (s.legs?.cuff) part(piv, sphG(20), toon(s.legs.cuff), { p: [0, -(s.legs.cuffY ?? .2), 0], s: [lR * 2.6, lR * 1.6, lR * 2.6] });
      const foot = new THREE.Group(); foot.position.y = -legL + .03; piv.add(foot);
      const fs = s.legs?.foot ?? [.055, .045, .085]; part(foot, sphG(20), toon(s.legs?.shoe || '#f4f0ea'), { p: [0, .01, fs[2] * .35], s: fs });
      return { piv, foot, sd }; });
    // accessories
    if (s.build) s.build(this, { R, bR, bH, part, toon, sphG, capG, cylG, hullMat });
    this.head.receiveShadow = false; this.headPiv.traverse(o => { if (o.isMesh && o !== this.head) { o.castShadow = false; } });
    this.expr = null; this.blink = false; this.exprKey = '';
    this.setExpr('neutral');
    this.root.traverse(o => { o.userData.toyPart = true; });
  }
  setExpr(name, blink = false) {
    const E = typeof name === 'string' ? (EXPR[name] || EXPR.neutral) : name; const key = JSON.stringify(E) + blink;
    if (key === this.exprKey) return; this.exprKey = key; drawFace(this.faceC, this.spec.face || {}, E, blink); this.faceT.needsUpdate = true;
    if (this.spec.onExpr) this.spec.onExpr(this, E);
  }
  // P: x,y,z,yaw, lean, tilt, sq, hy,hp,hr (head), aL:[pitch,out,twist], aR, lL, lR (pitch), expr, blink
  apply(P) {
    const s = this.spec, sc = s.scale ?? 1;
    this.root.position.set(P.x || 0, P.y || 0, P.z || 0); this.root.rotation.set(0, P.yaw || 0, 0); this.root.scale.setScalar(sc);
    const sq = P.sq ?? 1; this.pel.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    this.pel.rotation.set(P.lean || 0, 0, P.tilt || 0);
    this.headPiv.rotation.set(P.hp || 0, P.hy || 0, P.hr || 0, 'YXZ');
    const arm = (a, v) => { if (!v) v = [0, .1, 0]; a.piv.rotation.set(-v[0], v[2] || 0, a.sd * v[1], 'XZY'); };
    arm(this.arms[0], P.aL); arm(this.arms[1], P.aR);
    this.legs[0].piv.rotation.set(-(P.lL || 0), 0, -(P.lLo || 0)); this.legs[1].piv.rotation.set(-(P.lR || 0), 0, (P.lRo || 0));
    // keep feet on the ground when legs swing (raise body by leg arc)
    const drop = (1 - Math.cos(Math.max(Math.abs(P.lL || 0), Math.abs(P.lR || 0)) * .5)) * 0;
    this.bodyG.position.y = -drop + (P.crouch || 0) * -(s.legL ?? .5) * .4;
    if (P.expr) this.setExpr(P.expr, !!P.blink);
    if (s.animate) s.animate(this, P);
  }
}

// ---------- pose library & keyframed actor ----------
export const ARMS = { // [pitch forward(+), out(+), twist]
  rest: [0, .14], relax: [.1, .2], wave: [.2, 2.7], up: [3.0, .25], cheer: [2.7, .55], point: [1.45, .15], reach: [1.2, .1], hip: [-.25, .7], cross: [.95, -.9, .3],
  cover: [2.25, -.45, .2], shield: [1.9, -.25], punch: [1.6, -.05], windup: [-.6, .35], hold: [.9, .05], beg: [1.3, -.3], shrug: [.2, 1.0], fist: [2.2, .2], open: [.5, .9], heart: [.7, -.35], back: [-.4, .2], wipe: [2.1, -.6, .4], bottle: [.6, .3], tip: [2.9, -.2],
};
const lerpA = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2] || 0, b[2] || 0, k)];
function track(keys, t, def) { if (!keys || !keys.length) return def; let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; return keys[i]; }
// keys: pos [[t,x,z]], yaw [[t,v]], arms [[t, L, R]], expr [[t,name]], look [[t,yaw,pitch]], hop [[t,h]], lean [[t,v]], walk [[t,0|1]], sq [[t,v]], tilt [[t,v]], crouch [[t,v]], legs [[t,lL,lR]], y [[t,v]]
export class Actor {
  constructor(toy, keys = {}, o = {}) { this.toy = toy; this.k = keys; this.o = o; this.seed = (o.seed ?? Math.random() * 10); }
  num(name, t, def = 0, dur = .25) { const K = this.k[name]; if (!K) return def; let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++;
    if (t < K[0][0]) return K[0][1]; const a = K[i]; if (i === K.length - 1) return a[1]; const b = K[i + 1]; const e = Math.min(dur, b[0] - a[0]); return mix(a[1], b[1], ss(b[0] - e, b[0], t)); }
  pose(t) {
    const k = this.k, P = {};
    // position along path (linear with eased ends per segment)
    const pk = k.pos || [[0, this.o.x || 0, this.o.z || 0]]; let i = 0; while (i < pk.length - 1 && t >= pk[i + 1][0]) i++;
    let x = pk[i][1], z = pk[i][2], moving = 0;
    if (i < pk.length - 1 && t >= pk[i][0]) { const a = pk[i], b = pk[i + 1]; const u = cl((t - a[0]) / (b[0] - a[0])); const e = ss(0, 1, u) * .5 + u * .5; x = mix(a[1], b[1], e); z = mix(a[2], b[2], e); moving = (a[1] !== b[1] || a[2] !== b[2]) ? 1 : 0; }
    else if (t < pk[0][0]) { x = pk[0][1]; z = pk[0][2]; }
    P.x = x; P.z = z;
    P.yaw = this.num('yaw', t, this.o.yaw || 0, .3);
    const walk = k.walk ? this.num('walk', t, 0, .15) : moving;
    const ph = (t + this.seed) * (this.o.cadence || 8.5);
    // tiny idle: breathing bob + sway, blinks
    const br = Math.sin((t + this.seed) * 2.1);
    P.sq = 1 + br * .012 + this.num('sq', t, 0, .08);
    P.lean = this.num('lean', t, 0, .2) + walk * .08; P.tilt = this.num('tilt', t, 0, .2) + Math.sin((t + this.seed) * .9) * .012 + walk * Math.sin(ph) * .05;
    P.y = Math.max(0, this.num('y', t, 0, .2)) + walk * Math.abs(Math.sin(ph)) * .035;
    // hops: [t, height] -> quick arc .35s with squash
    for (const [ht, hh] of (k.hop || [])) { const u = (t - ht) / .38; if (u > 0 && u < 1) { P.y += Math.sin(u * Math.PI) * hh; P.sq += (u < .15 ? -.12 : u > .85 ? -.1 : .06); } }
    // jolt on reaction: [t, k]
    for (const [jt, jk] of (k.jolt || [])) { const u = t - jt; if (u > 0 && u < .35) { const e = Math.exp(-u * 12) * Math.sin(u * 40); P.sq += e * .12 * jk; P.tilt += e * .05 * jk; } }
    // arms: snap between poses (3 frames wind, ease)
    const ak = k.arms || [[0, 'rest', 'rest']]; let j = 0; while (j < ak.length - 1 && t >= ak[j + 1][0]) j++;
    const pa = n => typeof n === 'string' ? (ARMS[n] || ARMS.rest) : n;
    const blendA = side => { const cur = pa(ak[j][side]); if (j === 0 || t - ak[j][0] > .18) return cur; const prev = pa(ak[j - 1][side]); return lerpA(prev, cur, ss(0, .18, t - ak[j][0])); };
    P.aL = blendA(1); P.aR = blendA(2);
    if (walk > .01) { const sw = Math.sin(ph) * .55 * walk; if (ak[j][1] === 'rest') P.aL = [sw, .14]; if (ak[j][2] === 'rest') P.aR = [-sw, .14]; P.lL = -sw * 1.05; P.lR = sw * 1.05; }
    else { P.lL = this.num('lL', t, 0, .15); P.lR = this.num('lR', t, 0, .15); }
    // arm micro-motion so held poses breathe
    P.aL = [P.aL[0] + br * .025, P.aL[1], P.aL[2]]; P.aR = [P.aR[0] - br * .025, P.aR[1], P.aR[2]];
    // wave gesture oscillates
    const wv = (n, side) => { if (ak[j][side] === 'wave') { const a = side === 1 ? P.aL : P.aR; a[1] += Math.sin(t * 9) * .3; } };
    wv(0, 1); wv(0, 2);
    P.hy = this.num('hy', t, 0, .25) + Math.sin((t + this.seed) * .7) * .03; P.hp = this.num('hp', t, 0, .25) + br * .01; P.hr = this.num('hr', t, 0, .2);
    P.crouch = this.num('crouch', t, 0, .25);
    const ex = track(k.expr, t, [0, 'neutral']); P.expr = ex[1];
    // blink every ~2.8s for 3 frames
    const bt = ((t + this.seed * 1.7) % 2.9); P.blink = bt > 2.78;
    if (this.o.extra) this.o.extra(P, t);
    return P;
  }
  update(t) { const P = this.pose(t); this.toy.apply(P); this.P = P; return P; }
}

// ---------- toy quadruped reindeer (herd, flashbacks) ----------
export function toyDeer(o = {}) {
  const root = new THREE.Group(); const fur = toon(o.fur || '#8a5230'), belly = toon('#ead6b8'), dk = toon('#3a2618'), ant = toon(o.ant || '#d8bc90');
  part(root, capG(.26, .5), fur, { p: [0, .78, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, .9] });
  part(root, sphG(20), belly, { p: [0, .66, .08], s: [.2, .16, .34], hull: false });
  const neck = new THREE.Group(); neck.position.set(0, .92, .4); root.add(neck);
  part(neck, capG(.1, .28), fur, { p: [0, .16, .04], r: [.5, 0, 0] });
  const hd = new THREE.Group(); hd.position.set(0, .4, .14); neck.add(hd);
  part(hd, sphG(24), fur, { s: [.17, .16, .2] }); part(hd, sphG(16), belly, { p: [0, -.05, .15], s: [.1, .08, .11] });
  part(hd, sphG(16), toon(o.blue ? '#2f78ff' : '#26160e', { gloss: .5 }), { p: [0, -.02, .25], s: [.05, .045, .045] });
  for (const sd of [-1, 1]) { part(hd, sphG(12), dk, { p: [sd * .085, .05, .14], s: [.026, .032, .02], hull: false });
    part(hd, sphG(14), fur, { p: [sd * .16, .1, -.02], s: [.09, .035, .05], r: [0, 0, sd * .4] });
    const a = new THREE.Group(); a.position.set(sd * .07, .14, -.03); a.rotation.z = -sd * .35; hd.add(a);
    part(a, capG(.022, .22), ant, { p: [0, .13, 0] }); const b = new THREE.Group(); b.position.y = .17; b.rotation.z = sd * .9; a.add(b); part(b, capG(.018, .1), ant, { p: [0, .06, 0] });
    const c2 = new THREE.Group(); c2.position.y = .27; c2.rotation.x = -.6; a.add(c2); part(c2, capG(.018, .08), ant, { p: [0, .05, 0] }); }
  const legs = [[-.13, .32], [.13, .32], [-.13, -.3], [.13, -.3]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, .72, z); root.add(p); part(p, capG(.04, .6), fur, { p: [0, -.34, 0] }); part(p, sphG(12), dk, { p: [0, -.7, .01], s: [.05, .04, .06] }); return p; });
  part(root, sphG(12), belly, { p: [0, .9, -.5], s: [.07, .07, .06] });
  root.scale.setScalar(o.s || 1);
  root.userData.walk = (t, k = 1) => { legs.forEach((l, i) => l.rotation.x = Math.sin(t * 8 + (i === 0 || i === 3 ? 0 : Math.PI)) * .5 * k); root.children[0].position.y = .78 + Math.abs(Math.sin(t * 8)) * .02 * k; };
  root.userData.head = hd; root.userData.neck = neck;
  root.traverse(q => { q.userData.toyPart = true; }); root.userData.toy = true;
  return root;
}
export { ss, cl, mix, V };
