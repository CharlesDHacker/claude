// Character renderer v2: 2D characters drawn fresh every frame over a 3D skeleton.
// Writes two canvases: colour (A) and per-pixel view depth (D) so the compositor can hide any part
// of a character that is behind real geometry (no clipping through seats, counters, cars...).
import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const mulc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
function srgb(x) { x = cl(x); return x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - .055; }
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const INK = '#120f10', INKV = .0045;

export function ik(A, T, l1, l2, pole) {
  const d = T.clone().sub(A); const L = d.length() || 1e-4; const Lc = Math.min(L, (l1 + l2) * .999); d.multiplyScalar(1 / L);
  const a = (l1 * l1 - l2 * l2 + Lc * Lc) / (2 * Lc), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))); if (p.lengthSq() < 1e-8) p.set(0, 0, 1); p.normalize();
  return [A.clone().addScaledVector(d, a).addScaledVector(p, h), A.clone().addScaledVector(d, Lc)];
}

// ---------------- convex hull for projected solids (hats, skirts) ----------------
function hull(P) {
  const p = P.slice().sort((a, b) => a.x - b.x || a.y - b.y); if (p.length < 3) return p;
  const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  up.pop(); lo.pop(); return lo.concat(up);
}

export class Drawer {
  constructor(W, H) {
    this.W = W; this.H = H;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    this.A = mk(); this.D = mk(); this.off = document.createElement('canvas'); this.offD = document.createElement('canvas');
    this.boil = 0;
  }
  setCam(cam) {
    this.cam = cam; cam.updateMatrixWorld(); this.vinv = cam.matrixWorldInverse; this.camPos = V3(0, 0, 0).applyMatrix4(cam.matrixWorld);
    this.right = V3(1, 0, 0).transformDirection(cam.matrixWorld);
  }
  P(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) / 2 * this.W, y: (1 - p.y) / 2 * this.H, z: -v.clone().applyMatrix4(this.vinv).z }; }
  vd(d) { return d.clone().transformDirection(this.vinv); }
  ppm(v) { const a = this.P(v), b = this.P(v.clone().addScaledVector(this.right, .1)); return Math.hypot(b.x - a.x, b.y - a.y) * 10; }
  dcol(z) { return `rgb(${Math.round(cl((z - this.zN) / (this.zF - this.zN)) * 255)},0,0)`; }
  d8(z) { return cl((z - this.zN) / (this.zF - this.zN)) * 255; }

  begin(frame) {
    const a = this.A.getContext('2d'), d = this.D.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0); d.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, this.W, this.H); d.clearRect(0, 0, this.W, this.H);
    this.boil = Math.floor(frame / 2) * 1.618; // line boil "on twos"
  }
  // draw all characters, far to near, after setting the depth range
  drawAll(list) {
    const vis = list.filter(S => { const p = this.P(S.pelvis); return p.z > .2 && p.x > -900 && p.x < this.W + 900 && p.y > -1400 && p.y < this.H + 1400; });
    if (!vis.length) { this.zN = 0; this.zF = 1; return; }
    let zn = 1e9, zf = -1e9; for (const S of vis) { const z = this.P(S.pelvis).z; zn = Math.min(zn, z); zf = Math.max(zf, z); }
    this.zN = Math.max(.05, zn - 1.6); this.zF = zf + 1.6;
    vis.sort((p, q) => this.P(q.pelvis).z - this.P(p.pelvis).z);
    for (const S of vis) this.draw(S);
  }

  draw(S) {
    const look = S.look; this.look = look;
    const a = this.A.getContext('2d'), d = this.D.getContext('2d'); this.a = a; this.d = d;
    const k = this.ppm(S.pelvis); this.k = k;
    const Lv = this.vd(S.light.dir); this.L = [Lv.x, Lv.y, Lv.z]; this.Lw = S.light;
    const sc = look.scale || 1;
    const lw = (look.limbW || .044) * sc * k, ow = .017 * k;
    this.ow = ow; this.lw = lw;
    const bodyZ = this.P(S.chest).z;
    const fv = this.vd(S.fwd); const yv = Math.atan2(fv.x, fv.z);
    if (look.hair && look.hair.back) this.hairBack(S);
    const legs = ['L', 'R'].map(s => ({ s, z: this.P(S['knee' + s]).z })).sort((p, q) => q.z - p.z);
    for (const { s } of legs) this.leg(S, s, lw);
    const arms = ['L', 'R'].map(s => ({ s, z: (this.P(S['elbow' + s]).z + this.P(S['hand' + s]).z) / 2 }));
    const behind = arms.filter(o => o.z > bodyZ + .04), front = arms.filter(o => o.z <= bodyZ + .04);
    behind.sort((p, q) => q.z - p.z); front.sort((p, q) => q.z - p.z);
    for (const o of behind) this.arm(S, o.s, lw);
    if (look.skirt) this.skirt(S);
    this.body(S, yv, k, ow, look);
    const tail = look.hair && (look.hair.style === 'ponytail' || look.hair.style === 'bun');
    let tailFront = false;
    if (tail) { const anc = S.head.clone().addScaledVector(S.hZ, -SR(S) * .9).addScaledVector(S.hY, look.hair.style === 'bun' ? SR(S) * .45 : SR(S) * .15); tailFront = this.P(anc).z < this.P(S.head).z; if (!tailFront) this.tail(S); }
    this.head(S, k, ow, look);
    if (tail && tailFront) this.tail(S);
    if (look.antlers) this.antlers(S);
    if (look.hat) this.hat(S);
    if (look.nose) this.nose(S);
    for (const o of front) this.arm(S, o.s, lw);
    for (const o of behind) this.gripFront(S, o.s, lw);
  }

  // ---------- ink strokes (written to colour + depth) ----------
  bone(A3, B3, w, col = INK) {
    const A = this.P(A3), B = this.P(B3), a = this.a, d = this.d;
    for (const [ctx, st] of [[a, col], [d, null]]) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w;
      if (st) ctx.strokeStyle = st; else { const g = ctx.createLinearGradient(A.x, A.y, B.x + .01, B.y + .01); g.addColorStop(0, this.dcol(A.z)); g.addColorStop(1, this.dcol(B.z)); ctx.strokeStyle = g; }
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
  }
  bw(i) { return 1 + .12 * Math.sin(this.boil + i * 2.3); }
  // chunky filled limb (anime look): ink outline, flat lit colour, optional highlight stroke
  fat(A3, B3, w, col, ph = 0) { const lit = cl(.5 + .5 * this.L[1]), A = this.P(A3), B = this.P(B3), a = this.a, ow = this.ow;
    if (ph !== 2) this.bone(A3, B3, w + ow * 2.2, INK); if (ph === 1) return; const c = col.map(x => Math.round(255 * srgb(Math.min(1, x * (.62 + .55 * lit)))));
    a.lineCap = 'round'; a.strokeStyle = `rgb(${c})`; a.lineWidth = w; a.beginPath(); a.moveTo(A.x, A.y); a.lineTo(B.x, B.y); a.stroke();
    const dx = B.x - A.x, dy = B.y - A.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, lx = this.L[0], ly = -this.L[1], sgn = (nx * lx + ny * ly) >= 0 ? 1 : -1;
    a.strokeStyle = `rgba(255,255,255,${.12 + .1 * lit})`; a.lineWidth = w * .2; a.beginPath(); a.moveTo(A.x + nx * sgn * w * .22 + dx * .12, A.y + ny * sgn * w * .22 + dy * .12); a.lineTo(B.x + nx * sgn * w * .22 - dx * .12, B.y + ny * sgn * w * .22 - dy * .12); a.stroke(); }
  leg(S, s, lw) {
    const look = this.look, k = this.k;
    const pc = look.pants ? 'rgb(' + look.pants.ink + ')' : INK;
    const LB = look.limb;
    if (LB) { const lc = LB.leg || [.15, .15, .15], tw = lw * (LB.w || 1.6) * 1.15;
      const mid = S['hip' + s].clone().lerp(S['knee' + s], LB.shortsLen ?? .62), hm = S['hip' + s].clone().lerp(S['knee' + s], (LB.shortsLen ?? .62) - .03);
      this.fat(S['hip' + s], S['knee' + s], tw, lc, 1); this.fat(S['knee' + s], S['ankle' + s], tw * .86, LB.shin || lc, 1); if (LB.shorts) this.fat(S['hip' + s], mid, tw * 1.42, LB.shorts, 1);
      this.fat(S['hip' + s], S['knee' + s], tw, lc, 2); this.fat(S['knee' + s], S['ankle' + s], tw * .86, LB.shin || lc, 2);
      if (LB.shorts) { this.fat(S['hip' + s], mid, tw * 1.42, LB.shorts, 2); this.fat(hm, mid, tw * 1.46, LB.shortsHem || mulc(LB.shorts, .8), 2); } }
    else { this.bone(S['hip' + s], S['knee' + s], lw * this.bw(1), INK);
    this.bone(S['knee' + s], S['ankle' + s], lw * this.bw(2), INK); }
    // shoe: filled rounded shape heel->toe with ink rim and a highlight
    const heel = S['heel' + s], toe = S['toe' + s], sc = look.scale || 1;
    const w = .056 * sc * k * (look.limb ? (look.limb.shoe || 1.5) : 1), ow = this.ow * .8;
    this.bone(heel, toe, w + ow * 2, INK);
    const sh = look.shoes || [.12, .1, .1];
    const lit = cl(.5 + .5 * this.L[1]);
    const c = sh.map(x => Math.round(255 * srgb(x * (.55 + .6 * lit))));
    const A = this.P(heel), B = this.P(toe), a = this.a;
    a.lineCap = 'round'; a.strokeStyle = `rgb(${c})`; a.lineWidth = w; a.beginPath(); a.moveTo(A.x, A.y); a.lineTo(B.x, B.y); a.stroke();
    // sole line + toe highlight
    a.strokeStyle = 'rgba(255,255,255,.28)'; a.lineWidth = w * .22; a.beginPath(); a.moveTo(mix(A.x, B.x, .35), mix(A.y, B.y, .35) - w * .18); a.lineTo(mix(A.x, B.x, .8), mix(A.y, B.y, .8) - w * .18); a.stroke();
    this.bone(S['ankle' + s], heel.clone().lerp(toe, .25), lw * .9, INK);
  }
  arm(S, s, lw) {
    const LB = this.look.limb;
    if (LB) { const ac = LB.arm || [.8, .6, .4], aw = lw * (LB.w || 1.6) * (LB.armW || 1), hc = LB.hand || ac;
      this.fat(S['shoulder' + s], S['elbow' + s], aw, ac, 1); this.fat(S['elbow' + s], S['hand' + s], aw * .92, LB.fore || ac, 1); this.fat(S['shoulder' + s], S['elbow' + s], aw, ac, 2); this.fat(S['elbow' + s], S['hand' + s], aw * .92, LB.fore || ac, 2);
      if (LB.cuff) { const cf = S['hand' + s].clone().lerp(S['elbow' + s], .14); this.fat(cf, S['hand' + s].clone().lerp(S['elbow' + s], .02), aw * 1.06, LB.cuff); }
      const Hd = this.P(S['hand' + s]), a = this.a, d = this.d, r = aw * .62, lit = cl(.5 + .5 * this.L[1]), c = hc.map(x => Math.round(255 * srgb(Math.min(1, x * (.62 + .55 * lit)))));
      for (const [ctx, col] of [[a, INK], [d, this.dcol(Hd.z - .01)]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(Hd.x, Hd.y, r + this.ow * 1.1, 0, 7); ctx.fill(); }
      a.fillStyle = `rgb(${c})`; a.beginPath(); a.arc(Hd.x, Hd.y, r, 0, 7); a.fill();
      if (LB.hoof) { a.fillStyle = `rgb(${LB.hoof.map(x => Math.round(255 * srgb(x * (.6 + .5 * lit))))})`; a.beginPath(); a.arc(Hd.x, Hd.y, r * .98, .2, 2.9); a.lineTo(Hd.x, Hd.y); a.fill(); }
      return; }
    this.bone(S['shoulder' + s], S['elbow' + s], lw * this.bw(3), INK);
    this.bone(S['elbow' + s], S['hand' + s], lw * this.bw(4), INK);
    const h = S.hands && S.hands[s] || 'relax';
    const Hd = this.P(S['hand' + s]), E = this.P(S['elbow' + s]), a = this.a, d = this.d, k = this.k * (this.look.scale || 1);
    const dx = Hd.x - E.x, dy = Hd.y - E.y, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
    const sd = s === 'L' ? 1 : -1, px = -uy * sd, py = ux * sd;
    const put = (fn) => { for (const [ctx, col] of [[a, INK], [d, this.dcol(Hd.z - .01)]]) { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; fn(ctx); } };
    if (h === 'fist') put(c => { c.beginPath(); c.arc(Hd.x + ux * .012 * k, Hd.y + uy * .012 * k, .03 * k, 0, 7); c.fill(); });
    else if (h === 'open') put(c => { c.lineWidth = lw * .62; for (const f of [-.9, -.3, .3, .9]) { const an = Math.atan2(uy, ux) + f * .42; c.beginPath(); c.moveTo(Hd.x, Hd.y); c.lineTo(Hd.x + Math.cos(an) * .05 * k, Hd.y + Math.sin(an) * .05 * k); c.stroke(); } c.beginPath(); c.moveTo(Hd.x, Hd.y); c.lineTo(Hd.x + (px * .7 + ux * .4) * .04 * k, Hd.y + (py * .7 + uy * .4) * .04 * k); c.stroke(); });
    else if (h === 'point') put(c => { c.lineWidth = lw * .7; c.beginPath(); c.moveTo(Hd.x, Hd.y); c.lineTo(Hd.x + ux * .07 * k, Hd.y + uy * .07 * k); c.stroke(); c.beginPath(); c.arc(Hd.x + px * .008 * k, Hd.y + py * .008 * k, .021 * k, 0, 7); c.fill(); });
    else if (h === 'grip') { /* front fingers drawn by gripFront after props */ put(c => { c.beginPath(); c.arc(Hd.x, Hd.y, .022 * k, 0, 7); c.fill(); }); }
    else put(c => { c.lineWidth = lw * .9; c.beginPath(); c.moveTo(Hd.x, Hd.y); c.quadraticCurveTo(Hd.x + ux * .035 * k, Hd.y + uy * .035 * k, Hd.x + (ux * .022 + px * .03) * k, Hd.y + (uy * .022 + py * .03) * k); c.stroke(); });
  }
  gripFront() { }

  // ---------- solids: projected convex hull of two rings ----------
  solid(rings, base, opt = {}) {
    const pts = []; for (const r of rings) for (const v of r) pts.push(this.P(v));
    const H = hull(pts); if (H.length < 3) return;
    const a = this.a, d = this.d; const zc = pts.reduce((s, p) => s + p.z, 0) / pts.length;
    // light gradient across the shape
    let cx = 0, cy = 0; for (const p of H) { cx += p.x; cy += p.y; } cx /= H.length; cy /= H.length;
    let R = 0; for (const p of H) R = Math.max(R, Math.hypot(p.x - cx, p.y - cy));
    const lx = this.L[0], ly = -this.L[1], ll = Math.hypot(lx, ly) || 1;
    const g = a.createLinearGradient(cx + lx / ll * R, cy + ly / ll * R, cx - lx / ll * R, cy - ly / ll * R);
    const amb = this.Lw.amb, sun = this.Lw.sun, cf = this.Lw.cloud || 1;
    const lit = base.map((c, i) => c * (amb[i] + sun[i] * cf * .95)), dk = base.map((c, i) => c * amb[i] * .9);
    const toS = c => `rgb(${c.map(x => Math.round(255 * srgb(x)))})`;
    g.addColorStop(0, toS(lit)); g.addColorStop(.45, toS(lit)); g.addColorStop(.62, toS(dk)); g.addColorStop(1, toS(dk));
    const path = c => { c.beginPath(); H.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); };
    a.fillStyle = g; path(a); a.fill(); a.strokeStyle = INK; a.lineWidth = this.ow * 1.6; a.lineJoin = 'round'; a.stroke();
    d.fillStyle = this.dcol(zc); path(d); d.fill(); d.strokeStyle = this.dcol(zc); d.lineWidth = this.ow * 1.6; d.stroke();
    if (opt.after) opt.after(a, H);
  }
  ring(c, X, Z, r, n = 28) { const o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; o.push(c.clone().addScaledVector(X, Math.cos(t) * r).addScaledVector(Z, Math.sin(t) * r)); } return o; }
  hat(S) {
    const hat = this.look.hat, R = SR(S);
    const base = S.head.clone().addScaledVector(S.hY, R * (hat.y ?? .62)).addScaledVector(S.hZ, R * (hat.z ?? -.05));
    const Y = S.hY.clone().applyAxisAngle(S.hX, hat.tilt ?? -.12).normalize(); const X = S.hX, Z = Y.clone().cross(X).normalize();
    if (hat.type === 'pillbox') {
      const r = R * (hat.r ?? .62), h = R * (hat.h ?? .42);
      const top = base.clone().addScaledVector(Y, h);
      this.solid([this.ring(base, X, Z, r), this.ring(top, X, Z, r * .97)], hat.col, {
        after: (a) => {
          // band + top ellipse when visible
          const band = this.ring(base.clone().addScaledVector(Y, h * .18), X, Z, r * 1.005, 40).map(v => this.P(v)), band2 = this.ring(base.clone().addScaledVector(Y, h * .36), X, Z, r * 1.005, 40).map(v => this.P(v));
          const vz = this.vd(Z), vx = this.vd(X);
          a.save(); a.fillStyle = hat.bandCss || '#d9a640';
          for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2; const nz = this.vd(X.clone().multiplyScalar(Math.cos(t)).addScaledVector(Z, Math.sin(t))).z; if (nz > .05) continue; const j = (i + 1) % 40; a.beginPath(); a.moveTo(band[i].x, band[i].y); a.lineTo(band[j].x, band[j].y); a.lineTo(band2[j].x, band2[j].y); a.lineTo(band2[i].x, band2[i].y); a.closePath(); a.fill(); }
          const yv = this.vd(Y);
          if (yv.z < -.05) { const tp = this.ring(top, X, Z, r * .97, 40).map(v => this.P(v)); a.fillStyle = `rgba(255,255,255,${.12 + .1 * cl(this.L[1])})`; a.beginPath(); tp.forEach((p, i) => i ? a.lineTo(p.x, p.y) : a.moveTo(p.x, p.y)); a.closePath(); a.fill(); a.strokeStyle = INK; a.lineWidth = this.ow; a.stroke(); }
          a.restore();
        }
      });
    } else if (hat.type === 'tophat' || hat.type === 'straw' || hat.type === 'hood') {
      const straw = hat.type !== 'tophat', r = R * (hat.r ?? (straw ? .78 : .6)), h = R * (hat.h ?? (straw ? .42 : .95)), bw = R * (hat.brim ?? (straw ? 1.75 : 1.0));
      const ring = (y, rr, n = 32) => this.ring(base.clone().addScaledVector(Y, y), X, Z, rr, n), front = this.vd(Y).z > 0;
      const brim = () => this.solid([ring(-R * .02, bw, 40), ring(R * .05, bw * .98, 40)], hat.brimCol || hat.col);
      if (front) brim();
      if (hat.ears) for (const sd of [-1, 1]) { const ec = base.clone().addScaledVector(X, sd * r * .72).addScaledVector(Y, h * .88).addScaledVector(Z, r * .15), pe = this.P(ec), pq = this.P(ec.clone().addScaledVector(X, R * .2)), er = Math.hypot(pq.x - pe.x, pq.y - pe.y) + 1.5, a2 = this.a;
        a2.save(); a2.fillStyle = `rgb(${hat.col.map(c => Math.round(255 * Math.pow(Math.min(1, c * 1.1), 1 / 2.2)))})`; a2.strokeStyle = INK; a2.lineWidth = this.ow * 1.1; a2.beginPath(); a2.arc(pe.x, pe.y, er, 0, 7); a2.fill(); a2.stroke(); a2.restore(); }
      if (straw) { const dome = []; for (let j = 0; j <= 4; j++) { const la = j / 4 * 1.25; dome.push(ring(Math.sin(la) * h, Math.cos(la) * r, 24)); } this.solid(dome, hat.col); }
      else { this.solid([ring(0, r), ring(h, r * (hat.flare ?? 1.06))], hat.col); if (front) this.solid([ring(h * .995, r * (hat.flare ?? 1.06) * .97)], hat.col.map(c => Math.min(1, c * 1.12 + .02))); }
      if (hat.band) this.solid([ring(h * (straw ? .02 : .06), r * 1.015), ring(h * (straw ? .34 : .3), r * (straw ? .95 : 1.03))], hat.band);
      if (!front) brim();
      const mk = base.clone().addScaledVector(Y, h * (straw ? .5 : .5)).addScaledVector(Z, r * 1.03);
      if (hat.mark && this.vd(Z).z < .15) { const p = this.P(mk), q = this.P(mk.clone().addScaledVector(X, r * .6)), s2 = Math.hypot(q.x - p.x, q.y - p.y), a = this.a; a.save(); a.lineCap = 'round';
        if (hat.mark === 'x') { for (const [lw, col] of [[.3, INK], [.17, '#ffffff']]) { a.strokeStyle = col; a.lineWidth = s2 * lw; a.beginPath(); a.moveTo(p.x - s2 * .7, p.y - s2 * .7); a.lineTo(p.x + s2 * .7, p.y + s2 * .7); a.moveTo(p.x + s2 * .7, p.y - s2 * .7); a.lineTo(p.x - s2 * .7, p.y + s2 * .7); a.stroke(); } }
        else { a.fillStyle = '#f4efe4'; a.strokeStyle = INK; a.lineWidth = s2 * .12; a.beginPath(); a.arc(p.x, p.y - s2 * .1, s2 * .55, 0, 7); a.fill(); a.stroke(); a.fillStyle = INK; a.beginPath(); a.arc(p.x - s2 * .2, p.y - s2 * .1, s2 * .13, 0, 7); a.arc(p.x + s2 * .2, p.y - s2 * .1, s2 * .13, 0, 7); a.fill();
          a.strokeStyle = '#f4efe4'; a.lineWidth = s2 * .2; a.beginPath(); a.moveTo(p.x - s2 * .9, p.y + s2 * .5); a.lineTo(p.x + s2 * .9, p.y + s2 * .9); a.moveTo(p.x + s2 * .9, p.y + s2 * .5); a.lineTo(p.x - s2 * .9, p.y + s2 * .9); a.stroke(); }
        a.restore(); }
    } else if (hat.type === 'cap') { // baseball cap: dome + brim
      const r = R * .98;
      const dome = []; for (let j = 0; j <= 4; j++) { const la = j / 4 * 1.2; dome.push(this.ring(base.clone().addScaledVector(Y, Math.sin(la) * r * .7 - R * .12), X, Z, Math.cos(la) * r, 24)); }
      const brimC = base.clone().addScaledVector(S.hZ, R * .95).addScaledVector(Y, -R * .1);
      this.solid([this.ring(brimC, X, Z, R * .42, 20).map(v => v.addScaledVector(Y, 0)), this.ring(base.clone().addScaledVector(Y, -R * .1).addScaledVector(S.hZ, R * .5), X, Z, R * .45, 20)], hat.col.map(c => c * .8));
      this.solid(dome, hat.col);
    }
  }
  // OP03 additions: branching antlers out of the hat, a round coloured nose
  antlers(S) { const an = this.look.antlers, R = SR(S), a = this.a, d = this.d, k = this.k;
    for (const sd of [-1, 1]) { const ec = S.head.clone().addScaledVector(S.hX, sd * R * .93).addScaledVector(S.hY, R * .42), pe = this.P(ec), pq = this.P(ec.clone().addScaledVector(S.hY, R * .26)), er = Math.hypot(pq.x - pe.x, pq.y - pe.y) + 1.5, ang = Math.atan2(pq.x - pe.x, pe.y - pq.y);
      a.save(); a.fillStyle = an.ear || '#7a4220'; a.strokeStyle = INK; a.lineWidth = this.ow * 1.1; a.beginPath(); a.ellipse(pe.x, pe.y, er * .62, er, ang + sd * .35, 0, 7); a.fill(); a.stroke();
      a.fillStyle = an.inner || '#d89a6a'; a.beginPath(); a.ellipse(pe.x - sd * er * .06, pe.y + er * .08, er * .3, er * .55, ang + sd * .35, 0, 7); a.fill(); a.restore(); }
    for (const sd of [-1, 1]) { const root = S.head.clone().addScaledVector(S.hX, sd * R * .6).addScaledVector(S.hY, R * .86);
      const P = (x, y) => this.P(root.clone().addScaledVector(S.hX, sd * R * x).addScaledVector(S.hY, R * y));
      const br = [[[0, 0], [.1, .3], [.22, .62], [.26, .86]], [[.1, .3], [.4, .45]], [[.22, .62], [.02, .76]]];
      const z = this.P(root).z; for (const [wM, col] of [[1, INK], [.55, an.css || '#6a4228']]) for (const b of br) { const pts = b.map(([x, y]) => P(x, y));
        a.lineCap = 'round'; a.lineJoin = 'round'; a.strokeStyle = col; a.lineWidth = R * k * .15 * wM + (wM === 1 ? 0 : 0); a.beginPath(); pts.forEach((p, i) => i ? a.lineTo(p.x, p.y) : a.moveTo(p.x, p.y)); a.stroke();
        if (wM === 1) { d.lineCap = 'round'; d.strokeStyle = this.dcol(z); d.lineWidth = R * k * .15; d.beginPath(); pts.forEach((p, i) => i ? d.lineTo(p.x, p.y) : d.moveTo(p.x, p.y)); d.stroke(); } } } }
  nose(S) { const R = SR(S), zv = this.vd(S.hZ); if (zv.z < .2) return; const c = S.head.clone().addScaledVector(S.hZ, R * .97).addScaledVector(S.hY, -R * .02);
    const p = this.P(c), q = this.P(c.clone().addScaledVector(S.hX, R * .14)), r = Math.hypot(q.x - p.x, q.y - p.y) + 1, a = this.a;
    a.save(); a.fillStyle = this.look.nose; a.strokeStyle = INK; a.lineWidth = this.ow * 1.3; a.beginPath(); a.ellipse(p.x, p.y, r, r * .8, 0, 0, 7); a.fill(); a.stroke();
    a.fillStyle = 'rgba(255,255,255,.7)'; a.beginPath(); a.ellipse(p.x - r * .3, p.y - r * .3, r * .28, r * .18, -.5, 0, 7); a.fill(); a.restore(); }
  skirt(S) {
    const sk = this.look.skirt, up = S.bodyTop.clone().sub(S.bodyBot).normalize();
    const X = S.fwd.clone().cross(up).normalize(), Z = up.clone().cross(X).normalize();
    const br = (this.look.bodyR || .17) * (this.look.scale || 1);
    const top = S.bodyBot.clone().addScaledVector(up, .1), bot = S.bodyBot.clone().addScaledVector(up, -sk.len);
    this.solid([this.ring(top, X, Z, br * .98), this.ring(bot, X, Z, br + sk.flare)], sk.col);
  }
  hairBack(S) { // long hair curtain hanging behind the head
    const look = this.look, R = SR(S), hc = look.hair.col;
    const c0 = S.head.clone().addScaledVector(S.hZ, -R * .25);
    const X = S.hX, Y = S.hY, Z = S.hZ, len = look.hair.back;
    const rings = [this.ring(c0.clone().addScaledVector(Y, R * .1), X, Z, R * 1.04, 24), this.ring(c0.clone().addScaledVector(Y, -R * (.4 + len)).addScaledVector(Z, -R * .15), X, Z, R * .95, 24)];
    this.solid(rings, hc.map(c => c * .8), { after: (a, H) => { a.save(); a.beginPath(); H.forEach((p, i) => i ? a.lineTo(p.x, p.y) : a.moveTo(p.x, p.y)); a.clip(); a.strokeStyle = 'rgba(0,0,0,.18)'; a.lineWidth = this.ow * .7; const C = this.P(c0); for (let i = -5; i <= 5; i++) { a.beginPath(); a.moveTo(C.x + i * R * this.k * .12, C.y); a.lineTo(C.x + i * R * this.k * .16, C.y + R * this.k * 2.5); a.stroke(); } a.restore(); } });
  }
  tail(S) {
    const look = this.look, R = SR(S), hc = look.hair.col;
    if (look.hair.style === 'bun') {
      const c = S.head.clone().addScaledVector(S.hZ, -R * .75).addScaledVector(S.hY, R * .62);
      this.solid([this.ring(c, S.hX, S.hY, R * .36, 20), this.ring(c.clone().addScaledVector(S.hZ, -R * .2), S.hX, S.hY, R * .3, 20)], hc);
    } else {
      // tapered lock: chain of points from the tie at the back of the head, drawn as ink + colour strokes
      const sw = Math.sin(this.boil * .7) * .05;
      const p0 = S.head.clone().addScaledVector(S.hZ, -R * .98).addScaledVector(S.hY, R * .3);
      const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(p0.clone().addScaledVector(S.hY, -R * 1.05 * u).addScaledVector(S.hZ, -R * (.22 * Math.sin(u * 2.4))).addScaledVector(S.hX, sw * R * u)); }
      const P2 = pts.map(v => this.P(v)), k = this.k, a = this.a, d = this.d;
      const lit = cl(.55 + .45 * this.L[1]);
      const col = hc.map((c, i) => Math.round(255 * srgb(c * (this.Lw.amb[i] + this.Lw.sun[i] * lit * .8))));
      for (let i = 0; i < 8; i++) { const w = R * k * (.3 * Math.sin(Math.PI * (.15 + .85 * i / 8)) + .05);
        for (const [ctx, cs, ww] of [[a, INK, w + this.ow * 2], [d, this.dcol(P2[i].z), w + this.ow * 2]]) { ctx.strokeStyle = cs; ctx.lineWidth = ww; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P2[i].x, P2[i].y); ctx.lineTo(P2[i + 1].x, P2[i + 1].y); ctx.stroke(); } }
      for (let i = 0; i < 8; i++) { const w = R * k * (.3 * Math.sin(Math.PI * (.15 + .85 * i / 8)) + .05); a.strokeStyle = `rgb(${col})`; a.lineWidth = w; a.lineCap = 'round'; a.beginPath(); a.moveTo(P2[i].x, P2[i].y); a.lineTo(P2[i + 1].x, P2[i + 1].y); a.stroke(); }
      a.strokeStyle = 'rgba(0,0,0,.25)'; a.lineWidth = this.ow * .6; a.beginPath(); P2.forEach((p, i) => i ? a.lineTo(p.x, p.y) : a.moveTo(p.x, p.y)); a.stroke();
      a.fillStyle = look.hair.tieCss || '#c0392b'; a.beginPath(); a.arc(P2[0].x, P2[0].y, R * k * .1, 0, 7); a.fill(); a.strokeStyle = INK; a.lineWidth = this.ow * .7; a.stroke();
    }
  }

  // ---------------- body: capsule with clothing wrapped round an invisible cylinder ----------------
  body(S, yv, k, ow, look) {
    const B2 = this.P(S.bodyBot), T2 = this.P(S.bodyTop), Lm = S.bodyBot.distanceTo(S.bodyTop), sc = look.scale || 1, R0 = (look.bodyR || .17) * sc, r0 = R0 * k;
    let ax = T2.x - B2.x, ay = T2.y - B2.y, Lp = Math.hypot(ax, ay); if (Lp < 1) { ax = 0; ay = -1; Lp = 1; }
    const hx = ax / Lp, hy = ay / Lp, cx = -hy, cy = hx;
    const acV = [cx, -cy], axV = [hx, -hy];
    const Hc = this.P(S.head), Hr = SR(S) * k;
    const shape = look.bodyShape === 'bucket' ? (s => r0 * mix(.78, 1.13, cl(s)) * (s > .93 ? 1.05 : 1)) : (s => r0 * (.93 + .1 * Math.sin(Math.PI * Math.pow(cl(s), .85))));
    const rmax = r0 * 1.2;
    const pad = rmax + ow * 2 + 4;
    const x0 = Math.floor(Math.min(B2.x, T2.x) - pad), x1 = Math.ceil(Math.max(B2.x, T2.x) + pad), y0 = Math.floor(Math.min(B2.y, T2.y) - pad), y1 = Math.ceil(Math.max(B2.y, T2.y) + pad);
    const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0 || w * h > 6e6) return;
    const off = this.off; off.width = w; off.height = h; const oc = off.getContext('2d'); const img = oc.createImageData(w, h), D = img.data;
    const offD = this.offD; offD.width = w; offD.height = h; const odc = offD.getContext('2d'); const imgD = odc.createImageData(w, h), DD = imgD.data;
    const [Lx, Ly, Lz] = this.L; const Hh = [Lx, Ly, Lz + 1]; const hl = Math.hypot(...Hh); Hh[0] /= hl; Hh[1] /= hl; Hh[2] /= hl;
    const cloud = S.light.cloud ?? 1, amb = S.light.amb, sunC = S.light.sun, rimC = S.light.rim || [0, 0, 0];
    const zB = B2.z, zT = T2.z;
    const lsx = Lx, lsy = -Ly, lsl = Math.hypot(lsx, lsy) || 1; // light direction on screen
    const bo = this.boil;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const X = px + x0 + .5, Y = py + y0 + .5, dx = X - B2.x, dy = Y - B2.y;
      const sp = (dx * hx + dy * hy) / Lp, wv = dx * cx + dy * cy;
      let dist, n, phi, nz, r;
      if (sp < 0 || sp > 1) {
        const e = sp < 0 ? B2 : T2; r = shape(sp < 0 ? 0 : 1); const qx = X - e.x, qy = Y - e.y; dist = Math.hypot(qx, qy) - r;
        if (look.bodyShape === 'bucket') { if (sp < 0) { dist = Math.max(Math.abs(wv) - r, -(sp * Lp) - r * .22); } else { dist = Math.max(Math.abs(wv) - r, (sp - 1) * Lp - r * .1); } }
        const qa = cl((qx * cx + qy * cy) / r, -1, 1), qb = cl((qx * hx + qy * hy) / r, -1, 1); nz = Math.sqrt(Math.max(0, 1 - qa * qa - qb * qb));
        if (look.bodyShape === 'bucket') { nz = Math.sqrt(Math.max(0, 1 - qa * qa)); n = [acV[0] * qa, acV[1] * qa, nz]; }
        else n = [acV[0] * qa + axV[0] * qb, acV[1] * qa + axV[1] * qb, nz];
        phi = Math.asin(cl(qa / Math.sqrt(Math.max(1e-4, 1 - qb * qb)), -1, 1));
      } else {
        r = shape(sp); dist = Math.abs(wv) - r; const c = cl(wv / r, -1, 1); nz = Math.sqrt(1 - c * c);
        n = [acV[0] * c, acV[1] * c, nz]; phi = Math.asin(c);
      }
      if (dist > 1.5) continue;
      const o = (py * w + px) * 4;
      const u = phi - yv, arc = u * R0, v = sp * Lm;
      const da = R0 / (r0 * Math.max(nz, .07));
      let uu = ((u + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; const ac = uu * R0;
      let col = cloth(look, arc, v, ac, da, Lm, R0);
      // lighting: painted two-tone with a brushy terminator + soft gradient + rim
      const nd = n[0] * Lx + n[1] * Ly + n[2] * Lz;
      const brush = (hash(Math.floor(arc * 90), Math.floor(v * 40)) - .5) * .12 + Math.sin(v * 37 + arc * 11) * .05;
      const lit = ss(-.06, .16, nd + brush) * .82 + .18 * cl(nd * .5 + .5);
      const ao = 1 - .3 * (1 - ss(0, .25, (Math.hypot(X - Hc.x, Y - Hc.y) - Hr) / Hr)) * (Y > Hc.y ? 1 : 0);
      const lowAO = 1 - .18 * (1 - ss(0, .18, sp));
      const edge = .86 + .14 * nz;
      // hatching in the shade side (object space, anti-aliased)
      const hp = ((arc + v) * 46) % 1, hw = Math.min(.5, da * 46 * .9);
      const hatch = (1 - lit) * (1 - ss(.18 - hw, .18 + hw, Math.abs((hp + 1) % 1 - .5))) * .16 * cl(1.2 - da * 46);
      const sh = n[0] * Hh[0] + n[1] * Hh[1] + n[2] * Hh[2]; const sheen = (look.sheen ?? .07) * Math.pow(cl(sh), 12) * cloud;
      const rim = Math.pow(1 - nz, 2.5) * (1 - lit);
      const rr = [0, 0, 0];
      for (let i = 0; i < 3; i++) rr[i] = col[i] * edge * ao * lowAO * (amb[i] * (1 - hatch) + sunC[i] * lit * cloud) + sheen * sunC[i] + rim * rimC[i];
      // ink outline, heavier on the side away from the light, boiling a little
      const sdot = (wv / (Math.abs(wv) + 1e-3)) * (cx * lsx + cy * lsy) / lsl;
      const owv = ow * (1 + .55 * cl(-sdot) * (sp >= 0 && sp <= 1 ? 1 : .6)) * (1 + .1 * Math.sin(bo + v * 13 + Math.sign(wv) * 2));
      const inner = ss(-owv - .8, -owv + .8, dist);
      for (let i = 0; i < 3; i++) rr[i] = rr[i] * (1 - inner) + INKV * inner;
      const alpha = 1 - ss(-.8, .8, dist);
      D[o] = 255 * srgb(rr[0]); D[o + 1] = 255 * srgb(rr[1]); D[o + 2] = 255 * srgb(rr[2]); D[o + 3] = 255 * alpha;
      const zz = mix(zB, zT, cl(sp)) - nz * R0;
      DD[o] = this.d8(zz); DD[o + 3] = 255 * alpha;
    }
    oc.putImageData(img, 0, 0); this.a.drawImage(off, x0, y0);
    odc.putImageData(imgD, 0, 0); this.d.drawImage(offD, x0, y0);
  }

  // ---------------- head ----------------
  head(S, k, ow, look) {
    const C = this.P(S.head), Rm = SR(S), R = Rm * k, sx = S.squash[0], sy = S.squash[1];
    const Xv = this.vd(S.hX), Yv = this.vd(S.hY), Zv = this.vd(S.hZ);
    const owr = ow / R, kern = look.kind === 'kernel';
    const pad = R * 1.32 + 4; const x0 = Math.floor(C.x - pad * sx), y0 = Math.floor(C.y - pad * sy), w = Math.ceil(pad * sx * 2), h = Math.ceil(pad * sy * 2);
    if (w * h > 8e6) return;
    const off = this.off; off.width = w; off.height = h; const oc = off.getContext('2d'); const img = oc.createImageData(w, h), D = img.data;
    const offD = this.offD; offD.width = w; offD.height = h; const odc = offD.getContext('2d'); const imgD = odc.createImageData(w, h), DD = imgD.data;
    const [Lx, Ly, Lz] = this.L; const aa = 1 / R;
    const hair = look.hair, hairC = hair && hair.col, white = look.skin || [.97, .97, .97], shadeC = look.skinShade || lin('#b6c0d8');
    const amb = S.light.amb, sun = S.light.sun, cloud = S.light.cloud ?? 1, rimC = S.light.rim || [0, 0, 0];
    // head brightness follows the scene light so a white head in a dark room is not glowing
    const lum = c => .3 * c[0] + .6 * c[1] + .1 * c[2];
    const kLit = Math.min(1.15, (lum(amb) + lum(sun) * cloud) / 1.25), kSh = Math.min(1.1, lum(amb) / .42);
    const tint = [0, 1, 2].map(i => (amb[i] + sun[i] * cloud) / Math.max(.05, lum(amb) + lum(sun) * cloud)), stint = [0, 1, 2].map(i => amb[i] / Math.max(.03, lum(amb)));
    const toLocal = (nx, ny, nz) => [nx * Xv.x + ny * Xv.y + nz * Xv.z, nx * Yv.x + ny * Yv.y + nz * Yv.z, nx * Zv.x + ny * Zv.y + nz * Zv.z];
    const lsx = Lx, lsy = Ly, lsl = Math.hypot(lsx, lsy) || 1, bo = this.boil;
    const bumps = hair ? (HAIR[hair.style] || HAIR.messy).bumps : 0, vol = hair ? (hair.vol ?? 1) : 0;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const x = (px + x0 + .5 - C.x) / (R * sx), y = -(py + y0 + .5 - C.y) / (R * sy);
      const r = Math.hypot(x, y); if (r > 1.3) continue;
      let ext = 0; const th = Math.atan2(y, x);
      if (kern) { ext = .07 * Math.pow(Math.abs(Math.sin(th * 4.5 + 1.3) * Math.sin(th * 3.5 + .2)), .6) + .02 * Math.sin(th * 13); }
      else if (hair && hair.style !== 'bald') {
        const [a, b, c] = toLocal(x / (r || 1), y / (r || 1), 0); const hd = hairD(Math.atan2(a, c), Math.asin(cl(b, -1, 1)), hair);
        if (hd > 0) { const tri = Math.abs(((th * bumps / (2 * Math.PI) + .3) % 1 + 1) % 1 * 2 - 1); ext = (.022 + .045 * (1 - tri * tri) * (bumps ? 1 : .25)) * ss(0, .12, hd) * vol; }
      }
      const Sr = 1 + ext; if (r > Sr + aa) continue;
      let col, nx, ny, nz;
      if (r < 1) { nx = x; ny = y; nz = Math.sqrt(1 - r * r); } else { nx = x / r; ny = y / r; nz = .15; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; }
      const [la, lb, lc] = toLocal(nx, ny, nz); const lon = Math.atan2(la, lc), lat = Math.asin(cl(lb, -1, 1));
      const nd = nx * Lx + ny * Ly + nz * Lz;
      const hd = kern ? -1 : (r < 1 ? hairD(lon, lat, hair) : 1);
      if (kern) {
        // popcorn: puffy kernels with buttery crevices
        const cell = popcorn(lon, lat);
        const lit = ss(-.25, .25, nd + cell.n * .5);
        const base = mixc([.98, .93, .78], [.86, .62, .2], cell.crev);
        col = mixc(mulc(base, .55 * kSh), mulc(base, kLit), lit).map((c, i) => c * mix(stint[i], tint[i], lit));
      } else if (hd > 0 && hair && hair.style !== 'bald') {
        const lit = ss(-.12, .1, nd); const strand = .92 + .08 * Math.sin(lon * 55 + lat * 7) * Math.sin(lon * 19 + 1);
        const hh = (nx * Lx + ny * Ly + (nz + 1) * Lz) / Math.hypot(Lx, Ly, Lz + 1); const band = .14 * ss(.84, .9, hh) * (1 - ss(.95, .99, hh)) * (.6 + .4 * Math.sin(lon * 40));
        col = [0, 1, 2].map(i => mix(hairC[i] * .4 * amb[i] / .42, hairC[i] * (amb[i] + sun[i] * cloud), lit) * strand + band * sun[i] * cloud);
        const edgeW = owr * .8; if (r < 1 && hd < edgeW * 1.5) { const t = ss(edgeW * .4, edgeW * 1.4, hd); col = col.map(c => mix(.02, c, t)); }
      } else {
        const brush = Math.sin(lon * 9 + lat * 5) * .03 + (hash(Math.floor(lon * 40), Math.floor(lat * 40)) - .5) * .04;
        const lit = ss(-.15, .08, nd + brush);
        const grad = .955 + .045 * cl(nd);
        let wc = white, sc = shadeC;
        if (look.muzzle && Math.abs(lon) < 1.3) { const mz = ss(1, .8, Math.hypot(lon / .66, (lat + .22) / .5)) * ss(-.2, .2, lc * 1); if (mz > 0) { wc = mixc(white, look.muzzle, mz); sc = mixc(shadeC, look.muzzleShade || shadeC, mz);
          const me = ss(.8, .9, Math.hypot(lon / .66, (lat + .22) / .5)) * mz; if (me > 0) wc = mixc(wc, mulc(look.muzzle, .72), me * .6); } }
        col = [0, 1, 2].map(i => mix(sc[i] * kSh * stint[i], wc[i] * grad * kLit * tint[i], lit));
        // shadow cast by the hair fringe onto the forehead
        if (hair && hair.style !== 'bald' && r < 1) { const hs = ss(.0, -.1, hd) * (1 - ss(-.1, -.22, hd)); col = col.map(c => c * (1 - .18 * (1 - ss(-.2, -.06, hd)) * ss(-.3, -.06, hd) * lit)); }
        const rim = ss(.82, .98, r) * (1 - lit) * .3 * ss(-.6, .2, y); col = col.map((c, i) => c + rim * (rimC[i] + .25 * kSh));
        if (look.blush) { for (const sd of [-1, 1]) { const db = Math.hypot(lon - sd * .52, lat + .17); col = mixc(col, mulc([.95, .55, .55], kLit), .35 * (1 - ss(.05, .16, db))); } }
      }
      const sdot = (x * lsx + y * lsy) / ((r || 1) * lsl);
      const owv = owr * (1 + .5 * cl(-sdot)) * (1 + .1 * Math.sin(bo + th * 3));
      const ol = ss(Sr - owv - aa, Sr - owv + aa, r); col = col.map(c => mix(c, INKV, ol));
      const alpha = 1 - ss(Sr - aa, Sr + aa, r);
      const o = (py * w + px) * 4; D[o] = 255 * srgb(col[0]); D[o + 1] = 255 * srgb(col[1]); D[o + 2] = 255 * srgb(col[2]); D[o + 3] = 255 * alpha;
      DD[o] = this.d8(C.z - (r < 1 ? nz : 0) * Rm); DD[o + 3] = 255 * alpha;
    }
    oc.putImageData(img, 0, 0); this.a.drawImage(off, x0, y0);
    odc.putImageData(imgD, 0, 0); this.d.drawImage(offD, x0, y0);
    const a = this.a;
    a.save(); a.beginPath(); a.ellipse(C.x, C.y, R * sx * (1 - owr * 1.15), R * sy * (1 - owr * 1.15), 0, 0, 7); a.clip();
    this.face(S, C, sx, sy);
    a.restore();
  }

  // feature frame on the sphere. Features that would slide round the silhouette are held at a readable angle
  // (so profiles still show eye, brow and mouth) and un-foreshortened.
  frame(S, C, sx, sy, lon, lat, featR, centre) {
    const Rm = SR(S), X = S.hX, Y = S.hY, Z = S.hZ, cl_ = Math.cos(lat);
    let n = X.clone().multiplyScalar(cl_ * Math.sin(lon)).addScaledVector(Y, Math.sin(lat)).addScaledVector(Z, cl_ * Math.cos(lon)).normalize();
    const v = this.camPos.clone().sub(S.head).normalize();
    const d0 = n.dot(v);
    const alpha = centre ? ss(-.55, -.3, d0) : ss(-.2, .04, d0);
    if (alpha <= 0) return null;
    const thMax = Math.asin(cl(.9 - featR / Rm * .75, .3, .95));
    if (d0 < Math.cos(thMax)) { const t = n.clone().addScaledVector(v, -d0); if (t.lengthSq() < 1e-6) t.copy(X); t.normalize(); n = v.clone().multiplyScalar(Math.cos(thMax)).addScaledVector(t, Math.sin(thMax)); }
    const east = Y.clone().cross(n); if (east.lengthSq() < 1e-6) east.copy(X); east.normalize();
    const north = n.clone().cross(east).normalize();
    const p = S.head.clone().addScaledVector(n, Rm);
    const q = w => { const o = this.P(w); return { x: C.x + (o.x - C.x) * sx, y: C.y + (o.y - C.y) * sy }; };
    const p0 = q(p), pe = q(p.clone().addScaledVector(east, .01)), pn = q(p.clone().addScaledVector(north, .01));
    let ex = (pe.x - p0.x) * 100, ey = (pe.y - p0.y) * 100, nx = (pn.x - p0.x) * 100, ny = (pn.y - p0.y) * 100;
    const d1 = n.dot(v), kk = Math.max(1, .66 / Math.max(.25, d1));
    let rx = p0.x - C.x, ry = p0.y - C.y; const rl = Math.hypot(rx, ry);
    if (rl > 1 && kk > 1) { rx /= rl; ry /= rl; const e1 = ex * rx + ey * ry, n1 = nx * rx + ny * ry; ex += (kk - 1) * e1 * rx; ey += (kk - 1) * e1 * ry; nx += (kk - 1) * n1 * rx; ny += (kk - 1) * n1 * ry; }
    const s = Rm / .26;
    return { m: [ex * s, ey * s, nx * s, ny * s, p0.x, p0.y], alpha, facing: d1 };
  }
  face(S, C, sx, sy) {
    const E = S.expr, a = this.a, look = this.look;
    const ink = INK;
    const use = (lon, lat, fr, centre, fn) => { const f = this.frame(S, C, sx, sy, lon, lat, fr, centre); if (!f) return; a.save(); a.globalAlpha = f.alpha; a.transform(...f.m); fn(f); a.restore(); };
    const open = cl(E.open ?? 1) * (1 - cl(E.blink || 0));
    const et = E.eye || 'dot';
    for (const side of [-1, 1]) {
      const sideScr = side; // +1 = character's left (screen right when facing camera)
      use(side * .3, -.01 + (E.gazeY || 0) * .025, .03, false, () => {
        a.strokeStyle = ink; a.fillStyle = ink; a.lineCap = 'round'; a.lineJoin = 'round';
        if (E.blink > .82 || et === 'closed') { a.lineWidth = .009; a.beginPath(); a.moveTo(-.024, .004); a.quadraticCurveTo(0, et === 'closed' ? -.016 : -.012, .024, .004); a.stroke(); }
        else if (et === 'happy') { a.lineWidth = .010; a.beginPath(); a.moveTo(-.025, -.008); a.quadraticCurveTo(0, .026, .025, -.008); a.stroke(); }
        else if (et === 'squeeze') { a.lineWidth = .010; const s = side; a.beginPath(); a.moveTo(s * .024, .018); a.lineTo(-s * .018, 0); a.lineTo(s * .024, -.018); a.stroke(); }
        else if (et === 'wide') {
          const o = Math.max(.15, open);
          a.fillStyle = '#fbfbf8'; a.lineWidth = .008; a.beginPath(); a.ellipse(0, 0, .042, .048 * o, 0, 0, 7); a.fill(); a.stroke();
          a.save(); a.clip(); const pr = E.pupil ?? 1; a.fillStyle = ink; a.beginPath(); a.ellipse((E.gazeX || 0) * .014, (E.gazeY || 0) * .012, .018 * pr, .021 * pr, 0, 0, 7); a.fill();
          if (pr > .6) { a.fillStyle = '#fff'; a.beginPath(); a.arc((E.gazeX || 0) * .014 + .006, (E.gazeY || 0) * .012 + .008, .005, 0, 7); a.fill(); } a.restore();
        } else {
          const o = Math.max(.12, open), gx = (E.gazeX || 0) * .008;
          a.save();
          if (E.lid) { // lid line cuts the top of the dot (sad: outer low, angry: inner low)
            const tl = E.lid * .028, sl = (E.lidAng || 0) * side;
            a.beginPath(); a.moveTo(-.05, .03 - tl - sl * .02); a.lineTo(.05, .03 - tl + sl * .02); a.lineTo(.05, -.06); a.lineTo(-.05, -.06); a.closePath(); a.clip();
          }
          a.beginPath(); a.ellipse(gx, 0, .021, .029 * o, 0, 0, 7); a.fill(); a.restore();
          if (E.lid) { const tl = E.lid * .028, sl = (E.lidAng || 0) * side; a.lineWidth = .008; a.beginPath(); a.moveTo(-.03, .03 - tl - sl * .013); a.lineTo(.03, .03 - tl + sl * .013); a.stroke(); }
          if (o > .5 && !E.lid) { a.fillStyle = 'rgba(255,255,255,.85)'; a.beginPath(); a.arc(gx + .007, .01 * o, .0045, 0, 7); a.fill(); }
        }
        if (E.tears > .02) { // streams down the cheek
          const tc = look.tearCss || 'rgba(120,190,255,', tA = cl(E.tears);
          a.strokeStyle = tc + (.85 * tA) + ')'; a.lineWidth = .012; a.beginPath(); a.moveTo(side * .012, -.02); const ph = (this.boil * .3) % 1;
          a.bezierCurveTo(side * .02, -.06, side * .01, -.1, side * .018, -.14 - .03 * tA); a.stroke();
          a.fillStyle = tc + (.9 * tA) + ')'; a.beginPath(); a.arc(side * .018, -.06 - ph * .1, .009, 0, 7); a.fill();
        }
      });
      use(side * .3, .2 + .07 * (E.browRaise || 0) + (et === 'wide' ? .03 : 0), .035, false, () => {
        const inn = -side * .04, out = side * .044; a.strokeStyle = ink; a.lineWidth = .016 * (look.browW || 1); a.lineCap = 'round'; a.beginPath();
        const wo = E.browWorry || 0, an = E.browAng || 0;
        a.moveTo(inn, -an * .022 + wo * .02); a.quadraticCurveTo((inn + out) / 2, .012 + (E.browArc || 0) * .01 + wo * .006, out, -.004 + an * .008 - wo * .008); a.stroke();
      });
      if (E.sweat > .05 && side === 1) use(side * .75, .3, .03, false, () => { a.fillStyle = `rgba(150,205,255,${E.sweat})`; a.strokeStyle = `rgba(40,90,150,${E.sweat})`; a.lineWidth = .004; a.beginPath(); a.moveTo(0, .02); a.quadraticCurveTo(.016, -.012, 0, -.018); a.quadraticCurveTo(-.016, -.012, 0, .02); a.fill(); a.stroke(); });
    }
    // glasses
    if (look.glasses) for (const side of [-1, 1]) use(side * .3, -.01, .05, false, () => { a.strokeStyle = look.glasses.css || '#2a2220'; a.lineWidth = .009; a.beginPath(); a.arc(0, 0, .055, 0, 7); a.stroke(); a.beginPath(); a.moveTo(-side * .055, .005); a.lineTo(-side * .085, .012); a.stroke(); a.fillStyle = 'rgba(220,235,255,.12)'; a.fill(); });
    // mouth
    const M = E.mouth || {}; const op = cl(M.open || 0), sm = M.smile ?? .1, rd = cl(M.round || 0);
    use(0, -.35 - op * .03, .06 + op * .03, true, () => {
      a.strokeStyle = ink; a.lineCap = 'round'; a.lineJoin = 'round';
      if (look.mustache) { a.fillStyle = look.mustache; a.beginPath(); a.moveTo(-.05, .03); a.quadraticCurveTo(0, .06, .05, .03); a.quadraticCurveTo(0, .045, -.05, .03); a.fill(); }
      if (op < .06) {
        const wd = (.04 + .016 * Math.max(0, sm)) * (M.w || 1); a.lineWidth = .011; a.beginPath();
        if (M.wavy) { a.moveTo(-wd, 0); for (let i = 1; i <= 8; i++) { const xx = -wd + 2 * wd * i / 8; a.lineTo(xx, (i % 2 ? 1 : -1) * .006 * M.wavy - .006 * Math.min(0, sm) * Math.cos(xx / wd * 1.57) * 0); } }
        else { a.moveTo(-wd, .012 * sm); a.quadraticCurveTo(0, -.034 * sm, wd, .012 * sm); }
        a.stroke(); return;
      }
      a.lineWidth = .009;
      const path = () => {
        a.beginPath();
        if (rd > .5) { a.ellipse(0, -op * .02, .02 * (.7 + .3 * op), .032 * op + .006, 0, 0, 7); return; }
        const wd = (.044 + .014 * Math.max(0, sm)) * (M.w || 1) * (1 - .25 * rd), c = .014 * sm;
        a.moveTo(-wd, c); a.quadraticCurveTo(0, c - .018 * sm + (M.wavy ? .004 : 0), wd, c);
        a.quadraticCurveTo(wd * .9, c - op * .05, 0, -op * .075 - .01 * Math.max(0, sm));
        a.quadraticCurveTo(-wd * .9, c - op * .05, -wd, c); a.closePath();
      };
      path(); a.fillStyle = '#3c1416'; a.fill();
      a.save(); path(); a.clip();
      a.fillStyle = '#c75860'; a.beginPath(); a.ellipse(0, -op * .085, .026, .022, 0, 0, 7); a.fill();
      if (M.teeth) { a.fillStyle = '#f6f2ea'; a.fillRect(-.07, .014 * sm - .002 - .014, .14, .03); if (M.teeth > 1) { a.fillRect(-.07, -op * .075 - .02, .14, .024); a.strokeStyle = 'rgba(0,0,0,.35)'; a.lineWidth = .003; for (let i = -3; i <= 3; i++) { a.beginPath(); a.moveTo(i * .013, .02); a.lineTo(i * .013, -.09); a.stroke(); } } }
      a.restore(); path(); a.strokeStyle = ink; a.stroke();
    });
  }
}

