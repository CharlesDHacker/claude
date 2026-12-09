// HERO3D: real 3D toon characters, built to match the reference anime-explainer look:
//   a rounded-box head (~1/3 of the height) with the face painted on (projected decal), a 3D hair shell whose bangs are cut jagged over the forehead,
//   3D hair spikes, 3D hats, a boxy torso with the outfit printed on the front, chunky shoulder blocks, tube limbs, round fists, thin shins,
//   2-tone cel shading with a hard terminator, and a thick dark ink outline (inverted hull) on every part.
// Units: feet at y=0, top of head at about y=.97. The engine scales the root by A.h.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';

const INK = 0x1a1220;
const GRAD = (() => { const d = new Uint8Array([105, 105, 105, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const GRAD3 = (() => { const d = new Uint8Array([105, 105, 105, 255, 235, 235, 235, 255, 255, 255, 255, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
// FLAT 2D LOOK: unlit flat colour with one hard cel-shadow step from a fixed drawing light (upper left, toward the viewer); no gradients, no shine
const LDIR = 'normalize(vec3(-.55, .62, .56))';
function flatMat(col, map) { const m = new THREE.MeshBasicMaterial({ color: col, map: map || null, transparent: !!map, alphaTest: map ? .03 : 0 }); m.toneMapped = false;
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vN2 = normalize(normalMatrix * normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN2;').replace('#include <map_fragment>', `#include <map_fragment>
      float lit = smoothstep(.06, .12, dot(normalize(vN2), ${LDIR}));
      vec3 sh = diffuseColor.rgb * vec3(.74, .72, .86);
      diffuseColor.rgb = mix(sh, diffuseColor.rgb, lit);`); }; return m; }
const MATS = {};
const TM = (col, o = {}) => { const key = (typeof col === 'number' ? col.toString(16) : col) + JSON.stringify(o); if (MATS[key] && !o.map) return MATS[key];
  const m = flatMat(col, o.map); if (!o.map) MATS[key] = m; return m; };
// ink: back faces pushed out along the normal by a fixed thickness (object units)
const INKS = {};
const INKK = 1.35; const inkMat = (w0) => { const w = w0 * INKK; return 0 || ((w) => INKS[w] || (INKS[w] = (() => { const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(4)};`); }; return m; })()))(w); };
function part(par, geo, mat, x = 0, y = 0, z = 0, o = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.r) m.rotation.set(...o.r); m.castShadow = o.cast !== false; par.add(m);
  if (o.ink !== 0) { const h = new THREE.Mesh(geo, inkMat(o.ink ?? .008)); h.castShadow = false; m.add(h); } return m; }
const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 7, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001));
const cap = (r, L, s = 14) => new THREE.CapsuleGeometry(r, L, 6, s);
const canvasTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g, t }; };
// project a canvas onto the front (+z) of a mesh built at the origin; returns a mesh in the same local space
function decal(mesh, w, h, depth, map, o = {}) { const tmp = new THREE.Mesh(mesh.geometry); tmp.updateMatrixWorld(true);
  const geo = new DecalGeometry(tmp, new THREE.Vector3(o.x || 0, o.y || 0, depth / 2), new THREE.Euler(0, 0, 0), new THREE.Vector3(w, h, depth * 1.2));
  const dm = flatMat(0xffffff, map); Object.assign(dm, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); const m = new THREE.Mesh(geo, dm);
  m.renderOrder = 2; mesh.add(m); return m; }

// ---------------- the face ----------------
// eye: open | narrow | happy | shut | wide | squeeze; lid: angle of the upper lid cut (+ = angry slant); brow: angle (+ = angry), lift; mouth: line | smile | grin | shout | laugh | frown | o | teeth
const EXF = {
  neutral: { eye: 'open', brow: .15, mouth: 'line' }, determined: { eye: 'narrow', lid: .35, brow: .55, mouth: 'line' }, serious: { eye: 'narrow', lid: .3, brow: .5, mouth: 'frown', mw: .7 },
  angry: { eye: 'narrow', lid: .6, brow: .85, mouth: 'teeth' }, furious: { eye: 'narrow', lid: .75, brow: 1, mouth: 'shout', vein: 1 }, shout: { eye: 'narrow', lid: .45, brow: .8, mouth: 'shout' },
  smile: { eye: 'open', brow: .05, mouth: 'smile' }, happy: { eye: 'happy', brow: -.1, mouth: 'grin' }, laugh: { eye: 'happy', brow: -.15, mouth: 'laugh' }, excited: { eye: 'open', big: 1.08, brow: -.2, mouth: 'grin', sparkle: 1 },
  smug: { eye: 'narrow', lid: .1, lidTop: .45, brow: .25, mouth: 'smirk' }, confident: { eye: 'narrow', lid: .2, lidTop: .3, brow: .35, mouth: 'smirk' },
  shock: { eye: 'wide', brow: -.6, mouth: 'o', sweat: 1 }, surprised: { eye: 'wide', brow: -.5, mouth: 'o' }, scared: { eye: 'wide', brow: -.7, mouth: 'wavy', sweat: 1 },
  worry: { eye: 'open', brow: -.6, mouth: 'wavy', sweat: .6 }, sad: { eye: 'open', lid: -.4, lidTop: .3, brow: -.7, mouth: 'frown' }, cry: { eye: 'squeeze', brow: -.8, mouth: 'shout', tears: 1 },
  strain: { eye: 'squeeze', brow: .7, mouth: 'teeth' }, hurt: { eye: 'squeeze', brow: -.4, mouth: 'teeth' }, think: { eye: 'narrow', lid: -.1, lidTop: .35, brow: .1, mouth: 'line', look: .5 },
  confused: { eye: 'open', brow: -.3, browTwist: 1, mouth: 'wavy' }, awkward: { eye: 'open', brow: -.3, mouth: 'wavy', sweat: 1 }, embarrassed: { eye: 'happy', brow: -.4, mouth: 'wavy', blush: 1 }, tired: { eye: 'narrow', lid: 0, lidTop: .55, brow: -.2, mouth: 'line' },
  excitedG5: { eye: 'ring', brow: -.2, mouth: 'laugh' },
};
const ALIAS = { fierce: 'angry', evil: 'smug', grin: 'happy', horror: 'shock', pain: 'hurt', cheer: 'laugh', stern: 'serious', yell: 'shout', calm: 'smile' };
const exOf = n => EXF[n] || EXF[ALIAS[n]] || EXF.neutral;

