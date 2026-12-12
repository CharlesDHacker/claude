// Puppet renderer: flat 2D paper-puppet characters (and quadrupeds) composited into the 3D stage.
// Clean-slate drawCharacter(): 100% flat fills (no lighting), heavy black ink, sharp anime eyes on the front of the
// face, thick capsule limbs, white sticker border with a soft lift shadow. Skeleton joints come from rig.js; nothing
// here reads scene lighting. Same interface as the old Drawer: setCam, begin, drawAll, A (colour), D (depth), zN, zF.
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
export const INK = '#120c0c';

// ---------- small canvas helpers ----------
function capsule(c, pts, w, col) { if (pts.length < 2) return; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); c.stroke(); }
function ell(c, x, y, rx, ry, rot, fill, ink, lw) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
function poly(c, P, fill, ink, lw, close = true) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); if (close) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }
const lerp2 = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const len = a => Math.hypot(a.x, a.y) || 1e-6;
const nrm = a => { const l = len(a); return { x: a.x / l, y: a.y / l }; };
const perp = a => ({ x: -a.y, y: a.x });
const add = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k });
function hexShade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = Math.round(cl(r * k, 0, 255)); g = Math.round(cl(g * k, 0, 255)); b = Math.round(cl(b * k, 0, 255)); return `rgb(${r},${g},${b})`; }
function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export class Puppet {
  constructor(W, H) {
    this.W = W; this.H = H;
    const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    this.A = mk(); this.D = mk(); this.off = mk(); this.sil = mk(); this.stk = mk();
    this.frame = 0;
  }
  setCam(cam) { this.cam = cam; cam.updateMatrixWorld(); this.vinv = cam.matrixWorldInverse; this.right = V3(1, 0, 0).transformDirection(cam.matrixWorld); this.camPos = V3(0, 0, 0).applyMatrix4(cam.matrixWorld); }
  P(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) / 2 * this.W, y: (1 - p.y) / 2 * this.H, z: -v.clone().applyMatrix4(this.vinv).z }; }
  vd(d) { return d.clone().transformDirection(this.vinv); }
  ppm(v) { const a = this.P(v), b = this.P(v.clone().addScaledVector(this.right, .1)); return Math.hypot(b.x - a.x, b.y - a.y) * 10; }
  dcol(z) { return `rgb(${Math.round(cl((z - this.zN) / (this.zF - this.zN)) * 255)},0,0)`; }
  begin(frame) { this.frame = frame; for (const c of [this.A, this.D]) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.W, this.H); } }
  drawAll(list) {
    const vis = list.filter(S => { const p = this.P(S.pelvis); return p.z > .15 && p.x > -900 && p.x < this.W + 900 && p.y > -1400 && p.y < this.H + 1400; });
    if (!vis.length) { this.zN = 0; this.zF = 1; return; }
    let zn = 1e9, zf = -1e9; for (const S of vis) { const z = this.P(S.pelvis).z; zn = Math.min(zn, z); zf = Math.max(zf, z); }
    this.zN = Math.max(.05, zn - 2); this.zF = zf + 2;
    vis.sort((p, q) => this.P(q.pelvis).z - this.P(p.pelvis).z);
    for (const S of vis) {
      if (S.kind === 'fx') { this.fx(S); continue; }
      const o = this.off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, this.W, this.H);
      const bb = S.kind === 'deer' ? this.drawDeer(o, S) : this.drawCharacter(o, S);
      if (bb) this.composite(S, bb);
    }
  }
  // sticker border + lift shadow + optional aura, then depth
  composite(S, bb) {
    const { W, H } = this; const x0 = Math.max(0, Math.floor(bb.x0)), y0 = Math.max(0, Math.floor(bb.y0)), x1 = Math.min(W, Math.ceil(bb.x1)), y1 = Math.min(H, Math.ceil(bb.y1));
    if (x1 <= x0 || y1 <= y0) return; const w = x1 - x0, h = y1 - y0;
    const si = this.sil.getContext('2d'), st = this.stk.getContext('2d');
    si.setTransform(1, 0, 0, 1, 0, 0); si.clearRect(x0 - 40, y0 - 40, w + 80, h + 80); si.globalCompositeOperation = 'source-over'; si.drawImage(this.off, x0, y0, w, h, x0, y0, w, h);
    si.globalCompositeOperation = 'source-in'; si.fillStyle = '#fffdf6'; si.fillRect(x0, y0, w, h); si.globalCompositeOperation = 'source-over';
    st.setTransform(1, 0, 0, 1, 0, 0); st.clearRect(x0 - 40, y0 - 40, w + 80, h + 80);
    const r = cl(bb.R * .085, 3, 14);
    const aura = S.aura;
    if (aura && aura.k > .01) { st.save(); st.globalAlpha = aura.k; st.shadowColor = aura.col; st.shadowBlur = r * 5; for (let i = 0; i < 3; i++) st.drawImage(this.sil, x0, y0, w, h, x0, y0 - r * (1 + i), w, h); st.globalCompositeOperation = 'source-in'; st.fillStyle = aura.col; st.fillRect(x0 - 40, y0 - 60, w + 80, h + 100); st.restore(); }
    // lift shadow
    st.save(); st.globalAlpha = .28; st.filter = `blur(${r * .9}px)`; st.drawImage(this.sil, x0, y0, w, h, x0 + r * .5, y0 + r * 1.1, w, h); st.restore();
    st.globalCompositeOperation = 'source-over';
    st.save(); st.globalCompositeOperation = 'destination-out'; st.globalAlpha = 1; st.restore();
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; st.drawImage(this.sil, x0, y0, w, h, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, w, h); }
    st.drawImage(this.off, x0, y0, w, h, x0, y0, w, h);
    const X0 = Math.max(0, x0 - 30), Y0 = Math.max(0, y0 - 30), X1 = Math.min(W, x1 + 30), Y1 = Math.min(H, y1 + 40);
    this.A.getContext('2d').drawImage(this.stk, X0, Y0, X1 - X0, Y1 - Y0, X0, Y0, X1 - X0, Y1 - Y0);
    // depth: whole puppet at its body depth (paper cut-out)
    st.globalCompositeOperation = 'source-in'; st.fillStyle = this.dcol(bb.z); st.fillRect(X0, Y0, X1 - X0, Y1 - Y0); st.globalCompositeOperation = 'source-over';
    this.D.getContext('2d').drawImage(this.stk, X0, Y0, X1 - X0, Y1 - Y0, X0, Y0, X1 - X0, Y1 - Y0);
  }

  // =====================================================================================================
  // drawCharacter: S = pose from rig.js (3D joints) ; S.look = puppet look
  // =====================================================================================================
  drawCharacter(c, S) {
    const L = S.look, sc = L.scale || 1, F = L.fit || {};
    const P = k => this.P(S[k]);
    const head = P('head'), R = (L.headR || .26) * this.ppm(S.head);
    if (R < 2) return null;
    const ow = cl(R * .075, 2.2, 11); this.ow = ow;   // heavy ink width
    const k = this.ppm(S.chest);
    const armW = (L.armW || .1) * sc * k, legW = (L.legW || .12) * sc * k;
    // squash & stretch around the feet
    const ft = lerp2(P('ankleL'), P('ankleR'), .5);
    const [sqx, sqy] = S.squash || [1, 1]; const SQX = 1 + (sqx - 1) * 2.6, SQY = 1 + (sqy - 1) * 2.6;
    c.save(); c.translate(ft.x, ft.y); c.scale(SQX, SQY); c.translate(-ft.x, -ft.y);
    // facing
    const hz = this.vd(S.hZ), hy = this.vd(S.hY);
    const yaw = Math.atan2(hz.x, hz.z), pitch = Math.asin(cl(hz.y, -1, 1)), roll = Math.atan2(hy.x, hy.y);
    const front = Math.cos(yaw);
    const near = this.P(S.shoulderL).z < this.P(S.shoulderR).z ? 'L' : 'R', far = near === 'L' ? 'R' : 'L';
    const O = L.outfit || {};
    // ---- back layers: cape/cloak, long hair
    if (O.cloak) this.cloak(c, S, O.cloak, k, front);
    const bt = P('bodyTop'), bb_ = P('bodyBot');
    if (L.hair && L.hair.back) { c.save(); c.translate(head.x, head.y); c.rotate(-roll); this.hairBack(c, L.hair, R, yaw); c.restore(); }
    // ---- far limbs
    this.arm(c, S, far, armW, O, L);
    this.leg(c, S, far, legW, O, L);
    this.leg(c, S, near, legW, O, L);
    // ---- torso
    this.torso(c, S, k, O, L, front, yaw);
    // ---- near arm: behind the head when its hand would cover the face, otherwise in front of everything
    const hN = this.P(S['hand' + near]); const overFace = Math.hypot(hN.x - head.x, hN.y - head.y) < R * 1.05;
    if (overFace) this.arm(c, S, near, armW, O, L);
    // ---- head
    c.save(); c.translate(head.x, head.y); c.rotate(-roll);
    this.headDraw(c, S, R, yaw, pitch, front);
    c.restore();
    if (!overFace) this.arm(c, S, near, armW, O, L);
    // props held in hand
    const hp = (S.actor && S.actor.o.holds) || L.holds; if (hp && S.hands) this.handProp(c, S, hp, k);
    // emotes (manpu) above the head
    const em = S.actor && S.actor.o.keys && S.actor.o.keys.emote; if (em) this.emote(c, em, S, head, R, roll);
    c.restore();
    // bounding box
    const pts = ['head', 'handL', 'handR', 'toeL', 'toeR', 'heelL', 'heelR', 'pelvis', 'elbowL', 'elbowR', 'kneeL', 'kneeR'].map(P);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    const m = R * 2.6; return { x0: (x0 - m - ft.x) * SQX + ft.x, y0: (y0 - m * 1.4 - ft.y) * SQY + ft.y, x1: (x1 + m - ft.x) * SQX + ft.x, y1: (y1 + m * .5 - ft.y) * SQY + ft.y, R, z: this.P(S.chest).z };
  }

  // ---------- limbs ----------
  arm(c, S, s, w, O, L) {
    const sh = this.P(S['shoulder' + s]), el = this.P(S['elbow' + s]), hd = this.P(S['hand' + s]);
    const ow = this.ow, sl = O.sleeve || O.coat?.col || O.shirt || '#888', sleeveLen = O.sleeveLen ?? 1; // 1 long, .5 short, 0 bare
    const skin = O.hand || L.skin || '#f2cba4';
    const pts = [sh, el, hd];
    capsule(c, pts, w + ow * 2, INK);
    capsule(c, pts, w, sleeveLen > 0 ? sl : skin);
    if (sleeveLen > 0 && sleeveLen < 1) { const m = lerp2(sh, el, 1); capsule(c, [m, hd], w, skin); c.lineWidth = ow * .8; }
    // cuff band near the hand
    if (O.cuff) { const d = nrm(sub(hd, el)); const a = add(hd, d, -w * .95), b = add(hd, d, -w * .35); capsule(c, [a, b], w * 1.18 + ow * 2, INK); capsule(c, [a, b], w * 1.18, O.cuff); }
    // hand (mitten) or hoof
    const hr = w * .66, st = S.hands && S.hands[s] || 'relax', dir = nrm(sub(hd, el));
    const hc = add(hd, dir, hr * .25);
    if (st === 'point') { const tip = add(hc, dir, hr * 1.6); capsule(c, [hc, tip], hr * .55 + ow * 2, INK); capsule(c, [hc, tip], hr * .55, skin); }
    ell(c, hc.x, hc.y, hr * (st === 'open' ? 1.12 : 1), hr * (st === 'fist' ? .92 : 1), 0, skin, INK, ow);
    if (L.hoof) { c.save(); c.beginPath(); c.ellipse(hc.x, hc.y, hr, hr, 0, 0, Math.PI * 2); c.clip(); const tp = add(hc, dir, hr * .55); ell(c, tp.x, tp.y, hr * .9, hr * .62, Math.atan2(dir.y, dir.x) + Math.PI / 2, L.hoof); c.restore(); ell(c, hc.x, hc.y, hr, hr, 0, null, INK, ow); }
    else if (st !== 'fist') { const th = add(hc, perp(dir), (s === 'L' ? 1 : -1) * hr * .75); ell(c, th.x, th.y, hr * .38, hr * .3, 0, skin, INK, ow * .7); ell(c, hc.x, hc.y, hr * .9, hr * .9, 0, skin); }
  }
  leg(c, S, s, w, O, L) {
    const hp = this.P(S['hip' + s]), kn = this.P(S['knee' + s]), an = this.P(S['ankle' + s]), he = this.P(S['heel' + s]), to = this.P(S['toe' + s]);
    const ow = this.ow, pants = O.pants || {}, skin = O.legSkin || L.skin || '#f2cba4';
    const pc = pants.col || '#3a3a48', pl = pants.len ?? 1; // 1 long, .5 shorts
    capsule(c, [hp, kn, an], w + ow * 2, INK);
    capsule(c, [hp, kn, an], w, pl >= 1 ? pc : skin);
    if (pl < 1) { const m = lerp2(kn, hp, 1 - pl * 1.6 < 0 ? 0 : 1 - Math.min(1, pl * 1.6)); capsule(c, [hp, lerp2(hp, kn, Math.min(1, pl * 1.7))], w * 1.32 + ow * 2, INK); capsule(c, [hp, lerp2(hp, kn, Math.min(1, pl * 1.7))], w * 1.32, pc); void m;
      if (pants.cuff) { const e = lerp2(hp, kn, Math.min(1, pl * 1.7)), d = nrm(sub(kn, hp)); const a = add(e, d, -w * .3); capsule(c, [a, e], w * 1.18 + ow * 2, INK); capsule(c, [a, e], w * 1.18, pants.cuff); } }
    if (pants.pat === 'spots' && pl >= 1) this.spotsAlong(c, [hp, kn, an], w, pants.spot || '#8a2a4a');
    // boot / shoe
    const B = O.boots || {}; const bc = B.col || '#2a1e1a';
    const fd = nrm(sub(to, he)); const fl = len(sub(to, he)); const bw = w * (B.big || 1.25);
    const toe = add(to, fd, bw * .2), heel = add(he, fd, -bw * .15);
    if (B.sandal) { capsule(c, [heel, toe], bw * .7 + ow * 2, INK); capsule(c, [heel, toe], bw * .7, skin); capsule(c, [lerp2(heel, toe, .45), lerp2(heel, toe, .55)], bw * .72, B.col || '#6a4428'); return; }
    if (L.hoof && !B.col) { capsule(c, [an, heel, toe], bw + ow * 2, INK); capsule(c, [an, heel, toe], bw, L.hoof); return; }
    const top = lerp2(an, kn, B.high ? .35 : .05);
    capsule(c, [top, heel, toe], bw + ow * 2, INK);
    capsule(c, [top, heel, toe], bw, bc);
    // sole
    capsule(c, [add(heel, { x: 0, y: bw * .36 }), add(toe, { x: 0, y: bw * .36 })], ow * 1.4, INK);
    if (B.cuff) { const a = lerp2(an, kn, B.high ? .4 : .12), b = lerp2(an, kn, B.high ? .2 : -.02); capsule(c, [a, b], w * 1.12 + ow * 2, INK); this.furCapsule(c, a, b, w * 1.12, B.cuff); }
  }
  spotsAlong(c, pts, w, col) { c.save(); c.beginPath(); c.lineWidth = w; c.lineCap = 'round'; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const n = Math.max(2, Math.round(len(sub(b, a)) / (w * .7))); for (let j = 0; j < n; j++) { const p = lerp2(a, b, (j + .5) / n), off = (hash(i * 31 + j) - .5) * w * .6; const q = add(p, perp(nrm(sub(b, a))), off); c.moveTo(q.x + w * .12, q.y); c.ellipse(q.x, q.y, w * .14, w * .1, hash(j) * 3, 0, Math.PI * 2); } } c.fillStyle = col; c.fill(); c.restore(); }
  furCapsule(c, a, b, w, col) { capsule(c, [a, b], w, col); const d = nrm(sub(b, a)), n = perp(d); c.fillStyle = col; for (let i = 0; i < 7; i++) { const p = add(lerp2(a, b, i / 6), n, (i % 2 ? 1 : -1) * w * .42); ell(c, p.x, p.y, w * .13, w * .13, 0, col); } }

  // ---------- torso + clothes ----------
  torsoPath(c, S, k, wTop, wBot, ext = 0) {
    const t = this.P(S.bodyTop), b = this.P(S.bodyBot), u = nrm(sub(b, t)), n = perp(u);
    const tt = add(t, u, -wTop * .25), bbp = add(b, u, ext);
    const p1 = add(tt, n, -wTop), p2 = add(tt, n, wTop), p3 = add(bbp, n, wBot), p4 = add(bbp, n, -wBot);
    c.beginPath(); c.moveTo(p1.x, p1.y);
    const cTop = add(tt, u, -wTop * .55); c.quadraticCurveTo(cTop.x + n.x * 0, cTop.y, p2.x, p2.y);
    c.quadraticCurveTo(...[add(lerp2(p2, p3, .5), n, wTop * .12)].flatMap(q => [q.x, q.y]), p3.x, p3.y);
    const cb = add(bbp, u, wBot * .3); c.quadraticCurveTo(cb.x, cb.y, p4.x, p4.y);
    c.quadraticCurveTo(...[add(lerp2(p4, p1, .5), n, -wTop * .12)].flatMap(q => [q.x, q.y]), p1.x, p1.y); c.closePath();
    return { t: tt, b: bbp, u, n };
  }
  torso(c, S, k, O, L, front, yaw) {
    const sc = L.scale || 1, ow = this.ow, bw = (L.bodyR || .17) * sc * k;
    const wTop = bw * .95, wBot = bw * 1.08;
    // pelvis block in pants / kilt colour
    const hl = this.P(S.hipL), hr = this.P(S.hipR), pel = lerp2(hl, hr, .5);
    // coat tails behind (long coat)
    const coat = O.coat;
    if (coat && coat.len > 1) { const g = this.torsoPath(c, S, k, wTop * 1.12, wBot * 1.35, bw * (coat.len - 1) * 2.2); c.fillStyle = coat.col; c.fill(); c.strokeStyle = INK; c.lineWidth = ow; c.stroke(); }
    const fr = this.torsoPath(c, S, k, wTop, wBot);
    c.fillStyle = O.shirt || '#ddd'; c.fill();
    c.save(); c.clip();
    const { t, b, u, n } = fr; const H = len(sub(b, t));
    const lerpT = (a, s) => add(add(t, u, a * H), n, s * wBot);
    // shirt pattern
    if (O.shirtPat) this.pattern(c, O.shirtPat, t, b, u, n, wBot, H, yaw);
    // vest panel
    if (O.vest) { poly(c, [[lerpT(0, -.75).x, lerpT(0, -.75).y], [lerpT(0, .75).x, lerpT(0, .75).y], [lerpT(1, .8).x, lerpT(1, .8).y], [lerpT(1, -.8).x, lerpT(1, -.8).y]], O.vest.col); if (O.vest.pat) this.pattern(c, O.vest.pat, t, b, u, n, wBot, H, yaw); }
    // crop top: skin midriff
    if (O.crop) { const a1 = lerpT(O.crop, -1.4), a2 = lerpT(O.crop, 1.4), a3 = lerpT(1.1, 1.4), a4 = lerpT(1.1, -1.4); poly(c, [[a1.x, a1.y], [a2.x, a2.y], [a3.x, a3.y], [a4.x, a4.y]], L.skin || '#f2cba4'); const l1 = lerpT(O.crop, -1.4), l2 = lerpT(O.crop, 1.4); capsule(c, [l1, l2], ow, INK); }
    // armour plate
    if (O.plate) { const p = [lerpT(.08, -.7), lerpT(.08, .7), lerpT(.62, .78), lerpT(.72, 0), lerpT(.62, -.78)]; poly(c, p.map(q => [q.x, q.y]), O.plate, INK, ow); for (const [a, s] of [[.18, -.5], [.18, .5], [.5, -.55], [.5, .55]]) { const q = lerpT(a, s); ell(c, q.x, q.y, ow * .9, ow * .9, 0, '#cfd6e0', INK, ow * .5); } }
    // pants band at the bottom of the torso
    const pc = O.kilt ? O.kilt.col : (O.pants && O.pants.col);
    const pantsH = O.pantsH ?? .3;
    if (pc) { const a1 = lerpT(1 - pantsH, -1.5), a2 = lerpT(1 - pantsH, 1.5), a3 = lerpT(1.3, 1.5), a4 = lerpT(1.3, -1.5); poly(c, [[a1.x, a1.y], [a2.x, a2.y], [a3.x, a3.y], [a4.x, a4.y]], pc); if (O.kilt && O.kilt.pat) this.pattern(c, O.kilt.pat, lerpT(1 - pantsH, 0), b, u, n, wBot, H * pantsH, yaw); else if (O.pants && O.pants.pat === 'spots') this.spotsAlong(c, [lerpT(1 - pantsH * .5, -1), lerpT(1 - pantsH * .5, 1)], H * pantsH, O.pants.spot || '#8a2a4a'); capsule(c, [a1, a2], ow, INK); }
    if (O.belt) { const a1 = lerpT(1 - pantsH, -1.5), a2 = lerpT(1 - pantsH, 1.5); capsule(c, [a1, a2], H * .09, O.belt); capsule(c, [add(a1, u, H * .05), add(a2, u, H * .05)], ow * .6, INK); capsule(c, [add(a1, u, -H * .05), add(a2, u, -H * .05)], ow * .6, INK); }
    c.restore();
    // open coat panels over the shirt (front) — side panels
    if (coat) {
      const op = coat.open ?? .35, sideOff = Math.sin(yaw) * .4;
      for (const sd of [-1, 1]) { const inner = sd * op + sideOff * .5; const P4 = [lerpT(-.05, sd * 1.25), lerpT(-.05, inner * .7), lerpT(coat.len > 1 ? 1.02 : 1, inner), lerpT(coat.len > 1 ? 1.02 : 1, sd * 1.35)];
        c.save(); this.torsoPath(c, S, k, wTop * 1.06, wBot * 1.1, coat.len > 1 ? bw * .15 : 0); c.clip(); poly(c, P4.map(q => [q.x, q.y]), coat.col, INK, ow); if (coat.pat) { c.save(); poly(c, P4.map(q => [q.x, q.y])); c.clip(); this.pattern(c, coat.pat, t, b, u, n, wBot, H, yaw); c.restore(); } c.restore(); }
      if (coat.collar) { const a = lerpT(-.08, -1.05), m = lerpT(.05, 0), bq = lerpT(-.08, 1.05); this.furCapsule(c, a, m, bw * .42, coat.collar); this.furCapsule(c, m, bq, bw * .42, coat.collar); }
    }
    if (O.scarf) { const a = lerpT(-.02, -.95), bq = lerpT(-.02, .95); capsule(c, [a, bq], bw * .38 + ow * 2, INK); capsule(c, [a, bq], bw * .38, O.scarf); }
    if (O.hem) { const a = lerpT(.98, -1.08), bq = lerpT(.98, 1.08); capsule(c, [a, bq], bw * .3 + ow * 2, INK); this.furCapsule(c, a, bq, bw * .3, O.hem); }
    // final ink on torso
    this.torsoPath(c, S, k, wTop, wBot); c.strokeStyle = INK; c.lineWidth = ow; c.stroke();
    if (O.hood) { const a = lerpT(-.12, -.8), bq = lerpT(-.12, .8); const back = add(lerpT(-.15, 0), u, -H * .08); poly(c, [[a.x, a.y], [back.x, back.y], [bq.x, bq.y], [lerpT(.05, .5).x, lerpT(.05, .5).y], [lerpT(.05, -.5).x, lerpT(.05, -.5).y]], O.hood, INK, ow); }
    if (O.strings) { for (const sd of [-.25, .25]) { const a = lerpT(.02, sd), bq = lerpT(.32, sd * 1.1); capsule(c, [a, bq], ow * 1.1, O.strings); ell(c, bq.x, bq.y, ow * .9, ow * .9, 0, O.strings, INK, ow * .4); } }
  }
  pattern(c, p, t, b, u, n, w, H, yaw) {
    const ow = this.ow, at = (a, s) => add(add(t, u, a * H), n, s * w);
    const sh = Math.sin(yaw) * .35;
    switch (p.type) {
      case 'plaid': { const N = p.n || 5; for (let i = -N; i <= N; i++) { const s = i / N * 1.3 + sh; capsule(c, [at(-.2, s), at(1.3, s)], w * .16, p.a); } for (let i = 0; i < N * 1.6; i++) { const a = i / (N * 1.6) * 1.2; capsule(c, [at(a, -1.5), at(a, 1.5)], w * .12, p.b); } if (p.line) for (let i = -N; i <= N; i++) { capsule(c, [at(-.2, i / N * 1.3 + sh + .07), at(1.3, i / N * 1.3 + sh + .07)], Math.max(1, w * .035), p.line); } break; }
      case 'flames': { const N = 5; c.fillStyle = p.col; c.beginPath(); const y0 = p.from ?? .55; c.moveTo(at(1.3, -1.5).x, at(1.3, -1.5).y); for (let i = 0; i <= N * 2; i++) { const s = -1.4 + i / (N * 2) * 2.8; const a = i % 2 ? y0 + hash(i) * .1 : y0 + .32; const q = at(a, s); c.lineTo(q.x, q.y); } c.lineTo(at(1.3, 1.5).x, at(1.3, 1.5).y); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = ow * .6; c.stroke(); break; }
      case 'crosses': { for (const [a, s] of p.at || [[.3, -.35], [.62, -.35]]) { const q = at(a, s + sh * .5), r = w * .16; c.fillStyle = p.col; c.fillRect(q.x - r * .3, q.y - r, r * .6, r * 2); c.fillRect(q.x - r, q.y - r * .3, r * 2, r * .6); c.strokeStyle = INK; c.lineWidth = ow * .45; c.strokeRect(q.x - r * .3, q.y - r, r * .6, r * 2); c.strokeRect(q.x - r, q.y - r * .3, r * 2, r * .6); c.fillRect(q.x - r * .3 + 1, q.y - r * .3 + 1, r * .6 - 2, r * .6 - 2); } break; }
      case 'x': { const q = at(p.a ?? .35, sh * .5), r = w * (p.r || .38); for (const d of [1, -1]) { capsule(c, [{ x: q.x - r, y: q.y - r * d }, { x: q.x + r, y: q.y + r * d }], w * .2 + ow, INK); } for (const d of [1, -1]) capsule(c, [{ x: q.x - r, y: q.y - r * d }, { x: q.x + r, y: q.y + r * d }], w * .2, p.col || '#fff'); break; }
      case 'zigzag': { const N = 7; for (const [a, col] of [[.2, p.a], [.55, p.b]]) { c.beginPath(); for (let i = 0; i <= N * 2; i++) { const q = at(a + (i % 2 ? .18 : 0), -1.5 + i / (N * 2) * 3); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); } c.strokeStyle = INK; c.lineWidth = w * .22 + ow; c.lineJoin = 'miter'; c.stroke(); c.strokeStyle = col; c.lineWidth = w * .22; c.stroke(); } break; }
      case 'stripes': { for (let i = 0; i < 8; i++) capsule(c, [at(i / 7, -1.5), at(i / 7, 1.5)], w * .12, p.col); break; }
      case 'buttons': { for (let i = 0; i < 3; i++) { const q = at(.2 + i * .25, sh * .3); ell(c, q.x, q.y, w * .07, w * .07, 0, p.col, INK, ow * .4); } break; }
      case 'fur': { this.furCapsule(c, at(1.02, -1.3), at(1.02, 1.3), w * .3, p.col); break; }
    }
  }
  cloak(c, S, col, k, front) {
    const t = this.P(S.bodyTop), b = this.P(S.bodyBot), u = nrm(sub(b, t)), n = perp(u), sc = S.look.scale || 1, bw = (S.look.bodyR || .17) * sc * k;
    const tl = add(t, n, -bw * 1.2), tr = add(t, n, bw * 1.2), bl = add(add(b, u, bw * 1.6), n, -bw * 1.7), br = add(add(b, u, bw * 1.6), n, bw * 1.7);
    c.beginPath(); c.moveTo(tl.x, tl.y); c.lineTo(tr.x, tr.y); c.lineTo(br.x, br.y);
    for (let i = 1; i < 8; i++) { const q = lerp2(br, bl, i / 8); const q2 = add(q, u, (i % 2 ? 1 : -.3) * bw * .25); c.lineTo(q2.x, q2.y); }
    c.lineTo(bl.x, bl.y); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = this.ow; c.stroke();
  }
  handProp(c, S, pr, k) {
    const s = pr.hand || 'R', hd = this.P(S['hand' + s]), el = this.P(S['elbow' + s]), d = nrm(sub(hd, el)), ow = this.ow, L = (pr.len || .3) * k;
    if (pr.type === 'bottle') { const up = { x: 0, y: -1 }; const b0 = add(hd, up, -L * .25), b1 = add(hd, up, L * .45), nk = add(b1, up, L * .3); capsule(c, [b0, b1], L * .38 + ow * 2, INK); capsule(c, [b0, b1], L * .38, pr.col || '#7a3a1a'); capsule(c, [b1, nk], L * .14 + ow * 2, INK); capsule(c, [b1, nk], L * .14, pr.col || '#7a3a1a'); const lb = lerp2(b0, b1, .5); ell(c, lb.x, lb.y, L * .15, L * .1, 0, '#f2e6c8', INK, ow * .5); }
    if (pr.type === 'flag') { const top = add(hd, { x: 0, y: -1 }, L * 2.2), bot = add(hd, { x: 0, y: 1 }, L * .4); capsule(c, [bot, top], ow * 2.4, INK); capsule(c, [bot, top], ow * 1.2, '#8a6a4a'); const fw = L * 1.4, fh = L * .9, x = top.x, y = top.y, t = this.frame / 30; c.beginPath(); c.moveTo(x, y); for (let i = 0; i <= 8; i++) c.lineTo(x + fw * i / 8, y + Math.sin(t * 6 + i) * fh * .06); for (let i = 8; i >= 0; i--) c.lineTo(x + fw * i / 8, y + fh + Math.sin(t * 6 + i) * fh * .06); c.closePath(); c.fillStyle = '#16121a'; c.fill(); c.strokeStyle = INK; c.lineWidth = ow; c.stroke(); this.skull(c, x + fw * .5, y + fh * .5, fh * .26); for (const [a, b2] of [[.18, .2], [.82, .22], [.2, .8], [.8, .78]]) this.blossom(c, x + fw * a, y + fh * b2, fh * .1); }
  }
  skull(c, x, y, r) { const ow = this.ow * .6; for (const d of [1, -1]) capsule(c, [{ x: x - r * 1.3, y: y + r * 1.2 * d }, { x: x + r * 1.3, y: y - r * 1.2 * d }], r * .32, '#f4f0e6'); ell(c, x, y - r * .2, r, r * .9, 0, '#f4f0e6', INK, ow); ell(c, x - r * .38, y - r * .2, r * .24, r * .26, 0, INK); ell(c, x + r * .38, y - r * .2, r * .24, r * .26, 0, INK); }
  blossom(c, x, y, r) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; ell(c, x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .5, r * .5, 0, '#f6a0c4'); } ell(c, x, y, r * .25, r * .25, 0, '#fff0a0'); }

  // ---------- head ----------
  // feature placement on the face sphere: lon th (rad, +right), lat la (rad, +up) -> screen offset in head frame
  fpos(R, yaw, pitch, th, la, spread = .66) { const a = th + yaw * .85; return { x: R * spread * Math.sin(a) * Math.cos(la), y: -R * Math.sin(la + pitch * .7) * .95, vis: Math.cos(a), fs: cl(Math.cos(a), .55, 1) }; }
  headDraw(c, S, R, yaw, pitch, front) {
    const L = S.look, E = S.expr || {}, ow = this.ow, skin = L.skin || '#f2cba4', hat = L.hat, hair = L.hair || {};
    // ears / antlers behind the head
    if (L.antlers) this.antlers(c, R, yaw, L.antlers);
    if (L.animalEars) for (const sd of [-1, 1]) { const p = this.fpos(R, yaw, 0, sd * 1.45, .1, 1); if (p.vis < -.55) continue; c.save(); c.translate(p.x, p.y - R * .02); c.rotate(sd * .5); ell(c, sd * R * .22, 0, R * .36, R * .17, 0, L.animalEars.col, INK, ow); ell(c, sd * R * .25, 0, R * .22, R * .08, 0, L.animalEars.inner); c.restore(); }
    // head shape: round with a soft chibi chin pointing toward the face
    const chinX = Math.sin(yaw) * R * .18;
    c.beginPath(); c.moveTo(-R, 0); c.bezierCurveTo(-R, -R * 1.36, R, -R * 1.36, R, 0); c.bezierCurveTo(R, R * .62, chinX + R * .42, R * .98, chinX, R * 1.02); c.bezierCurveTo(chinX - R * .42, R * .98, -R, R * .62, -R, 0); c.closePath();
    c.fillStyle = skin; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke();
    const back = front < -.25;
    if (L.muzzle && !back) { const p = this.fpos(R, yaw, pitch, 0, -.42, .72); ell(c, p.x, p.y + R * .05, R * .5 * (.55 + .45 * p.fs), R * .36, 0, L.muzzle, INK, ow * .55); }
    if (!back) this.face(c, R, yaw, pitch, E, L);
    // hair front layer (on top of the head / bangs) or full back-of-head hair
    if (hair.style) this.hairFront(c, hair, R, yaw, pitch, back);
    if (hat) this.hat(c, hat, R, yaw, pitch);
  }
  face(c, R, yaw, pitch, E, L) {
    const ow = this.ow, blink = cl(E.blink || 0), open = 1 - blink, et = E.eye || 'dot';
    const eyeY = L.eyeY ?? -.08, spread = L.eyeSpread ?? .37;
    const ew = R * (L.eyeW || .15), eh = R * (L.eyeH || .21) * (et === 'wide' ? 1.12 : 1);
    const iris = L.iris || '#3a2414';
    for (const sd of [-1, 1]) {
      const p = this.fpos(R, yaw, pitch, sd * spread, eyeY, .58); if (p.vis < .12) continue;
      const fx = p.fs, x = p.x, y = p.y, w = ew * fx;
      if (L.glasses) continue;
      if (et === 'happy' || (blink > .85 && et !== 'squeeze')) { c.beginPath(); if (et === 'happy') { c.moveTo(x - w, y + eh * .25); c.quadraticCurveTo(x, y - eh * .9, x + w, y + eh * .25); } else { c.moveTo(x - w, y); c.quadraticCurveTo(x, y + eh * .45, x + w, y); } c.lineWidth = ow * 1.15; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); continue; }
      if (et === 'closed') { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + eh * .5, x + w, y); c.lineWidth = ow * 1.1; c.strokeStyle = INK; c.stroke(); continue; }
      if (et === 'squeeze') { c.beginPath(); const d = sd; c.moveTo(x - w * d, y - eh * .55); c.lineTo(x + w * .7 * d, y); c.lineTo(x - w * d, y + eh * .55); c.lineWidth = ow * 1.1; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); continue; }
      const h = eh * open;
      c.save();
      // sclera
      c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill(); c.clip();
      // iris + pupil + highlights
      const pu = E.pupil ?? 1, gx = (E.gazeX || 0) * w * .35 + Math.sin(yaw) * w * .12, gy = (E.gazeY || 0) * h * .3 + h * .08;
      const ir = w * .82 * (et === 'wide' ? .78 + .22 * pu : 1), irh = eh * .82 * (et === 'wide' ? .78 + .22 * pu : 1);
      ell(c, x + gx, y + gy, ir, irh, 0, iris);
      ell(c, x + gx, y + gy + irh * .25, ir * .75, irh * .5, 0, hexShade(iris.length === 7 ? iris : '#3a2414', 1.6));
      ell(c, x + gx, y + gy, ir * .45 * (et === 'wide' ? pu : 1), irh * .5 * (et === 'wide' ? pu : 1), 0, INK);
      ell(c, x + gx - ir * .38, y + gy - irh * .42, ir * .36, irh * .3, -.4, '#ffffff');
      ell(c, x + gx + ir * .35, y + gy + irh * .4, ir * .16, irh * .13, 0, '#ffffff');
      // lid (angry / sad / tired)
      const lid = cl(E.lid || 0), la = (E.lidAng || 0) * sd;
      if (lid > .02) { const ly = y - h + 2 * h * lid; c.beginPath(); c.moveTo(x - w * 1.3, ly - la * h * .5); c.lineTo(x + w * 1.3, ly + la * h * .5); c.lineTo(x + w * 1.3, y - h * 1.5); c.lineTo(x - w * 1.3, y - h * 1.5); c.closePath(); c.fillStyle = L.skin || '#f2cba4'; c.fill(); c.beginPath(); c.moveTo(x - w * 1.3, ly - la * h * .5); c.lineTo(x + w * 1.3, ly + la * h * .5); c.lineWidth = ow * 1.4; c.strokeStyle = INK; c.stroke(); }
      c.restore();
      // outline + heavy upper lash with outer flick
      c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); c.lineWidth = ow * .7; c.strokeStyle = INK; c.stroke();
      if (lid <= .02) { c.beginPath(); c.ellipse(x, y, w * 1.02, h * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = ow * 1.5; c.lineCap = 'round'; c.stroke(); if (L.lash) { const ox = x + sd * w * .98, oy = y - h * .45; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + sd * w * .38, oy - h * .28); c.lineWidth = ow * 1.1; c.stroke(); } }
    }
    // brows
    const browC = L.brow || INK;
    for (const sd of [-1, 1]) { const p = this.fpos(R, yaw, pitch, sd * spread, eyeY + .36 + (E.browRaise || 0) * .1); if (p.vis < .12) continue; const w = ew * 1.1 * p.fs;
      const inn = -(E.browAng || 0) * R * .07 + (E.browWorry || 0) * R * .08, out = (E.browAng || 0) * R * .02 - (E.browWorry || 0) * R * .02;
      const xi = p.x - sd * w, xo = p.x + sd * w; c.beginPath(); c.moveTo(xi, p.y - inn); c.quadraticCurveTo(p.x, p.y - R * .04 * (1 + (E.browArc || 0)) - (inn + out) / 2, xo, p.y - out); c.lineWidth = R * .075; c.lineCap = 'round'; c.strokeStyle = browC; c.stroke(); }
    // glasses (round dark lenses with a glint)
    if (L.glasses) for (const sd of [-1, 1]) { const p = this.fpos(R, yaw, pitch, sd * spread, eyeY); if (p.vis < .12) continue; ell(c, p.x, p.y, ew * 1.35 * p.fs, ew * 1.25, 0, L.glasses, INK, ow * .9); ell(c, p.x - ew * .45 * p.fs, p.y - ew * .45, ew * .3 * p.fs, ew * .18, -.6, 'rgba(255,255,255,.85)'); }
    // nose
    if (L.nose) { const p = this.fpos(R, yaw, pitch, 0, -.26, .7); ell(c, p.x, p.y, R * .12 * (.6 + .4 * p.fs), R * .09, 0, L.nose, INK, ow * .6); ell(c, p.x - R * .04, p.y - R * .03, R * .035, R * .025, 0, 'rgba(255,255,255,.9)'); }
    else { const p = this.fpos(R, yaw, pitch, .05, -.24, .7); if (Math.abs(Math.sin(yaw)) > .35) { c.beginPath(); c.moveTo(p.x, p.y - R * .05); c.lineTo(p.x + Math.sign(Math.sin(yaw)) * R * .05, p.y + R * .02); c.lineWidth = ow * .6; c.strokeStyle = INK; c.stroke(); } else ell(c, p.x, p.y, R * .02, R * .015, 0, hexShade(L.skin || '#f2cba4', .7)); }
    // blush
    if ((E.mouth && E.mouth.smile > .5) || L.blush) for (const sd of [-1, 1]) { const p = this.fpos(R, yaw, pitch, sd * (spread + .14), eyeY - .3); if (p.vis < .2) continue; ell(c, p.x, p.y, R * .13 * p.fs, R * .065, 0, 'rgba(255,120,140,.55)'); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(p.x + i * R * .05 * p.fs - R * .015, p.y + R * .03); c.lineTo(p.x + i * R * .05 * p.fs + R * .015, p.y - R * .03); c.lineWidth = Math.max(1, ow * .35); c.strokeStyle = 'rgba(200,60,80,.8)'; c.stroke(); } }
    // scar under the left eye (Luffy)
    if (L.scar) { const p = this.fpos(R, yaw, pitch, -spread, eyeY - .26); if (p.vis > .2) { c.beginPath(); c.moveTo(p.x - R * .1 * p.fs, p.y); c.quadraticCurveTo(p.x, p.y + R * .04, p.x + R * .1 * p.fs, p.y); c.lineWidth = ow * .6; c.strokeStyle = INK; c.stroke(); for (const i of [-.5, .5]) { c.beginPath(); c.moveTo(p.x + i * R * .1 * p.fs, p.y - R * .04); c.lineTo(p.x + i * R * .1 * p.fs, p.y + R * .05); c.stroke(); } } }
    // mouth
    const M = E.mouth || {}; const mp = this.fpos(R, yaw, pitch, 0, L.mouthY ?? -.46, .7); const mw = R * .2 * (1 + .35 * Math.max(0, M.smile || 0)) * mp.fs, sm = M.smile || 0, op = cl(M.open || 0);
    if (L.goatee) { const gy = mp.y + R * .36; poly(c, [[mp.x - R * .1 * mp.fs, gy - R * .06], [mp.x + R * .1 * mp.fs, gy - R * .06], [mp.x, gy + R * .2]], L.goatee, INK, ow * .6); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (M.round > .5 && op > .05) { ell(c, mp.x, mp.y + R * .05, R * .09 * (1 + op * .6) * mp.fs, R * .12 * (.5 + op), 0, '#5a1418', INK, ow * .8); ell(c, mp.x, mp.y + R * .1 * (.5 + op), R * .05 * mp.fs, R * .04, 0, '#e86a7a'); }
    else if (op > .06) {
      const top = mp.y - sm * R * .03, bot = mp.y + R * (.06 + op * .3) + sm * R * .05;
      c.beginPath(); c.moveTo(mp.x - mw, top - sm * R * .06); c.quadraticCurveTo(mp.x, top + sm * R * .1, mp.x + mw, top - sm * R * .06); c.quadraticCurveTo(mp.x + mw * .6, bot, mp.x, bot); c.quadraticCurveTo(mp.x - mw * .6, bot, mp.x - mw, top - sm * R * .06); c.closePath();
      c.fillStyle = '#5a1418'; c.fill(); c.save(); c.clip();
      ell(c, mp.x, bot, mw * .6, (bot - top) * .45, 0, '#e86a7a');
      if (M.teeth) { c.fillStyle = '#fff'; c.fillRect(mp.x - mw, top - R * .2, mw * 2, R * .2 + (bot - top) * (M.teeth === 2 ? 1 : .26)); if (M.teeth === 2) { c.beginPath(); c.moveTo(mp.x - mw, (top + bot) / 2); c.lineTo(mp.x + mw, (top + bot) / 2); c.lineWidth = ow * .4; c.strokeStyle = INK; c.stroke(); } }
      c.restore(); c.strokeStyle = INK; c.lineWidth = ow * .9; c.stroke();
    } else if (M.wavy > .4) { c.beginPath(); for (let i = 0; i <= 6; i++) { const x = mp.x - mw + i / 6 * mw * 2, y = mp.y + (i % 2 ? -1 : 1) * R * .025; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineWidth = ow * .8; c.strokeStyle = INK; c.stroke(); }
    else { c.beginPath(); c.moveTo(mp.x - mw, mp.y - sm * R * .05); c.quadraticCurveTo(mp.x, mp.y + sm * R * .12, mp.x + mw, mp.y - sm * R * .05); c.lineWidth = ow * .9; c.strokeStyle = INK; c.stroke(); }
    // tears / sweat
    if (E.tears > .1) for (const sd of [-1, 1]) { const p = this.fpos(R, yaw, pitch, sd * spread, eyeY - .2); if (p.vis < .15) continue; const t = this.frame / 30; capsule(c, [{ x: p.x, y: p.y }, { x: p.x + sd * R * .04, y: p.y + R * .5 }], R * .09 + ow, INK); capsule(c, [{ x: p.x, y: p.y }, { x: p.x + sd * R * .04, y: p.y + R * .5 }], R * .09, '#7ad0ff'); ell(c, p.x + sd * R * .05, p.y + R * (.55 + (t * 2 % 1) * .3), R * .06, R * .08, 0, '#7ad0ff', INK, ow * .5); }
    if (E.sweat > .2) { const p = this.fpos(R, yaw, pitch, .9, .35, 1); const x = p.x, y = p.y; c.beginPath(); c.moveTo(x, y - R * .16); c.quadraticCurveTo(x + R * .12, y + R * .02, x, y + R * .08); c.quadraticCurveTo(x - R * .12, y + R * .02, x, y - R * .16); c.fillStyle = '#9fdcff'; c.fill(); c.lineWidth = ow * .6; c.strokeStyle = INK; c.stroke(); }
  }
  hairBack(c, H, R, yaw) {
    const ow = this.ow; if (H.back !== 'long') return;
    c.beginPath(); c.moveTo(-R * 1.05, -R * .2); const N = 7; c.bezierCurveTo(-R * 1.3, R * 1, -R * 1.25, R * 2, -R * 1.1, R * 2.6);
    for (let i = 0; i <= N; i++) { const x = -R * 1.1 + i / N * R * 2.2, y = R * 2.6 + (i % 2 ? R * .25 : 0) + Math.sin(i * 1.7) * R * .08; c.lineTo(x, y); }
    c.bezierCurveTo(R * 1.25, R * 2, R * 1.3, R * 1, R * 1.05, -R * .2); c.closePath(); c.fillStyle = H.col; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke();
    // wave lines
    for (const x of [-.7, 0, .7]) { c.beginPath(); c.moveTo(R * x, R * .9); c.bezierCurveTo(R * (x + .15), R * 1.4, R * (x - .15), R * 1.8, R * x, R * 2.3); c.lineWidth = ow * .5; c.stroke(); }
  }
  hairFront(c, H, R, yaw, pitch, back) {
    const ow = this.ow, col = H.col, sy = Math.sin(yaw);
    c.lineJoin = 'round';
    const capLine = H.line ?? -.25; // hairline height (fraction of R, negative = above centre)
    if (back) { // back of the head: hair covers it
      c.beginPath(); c.moveTo(-R * 1.02, R * .2); c.bezierCurveTo(-R * 1.1, -R * 1.42, R * 1.1, -R * 1.42, R * 1.02, R * .2); c.quadraticCurveTo(0, R * .9, -R * 1.02, R * .2); c.fillStyle = col; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke(); return; }
    if (Math.abs(sy) > .25) { const bs = -Math.sign(sy), k2 = cl((Math.abs(sy) - .25) / .6); c.beginPath(); c.moveTo(0, -R * 1.0); c.bezierCurveTo(bs * R * 1.1, -R * 1.05, bs * R * 1.12, R * .2, bs * R * .78, R * (.35 + .3 * k2)); c.quadraticCurveTo(bs * R * (.6 - .3 * k2), R * .2, bs * R * (.55 - .45 * k2), -R * .25); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke(); if (H.style !== 'long') { c.beginPath(); c.arc(bs * R * .2 * k2 + bs * R * .02, R * .02, R * .12, 0, 7); } }
    const spikes = H.style === 'spiky' ? 9 : H.style === 'wild' ? 11 : H.style === 'long' ? 0 : 0;
    // cap
    c.beginPath(); c.moveTo(-R * 1.03, R * .05);
    if (spikes) { for (let i = 0; i <= spikes; i++) { const a = Math.PI * (1.05 + i / spikes * .9); const rr = R * (H.style === 'wild' ? 1.35 : 1.22) * (i % 2 ? 1 : .86); const x = Math.cos(a) * rr, y = Math.sin(a) * rr * .98 - R * .12; i % 2 ? c.lineTo(x, y) : c.lineTo(x * .95, y * .95); } }
    else c.bezierCurveTo(-R * 1.08, -R * 1.42, R * 1.08, -R * 1.42, R * 1.03, R * .05);
    c.lineTo(R * 1.03, R * .05);
    // bangs: jagged fringe across the forehead, shifted with yaw
    const N = H.style === 'long' ? 5 : 6, x0 = R * .98, off = sy * R * .25;
    for (let i = 0; i <= N; i++) { const x = x0 - i / N * x0 * 2 + off * (1 - Math.abs(i / N * 2 - 1)); const y = i % 2 ? R * (capLine + .12) : R * (capLine - .12); c.lineTo(x, i === 0 || i === N ? R * .05 : y); }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke();
    // side locks
    if (H.side) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * R * .98, -R * .1); c.quadraticCurveTo(sd * R * 1.12, R * .5, sd * R * .86, R * (H.side)); c.quadraticCurveTo(sd * R * .82, R * .3, sd * R * .76, -R * .05); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); }
    // strand highlights
    c.beginPath(); c.moveTo(-R * .45 + off * .5, -R * .82); c.quadraticCurveTo(-R * .1 + off * .5, -R * 1.0, R * .3 + off * .5, -R * .88); c.lineWidth = R * .07; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineCap = 'round'; c.stroke();
  }
  hat(c, h, R, yaw, pitch) {
    const ow = this.ow, sy = Math.sin(yaw), cy = Math.cos(yaw);
    c.save(); c.rotate(h.tilt || 0);
    const by = -R * (h.y ?? .62); // brim height
    if (h.type === 'tophat') {
      const bw = R * (h.brim || 1.05), cw = R * (h.r || .62), ch = R * (h.h || .95), fl = h.flare || 1.06, bth = R * .16;
      // brim
      ell(c, 0, by, bw, bth, 0, h.brimCol || h.col, INK, ow);
      // crown
      c.beginPath(); c.moveTo(-cw, by); c.lineTo(-cw * fl, by - ch); c.lineTo(cw * fl, by - ch); c.lineTo(cw, by); c.quadraticCurveTo(0, by + bth * .7, -cw, by); c.closePath(); c.fillStyle = h.col; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke();
      ell(c, 0, by - ch, cw * fl, bth * .6, 0, h.top || hexShade(h.col, 1.15), INK, ow);
      if (h.band) { c.beginPath(); c.moveTo(-cw * 1.01, by - ch * .08); c.lineTo(-cw * 1.03, by - ch * .3); c.quadraticCurveTo(0, by - ch * .3 + bth * .6, cw * 1.03, by - ch * .3); c.lineTo(cw * 1.01, by - ch * .08); c.quadraticCurveTo(0, by - ch * .08 + bth * .6, -cw * 1.01, by - ch * .08); c.fillStyle = h.band; c.fill(); c.lineWidth = ow * .7; c.stroke(); }
      if (h.mark === 'x' && cy > -.1) { const mx = sy * cw * .55, my = by - ch * .56, r = cw * .42 * (.5 + .5 * Math.abs(cy)), rv = cw * .42; for (const d of [1, -1]) capsule(c, [{ x: mx - r, y: my - rv * d }, { x: mx + r, y: my + rv * d }], cw * .2 + ow * 1.6, INK); for (const d of [1, -1]) capsule(c, [{ x: mx - r, y: my - rv * d }, { x: mx + r, y: my + rv * d }], cw * .2, '#ffffff'); }
    } else if (h.type === 'straw') {
      const bw = R * (h.brim || 1.5), cw = R * (h.r || .82), ch = R * (h.h || .55), bth = R * (.2 + Math.abs(pitch) * .3);
      ell(c, 0, by, bw, bth, 0, h.col, INK, ow);
      ell(c, 0, by - bth * .1, bw * .8, bth * .62, 0, null, hexShade(h.col, .78), ow * .5);
      c.beginPath(); c.moveTo(-cw, by); c.bezierCurveTo(-cw, by - ch * 1.35, cw, by - ch * 1.35, cw, by); c.quadraticCurveTo(0, by + bth * .5, -cw, by); c.closePath(); c.fillStyle = h.col; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke();
      c.save(); c.clip(); c.beginPath(); c.moveTo(-cw * 1.1, by - ch * .05); c.quadraticCurveTo(0, by + bth * .5, cw * 1.1, by - ch * .05); c.lineTo(cw * 1.1, by - ch * .38); c.quadraticCurveTo(0, by - ch * .38 + bth * .5, -cw * 1.1, by - ch * .38); c.closePath(); c.fillStyle = h.band || '#c42a2a'; c.fill(); c.lineWidth = ow * .6; c.stroke(); c.restore();
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * bw * .82, by + Math.sin(a) * bth * .62); c.lineTo(Math.cos(a) * bw * .97, by + Math.sin(a) * bth * .95); c.lineWidth = ow * .35; c.strokeStyle = hexShade(h.col, .7); c.stroke(); }
    } else if (h.type === 'hood') {
      // fur hood framing the face, with round bear ears
      c.restore(); c.save();
      for (const sd of [-1, 1]) ell(c, sd * R * .78, -R * 1.02, R * .3, R * .3, 0, h.col, INK, ow);
      c.beginPath(); c.arc(0, -R * .05, R * 1.22, Math.PI * .93, Math.PI * 2.07); c.lineTo(R * 1.15, R * .95); c.quadraticCurveTo(0, R * 1.25, -R * 1.15, R * .95); c.closePath();
      c.moveTo(R * .86, R * .2); c.ellipse(0, R * .12, R * .86, R * .92, 0, 0, Math.PI * 2, true);
      c.fillStyle = h.col; c.fill('evenodd'); c.lineWidth = ow; c.strokeStyle = INK; c.stroke();
      for (let i = 0; i < 12; i++) { const a = Math.PI * (1.05 + i / 11 * .9); ell(c, Math.cos(a) * R * 1.2, Math.sin(a) * R * 1.2 - R * .05, R * .1, R * .1, 0, h.col); }
    } else if (h.type === 'crown') {
      const cw = R * .75, ch = R * .5; c.beginPath(); c.moveTo(-cw, by); for (let i = 0; i <= 4; i++) { const x = -cw + i / 4 * cw * 2; c.lineTo(x, by - ch * (i % 2 ? .55 : 1)); } c.lineTo(cw, by); c.closePath(); c.fillStyle = h.col; c.fill(); c.lineWidth = ow; c.strokeStyle = INK; c.stroke();
    }
    c.restore();
  }
  antlers(c, R, yaw, A) {
    const ow = this.ow, col = A.col || '#5a3a24';
    for (const sd of [-1, 1]) { const p = this.fpos(R, yaw, 0, sd * .62, .72, 1); if (p.vis < -.3) continue;
      const base = { x: p.x, y: -R * .82 }, br = [[0, 0], [.08 * sd, -.32], [.22 * sd, -.6], [.3 * sd, -.82]].map(([x, y]) => ({ x: base.x + x * R * 1.6, y: base.y + y * R * 1.2 }));
      const tine1 = [br[1], { x: br[1].x + sd * R * .38, y: br[1].y - R * .12 }], tine2 = [br[2], { x: br[2].x - sd * R * .12, y: br[2].y - R * .3 }];
      for (const seg of [br, tine1, tine2]) capsule(c, seg, R * .13 + ow * 2, INK);
      for (const seg of [br, tine1, tine2]) capsule(c, seg, R * .13, col); }
  }
  emote(c, keys, S, head, R, roll) {
    const t = S.t ?? 0; let cur = null, t0 = 0; for (const k of keys) if (t >= k[0]) { cur = k[1]; t0 = k[0]; } if (!cur) return;
    const a = t - t0, pop = 1 + Math.max(0, .35 - a * 2), ow = this.ow, wob = Math.sin(t * 14) * .06;
    const x = head.x + R * .95, y = head.y - R * 1.25; c.save(); c.translate(x, y); c.scale(pop, pop);
    if (cur === 'anger') { c.rotate(wob); for (const r of [0, 1, 2, 3]) { c.save(); c.rotate(r * Math.PI / 2); c.beginPath(); c.moveTo(R * .08, -R * .3); c.quadraticCurveTo(R * .08, -R * .08, R * .3, -R * .08); c.lineWidth = R * .11 + ow; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = R * .11; c.strokeStyle = '#ff3030'; c.stroke(); c.restore(); } }
    if (cur === 'sweat') { c.beginPath(); c.moveTo(0, -R * .3); c.quadraticCurveTo(R * .22, R * .05, 0, R * .18); c.quadraticCurveTo(-R * .22, R * .05, 0, -R * .3); c.fillStyle = '#9fdcff'; c.fill(); c.lineWidth = ow * .8; c.strokeStyle = INK; c.stroke(); }
    if (cur === 'shock') { c.translate(-R * .95, -R * .05); for (const d of [-1, 0, 1]) { c.beginPath(); c.moveTo(d * R * .35, -R * .1); c.lineTo(d * R * .5, -R * .5); c.lineWidth = R * .07; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); } }
    if (cur === 'gloom') { c.translate(-R * .95, R * .6); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo((i - 2.5) * R * .22, -R * .4); c.lineTo((i - 2.5) * R * .22, R * .15); c.lineWidth = R * .04; c.strokeStyle = 'rgba(40,30,80,.7)'; c.stroke(); } }
    if (cur === 'sparkle' || cur === 'heart' || cur === 'music' || cur === 'q' || cur === '!') {
      if (cur === 'sparkle') for (const [dx, dy, s] of [[0, 0, 1], [-R * .5, R * .3, .6], [R * .3, R * .45, .45]]) { c.save(); c.translate(dx, dy); c.rotate(t * 2); c.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? .08 : .3) * R * s; const an = i / 8 * Math.PI * 2; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); } c.closePath(); c.fillStyle = '#fff6a0'; c.fill(); c.lineWidth = ow * .6; c.strokeStyle = INK; c.stroke(); c.restore(); }
      if (cur === 'heart') { c.beginPath(); const r = R * .22; c.moveTo(0, r * .9); c.bezierCurveTo(-r * 1.6, -r * .2, -r * .6, -r * 1.3, 0, -r * .4); c.bezierCurveTo(r * .6, -r * 1.3, r * 1.6, -r * .2, 0, r * .9); c.fillStyle = '#ff5a8a'; c.fill(); c.lineWidth = ow * .8; c.strokeStyle = INK; c.stroke(); }
      if (cur === '!' || cur === 'q') { c.font = `900 ${R * .9}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = ow * 1.6; c.strokeStyle = INK; c.strokeText(cur === 'q' ? '?' : '!', 0, 0); c.fillStyle = cur === 'q' ? '#7ad0ff' : '#ffd23f'; c.fillText(cur === 'q' ? '?' : '!', 0, 0); }
    }
    c.restore();
  }

  // =====================================================================================================
  // drawDeer: 2D puppet reindeer (side-view cut-out), S from DeerActor
  // =====================================================================================================
  drawDeer(c, S) {
    const L = S.look, s = L.s || 1, k = this.ppm(S.pelvis), ow = cl(k * .022 * s, 2, 8); this.ow = ow;
    const f = S.fwd, B = S.pelvis;
    const pt = (fw, up, sd = 0) => this.P(B.clone().addScaledVector(f, fw * s).add(V3(0, up * s, 0)).addScaledVector(S.left, sd * s));
    const back = pt(-.42, 0), fr = pt(.42, 0); const fur = L.fur || '#8a5a34', belly = L.belly || '#e8dcc8', dk = '#3a2618';
    const bw = .42 * s * k, legW = .13 * s * k;
    const ground = y => this.P(V3(B.x, 0, B.z)).y;
    const legs = [[.34, .12, 0], [.34, -.12, Math.PI], [-.34, .12, Math.PI], [-.34, -.12, 0]];
    const drawLeg = ([fw, sd, ph], dark) => { const top = pt(fw, -.1, sd), swing = Math.sin(S.walkPh + ph) * .22 * S.walk, lift = Math.max(0, Math.cos(S.walkPh + ph)) * .1 * S.walk; const knee = pt(fw + swing * .5 + .04, -.5 + lift * .5, sd), foot = pt(fw + swing, -B.y / s + .05 + lift, sd);
      capsule(c, [top, knee, foot], legW + ow * 2, INK); capsule(c, [top, knee, foot], legW, dark ? hexShade(fur, .8) : fur); const hf = { x: foot.x, y: foot.y + legW * .25 }; ell(c, hf.x, hf.y, legW * .62, legW * .45, 0, dk, INK, ow * .7); };
    // contact shadow
    const g = this.P(V3(B.x, .01, B.z)); c.save(); c.globalAlpha = .25; ell(c, g.x, g.y, bw * 1.5, bw * .25, 0, '#1a1428'); c.restore();
    // far legs
    drawLeg(legs[1], 1); drawLeg(legs[3], 1);
    // body
    const u = nrm(sub(fr, back)); const n = perp(u);
    capsule(c, [back, fr], bw * 1.1 + ow * 2, INK); capsule(c, [back, fr], bw * 1.1, fur);
    c.save(); c.beginPath(); c.lineCap = 'round'; c.lineWidth = bw * 1.1; c.moveTo(back.x, back.y); c.lineTo(fr.x, fr.y); c.strokeStyle = '#000'; c.globalCompositeOperation = 'source-atop'; ell(c, (back.x + fr.x) / 2, (back.y + fr.y) / 2 + bw * .45, len(sub(fr, back)) * .5, bw * .3, Math.atan2(u.y, u.x), belly); c.restore();
    // tail
    const tl = add(back, u, -bw * .55); ell(c, tl.x, tl.y - bw * .2, bw * .2, bw * .14, 0, '#f4efe4', INK, ow * .7);
    // near legs
    drawLeg(legs[0]); drawLeg(legs[2]);
    // neck + head (head down when grazing)
    const hd = S.headDown || 0;
    const nb = pt(.4, .18), hp = pt(.62 + hd * .15, .62 - hd * .95);
    capsule(c, [nb, hp], bw * .5 + ow * 2, INK); capsule(c, [nb, hp], bw * .5, fur);
    // neck ruff
    this.furCapsule(c, lerp2(nb, hp, .15), lerp2(nb, hp, .45), bw * .45, L.ruff || '#f0e6d4');
    const dirS = Math.sign(u.x || 1);
    const hr = bw * .42;
    // antlers
    if (L.antlers !== false) for (const sd of [0, 1]) { const b0 = { x: hp.x - dirS * hr * .2 + sd * dirS * hr * .35, y: hp.y - hr * .7 }, a1 = { x: b0.x - dirS * hr * .5, y: b0.y - hr * 1.5 }, a2 = { x: a1.x - dirS * hr * .35, y: a1.y - hr * 1.1 }, t1 = { x: a1.x + dirS * hr * .55, y: a1.y - hr * .5 }, t2 = { x: lerp2(b0, a1, .5).x - dirS * hr * .6, y: lerp2(b0, a1, .5).y - hr * .3 };
      for (const seg of [[b0, a1, a2], [a1, t1], [lerp2(b0, a1, .5), t2]]) capsule(c, seg, hr * .22 + ow * 2, INK);
      for (const seg of [[b0, a1, a2], [a1, t1], [lerp2(b0, a1, .5), t2]]) capsule(c, seg, hr * .22, L.antlerCol || '#d8c8a8'); }
    // ear
    ell(c, hp.x - dirS * hr * .7, hp.y - hr * .35, hr * .45, hr * .2, -dirS * .5, fur, INK, ow * .7);
    // head + snout
    const sn = { x: hp.x + dirS * hr * 1.0, y: hp.y + hr * .35 };
    capsule(c, [hp, sn], hr * 1.15 + ow * 2, INK); ell(c, hp.x, hp.y, hr, hr * .92, 0, fur); capsule(c, [hp, sn], hr * 1.15, fur);
    ell(c, sn.x + dirS * hr * .05, sn.y, hr * .4, hr * .38, 0, L.muzzle || hexShade(fur, 1.3));
    ell(c, sn.x + dirS * hr * .35, sn.y - hr * .1, hr * (L.blue ? .26 : .18), hr * (L.blue ? .22 : .15), 0, L.blue ? '#2f6fe0' : dk, INK, ow * .6);
    if (L.blue) ell(c, sn.x + dirS * hr * .3, sn.y - hr * .17, hr * .07, hr * .05, 0, '#fff');
    // eye (anime)
    const ex = hp.x + dirS * hr * .3, ey = hp.y - hr * .15, eh = hr * (L.sad ? .2 : .32);
    if (S.mood === 'angry') { ell(c, ex, ey, hr * .2, hr * .22, 0, '#fff', INK, ow * .5); ell(c, ex + dirS * hr * .05, ey + hr * .04, hr * .11, hr * .14, 0, INK); capsule(c, [{ x: ex - dirS * hr * .3, y: ey - hr * .35 }, { x: ex + dirS * hr * .25, y: ey - hr * .15 }], ow * 1.4, INK); }
    else { ell(c, ex, ey, hr * .2, eh, 0, '#fff', INK, ow * .5); ell(c, ex + dirS * hr * .04, ey + eh * .1, hr * .13, eh * .78, 0, '#2a1a14'); ell(c, ex - hr * .02, ey - eh * .4, hr * .06, hr * .07, 0, '#fff'); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of [back, fr, hp, pt(0, -B.y / s), { x: hp.x, y: hp.y - hr * 3.2 }]) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    const m = bw * 1.4; return { x0: x0 - m, y0: y0 - m, x1: x1 + m, y1: y1 + m, R: bw * .9, z: this.P(B).z };
  }

  // =====================================================================================================
  // in-world 2D VFX (drawn with depth): impact bursts, sparkles, energy rings
  // =====================================================================================================
  fx(F) {
    const a = this.A.getContext('2d'), d = this.D.getContext('2d'), p = this.P(F.pos); if (p.z < .1) return;
    const k = this.ppm(F.pos), age = F.age; if (age < 0 || age > (F.life || .4)) return;
    const u = age / (F.life || .4), s = (F.size || .5) * k, ow = cl(s * .05, 2, 8);
    for (const ctx of [a, d]) { const isD = ctx === d; ctx.save(); ctx.translate(p.x, p.y);
      if (F.type === 'burst') { const r0 = s * (.4 + u * .9); ctx.rotate(F.rot || 0); ctx.beginPath(); const N = 14; for (let i = 0; i < N * 2; i++) { const an = i / (N * 2) * Math.PI * 2, rr = i % 2 ? r0 * .45 : r0 * (1 + hash(i + (F.seed || 0)) * .45); ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath();
        ctx.globalAlpha = 1 - u * u; ctx.fillStyle = isD ? this.dcol(p.z - .3) : (F.col || '#fff7c0'); ctx.fill(); if (!isD) { ctx.lineWidth = ow * 1.4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2 + .2; ctx.moveTo(Math.cos(an) * r0 * 1.3, Math.sin(an) * r0 * 1.3); ctx.lineTo(Math.cos(an) * r0 * (1.6 + u), Math.sin(an) * r0 * (1.6 + u)); } ctx.lineWidth = ow; ctx.stroke(); ell(ctx, 0, 0, r0 * .35, r0 * .35, 0, '#ffffff'); } }
      if (F.type === 'ring') { ctx.globalAlpha = 1 - u; ell(ctx, 0, 0, s * (.3 + u), s * (.3 + u) * .35, 0, null, isD ? this.dcol(p.z - .2) : (F.col || '#bff2ff'), ow * 2.2 * (1 - u)); }
      if (F.type === 'sparkle') { for (let j = 0; j < 5; j++) { const an = hash(j + (F.seed || 0)) * 6.28, rr = s * (.2 + u * .8) * (.5 + hash(j * 7)); ctx.save(); ctx.translate(Math.cos(an) * rr, Math.sin(an) * rr - u * s * .3); ctx.rotate(u * 3); ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? .04 : .14) * s * (1 - u * .6); const a2 = i / 8 * Math.PI * 2; ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r); } ctx.closePath(); ctx.fillStyle = isD ? this.dcol(p.z - .2) : (F.col || '#fff6a0'); ctx.fill(); if (!isD) { ctx.lineWidth = ow * .5; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); } }
      ctx.restore(); }
  }
}

// ---------- 2D screen-space overlays (speed lines, focus lines, impact frames) ----------
export function speedLines(O, t, o = {}) {
  const W = 1080, H = 1920, cx = o.cx ?? W / 2, cy = o.cy ?? H * .45, N = o.n ?? 70, k = o.k ?? 1; if (k <= 0) return;
  O.save(); O.globalAlpha = k * (o.alpha ?? .85); O.fillStyle = o.col || '#ffffff';
  for (let i = 0; i < N; i++) { const h1 = hash(i * 3 + Math.floor(t * 12) * 101), an = i / N * Math.PI * 2 + h1 * .08; const r0 = (o.inner ?? 420) + hash(i * 7 + Math.floor(t * 12)) * 260, r1 = 1400; const w = (2 + hash(i * 11) * 9) * (o.w ?? 1) / 1000;
    O.beginPath(); O.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); O.lineTo(cx + Math.cos(an + w) * r1, cy + Math.sin(an + w) * r1); O.lineTo(cx + Math.cos(an - w) * r1, cy + Math.sin(an - w) * r1); O.closePath(); O.fill(); }
  O.restore();
}
export function hLines(O, t, o = {}) { // horizontal motion lines
  const W = 1080, H = 1920, k = o.k ?? 1; if (k <= 0) return; O.save(); O.globalAlpha = k * .8; O.fillStyle = o.col || '#ffffff';
  for (let i = 0; i < (o.n ?? 26); i++) { const y = hash(i * 5) * H, x = ((hash(i * 9) * W * 2 - t * (o.sp ?? 2600)) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * .3, l = 200 + hash(i) * 500, h = 3 + hash(i * 13) * 7; O.fillRect(x, y, l, h); }
  O.restore(); }