const SR = S => (S.look.headR || .26) * (S.look.scale || 1);

// ---------------- hair styles: positive inside hair (local lon/lat on the head) ----------------
const HAIR = {
  messy: { bumps: 13 }, short: { bumps: 0 }, buzz: { bumps: 0 }, bob: { bumps: 0 }, long: { bumps: 0 }, ponytail: { bumps: 0 }, bun: { bumps: 0 },
  curly: { bumps: 24 }, spiky: { bumps: 9 }, slick: { bumps: 0 }, bald: { bumps: 0 }, side: { bumps: 0 }, balding: { bumps: 0 },
};
export function hairD(lon, lat, hair) {
  if (!hair) return -1;
  const st = hair.style, al = Math.abs(lon), back = ss(.85, 2.25, al);
  let hl;
  switch (st) {
    case 'bald': return -1;
    case 'balding': return (al > .95 ? .2 - Math.abs(lat + .02) : -1);
    case 'buzz': hl = .52 * (1 - back) - .62 * back; hl -= .2 * Math.exp(-Math.pow((al - 1.42) / .18, 2)); return lat - hl;
    case 'short': case 'side': {
      hl = .44 * (1 - back) - 1.15 * back; hl -= .24 * Math.exp(-Math.pow((al - 1.42) / .2, 2));
      hl += .06 * Math.sin(lon * 1.2 + .6) * (1 - back); // side sweep
      return lat - hl;
    }
    case 'slick': hl = .5 * (1 - back) - 1.1 * back; hl -= .22 * Math.exp(-Math.pow((al - 1.42) / .2, 2)); return lat - hl;
    case 'spiky': { hl = .4 * (1 - back) - 1.15 * back; hl -= .24 * Math.exp(-Math.pow((al - 1.42) / .2, 2)); const tri = Math.abs(((lon * 2.2 + .1) % 1 + 1) % 1 * 2 - 1); hl -= (1 - back) * .16 * Math.pow(1 - tri, 1.6); return lat - hl; }
    case 'bob': case 'long': case 'ponytail': case 'bun': {
      const fringe = st === 'bob' ? .3 - .05 * Math.cos(lon * 9) * (1 - back) : .46 - .12 * Math.abs(Math.sin(lon * 1.6)) * (st === 'long' ? 1 : .3);
      const sideLow = st === 'bob' ? -.45 : st === 'long' ? -.75 : -.12;
      hl = fringe * (1 - back) + (st === 'bob' ? -.55 : st === 'long' ? -.8 : -.25) * back;
      const sideW = ss(.95, 1.25, al) * (1 - back * .3);
      hl = mix(hl, sideLow, sideW);
      return lat - hl;
    }
    case 'curly': { hl = .36 * (1 - back) - 1.15 * back; hl -= .12 * Math.exp(-Math.pow((al - 1.42) / .25, 2)); hl -= .06 * Math.sin(lon * 14) * Math.sin(lat * 9); return lat - hl; }
    default: { // messy
      hl = .42 * (1 - back) - 1.15 * back; hl -= .26 * Math.exp(-Math.pow((al - 1.42) / .2, 2));
      const tri = Math.abs(((lon * 2.9 + .37) % 1 + 1) % 1 * 2 - 1); hl -= (1 - back) * .13 * Math.pow(1 - tri, 2.2) * (1 - ss(.9, 1.3, al));
      return lat - hl;
    }
  }
}
function popcorn(lon, lat) {
  const u = lon * 3.2, v = lat * 3.6; let best = 9, second = 9;
  const iu = Math.floor(u), iv = Math.floor(v);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const cu = iu + a, cv = iv + b; const px = cu + hash(cu, cv), py = cv + hash(cv + 7, cu); const d = Math.hypot(u - px, v - py); if (d < best) { second = best; best = d; } else if (d < second) second = d; }
  const e = second - best; return { crev: 1 - ss(.0, .22, e), n: ss(.6, 0, best) - .3 };
}