function drawFace(g, F, st) { const S = 512; g.clearRect(0, 0, S, S); const X = exOf(st.expr), K = '#140e16', cx = S / 2, ey = S * .52, dx = S * (F.eyeGap || .19), ew = S * .075 * (X.big || 1) * (F.eyeS || 1), eh = S * .092 * (X.big || 1) * (F.eyeS || 1);
  const eyeT = st.blink && !['happy', 'squeeze', 'shut'].includes(X.eye) ? 'shut' : X.eye, iris = F.iris || null, look = (st.look || 0) + (X.look || 0);
  // blush / cheeks
  if (X.blush || F.blush) [-1, 1].forEach(s => { g.fillStyle = 'rgba(240,96,96,.45)'; g.beginPath(); g.ellipse(cx + s * dx * 1.25, ey + eh * 1.35, ew * 1.1, eh * .35, 0, 0, 7); g.fill(); });
  [-1, 1].forEach(s => { const x = cx + s * dx, y = ey; g.save();
    if (eyeT === 'happy') { g.strokeStyle = K; g.lineWidth = S * .028; g.beginPath(); g.moveTo(x - ew, y + eh * .2); g.quadraticCurveTo(x, y - eh * 1.05, x + ew, y + eh * .2); g.stroke(); g.restore(); return; }
    if (eyeT === 'shut') { g.strokeStyle = K; g.lineWidth = S * .024; g.beginPath(); g.moveTo(x - ew, y); g.quadraticCurveTo(x, y + eh * .35, x + ew, y); g.stroke(); g.restore(); return; }
    if (eyeT === 'squeeze') { g.strokeStyle = K; g.lineWidth = S * .026; g.beginPath(); g.moveTo(x + s * ew, y - eh * .6); g.lineTo(x - s * ew * .8, y); g.lineTo(x + s * ew, y + eh * .6); g.stroke(); g.restore(); return; }
    if (eyeT === 'wide') { g.fillStyle = '#fbfaf6'; g.strokeStyle = K; g.lineWidth = S * .016; g.beginPath(); g.ellipse(x, y, ew * 1.1, eh * 1.12, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = K; g.beginPath(); g.ellipse(x + look * ew * .3, y, ew * .34, eh * .38, 0, 0, 7); g.fill(); g.restore(); return; }
    if (eyeT === 'ring') { g.fillStyle = '#fbfaf6'; g.strokeStyle = K; g.lineWidth = S * .016; g.beginPath(); g.ellipse(x, y, ew * 1.08, eh * 1.0, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#e02a3a'; g.beginPath(); g.ellipse(x, y, ew * .7, eh * .7, 0, 0, 7); g.fill(); g.strokeStyle = '#fbfaf6'; g.lineWidth = S * .01; g.beginPath(); g.ellipse(x, y, ew * .45, eh * .45, 0, 0, 7); g.stroke();
      g.fillStyle = K; g.beginPath(); g.ellipse(x, y, ew * .2, eh * .2, 0, 0, 7); g.fill(); g.restore(); return; }
    // the solid anime eye: a dark rounded shape, coloured iris low, two highlights; lid cuts the top for narrow / serious looks
    const lidA = (X.lid || 0) * s, lt = X.lidTop || (eyeT === 'narrow' ? .32 : 0);
    g.beginPath(); g.ellipse(x, y, ew, eh, 0, 0, 7); g.save(); g.clip();
    g.fillStyle = K; g.fillRect(x - ew * 2, y - eh * 2, ew * 4, eh * 4);
    if (iris) { g.fillStyle = iris; g.beginPath(); g.ellipse(x + look * ew * .25, y + eh * .32, ew * .72, eh * .5, 0, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - ew * .32 + look * ew * .2, y - eh * .3, ew * .3, eh * .27, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + ew * .35 + look * ew * .2, y + eh * .38, ew * .14, 0, 7); g.fill();
    if (X.sparkle) { g.beginPath(); g.arc(x + ew * .3, y - eh * .45, ew * .12, 0, 7); g.fill(); }
    // lid cut (skin colour over the top of the eye)
    if (lt || lidA) { g.fillStyle = F.skin; g.beginPath(); const yc = y - eh + eh * 2 * lt; g.moveTo(x - ew * 1.5, yc - lidA * eh * .6 * -1); g.lineTo(x + ew * 1.5, yc + lidA * eh * .6 * -1); g.lineTo(x + ew * 1.5, y - eh * 2); g.lineTo(x - ew * 1.5, y - eh * 2); g.closePath(); g.fill(); }
    g.restore();
    // heavy upper lash line
    { const yc = y - eh + eh * 2 * lt; g.strokeStyle = K; g.lineWidth = S * .026; g.beginPath(); g.moveTo(x - ew * 1.12, yc + (lidA ? -lidA * eh * .6 * -1 : eh * .35) - (lt ? 0 : eh * .05)); g.quadraticCurveTo(x, (lt ? yc : y - eh * 1.05), x + ew * 1.12, yc + (lidA ? lidA * eh * .6 * -1 : eh * .35)); g.stroke(); }
    g.restore(); });
  // brows: thick wedges; + angle pulls the inner end down (angry), - lifts it (worried)
  const bA = X.brow || 0; [-1, 1].forEach(s => { const x = cx + s * dx, y = ey - eh * 1.55 - (X.eye === 'wide' ? eh * .25 : 0); const inner = [x - s * ew * 1.05, y + bA * eh * .55], outer = [x + s * ew * 1.15, y - bA * eh * .35 - (X.browTwist && s > 0 ? eh * .4 : 0)];
    g.fillStyle = F.brow || K; g.beginPath(); g.moveTo(inner[0], inner[1] - S * .012); g.quadraticCurveTo(x, (inner[1] + outer[1]) / 2 - S * .03, outer[0], outer[1] - S * .006); g.lineTo(outer[0], outer[1] + S * .016); g.quadraticCurveTo(x, (inner[1] + outer[1]) / 2 + S * .006, inner[0], inner[1] + S * .022); g.closePath(); g.fill(); });
  // scar (Luffy): a red stitched cut under his left eye (viewer's right)
  if (F.scar === 'stitch') { const x = cx + dx * 1.02, y = ey + eh * 1.3; g.strokeStyle = '#b42828'; g.lineWidth = S * .011; g.beginPath(); g.moveTo(x - S * .04, y + S * .006); g.lineTo(x + S * .04, y - S * .006); g.stroke();
    for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + k * S * .024 - S * .004, y - S * .018); g.lineTo(x + k * S * .024 + S * .004, y + S * .018); g.stroke(); } }
  if (F.scar === 'eye') { const x = cx - dx; g.strokeStyle = '#7a2a24'; g.lineWidth = S * .01; g.beginPath(); g.moveTo(x - S * .01, ey - eh * 2); g.lineTo(x + S * .01, ey + eh * 2); g.stroke(); }
  if (F.beard) { g.fillStyle = F.beard; g.beginPath(); g.moveTo(cx - S * .13, ey + eh * 2.2); g.quadraticCurveTo(cx - S * .1, S * .99, cx, S * 1.0); g.quadraticCurveTo(cx + S * .1, S * .99, cx + S * .13, ey + eh * 2.2); g.quadraticCurveTo(cx, ey + eh * 2.55, cx - S * .13, ey + eh * 2.2); g.fill(); }
  if (F.moustache) { g.fillStyle = F.moustache; const y = ey + eh * 1.75; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(cx, y); g.quadraticCurveTo(cx + s * S * .1, y - S * .03, cx + s * S * .2, y + S * .07); g.quadraticCurveTo(cx + s * S * .1, y + S * .01, cx, y + S * .03); g.closePath(); g.fill(); }); }
  // mouth (talking opens it)
  const my = ey + eh * 2.05, mw = S * .06 * (X.mw || 1), tk = st.mouth || 0; let M = X.mouth; if (tk > .15 && (M === 'line' || M === 'smile' || M === 'frown' || M === 'smirk')) M = tk > .55 ? 'talkO' : 'talk';
  g.strokeStyle = K; g.lineWidth = S * .016; g.fillStyle = '#3a1016';
  const open = (w, h, teeth, tongue) => { g.beginPath(); g.moveTo(cx - w, my - h * .15); g.quadraticCurveTo(cx, my - h * .35, cx + w, my - h * .15); g.quadraticCurveTo(cx + w * .9, my + h, cx, my + h * 1.05); g.quadraticCurveTo(cx - w * .9, my + h, cx - w, my - h * .15); g.closePath();
    g.fill(); g.save(); g.clip(); if (tongue) { g.fillStyle = '#d4505e'; g.beginPath(); g.ellipse(cx, my + h * .95, w * .7, h * .5, 0, 0, 7); g.fill(); } if (teeth) { g.fillStyle = '#fbf8f2'; g.fillRect(cx - w, my - h * .45, w * 2, h * .4); } g.restore(); g.stroke(); };
  if (M === 'line') { g.beginPath(); g.moveTo(cx - mw * .7, my); g.lineTo(cx + mw * .7, my); g.stroke(); }
  else if (M === 'frown') { g.beginPath(); g.moveTo(cx - mw * .75, my + S * .01); g.quadraticCurveTo(cx, my - S * .016, cx + mw * .75, my + S * .01); g.stroke(); }
  else if (M === 'smile') { g.beginPath(); g.moveTo(cx - mw, my - S * .008); g.quadraticCurveTo(cx, my + S * .03, cx + mw, my - S * .008); g.stroke(); }
  else if (M === 'smirk') { g.beginPath(); g.moveTo(cx - mw * .7, my + S * .006); g.quadraticCurveTo(cx + mw * .2, my + S * .012, cx + mw * .9, my - S * .02); g.stroke(); }
  else if (M === 'wavy') { g.beginPath(); g.moveTo(cx - mw, my); for (let i = 1; i <= 6; i++) g.lineTo(cx - mw + mw * 2 * i / 6, my + (i % 2 ? -1 : 1) * S * .01); g.stroke(); }
  else if (M === 'o') { g.beginPath(); g.ellipse(cx, my + S * .01, mw * .45, S * .04, 0, 0, 7); g.fill(); g.stroke(); }
  else if (M === 'talk') open(mw * .8, S * .03, false, true);
  else if (M === 'talkO') open(mw * .85, S * .055, true, true);
  else if (M === 'grin') open(mw * 1.25, S * .05, true, true);
  else if (M === 'teeth') { g.fillStyle = '#fbf8f2'; g.beginPath(); g.rect(cx - mw * 1.1, my - S * .022, mw * 2.2, S * .044); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - mw * 1.1, my); g.lineTo(cx + mw * 1.1, my); for (let k = -2; k <= 2; k++) { g.moveTo(cx + k * mw * .45, my - S * .022); g.lineTo(cx + k * mw * .45, my + S * .022); } g.lineWidth = S * .008; g.stroke(); }
  else if (M === 'shout') open(mw * 1.35, S * .1, true, true);
  else if (M === 'laugh') open(mw * 1.9, S * .15, true, true);
  if (X.sweat) { g.fillStyle = 'rgba(140,200,255,.95)'; g.strokeStyle = K; g.lineWidth = S * .008; const x = cx + S * .3, y = ey - eh * 1.2; g.beginPath(); g.moveTo(x, y - S * .04); g.quadraticCurveTo(x + S * .03, y + S * .01, x, y + S * .025); g.quadraticCurveTo(x - S * .03, y + S * .01, x, y - S * .04); g.fill(); g.stroke(); }
  if (X.vein) { g.strokeStyle = '#d8283a'; g.lineWidth = S * .014; const x = cx - S * .27, y = ey - eh * 2.3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { g.beginPath(); g.moveTo(x + a * S * .012, y + b * S * .03); g.quadraticCurveTo(x + a * S * .012, y + b * S * .012, x + a * S * .03, y + b * S * .012); g.stroke(); }); }
  if (X.tears) [-1, 1].forEach(s => { g.fillStyle = 'rgba(120,190,255,.9)'; g.fillRect(cx + s * dx - S * .012, ey + eh * .4, S * .024, S * .2); });
}

