// 3D chibi characters for the anime-explainer series (the reference style): a big rounded-box head with a drawn anime face,
// chunky 3D hair spikes, a blocky torso with a printed outfit, thin tube limbs, mitten hands, cel shading and thick ink outlines.
// Hats, weapons and props are 3D models parented to the head or hand. Everything is procedural: no model files.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const GRAD = (() => { const d = new Uint8Array([90, 90, 90, 255, 200, 200, 200, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const TM = (col, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: col, gradientMap: GRAD }, o));
const inkFor = (k) => { const m = new THREE.MeshBasicMaterial({ color: 0x14101a, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${k.toFixed(4)};`); }; m.customProgramCacheKey = () => 'ink' + k; return m; };
const INKS = {}; const ink = k => INKS[k] || (INKS[k] = inkFor(k));
// a mesh with a black inverted-hull outline (thickness in local units)
function part(par, geo, mat, x = 0, y = 0, z = 0, o = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...o.s); m.castShadow = true; m.receiveShadow = false; par.add(m);
  if (o.ink !== 0) { const h = new THREE.Mesh(geo, ink(o.ink ?? .012)); h.castShadow = false; m.add(h); } return m; }
const cap = (r, L) => new THREE.CapsuleGeometry(r, L, 6, 12);
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const decal = (par, w, h, t, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: t, transparent: true, alphaTest: .04, gradientMap: GRAD, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); m.renderOrder = 2; par.add(m); return m; };

// ---------- the face: anime eyes, brows, mouth, extras; redrawn when the expression, blink or mouth changes ----------
const ELL = (g, x, y, rx, ry, fill, stroke, lw = 6) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
function drawFace(g, F, st) { const W = 512, H = 512; g.clearRect(0, 0, W, H); const ex = st.expr || 'neutral', blink = st.blink, mo = st.mouth || 0, cx = 256, ey = 248, dx = F.eyeGap || 74, er = F.eyeW || 30, eh = F.eyeH || 38, K = '#16101a';
  // cheeks
  if (F.blush || ex === 'happy' || ex === 'shy') [-1, 1].forEach(s => ELL(g, cx + s * 150, ey + 66, 34, 14, 'rgba(240,110,110,.45)'));
  // eyes
  const eye = (s) => { const x = cx + s * dx; g.save();
    if (blink || ex === 'happy' || ex === 'laugh') { g.strokeStyle = K; g.lineWidth = 12; g.beginPath(); if (blink && ex !== 'happy' && ex !== 'laugh') { g.moveTo(x - er, ey + 6); g.quadraticCurveTo(x, ey + 22, x + er, ey + 6); } else { g.moveTo(x - er, ey + 12); g.quadraticCurveTo(x, ey - 36, x + er, ey + 12); } g.stroke(); g.restore(); return; }
    if (ex === 'strain' || ex === 'hurt') { g.strokeStyle = K; g.lineWidth = 13; g.beginPath(); g.moveTo(x - er * s * -1 * .9 - s * 0, ey - 30); g.lineTo(x + s * er * .7, ey); g.lineTo(x - s * er * .9 + s * 0, ey + 30); g.stroke(); g.restore(); return; }
    if (ex === 'dots') { ELL(g, x, ey, 13, 17, K); g.restore(); return; }
    const sq = ex === 'angry' ? .62 : ex === 'smug' || ex === 'tired' ? .5 : ex === 'serious' ? .78 : 1, big = ex === 'shock' ? 1.12 : 1;
    g.beginPath(); g.ellipse(x, ey, er * big, eh * big, 0, 0, 7); g.save(); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(x - 80, ey - 90, 160, 180);
    if (ex === 'shock') ELL(g, x, ey + 4, 13, 15, K);
    else { const ir = er * .86, gr = g.createLinearGradient(0, ey - eh, 0, ey + eh); gr.addColorStop(0, '#0e0a12'); gr.addColorStop(.5, F.iris || '#3a2a20'); gr.addColorStop(1, F.iris2 || F.iris || '#6a4a30'); ELL(g, x + s * -4 + (st.lookX || 0) * 12, ey + 6, ir, eh * .9, gr); ELL(g, x + s * -4 + (st.lookX || 0) * 12, ey + 10, ir * .42, eh * .42, '#0a060c');
      ELL(g, x - 14 + (st.lookX || 0) * 12, ey - 20, 13, 16, '#ffffff'); ELL(g, x + 14 + (st.lookX || 0) * 12, ey + 26, 6, 7, 'rgba(255,255,255,.9)'); }
    if (sq < 1) { g.fillStyle = F.skin || '#f6d2b0'; g.fillRect(x - 80, ey - 100, 160, 100 + eh * (1 - sq) * 1.6 - eh); }
    g.restore(); g.beginPath(); g.ellipse(x, ey, er * big, eh * big, 0, 0, 7); g.strokeStyle = K; g.lineWidth = 6; g.stroke();
    // heavy upper lash line with a flick
    const ty = ey - eh * big * (sq < 1 ? (sq * 2 - 1) : 1); g.lineWidth = 13; g.beginPath(); g.moveTo(x - s * er * 1.1, ty + 14); g.quadraticCurveTo(x, ty - 12, x + s * er * 1.15, ty + 4); g.stroke();
    if (F.lashes) { g.lineWidth = 7; g.beginPath(); g.moveTo(x + s * er * 1.1, ty + 4); g.lineTo(x + s * er * 1.45, ty - 12); g.stroke(); }
    g.restore(); };
  eye(-1); eye(1);
  // brows
  const bt = ex === 'angry' ? .45 : ex === 'worry' || ex === 'sad' || ex === 'shock' ? -.35 : ex === 'smug' ? .15 : 0, by = ey - eh - 34 - (ex === 'shock' ? 16 : 0);
  if (F.brows !== false) [-1, 1].forEach(s => { g.strokeStyle = F.browCol || K; g.lineWidth = F.browW || 12; g.beginPath(); const x0 = cx + s * (dx - 44), x1 = cx + s * (dx + 40); g.moveTo(x0, by + bt * 40 * 1); g.lineTo(x1, by - bt * 30 * 1); g.stroke(); });
  // mouth: talk opens it; expressions change its shape
  const my = ey + 92; g.strokeStyle = K; g.lineWidth = 9;
  if (ex === 'strain' || ex === 'angry' && mo < .2 || ex === 'grit') { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(cx - 62, my - 22, 124, 44, 10); g.fill(); g.stroke(); g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(cx - 62 + i * 20.6, my - 22); g.lineTo(cx - 62 + i * 20.6, my + 22); g.stroke(); } g.beginPath(); g.moveTo(cx - 62, my); g.lineTo(cx + 62, my); g.stroke(); }
  else if (mo > .08 || ex === 'shock' || ex === 'laugh' || ex === 'shout') { const o = Math.max(mo, ex === 'shock' ? .8 : ex === 'laugh' || ex === 'shout' ? .9 : 0), w = ex === 'shock' ? 30 : 46, h = 10 + o * 50;
    g.fillStyle = '#4a1418'; g.beginPath(); if (ex === 'laugh' || ex === 'happy' || ex === 'shout') { g.moveTo(cx - w * 1.3, my - 10); g.quadraticCurveTo(cx, my - 18, cx + w * 1.3, my - 10); g.quadraticCurveTo(cx, my + h * 1.4, cx - w * 1.3, my - 10); } else g.ellipse(cx, my + h * .3, w, h * .7, 0, 0, 7); g.fill(); g.stroke();
    g.save(); g.clip(); ELL(g, cx, my + h * .9, w * .7, h * .4, '#e06070'); g.fillStyle = '#ffffff'; g.fillRect(cx - w * 1.3, my - 22, w * 2.6, 14); g.restore(); }
  else if (ex === 'happy' || ex === 'smile' || ex === 'smug') { g.beginPath(); g.moveTo(cx - 40, my - 6); g.quadraticCurveTo(cx + (ex === 'smug' ? 20 : 0), my + 24, cx + 44, my - (ex === 'smug' ? 18 : 6)); g.stroke(); }
  else if (ex === 'sad' || ex === 'worry') { g.beginPath(); g.moveTo(cx - 30, my + 10); g.quadraticCurveTo(cx, my - 10, cx + 30, my + 10); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - 24, my); g.lineTo(cx + 24, my); g.stroke(); }
  // extras: scar under the left eye (two stitches), freckles, a diagonal scar, sweat, tears
  if (F.scar === 'stitch') { g.strokeStyle = '#b0302a'; g.lineWidth = 6; const sx = cx - dx, sy = ey + eh + 22; g.beginPath(); g.moveTo(sx - 26, sy); g.lineTo(sx + 26, sy - 6); g.stroke(); [-12, 10].forEach(o => { g.beginPath(); g.moveTo(sx + o - 4, sy - 16); g.lineTo(sx + o + 4, sy + 12); g.stroke(); }); }
  if (F.scar === 'eye') { g.strokeStyle = '#8a2a24'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + dx - 10, ey - eh - 60); g.lineTo(cx + dx + 10, ey + eh + 40); g.stroke(); }
  if (F.freckles) [-1, 1].forEach(s => [[0, 0], [16, 8], [30, -4], [10, 20]].forEach(([a, b]) => ELL(g, cx + s * (dx + 10 + a) - s * 10, ey + eh + 30 + b, 4, 4, '#a85a3a')));
  if (st.sweat) [[cx + 190, ey - 80], [cx - 200, ey - 40], [cx + 210, ey + 10]].slice(0, Math.ceil(st.sweat * 3)).forEach(([x, y]) => { g.fillStyle = '#9ad8ff'; g.strokeStyle = '#2a5a8a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 28); g.quadraticCurveTo(x + 18, y, x, y + 14); g.quadraticCurveTo(x - 18, y, x, y - 28); g.fill(); g.stroke(); });
  if (ex === 'sad' && st.tears !== 0 || st.tears) [-1, 1].forEach(s => { g.fillStyle = 'rgba(140,210,255,.9)'; g.fillRect(cx + s * dx - 10, ey + eh - 4, 20, 90); });
}

window.drawAnimeFace = (g, F, st) => drawFace(g, F, st);
// ---------- outfits are printed on a decal over the torso front ----------
function outfitTex(O) { return tex(256, 320, (g, w, h) => { g.clearRect(0, 0, w, h);
  if (O.top === 'vest') { g.fillStyle = O.skin; g.beginPath(); g.moveTo(w * .36, 0); g.lineTo(w * .5, h * .62); g.lineTo(w * .64, 0); g.fill(); g.strokeStyle = '#2a1416'; g.lineWidth = 6; g.stroke();
    if (O.scarX) { g.strokeStyle = '#c84a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .42, h * .1); g.lineTo(w * .58, h * .4); g.moveTo(w * .58, h * .1); g.lineTo(w * .42, h * .4); g.stroke(); }
    [h * .2, h * .36, h * .52].forEach(y => { g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(w * .3, y, 7, 0, 7); g.fill(); g.stroke(); }); }
  if (O.top === 'shirt') { g.fillStyle = O.collar || '#ffffff'; g.beginPath(); g.moveTo(w * .3, 0); g.lineTo(w * .5, h * .28); g.lineTo(w * .7, 0); g.fill(); g.strokeStyle = '#1a1416'; g.lineWidth = 5; g.stroke(); if (O.tie) { g.fillStyle = O.tie; g.beginPath(); g.moveTo(w * .46, h * .08); g.lineTo(w * .54, h * .08); g.lineTo(w * .57, h * .6); g.lineTo(w * .5, h * .7); g.lineTo(w * .43, h * .6); g.closePath(); g.fill(); g.stroke(); } }
  if (O.top === 'robe') { g.fillStyle = O.collar || '#f2ecde'; g.beginPath(); g.moveTo(w * .3, 0); g.lineTo(w * .56, h * .7); g.lineTo(w * .66, h * .7); g.lineTo(w * .42, 0); g.fill(); g.strokeStyle = '#1a1416'; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(w * .7, 0); g.lineTo(w * .5, h * .5); g.stroke(); }
  if (O.top === 'bare') { g.strokeStyle = 'rgba(60,30,20,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * .5, h * .25); g.lineTo(w * .5, h * .72); g.moveTo(w * .3, h * .28); g.quadraticCurveTo(w * .4, h * .36, w * .5, h * .3); g.quadraticCurveTo(w * .6, h * .36, w * .7, h * .28); g.stroke(); if (O.tattoo) { g.fillStyle = O.tattoo; g.font = '900 60px sans-serif'; g.textAlign = 'center'; g.fillText(O.tattooText || '', w * .5, h * .5); } }
  if (O.sash) { g.fillStyle = O.sash; g.fillRect(0, h * .8, w, h * .14); g.strokeStyle = '#2a1a10'; g.lineWidth = 5; g.strokeRect(-4, h * .8, w + 8, h * .14); g.beginPath(); g.moveTo(w * .5, h * .87); g.lineTo(w * .44, h); g.moveTo(w * .5, h * .87); g.lineTo(w * .56, h); g.stroke(); }
  if (O.belt) { g.fillStyle = O.belt; g.fillRect(0, h * .86, w, h * .1); g.fillStyle = '#e8c050'; g.fillRect(w * .44, h * .855, w * .12, h * .11); }
}); }
const strawTex = (base = '#f2c84a') => tex(256, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,100,20,.55)'; g.lineWidth = 2; for (let y = 4; y < h; y += 8) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + ((x / 8) % 2) * 3); g.stroke(); } });

// ---------- 3D props ----------
export const PROPS = {
  // straw hat: woven crown, wide brim, red band
  strawHat(par) { const g = new THREE.Group(); par.add(g); const st = TM(0xffffff, { map: strawTex() });
    part(g, new THREE.CylinderGeometry(.34, .34, .016, 40), st, 0, 0, 0, { ink: .008 }); part(g, new THREE.CylinderGeometry(.18, .21, .16, 32), st, 0, .08, 0, { ink: .008 }); part(g, new THREE.SphereGeometry(.18, 24, 10, 0, 6.3, 0, 1.3), st, 0, .14, 0, { s: [1, .4, 1], ink: .008 });
    part(g, new THREE.CylinderGeometry(.212, .215, .055, 32), TM(0xd8302a), 0, .035, 0, { ink: .006 }); return g; },
  // a cowboy hat with two pins (one smiling, one frowning)
  cowboyHat(par, o = {}) { const g = new THREE.Group(); par.add(g); const m = TM(o.col || 0xe8742a); const b = part(g, new THREE.CylinderGeometry(.34, .34, .02, 40), m, 0, 0, 0, { ink: .008 }); b.scale.set(1, 1, .85);
    part(g, new THREE.CylinderGeometry(.16, .2, .2, 28), m, 0, .1, 0, { ink: .008 }); part(g, new THREE.CylinderGeometry(.205, .205, .04, 28), TM(0x2a1a14), 0, .03, 0, { ink: .005 });
    const face = (x, happy) => { const t = tex(64, 64, (c) => { c.fillStyle = '#5ab8e8'; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.strokeStyle = '#1a1416'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#1a1416'; c.fillRect(20, 22, 6, 8); c.fillRect(38, 22, 6, 8); c.beginPath(); if (happy) c.arc(32, 36, 12, .2, Math.PI - .2); else c.arc(32, 50, 12, Math.PI + .3, -.3); c.stroke(); }); decal(g, .06, .06, t, x, .1, .2); };
    face(-.05, true); face(.05, false); return g; },
  // katana: lacquered scabbard or bare curved blade, tsuba, wrapped grip
  katana(par, o = {}) { const g = new THREE.Group(); par.add(g); const steel = TM(0xe8eef6, { emissive: 0x20242c }), wrap = TM(o.wrap || 0x1a1a22), guard = TM(0xc8a040);
    part(g, new THREE.CylinderGeometry(.018, .02, .2, 8), wrap, 0, -.02, 0, { ink: .006 }); part(g, new THREE.CylinderGeometry(.045, .045, .012, 16), guard, 0, .085, 0, { ink: .006 });
    const shape = new THREE.Shape(); shape.moveTo(-.012, 0); shape.quadraticCurveTo(-.02, .4, .02, .78); shape.lineTo(.026, .76); shape.quadraticCurveTo(.012, .4, .012, 0); shape.closePath();
    const bl = part(g, new THREE.ExtrudeGeometry(shape, { depth: .006, bevelEnabled: false }), o.sheathed ? TM(o.sheath || 0x1a1214) : steel, 0, .09, -.003, { ink: .004 }); if (o.sheathed) bl.scale.set(1.8, 1, 3);
    return g; },
  // a broad cleaver / club, a staff, a paper sheet, a candle: more props are added per episode
  paper(par) { const g = new THREE.Group(); par.add(g); const t = tex(128, 160, (c, w, h) => { c.fillStyle = '#f6ecc8'; c.beginPath(); c.moveTo(4, 6); for (let x = 4; x < w; x += 10) c.lineTo(x, 4 + Math.random() * 6); c.lineTo(w - 4, h - 6); c.lineTo(4, h - 4); c.fill(); c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.stroke(); });
    part(g, new THREE.BoxGeometry(.16, .2, .004), new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD, transparent: true, alphaTest: .3 }), 0, .08, 0, { ink: 0 }); return g; },
};

// ---------- the rig: a stick figure with an anime head (the reference look) ----------
// egg-shaped head with the face painted on its front, 3D hair, a simple tube body that carries the outfit, stick-thin arms and legs, ball hands.
// spec: { skin, hair:{col, style, len, side}, face:{iris, scar, freckles, lashes, blush}, top:{type, col, collar, tie}, sash, belt, bottom:{type:'shorts'|'pants'|'robe', col}, shoes, hat, hands, build }
const tube = (rTop, rBot, h, seg = 24) => { const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 4, false, -Math.PI, Math.PI * 2); return g; };
const stick = (r, L) => new THREE.CapsuleGeometry(r, L, 4, 8);
export function makeChibi(spec) { const S = spec, skin = TM(S.skin || '#f6d2b0'), root = new THREE.Group(), B = S.build || 1, LONG = S.bottom && S.bottom.type === 'robe';
  const topC = (S.top && S.top.col) || '#c8342a', botC = (S.bottom && S.bottom.col) || '#2a4a9a', hairM = TM((S.hair && S.hair.col) || '#16121a');
  const legL = LONG ? .2 : .3, torH = LONG ? .5 : .34, rT = .092 * B, rB = (LONG ? .15 : .11) * B, HR = .235, hipY = legL + .02;
  const hips = new THREE.Group(); hips.position.y = hipY; root.add(hips); const torso = new THREE.Group(); hips.add(torso);
  // the body: one soft tube; the outfit is painted all the way round it (front at the middle of the texture)
  const bodyT = tex(512, 256, (g, w, h) => { g.fillStyle = topC; g.fillRect(0, 0, w, h); const bh = LONG ? 1 : .78; g.fillStyle = botC; g.fillRect(0, h * bh, w, h); const f = tex2 => 0;
    const O = { top: S.top && S.top.type, skin: S.skin || '#f6d2b0', collar: S.top && S.top.collar, tie: S.top && S.top.tie, sash: S.sash, belt: S.belt, scarX: S.scarX, tattoo: S.top && S.top.tattoo, tattooText: S.top && S.top.tattooText };
    const front = outfitTex(O).image; g.drawImage(front, w * .375, 0, w * .25, h * bh * 1.02);
    if (S.top && S.top.type === 'bare') { g.fillStyle = S.skin; g.fillRect(0, 0, w, h * bh); g.drawImage(front, w * .375, 0, w * .25, h * bh * 1.02); }
    if (S.sash) { g.fillStyle = S.sash; g.fillRect(0, h * bh * .82, w, h * bh * .14); } if (S.belt) { g.fillStyle = S.belt; g.fillRect(0, h * bh * .88, w, h * bh * .1); }
    g.strokeStyle = 'rgba(20,14,20,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * bh); g.lineTo(w, h * bh); g.stroke(); if (LONG) { g.strokeStyle = 'rgba(20,14,20,.35)'; [.42, .58].forEach(u => { g.beginPath(); g.moveTo(w * u, h * .45); g.lineTo(w * u, h); g.stroke(); }); } });
  part(torso, tube(rT, rB, torH), TM(0xffffff, { map: bodyT }), 0, torH / 2, 0, { ink: .009 }); part(torso, new THREE.SphereGeometry(rT, 16, 8, 0, 6.3, 0, Math.PI / 2), S.top && S.top.type === 'bare' ? skin : TM(topC), 0, torH, 0, { s: [1, .5, 1], ink: .008 });
  part(torso, new THREE.CircleGeometry(rB, 24), TM(botC), 0, .001, 0, { r: [Math.PI / 2, 0, 0], ink: 0 });
  // stick legs with tiny feet (or under the robe, just the feet)
  const legs = [-1, 1].map(sd => { const hip = new THREE.Group(); hip.position.set(sd * .045, .02, 0); torso.add(hip); const sk = S.legCol ? TM(S.legCol) : (S.bottom && S.bottom.type === 'pants') ? TM(botC) : skin;
    part(hip, stick(.014, legL * .45), sk, 0, -legL * .27, 0, { ink: .006 }); const knee = new THREE.Group(); knee.position.y = -legL * .52; hip.add(knee); part(knee, stick(.013, legL * .4), sk, 0, -legL * .24, 0, { ink: .006 });
    if (S.bottom && S.bottom.cuff !== false && S.bottom.type === 'shorts') for (let k = 0; k < 3; k++) part(knee, new THREE.TorusGeometry(.019, .006, 6, 12), TM('#f2ecde'), 0, -legL * .36 - k * .014, 0, { r: [Math.PI / 2, 0, 0], ink: .003 });
    part(knee, new THREE.SphereGeometry(.03, 12, 8), TM(S.shoes || '#3a2a22'), 0, -legL * .5 + .005, .012, { s: [1, .55, 1.5], ink: .006 }); return { hip, knee }; });
  // stick arms from the shoulders; ball hands (white gloves or skin)
  const handM = TM(S.hands || S.skin || '#f6d2b0');
  const arms = [-1, 1].map(sd => { const sh = new THREE.Group(); sh.position.set(sd * (rT + .005), torH - .05, 0); torso.add(sh); const am = S.top && S.top.sleeve === 'long' ? TM(topC) : skin;
    part(sh, stick(.013, .1), am, 0, -.06, 0, { ink: .006 }); if (S.top && S.top.sleeve) part(sh, new THREE.SphereGeometry(.028, 10, 8), TM(topC), 0, -.005, 0, { ink: .006 });
    const el = new THREE.Group(); el.position.y = -.12; sh.add(el); part(el, stick(.012, .09), am, 0, -.055, 0, { ink: .006 });
    const hand = new THREE.Group(); hand.position.y = -.12; el.add(hand); part(hand, new THREE.SphereGeometry(.036, 16, 12), handM, 0, 0, 0, { ink: .007 }); return { sh, el, hand }; });
  // the head: an egg, slightly wider than tall, with the face painted on a matching shell
  const neck = new THREE.Group(); neck.position.y = torH; torso.add(neck); part(neck, stick(.016, .02), skin, 0, .02, 0, { ink: .005 });
  const head = new THREE.Group(); head.position.y = .03 + HR * 1.0; neck.add(head); const HS = [1.06, 1.0, .94];
  part(head, new THREE.SphereGeometry(HR, 40, 28), skin, 0, 0, 0, { s: HS, ink: .009 });
  const fc = document.createElement('canvas'); fc.width = fc.height = 512; const fg = fc.getContext('2d'); fg.lineCap = fg.lineJoin = 'round'; const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
  const faceM = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.004, 40, 28, Math.PI * .25, Math.PI * .5, Math.PI * .22, Math.PI * .56), new THREE.MeshToonMaterial({ map: ft, transparent: true, alphaTest: .05, gradientMap: GRAD, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  faceM.scale.set(...HS); faceM.renderOrder = 3; head.add(faceM);
  const H = S.hair || {}; (hairStyles[H.style || 'spiky'] || hairStyles.spiky)(head, hairM, HR, H, HS);
  if (S.hat && PROPS[S.hat]) { const h = PROPS[S.hat](head, S.hatOpt || {}); h.scale.setScalar(.82); h.position.set(0, HR * .72, -.01); h.rotation.x = -.14; if (S.hatBack) { h.position.set(0, HR * .1, -HR * 1.05); h.rotation.x = 1.25; } }
  let held = null, heldName = null; const setHeld = (name, o) => { if (name === heldName) return; if (held) arms[0].hand.remove(held); held = null; heldName = name; if (name && PROPS[name]) { held = PROPS[name](arms[0].hand, o || {}); held.rotation.set(.75, 0, 0); } };
  let faceKey = '';
  return { root, head, arms, legs, torso, hips, faceM,
    update(A, T, talk) { const P = poseOf(A, T); const wk = A.walk ? T * (A.walkRate || 8) : null, sw = wk != null ? Math.sin(wk) : 0;
      [0, 1].forEach(i => { const sd = i === 0 ? -1 : 1, a = arms[i], q = i === 0 ? P.R : P.L; const swing = wk != null ? (i === 0 ? sw : -sw) * .5 : 0, br = Math.sin(T * 1.8 + i) * .03;
        a.sh.rotation.set(-(q[0] + swing), 0, sd * (q[1] + br)); a.el.rotation.set(-q[2], 0, 0); });
      legs.forEach((l, i) => { const s2 = wk != null ? (i === 0 ? -sw : sw) : 0; l.hip.rotation.x = -(s2 * .6 + (P.hip || 0)); l.knee.rotation.x = (wk != null ? Math.max(0, -Math.cos(wk + (i ? Math.PI : 0))) * .8 : 0) + (P.knee || 0); });
      hips.position.y = hipY + (wk != null ? Math.abs(Math.cos(wk)) * .02 : Math.sin(T * 1.9) * .003) + (A.hop ? Math.abs(Math.sin(T * 9)) * .08 * A.hop : 0) - (P.crouch || 0);
      torso.rotation.set(P.lean || 0, P.twist || 0, (A.tilt || 0) * .5); head.rotation.set((P.nod || 0) + (A.headDown || 0) + (talk > .05 ? Math.sin(T * 7) * .03 : 0), (A.look ? A.look[0] * .5 : 0) + Math.sin(T * .7) * .04, (A.tilt || 0));
      if (A.shake) root.position.x += Math.sin(T * 50) * .01 * A.shake;
      setHeld(A.hold, A.holdOpt); if (held && A.holdRot != null) held.rotation.z = A.holdRot;
      const blink = (T + (A.ph || 0)) % 3.7 < .12 && !['happy', 'laugh', 'strain', 'dots'].includes(A.expr), mouth = Math.round(talk * 6) / 6, key = [A.expr, blink, mouth, Math.round((A.look ? A.look[0] : 0) * 4), A.sweat || 0, A.tears || 0].join('|');
      if (key !== faceKey) { faceKey = key; drawFace(fg, Object.assign({ skin: S.skin }, S.face || {}), { expr: A.expr, blink, mouth, lookX: A.look ? A.look[0] : 0, sweat: A.sweat, tears: A.tears }); ft.needsUpdate = true; } } };
}
// hair on the egg head: a cap shell over the top and back, chunky spikes, bangs over the forehead
const spike = (par, m, x, y, z, len, rad, rx, rz, ry = 0) => part(par, new THREE.ConeGeometry(rad, len, 5), m, x, y, z, { r: [rx, ry, rz], ink: .006 });
const shell = (head, m, R, HS, tiltBack = .5, cover = 1.75) => { const g = new THREE.Group(); g.rotation.x = -tiltBack; head.add(g); part(g, new THREE.SphereGeometry(R * 1.07, 32, 20, 0, Math.PI * 2, 0, cover), m, 0, 0, 0, { s: HS, ink: .009 }); return g; };
const hairStyles = {
  spiky(head, m, R, o, HS) { shell(head, m, R, HS, .55, 1.62); for (let i = 0; i < 11; i++) { const a = -1.6 + i * .32; spike(head, m, Math.sin(a) * R * .9, R * .55 - Math.abs(Math.sin(a)) * R * .25, -Math.cos(a) * R * .45 - .02, .17, .07, -1.1 - Math.cos(a) * .25, -Math.sin(a) * 1.3); }
    [-.15, -.08, -.01, .06, .13].forEach((x, i) => spike(head, m, x, R * .55, R * .78, .13 + (i % 2) * .05, .055, Math.PI - .55, x * 2.2)); [-1, 1].forEach(sd => spike(head, m, sd * R * .98, R * .1, R * .3, .14, .05, Math.PI - .2, -sd * .3)); },
  swept(head, m, R, o, HS) { shell(head, m, R, HS, .5, 1.7); const sd = o.side || 1; part(head, new THREE.SphereGeometry(R * .6, 20, 14, 0, Math.PI * 2, 0, 1.6), m, sd * R * .3, R * .2, R * .62, { s: [1, 1.2, .45], r: [-.3, 0, sd * .5], ink: .007 }); },
  buzz(head, m, R, o, HS) { shell(head, m, R, HS, .45, 1.45); },
  long(head, m, R, o, HS) { shell(head, m, R, HS, .35, 1.65); part(head, new THREE.CapsuleGeometry(R * .95, R * 1.6 * (o.len || 1), 6, 16), m, 0, -R * .8 * (o.len || 1), -R * .4, { s: [1.05, 1, .5], ink: .009 });
    [-1, 1].forEach(sd => part(head, new THREE.CapsuleGeometry(R * .14, R * 1.2 * (o.len || 1), 4, 8), m, sd * R * .95, -R * .45 * (o.len || 1), R * .35, { ink: .006 })); [-.08, 0, .08].forEach(x => spike(head, m, x, R * .5, R * .82, .09, .045, Math.PI - .45, x * 2)); },
  bun(head, m, R, o, HS) { shell(head, m, R, HS, .4, 1.6); part(head, new THREE.SphereGeometry(R * .38, 16, 12), m, 0, R * .9, -R * .5, { ink: .008 }); },
  bald() { },
};
// poses: [pitch, roll, elbow] for R(ight hand, viewer's left) and L, plus body terms; blended in time with A.poses = [[t, name], ...]
const POSES = { idle: { R: [0, .14, .25], L: [0, .14, .25] }, hips: { R: [-.1, .75, 2.0], L: [-.1, .75, 2.0] }, wave: { R: [.3, 2.5, .7], L: [0, .14, .25] }, point: { R: [1.5, .05, .05], L: [0, .14, .25] },
  up: { R: [.4, 2.6, .3], L: [.4, 2.6, .3] }, fists: { R: [1.0, .35, 1.7], L: [1.0, .35, 1.7], crouch: .02 }, punch: { R: [1.55, -.05, 0], L: [.9, .35, 1.8], twist: -.35, lean: .1 }, chin: { R: [1.1, -.15, 2.4], L: [.7, .4, 1.5], nod: .1 },
  cheeks: { R: [1.4, .45, 2.4], L: [1.4, .45, 2.4] }, cross: { R: [.9, -.3, 1.9], L: [.9, -.3, 1.9] }, hold: { R: [.9, .1, 1.0], L: [0, .14, .25] }, show: { R: [1.4, .1, .9], L: [0, .14, .25] }, sword: { R: [2.9, .2, .3], L: [.2, .3, .4] },
  slash: { R: [1.2, -.5, .1], L: [.3, .4, .5], twist: -.4, lean: .12 }, grab: { R: [1.4, .25, .2], L: [1.4, .25, .2], lean: .1 }, strain: { R: [.25, .4, 1.0], L: [.25, .4, 1.0], crouch: .03, nod: .1 }, shrug: { R: [.3, .8, 1.4], L: [.3, .8, 1.4] },
  sad: { R: [.1, .08, .2], L: [.1, .08, .2], nod: .25, lean: .1 }, cheer: { R: [.4, 2.8, .2], L: [0, .14, .25] }, eat: { R: [1.3, -.1, 2.5], L: [1.0, .2, 1.8], nod: -.05 } };
const lerpQ = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function poseOf(A, T) { const name = A.arms || 'idle', a = POSES[name] || POSES.idle, b = A.arms2 ? POSES[A.arms2] || POSES.idle : null, k = A.mix != null && b ? (x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)(Math.min(1, Math.max(0, A.mix))) : 0;
  const P = { R: a.R, L: a.L }; ['lean', 'twist', 'crouch', 'nod', 'hip', 'knee'].forEach(f => P[f] = a[f] || 0);
  if (b && k > 0) { P.R = lerpQ(a.R, b.R, k); P.L = lerpQ(a.L, b.L, k); ['lean', 'twist', 'crouch', 'nod', 'hip', 'knee'].forEach(f => P[f] = (a[f] || 0) + ((b[f] || 0) - (a[f] || 0)) * k); }
  if (name === 'wave' && !(b && k > .5)) P.R = [P.R[0], P.R[1] + Math.sin(T * 9) * .25, P.R[2]];
  return P; }

// ---------- the cast registry (window.CHIBI) is filled by episode cast modules ----------
export const CHIBI = window.CHIBI = window.CHIBI || {};
const inst = {};
export function chibiActor(key, specName) { if (inst[key]) return inst[key]; const sp = CHIBI[specName]; if (!sp) throw new Error('no chibi ' + specName); return (inst[key] = makeChibi(sp)); }
export const chibiAll = () => Object.values(inst);