// ---------------- clothing ----------------
function cloth(L, arc, v, ac, da, Lm, R0) {
  const t = L.top || { type: 'solid', base: [.5, .5, .5] };
  let col;
  const sw = x => cl(x);
  switch (t.type) {
    case 'plaid': col = plaid(arc, v, da, t); break;
    case 'stripes': { const P = t.p || .06, f = (((t.dir === 'v' ? arc : v) / P) % 1 + 1) % 1, s = da / P; const b = ss(.5 - s, .5 + s, f) * (1 - ss(1 - s, 1, f)); col = mixc(t.base, t.line, b); break; }
    case 'bucket': { const P = t.p || .085, f = ((arc / P) % 1 + 1) % 1, s = da / P; const b = ss(.5 - s, .5 + s, f) * (1 - ss(1 - s, 1, f)); col = mixc(t.base, t.line, b); if (v > Lm * .9) col = mixc(col, [.92, .9, .86], ss(Lm * .9, Lm * .9 + da, v)); break; }
    case 'knit': { const s = Math.sin(arc * 220) * Math.sin(v * 200); col = mulc(t.base, .93 + .07 * s * cl(1 - da * 120)); break; }
    case 'fur': { // short ink tufts over a warm base, a cream belly patch with a zig-zag edge
      col = t.base.slice(); const fa = arc * 260, fv = v * 150, hh = hash(Math.floor(fa), Math.floor(fv)), fy = ((fv % 1) + 1) % 1;
      const tuft = (1 - ss(0, .18 + da * 40, Math.abs(((fa % 1) + 1) % 1 - .5))) * ss(.15, .4, fy) * (1 - ss(.55, .8, fy)) * (hh > .45 ? 1 : 0);
      col = mixc(col, mulc(t.base, hh > .7 ? .62 : 1.22), tuft * .6);
      if (t.belly) { const zz = .014 * Math.abs(((ac * 40) % 1 + 1) % 1 * 2 - 1), bw = .07 * Math.sin(Math.PI * cl((v - Lm * .08) / (Lm * .84))) + zz, bm = ss(bw + da, bw - da, Math.abs(ac)) * ss(Lm * .08 - da, Lm * .08 + da, v) * ss(Lm * .94 + da, Lm * .94 - da, v); col = mixc(col, mulc(t.belly, .97 + .05 * hh), bm * .95); }
      break; }
    default: col = t.base.slice();
  }
  // sash / hem trim / diamonds on the torso
  if (t.sash) { const sv = Lm * (t.sash.v ?? .3), sh2 = Lm * (t.sash.w ?? .075); const e = sh2 - Math.abs(v - sv - arc * (t.sash.tilt ?? 0) * 0); if (e > -da) { const m = ss(-da, da, e); col = mixc(col, t.sash.col, m); const el = Math.abs(e); if (el < .006 + da) col = mixc(col, mulc(t.sash.col, .55), (1 - ss(.006, .006 + da, el)) * .8); const kn = Math.hypot(ac - (t.sash.knot ?? .05), v - sv); if (kn < .026) col = mixc(col, mulc(t.sash.col, .7), 1 - ss(.02, .026 + da, kn)); } }
  if (t.crosses) for (const cv of [.5, .7]) { const dv = Math.abs(v - cv * Lm), da2 = Math.abs(ac); if ((da2 < .013 && dv < .034) || (da2 < .036 && dv < .012)) col = mixc(col, mulc(t.crosses, .8 + .2 * ss(.0, .03, .034 - dv)), 1); }
  if (t.xmark) { const xv = Lm * (t.xmark.v ?? .62), dx = Math.abs(ac), dy = v - xv; const el = Math.abs(dx * 1.0 - Math.abs(dy) * .9); if (dx < .08 && Math.abs(dy) < .085 && el < .011 + da) col = mixc(col, t.xmark.col, 1 - ss(.011, .011 + da, el)); if (dx < .022 && dy > -.01 && dy < .035) col = mixc(col, [.05, .05, .06], 1); }
  if (t.hem) { const e = Lm * .07 - Math.abs(v - Lm * .035); if (e > -da) col = mixc(col, t.hem, ss(-da, da, e)); }
  if (t.diamond) { const dd = Math.sin(arc * 95) * Math.sin(v * 95); col = mixc(col, t.diamond, ss(.02, .02 + da * 8, dd) * .85); }
  // collar
  if (t.collar !== false && L.kind !== 'kernel') { const cy = Lm - .02 - Math.abs(ac) * .55; if (v > cy && v < cy + .045 && Math.abs(ac) < .1) col = mixc(col, mulc(t.collarCol || col, 1.08), .7); }
  // hoodie: pocket + drawstrings
  if (t.hoodie) {
    const pk = Math.abs(ac) < .09 - (v - Lm * .2) * .25 && v > Lm * .14 && v < Lm * .42; if (pk) col = mulc(col, .9);
    for (const s of [-1, 1]) { const dd = Math.abs(ac - s * .035); if (dd < .005 + da && v > Lm * .62 && v < Lm * .95) col = mixc(col, t.string || [.9, .9, .9], 1 - ss(.004, .004 + da, dd)); }
  }
  // placket + buttons for button-up shirts
  if (t.buttons) {
    const pl = 1 - ss(.004, .004 + da * 1.2, Math.abs(ac)); if (pl > 0) col = mixc(col, mulc(col, .65), pl * .8);
    for (const bv of [.36, .52, .68]) { const bd = Math.hypot(ac, v - bv * Lm); const bm = 1 - ss(.01, .01 + da, bd); if (bm > 0) col = mixc(col, bd > .007 ? [.5, .46, .42] : [.93, .9, .84], bm); }
  }
  if (t.pocket) { const pk = [-.115, -.035, Lm * .55, Lm * .7]; if (ac > pk[0] - da && ac < pk[1] + da && v > pk[2] - da && v < pk[3] + da) { const e = Math.min(ac - pk[0], pk[1] - ac, v - pk[2], pk[3] - v); col = mixc(col, mulc(col, .6), (1 - ss(.003, .003 + da * 1.3, Math.abs(e - .007))) * .6); } }
  // tie over the shirt
  if (L.tie && L.tie.type === 'tie') { const tw = .012 + .02 * ss(Lm * .95, Lm * .45, v); if (Math.abs(ac) < tw + da && v > Lm * .4 && v < Lm * .97) { const e = tw - Math.abs(ac); col = mixc(col, L.tie.col, ss(-da, da, e)); if (v > Lm * .9) col = mulc(col, .85); } }
  // jacket / cardigan / vest over everything else, open in a V at the front
  const J = L.jacket;
  if (J) {
    const openW = J.closed ? 0 : mix(J.openBot ?? .025, J.openTop ?? .075, ss(Lm * .3, Lm * .95, v));
    const e = Math.abs(ac) - openW; const jm = ss(-da, da, e);
    if (jm > 0) {
      let jc = J.col.slice();
      if (J.knit) jc = mulc(jc, .93 + .07 * Math.sin(v * 260) * cl(1 - da * 120));
      // lapel fold line + edge shadow
      if (J.lapel && v > Lm * .55) { const lp = Math.abs(e - .03 - (v - Lm * .55) * .15); jc = mixc(jc, mulc(jc, .7), (1 - ss(.002, .002 + da, lp)) * .8); }
      if (J.pattern) { const dd = Math.sin(arc * 80) * Math.sin(v * 80); jc = mixc(jc, J.pattern, ss(.05, .05 + da * 8, dd) * .85); }
      if (J.trim) { const te = Math.abs(e - .012) < .012 + da ? 1 - ss(.012, .012 + da, Math.abs(e - .012)) : 0; jc = mixc(jc, J.trim, te); }
      if (J.hem) { const he = Lm * .06 - v; jc = mixc(jc, J.hem, ss(-da, da, he)); }
      jc = mixc(jc, mulc(jc, .55), (1 - ss(0, .006 + da, e)) * .7);
      // buttons on one side
      if (J.buttons) for (const bv of [.22, .4]) { const bd = Math.hypot(Math.abs(ac) - openW - .022, v - bv * Lm); if (ac > 0 || J.closed) { const bm = 1 - ss(.011, .011 + da, bd); if (bm > 0) jc = mixc(jc, bd > .006 ? mulc(J.buttons, .6) : J.buttons, bm); } }
      // side pockets
      if (J.pockets) for (const s of [-1, 1]) { const px = s * .12; if (Math.abs(ac - px) < .04 && Math.abs(v - Lm * .2) < .006 + da) jc = mulc(jc, .6); }
      col = mixc(col, jc, jm);
    }
  }
  // bow tie on top
  if (L.tie && L.tie.type === 'bow') { const vt = Lm * .9, x = Math.abs(ac), y = v - vt; if (x < .055 && Math.abs(y) < .012 + x * .4) { const k = x < .01 ? .75 : 1; col = mixc(col, mulc(L.tie.col, k), ss(-da, da, .012 + x * .4 - Math.abs(y)) * ss(-da, da, .055 - x)); } }
  // belt + trousers band at the bottom
  if (L.pants && L.kind !== 'kernel') { const pb = Lm * (L.pants.h ?? .12); if (v < pb) col = mixc(col, L.pants.col, ss(pb + da, pb - da, v)); if (L.pants.cuff && v < Lm * .07 && pb > Lm * .2) col = mixc(col, L.pants.cuff, ss(Lm * .07 + da, Lm * .07 - da, v)); if (L.pants.spots && v < pb) { const sp = Math.sin(arc * 120 + v * 14) * Math.sin(v * 95 + arc * 20); if (Math.abs(sp - .42) < .05 + da * 6) col = mixc(col, L.pants.spots, .85); }
  if (L.pants.stripe && v < pb) { const sd = Math.abs(Math.abs(ac) - .09); col = mixc(col, L.pants.stripe, (1 - ss(.006, .006 + da, sd)) * .9); }
  if (Math.abs(v - pb) < .007 + da) col = mixc(col, L.pants.belt || [.08, .06, .05], 1 - ss(.007, .007 + da, Math.abs(v - pb))); }
  return col;
}
function plaid(a, v, da, C) {
  const P = C.p || .085, fx = ((a / P) % 1 + 1) % 1, fy = ((v / P) % 1 + 1) % 1, sw = da / P;
  const band = (f, a0, a1) => ss(a0 - sw, a0 + sw, f) * (1 - ss(a1 - sw, a1 + sw, f));
  const bx = band(fx, .05, .42), by = band(fy, .05, .42), lx = band(fx, .62, .66), ly = band(fy, .62, .66);
  let c = C.base.slice();
  c = mixc(c, C.dark, cl((bx + by) * .5 + bx * by * .3));
  c = mixc(c, C.line, cl((lx + ly) * .55));
  return c;
}