// ---------------- hair: a shell over the head, cut away over the face with a jagged fringe ----------------
function hairShell(head, HW, HH, HD, col, o = {}) {
  const geo = rbox(HW * 2 * 1.05, HH * 2 * 1.05, HD * 2 * 1.06, HH * .95), mat = new THREE.MeshBasicMaterial({ color: col }); mat.toneMapped = false;
  const fr = o.fringe ?? .3, teeth = o.teeth ?? 4.2, depth = o.depth ?? .26, side = o.side ?? .02, nape = o.nape ?? -.62;
  mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHP;').replace('#include <begin_vertex>', `#include <begin_vertex>\n vHP = position / vec3(${(HW * 1.05).toFixed(4)}, ${(HH * 1.05).toFixed(4)}, ${(HD * 1.06).toFixed(4)});`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHP;').replace('void main() {', `void main() {
      float tri = abs(fract(vHP.x * ${teeth.toFixed(2)} * .5 + .25) * 2. - 1.);
      float bang = ${fr.toFixed(3)} - ${depth.toFixed(3)} * tri;
      if (vHP.z > .05 && vHP.y < bang && abs(vHP.x) < .93) discard;
      if (abs(vHP.x) > .6 && vHP.z > -.05 && vHP.y < ${side.toFixed(3)} - .25 * tri) discard;
      if (vHP.y < ${nape.toFixed(3)}) discard;`).replace('#include <common>', '#include <common>\nvarying vec3 vN2;').replace('#include <map_fragment>', `#include <map_fragment>
      float lit = smoothstep(.06, .12, dot(normalize(vN2), ${LDIR})); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.74, .72, .86), diffuseColor.rgb, lit);`);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vN2 = normalize(normalMatrix * normal);'); };
  const m = part(head, geo, mat, 0, 0, 0, { ink: .007 }); return m; }

// a tube along a curve, tapering from r0 to r1 (horns, cords, tails)
function taperTube(pts, r0, r1, seg = 24, rad = 10) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, 1, rad, false), P = g.attributes.position;
  for (let i = 0; i <= seg; i++) { const u = i / seg, r = r0 + (r1 - r0) * u, ctr = c.getPointAt(u); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j, v = new THREE.Vector3(P.getX(k), P.getY(k), P.getZ(k)).sub(ctr).multiplyScalar(r).add(ctr); P.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g; }
// a cone bent along its length (flame / hair tuft): bend > 0 curls toward -z
function bentCone(r, L, bend, seg = 12) { const g = new THREE.ConeGeometry(r, L, 9, seg); g.translate(0, L / 2, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = y / L; p.setZ(i, p.getZ(i) - bend * t * t * L); p.setY(i, y - Math.abs(bend) * t * t * L * .25); } g.computeVertexNormals(); return g; }
function spikes(head, mat, list) { list.forEach(([x, y, z, rx, rz, L, r]) => { const g = new THREE.ConeGeometry(r, L, 7); g.translate(0, L / 2, 0); part(head, g, mat, x, y, z, { r: [rx, 0, rz], ink: .006 }); }); }

// ---------------- 3D hats ----------------
const HATS = {
  strawHat(par, HW) { const g = new THREE.Group(); par.add(g); const straw = TM('#eab83a'), band = TM('#d42a2a');
    // brim: a lathed ring that curls up at the edge
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, r = HW * (.9 + u * .98); pts.push(new THREE.Vector2(r, Math.pow(u, 2.4) * HW * .14 - HW * .05)); } for (let i = 12; i >= 0; i--) { const u = i / 12, r = HW * (.9 + u * .98); pts.push(new THREE.Vector2(r, Math.pow(u, 2.4) * HW * .14)); }
    pts.push(pts[0].clone()); part(g, new THREE.LatheGeometry(pts, 56), straw, 0, 0, 0, { ink: .006 });
    const cr = [new THREE.Vector2(0, -HW * .02), new THREE.Vector2(HW * .98, -HW * .02), new THREE.Vector2(HW * .95, HW * .45), new THREE.Vector2(HW * .88, HW * .86), new THREE.Vector2(HW * .6, HW * .98), new THREE.Vector2(0, HW * 1.0)];
    part(g, new THREE.LatheGeometry(cr, 40), straw, 0, 0, 0, { ink: .007 });
    part(g, new THREE.CylinderGeometry(HW * .985, HW * 1.0, HW * .3, 40), band, 0, HW * .27, 0, { ink: .005 });
    // straw shine
    const sh = new THREE.Mesh(new THREE.TorusGeometry(HW * .7, HW * .03, 6, 24, 1.2), new THREE.MeshBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: .8 })); sh.rotation.set(-Math.PI / 2 + .2, 0, 2.2); sh.position.y = HW * .93; g.add(sh);
    return g; },
};

// ---------------- the rig ----------------
// arm pose: [forward raise, side raise, elbow bend, forearm swing-in]; body: lean, twist, crouch, stance, head nod/tilt, legs: [L lift, R lift]
const POSES = {
  idle: { R: [.06, .1, .2, 0], L: [.06, .1, .2, 0] }, stand: { R: [0, .06, .1, 0], L: [0, .06, .1, 0] },
  hips: { R: [-.1, .62, 1.75, 1.2], L: [-.1, .62, 1.75, 1.2], stance: .12 },
  fists: { R: [.5, .2, 1.9, .5], L: [.5, .2, 1.9, .5], stance: .14, lean: .06 },
  guard: { R: [.85, .25, 2.0, .6], L: [.7, .3, 2.1, .6], stance: .18, crouch: .02, lean: .1 },
  point: { R: [1.45, .05, .05, 0], L: [.06, .1, .2, 0], twist: -.12 }, up: { R: [2.9, .1, .1, 0], L: [.06, .1, .2, 0] },
  cheer: { R: [2.7, .45, .25, 0], L: [2.7, .45, .25, 0], stance: .1 }, wave: { R: [.3, 2.2, .8, 0], L: [.06, .1, .2, 0] },
  cross: { R: [.75, .05, 2.0, 1.4], L: [.7, .05, 2.05, 1.4] }, chin: { R: [.6, .1, 2.4, 1.0], L: [.45, .05, 1.9, 1.3] },
  offer: { R: [1.0, .15, .6, .2], L: [.06, .1, .2, 0] }, reach: { R: [1.25, .1, .25, 0], L: [1.1, .1, .3, 0], lean: .12 }, present: { R: [.7, .7, .5, 0], L: [.06, .1, .2, 0] },
  hold: { R: [.7, .08, 1.3, .4], L: [.7, .08, 1.3, .4] }, eat: { R: [.9, .05, 2.3, .9], L: [.06, .1, .2, 0] }, show: { R: [1.1, .2, 1.2, .3], L: [.06, .1, .2, 0] },
  shrug: { R: [.2, .9, 1.4, -.6], L: [.2, .9, 1.4, -.6] }, cheeks: { R: [.9, .2, 2.5, .8], L: [.9, .2, 2.5, .8] }, clutch: { R: [.6, .05, 2.1, 1.2], L: [.55, .05, 2.2, 1.2], lean: .15 },
  pullback: { R: [-.5, .35, 2.0, .3], L: [1.0, .2, .6, .3], twist: .4, stance: .22, crouch: .03, lean: .1 }, straight: { R: [1.55, .0, 0, 0], L: [.4, .3, 1.8, .5], twist: -.35, stance: .22, lean: .12 },
  punch: { R: [1.55, .0, 0, 0], L: [.4, .3, 1.8, .5], twist: -.35, stance: .22, lean: .12 }, flail: { R: [2.4, 1.0, .5, 0], L: [2.0, 1.3, .7, 0], legs: [.4, .1] },
  face: { R: [.7, .1, 2.6, .6], L: [.06, .1, .2, 0] }, laughG5: { R: [1.1, .5, 2.5, .2], L: [.5, .3, 1.6, 1.0], lean: -.18, legs: [1.1, .35], nod: -.25, tilt: .2 },
  run: { R: [-.6, .1, 1.6, 0], L: [.9, .1, 1.6, 0], lean: .25, legs: [.7, -.3] }, sad: { R: [0, .02, .05, 0], L: [0, .02, .05, 0], nod: .25 }, think: { R: [.6, .1, 2.4, 1.0], L: [.45, .05, 1.9, 1.3] },
  temple: { R: [1.2, .6, 2.6, .5], L: [.06, .1, .2, 0] }, strain: { R: [.4, .3, 1.8, .3], L: [.4, .3, 1.8, .3], crouch: .04, lean: .1 }, fall: { R: [2.0, 1.1, .4, 0], L: [2.2, 1.0, .4, 0], legs: [.6, .3] },
};
const eio = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, lerp = (a, b, k) => a + (b - a) * k;
function poseOf(A) { const a = POSES[A.arms] || POSES.idle, b = A.arms2 ? POSES[A.arms2] || POSES.idle : null, k = A.mix != null && b ? eio(Math.min(1, Math.max(0, A.mix))) : 0;
  if (!b || !k) return a; const m = (x, y) => Array.isArray(x) || Array.isArray(y) ? (x || [0, 0, 0, 0]).map((v, i) => lerp(v, (y || [0, 0, 0, 0])[i] || 0, k)) : lerp(x || 0, y || 0, k);
  const out = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(f => out[f] = m(a[f], b[f])); return out; }

// spec: { skin, hair:{col, fringe, teeth, depth, spikes}, face:{iris, scar, eyeS}, top:{col, open, shoulders}, chest:'scarX', sash, bottom:{col, cuff}, shoes, hat, build, g5 }
export function makeHero(S) {
  const root = new THREE.Group(), skin = TM(S.skin || '#f2c9a0'), B = S.build || 1, topC = (S.top && S.top.col) || '#d22a28', botC = (S.bottom && S.bottom.col) || '#2a58b8';
  const LS = S.legS || 1, hipY = .31 * LS, HW = .185, HH = .158, HD = .16, LONGB = S.bottom && S.bottom.long;
  const hips = new THREE.Group(); hips.position.y = hipY; root.add(hips);
  // shorts: a pelvis block and two leg tubes with rolled white cuffs; thin shins; straw sandals
  part(hips, rbox(.21 * B, .08, .15, .03), TM(botC), 0, .02, 0, { ink: .007 });
  const legs = [-1, 1].map(sd => { const hip = new THREE.Group(); hip.position.set(sd * .055 * B, .0, 0); hips.add(hip);
    hip.scale.y = LS; part(hip, new THREE.CylinderGeometry(.052 * (S.thighS || 1), .06 * (S.thighS || 1), .13, 16), TM(botC), 0, -.06, 0, { ink: .007 });
    if (S.bottom && S.bottom.cuff) part(hip, new THREE.TorusGeometry(.058, .02, 8, 18), TM(S.bottom.cuff), 0, -.125, 0, { r: [Math.PI / 2, 0, 0], ink: .005 });
    const knee = new THREE.Group(); knee.position.y = -.13; hip.add(knee);
    part(knee, new THREE.CylinderGeometry(LONGB ? .046 * (S.thighS || 1) : .019, LONGB ? .04 * (S.thighS || 1) : .017, .16, 12), LONGB ? TM(botC) : skin, 0, -.08, 0, { ink: .006 });
    const foot = new THREE.Group(); foot.position.set(0, -.165, .015); knee.add(foot);
    part(foot, rbox(.06, .022, .1, .01), TM(S.shoes || '#c89a58'), 0, 0, 0, { ink: .005 }); if (S.sandal) part(foot, new THREE.TorusGeometry(.024, .006, 6, 12, Math.PI), TM(S.sandal), 0, .008, .01, { ink: 0 });
    return { hip, knee, foot }; });
  // torso: a boxy chest with the outfit printed on its front
  const torso = new THREE.Group(); torso.position.y = .04; hips.add(torso); const TW = .23 * B, TH = .27, TD = .155;
  const body = part(torso, rbox(TW, TH, TD, .04), TM(topC), 0, TH / 2, 0, { ink: .008 });
  { const { g, t } = canvasTex(256, 300); const w = 256, h = 300; g.clearRect(0, 0, w, h);
    if (S.top && S.top.open) { const o = S.top.open; g.fillStyle = S.skin || '#f2c9a0'; g.beginPath(); g.moveTo(w * (.5 - o), -4); g.lineTo(w * (.5 - o * .55), h * .82); g.lineTo(w * (.5 + o * .55), h * .82); g.lineTo(w * (.5 + o), -4); g.closePath(); g.fill();
      g.strokeStyle = '#1a1220'; g.lineWidth = 7; g.stroke();
      if (S.chest === 'scarX') { g.strokeStyle = 'rgba(176,64,58,.9)'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * .36, h * .1); g.lineTo(w * .64, h * .44); g.moveTo(w * .64, h * .1); g.lineTo(w * .36, h * .44); g.stroke(); g.strokeStyle = 'rgba(176,64,58,.6)'; g.lineWidth = 3; for (let k = 0; k < 7; k++) { const u = .14 + k * .045; [[.36, .64], [.64, .36]].forEach(([a, b]) => { const x = w * (a + (b - a) * (u - .1) / .34), y = h * u; g.beginPath(); g.moveTo(x - 7, y - 3); g.lineTo(x + 7, y + 3); g.stroke(); }); } }
      if (S.chest !== 'none') { g.strokeStyle = 'rgba(120,60,40,.3)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .41, h * .5); g.quadraticCurveTo(w * .46, h * .53, w * .5, h * .5); g.quadraticCurveTo(w * .54, h * .53, w * .59, h * .5); g.stroke(); }
      if (S.top.buttons) [.22, .42, .62].forEach(u => { g.fillStyle = S.top.buttons; g.strokeStyle = '#1a1220'; g.lineWidth = 4; g.beginPath(); g.arc(w * (.5 - o * (1 - u * .5)) - 16, h * u, 9, 0, 7); g.fill(); g.stroke(); }); }
    if (S.chestDraw) S.chestDraw(g, w, h);
    decal(body, TW * 1.1, TH * 1.05, TD, t); }
  if (S.waist) S.waist(torso, hips, { TW, TD, part, TM, rbox, B });
  // sash (or belt) at the waist with a knot
  if (S.sash) { part(torso, rbox(TW * 1.06, .05, TD * 1.08, .02), TM(S.sash), 0, .015, 0, { ink: .006 }); if (S.knot !== false) { part(torso, new THREE.SphereGeometry(.022, 10, 8), TM(S.sash), -TW * .22, .015, TD * .55, { ink: .005 }); part(torso, rbox(.03, .07, .012, .006), TM(S.sash), -TW * .26, -.03, TD * .56, { r: [0, 0, .25], ink: .005 }); } }
  // shoulder blocks (vest armholes) and arms
  const shoulders = S.top && S.top.shoulders !== false;
  const arms = [-1, 1].map(sd => { const sh = new THREE.Group(); sh.position.set(sd * (TW / 2 + .012), TH - .045, 0); torso.add(sh);
    if (shoulders) part(torso, rbox(.1, .085, .15, .014), TM(topC), sd * (TW / 2 + .014), TH - .035, 0, { r: [0, 0, sd * .42], ink: .007 });
    const am = S.top && S.top.sleeve === 'long' ? TM(topC) : skin;
    const el = new THREE.Group(); el.position.y = -.12; sh.add(el); el.rotation.order = 'YXZ';
    const hand = new THREE.Group(); hand.position.y = -.115 * (S.armL || 1); el.position.y = -.12 * (S.armL || 1); el.add(hand); part(hand, new THREE.SphereGeometry(S.handR || .045, 18, 14), TM(S.hands || S.skin || '#f2c9a0'), 0, -.01, 0, { ink: .007 });
    if (S.wrist) S.wrist(hand, sd, part, TM);
    if (S.cuffs) part(hand, new THREE.TorusGeometry(.036, .016, 8, 14), TM(S.cuffs), 0, .03, 0, { r: [Math.PI / 2, 0, 0], ink: .004 });
    // the arm itself: one smooth tube from shoulder through elbow to wrist, rebuilt every frame (no joint seams)
    const tube = new THREE.Mesh(new THREE.BufferGeometry(), am), tink = new THREE.Mesh(tube.geometry, inkMat(.006)); tube.castShadow = true; tube.add(tink); torso.add(tube);
    return { sh, el, hand, tube, tink, r: S.armR || .028 }; });
  // neck + head
  const neck = new THREE.Group(); neck.position.y = TH; torso.add(neck); part(neck, new THREE.CylinderGeometry(.034, .038, .03, 12), skin, 0, .01, 0, { ink: .004 });
  if (S.scarf) S.scarf(neck);
  const head = new THREE.Group(); head.position.y = (.012 + HH) * (S.headS || 1); head.scale.setScalar(S.headS || 1); neck.add(head);
  const skull = part(head, rbox(HW * 2, HH * 2, HD * 2, HH * .9), skin, 0, 0, 0, { ink: .009 });
  const { c: fcv, g: fg, t: ft } = canvasTex(512, 512); const faceM = decal(skull, HW * 2.05, HW * 2.05, HD * 2, ft, { y: -.005 });
  const H = S.hair || {}, hairM = TM(H.col || '#17121c');
  if (H.style !== 'bald') hairShell(head, HW, HH, HD, H.col || '#17121c', H);
  if (H.spikes) spikes(head, hairM, H.spikes(HW, HH, HD));
  if (H.extra) H.extra(head, HW, HH, HD, part, TM);
  if (S.hat && HATS[S.hat]) { const h = HATS[S.hat](head, HW); h.position.set(0, HH * .55, -.008); h.rotation.x = -.08; }
  let faceKey = '';
  return { root, head, arms, legs, torso, hips,
    update(A, T, talk) { const P = poseOf(A), wk = A.walk || A.run ? T * (A.walkRate || (A.run ? 13 : 8)) : null, sw = wk != null ? Math.sin(wk) : 0;
      const br = Math.sin(T * 1.9 + (A.ph || 0)) ;
      arms.forEach((a, i) => { const sd = i === 0 ? -1 : 1, q = (i === 0 ? P.R : P.L) || [0, .1, .2, 0], swing = wk != null ? (i === 0 ? sw : -sw) * (A.run ? .9 : .45) : 0, drift = Math.sin(T * 1.3 + i * 2) * .04;
        a.sh.rotation.set(-(q[0] + swing + drift), 0, sd * (q[1] + br * .015)); a.el.rotation.set(-(q[2]), -sd * (q[3] || 0), 0); });
      root.updateMatrixWorld(true); const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), inv = new THREE.Matrix4().copy(torso.matrixWorld).invert();
      arms.forEach(a => { a.sh.getWorldPosition(v0).applyMatrix4(inv); a.el.getWorldPosition(v1).applyMatrix4(inv); a.hand.getWorldPosition(v2).applyMatrix4(inv);
        const curve = new THREE.CatmullRomCurve3([v0.clone(), v1.clone(), v2.clone()], false, 'centripetal'); const g = new THREE.TubeGeometry(curve, 16, a.r, 10, false);
        a.tube.geometry.dispose(); a.tube.geometry = g; a.tink.geometry = g; });
      const lg = P.legs || [0, 0], st = P.stance || .03, cr = P.crouch || 0;
      legs.forEach((l, i) => { const sd = i === 0 ? -1 : 1, s2 = wk != null ? (i === 0 ? -sw : sw) : 0; l.hip.rotation.set(-(s2 * (A.run ? .8 : .5) + (lg[i] || 0)), 0, sd * st);
        l.knee.rotation.x = (wk != null ? Math.max(0, -Math.cos(wk + (i ? Math.PI : 0))) * (A.run ? 1.3 : .7) : 0) + (lg[i] || 0) * .9 + cr * 6; l.foot.rotation.x = -(lg[i] || 0) * .4; });
      hips.position.y = hipY + (wk != null ? Math.abs(Math.cos(wk)) * .018 : 0) - cr * 1.2 - st * .05 + (A.hop ? Math.abs(Math.sin(T * 9)) * .08 * A.hop : 0);
      torso.rotation.set((P.lean || 0) + (wk != null && A.run ? .15 : 0), (P.twist || 0) + Math.sin(T * .8 + (A.ph || 0)) * .03, (A.tilt || 0) * .5);
      torso.scale.y = 1 + br * .006;
      head.rotation.set((P.nod || 0) + (A.headDown || 0) + (talk > .05 ? Math.sin(T * 7) * .035 : 0), (A.look ? (Array.isArray(A.look) ? A.look[0] : A.look) * .5 : 0) + Math.sin(T * .7 + 1) * .05, (P.tilt || 0) + Math.sin(T * .5) * .03);
      if (A.shake) root.position.x += Math.sin(T * 50) * .01 * A.shake;
      const blink = (T + (A.ph || 0) * 1.7) % 3.6 < .11, mouth = Math.round((talk || 0) * 5) / 5, ex = (A.expr && !(S.exDefault && A.expr === 'neutral')) ? A.expr : (S.exDefault || 'neutral'), key = ex + blink + mouth;
      if (key !== faceKey) { faceKey = key; drawFace(fg, Object.assign({ skin: S.skin || '#f2c9a0' }, S.face || {}), { expr: ex, blink, mouth }); ft.needsUpdate = true; } } };
}

// ---------------- the cast ----------------
export const HERO = {
  luffy: { skin: '#f3c79c', hair: { col: '#17121c', fringe: .34, teeth: 4.6, depth: .3, side: .1,
      spikes: (W, H, D) => [[-W * .9, H * .35, -D * .1, .2, .9, .09, .045], [W * .9, H * .35, -D * .1, .2, -.9, .09, .045], [-W * .55, H * .75, -D * .6, -.5, .5, .09, .045], [W * .55, H * .75, -D * .6, -.5, -.5, .09, .045], [0, H * .85, -D * .75, -.7, 0, .1, .05], [-W * .95, -H * .1, -D * .4, .4, 1.4, .07, .035], [W * .95, -H * .1, -D * .4, .4, -1.4, .07, .035]] },
    face: { scar: 'stitch', iris: null }, top: { col: '#d42a26', open: .3, buttons: '#f0c040' }, chest: 'scarX', sash: '#f2c43a', bottom: { col: '#2a5ec0', cuff: '#f4efe6' }, shoes: '#d6a560', sandal: '#7a4a24', hat: 'strawHat' },
};
// Gear 5: white flame hair, white open shirt and baggy trousers with cloud cuffs, a cloud scarf, red ringed eyes
const cloudPuff = (par, mat, pts, r, part) => pts.forEach(([x, y, z, k]) => part(par, new THREE.SphereGeometry(r * (k || 1), 14, 10), mat, x, y, z, { ink: .006 }));
HERO.luffyG5 = Object.assign({}, HERO.luffy, { skin: '#f3c79c',
  hair: { col: '#f4f2ee', fringe: .5, teeth: 5.2, depth: .34, side: -.1,
    extra: (head, W, H, D, part, TM) => { const m = TM('#f7f5f1');
      // the flame crown: big curling tufts fanning up and back from the crown, longest at the back-top
      const T = [[-1.35, .2, .7, .07], [-1.05, .28, .55, .08], [-.75, .34, .45, .085], [-.42, .38, .35, .09], [-.12, .4, .3, .095], [.18, .4, .3, .095], [.48, .37, .38, .09], [.78, .33, .48, .085], [1.08, .27, .58, .08], [1.38, .19, .72, .07],
        [-.9, .3, .9, .075, -.5], [-.3, .36, .85, .08, -.55], [.3, .36, .85, .08, -.55], [.9, .3, .9, .075, -.5], [0, .3, 1.1, .085, -.8]];
      T.forEach(([a, L, tilt, r, zb]) => { const g = bentCone(r, L, .55); const x = Math.sin(a) * W * .78, y = H * .35 + Math.cos(a) * H * .45, z = (zb || 0) * D * .8 - D * .05;
        const p = part(head, g, m, x, y, z, { ink: .006 }); p.rotation.set(-tilt * .6, 0, -a * .75); });
      // swirl curls at the tips
      for (let i = 0; i < 6; i++) { const g = new THREE.TorusGeometry(.03, .013, 6, 12, 4.4); part(head, g, m, (i - 2.5) * W * .42, H * 1.55 + (i % 2) * .04, -D * .55, { r: [0, .3, i * 1.1], ink: .005 }); } } },
  face: { scar: 'stitch' }, top: { col: '#f4f2ec', open: .24, sleeve: 'long' }, cuffs: '#ffffff', sash: '#e8e4dc', knot: false, bottom: { col: '#f2f0ea', cuff: '#ffffff' }, shoes: '#d6a560', hat: null,
  scarf: (neck) => { const m = TM('#ffffff'); const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; pts.push([Math.sin(a) * .075, .03 + Math.cos(a * 2) * .01, Math.cos(a) * .065, 1 + (i % 2) * .25]); } cloudPuff(neck, m, pts, .03, part); } });

// Kaido (Wano, from the reference still): huge build, wild black mane spreading wide, ivory horns, moustache and beard, gold eyes,
// bare chest crossed by black rope cords, a white cloud belt, a purple wrap and maroon pleated skirt with white zigzag paper ribbons, dark trousers, spiked wristbands
HERO.kaido = { skin: '#d9a57e', build: 1.55, legS: 1.25, thighS: 1.55, armR: .05, armL: 1.12, handR: .066, headS: .9,
  hair: { col: '#16111a', fringe: .55, teeth: 3.2, depth: .2, side: -.05, nape: -1.2,
    extra: (head, W, H, D, part, TM) => { const m = TM('#17121c'), horn = TM('#f2ead8');
      // the mane: long thick spikes flaring out to the sides and down the back
      const M = [[-1.4, .3, .9, .075], [-1.15, .34, .7, .08], [-.85, .3, .5, .08], [1.4, .3, .9, .075], [1.15, .34, .7, .08], [.85, .3, .5, .08], [-1.7, .3, 1.3, .07], [1.7, .3, 1.3, .07], [-2.1, .28, 1.6, .07], [2.1, .28, 1.6, .07], [-.45, .26, .2, .08], [.45, .26, .2, .08], [0, .24, .1, .08]];
      M.forEach(([a, L, tilt, r]) => { const g = bentCone(r, L * 1.25, -.45); const p = part(head, g, m, Math.sin(a) * W * .7, H * .2 + Math.cos(Math.min(1.6, Math.abs(a))) * H * .4, -D * .35, { ink: .006 }); p.rotation.set(-.25 - tilt * .15, 0, -a * .95); });
      for (let i = 0; i < 6; i++) { const g = bentCone(.08, .45 + (i % 2) * .1, .25); const p = part(head, g, m, (i - 2.5) * W * .32, -H * .2, -D * .9, { ink: .006 }); p.rotation.set(Math.PI - .35, 0, (i - 2.5) * .25); }
      // horns from the temples: out, then up
      [-1, 1].forEach(sd => { part(head, taperTube([[sd * W * .55, H * .55, D * .1], [sd * W * 1.15, H * .85, D * .05], [sd * W * 1.35, H * 1.6, 0], [sd * W * 1.05, H * 2.35, -D * .05]], .045, .004), horn, 0, 0, 0, { ink: .006 }); }); } },
  face: { iris: '#e8b020', brow: '#140e16', moustache: '#17121c', beard: '#17121c', eyeS: .82, eyeGap: .17 }, exDefault: 'serious',
  top: { col: '#d9a57e', open: 0, shoulders: false }, bottom: { col: '#3a3c40', long: true }, shoes: '#2a2224',
  chestDraw: (g, w, h) => { g.strokeStyle = 'rgba(110,50,30,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .12, h * .3); g.quadraticCurveTo(w * .3, h * .42, w * .5, h * .34); g.quadraticCurveTo(w * .7, h * .42, w * .88, h * .3); g.stroke();
    g.lineWidth = 5; [.52, .64, .76].forEach(y => { g.beginPath(); g.moveTo(w * .36, h * y); g.quadraticCurveTo(w * .5, h * (y + .03), w * .64, h * y); g.stroke(); }); g.beginPath(); g.moveTo(w * .5, h * .38); g.lineTo(w * .5, h * .86); g.stroke();
    g.strokeStyle = 'rgba(120,40,40,.6)'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * .18, h * .62); g.quadraticCurveTo(w * .5, h * .5, w * .82, h * .4); g.stroke();
    g.strokeStyle = '#141016'; g.lineWidth = 16; [[.36, .3], [.64, .74]].forEach(([a, b]) => { g.beginPath(); g.moveTo(w * a, -4); g.quadraticCurveTo(w * (a + (b - a) * .3), h * .5, w * b, h + 4); g.stroke(); }); },
  waist: (torso, hips, { TW, TD, part, TM, rbox }) => { const W2 = TW * 1.08, cloud = TM('#f4f2f0');
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; part(torso, new THREE.SphereGeometry(.04, 12, 9), cloud, Math.sin(a) * W2 * .55, .0, Math.cos(a) * TD * .62, { ink: .005 }); }
    part(hips, new THREE.CylinderGeometry(TW * .6, TW * .66, .07, 24), TM('#8a5aa8'), 0, .02, 0, { ink: .006 });
    const sk = new THREE.CylinderGeometry(TW * .62, TW * .74, .2, 28, 1, false); part(hips, sk, TM('#7a2234'), 0, -.1, 0, { ink: .006 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; part(hips, new THREE.BoxGeometry(.012, .19, .012), TM('#5a1424'), Math.sin(a) * TW * .7, -.1, Math.cos(a) * TW * .7, { ink: 0 }); }
    [-1, 1].forEach(sd => { for (let k = 0; k < 4; k++) part(hips, new THREE.BoxGeometry(.034, .034, .008), cloud, sd * TW * .3 + (k % 2 ? .012 : -.012) * sd, -.02 - k * .045, TD * .75, { r: [0, 0, .78], ink: .004 }); }); },
  wrist: (hand, sd, part, TM) => { part(hand, new THREE.TorusGeometry(.06, .02, 8, 16), TM('#2a2228'), 0, .05, 0, { r: [Math.PI / 2, 0, 0], ink: .004 }); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, g = new THREE.ConeGeometry(.012, .04, 6); g.translate(0, .02, 0); part(hand, g, TM('#c8b45a'), Math.sin(a) * .075, .05, Math.cos(a) * .075, { r: [Math.cos(a) * 1.57, 0, -Math.sin(a) * 1.57], ink: .003 }); } },
};
const CACHE = {}, LIVE = new Set();
export function heroActor(key, c) { if (!CACHE[key]) { const spec = HERO[c] || HERO.luffy; CACHE[key] = makeHero(spec); } return CACHE[key]; }
export const heroAll = () => Object.values(CACHE);
export { POSES as HERO_POSES, taperTube, bentCone };
