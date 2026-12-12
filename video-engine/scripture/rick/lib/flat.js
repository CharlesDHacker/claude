// Flat 2D characters drawn per frame onto a card standing in the 3D set (reference "anime explained" look):
// circle head with the face sliding around it as it turns, helmet hair with a zig-zag fringe, tall pill body carrying the outfit
// print, rigid tube limbs, mitten-ball hands, rounded shoe tips; painted cel shading (one hard coloured shadow band on the side
// away from the scene's key light + a rim on the lit edge), thick navy ink on every part, white sticker border (Puppet.composite).
import * as THREE from 'three';
import { Puppet } from './puppet.js';
import { Actor as KeyActor, EXPR } from './toy.js';

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const INK = '#0a0920';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function hex(c) { if (Array.isArray(c)) return c; const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
const css = a => `rgb(${Math.round(cl(a[0]) * 255)},${Math.round(cl(a[1]) * 255)},${Math.round(cl(a[2]) * 255)})`;

export class FlatActor extends KeyActor { constructor(look, keys, o) { super({ apply() {} }, keys, o); this.look = look; } }

export class Flat extends Puppet {
  constructor(W, H) { super(W, H); this.soft = .12; this.edge = false; }
  drawAll(list) {
    const items = list.map(P => { const feet = V3(P.x, P.y || 0, P.z); const p = this.P(feet.clone().add(V3(0, .6 * (P.look.scale || 1), 0))); return { P, feet, z: p.z, p }; })
      .filter(o => o.z > .15 && o.p.x > -1200 && o.p.x < this.W + 1200);
    if (!items.length) { this.zN = 0; this.zF = 1; return; }
    let zn = 1e9, zf = -1e9; for (const o of items) { zn = Math.min(zn, o.z); zf = Math.max(zf, o.z); }
    this.zN = Math.max(.05, zn - 2); this.zF = zf + 2;
    items.sort((a, b) => b.z - a.z);
    for (const o of items) { const c = this.off.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.W, this.H); const bb = this.draw(c, o.P, o.feet); if (bb) { bb.z = o.z; this.composite(o.P, bb); } }
  }
  composite(S, bb) {
    const { W, H } = this; const X0 = Math.max(0, Math.floor(bb.x0)), Y0 = Math.max(0, Math.floor(bb.y0)), X1 = Math.min(W, Math.ceil(bb.x1)), Y1 = Math.min(H, Math.ceil(bb.y1)); if (X1 <= X0 || Y1 <= Y0) return;
    const w = X1 - X0, h = Y1 - Y0; this.A.getContext('2d').drawImage(this.off, X0, Y0, w, h, X0, Y0, w, h);
    const st = this.stk.getContext('2d'); st.setTransform(1, 0, 0, 1, 0, 0); st.clearRect(X0, Y0, w, h); st.globalCompositeOperation = 'source-over'; st.drawImage(this.off, X0, Y0, w, h, X0, Y0, w, h);
    st.globalCompositeOperation = 'source-in'; st.fillStyle = this.dcol(bb.z); st.fillRect(X0, Y0, w, h); st.globalCompositeOperation = 'source-over';
    this.D.getContext('2d').drawImage(this.stk, X0, Y0, w, h, X0, Y0, w, h);
  }
  // ---------- paint a closed Path2D with cel shading + rim + ink ----------
  fillCel(c, path, base, o = {}) {
    const L = this.L, b = hex(base);
    const lit = [b[0] * L.sun[0], b[1] * L.sun[1], b[2] * L.sun[2]];
    const sh = [b[0] * L.sh[0], b[1] * L.sh[1], b[2] * L.sh[2]];
    const d = (o.band ?? .32) * (o.w || 40), lx = L.lx, ly = L.ly;
    if (this.flat2d && !o.skipFill) { // pure 2D: one flat colour per shape + ink, no shading, no blur, no rim
      c.save(); c.clip(path); c.fillStyle = typeof base === 'string' ? base : css(b); c.fill(path); if (o.pattern) o.pattern(c, b, b); c.restore();
      if (o.ink !== false) { c.lineWidth = o.lw || this.ow; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(path); } return; }
    if (o.skipFill) { c.lineWidth = o.lw || this.ow; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(path); return; }
    c.save(); c.clip(path);
    c.fillStyle = css(sh); c.fill(path);
    const m = new DOMMatrix().translate(lx * d, ly * d * .6); const p2 = new Path2D(); p2.addPath(path, m); c.fillStyle = css(lit); if (this.soft) c.filter = `blur(${Math.max(1, d * this.soft)}px)`; c.fill(p2); c.filter = 'none';
    if (L.rimK > .01 && o.rim !== false) { const r = new Path2D(); const k = Math.max(2, (o.w || 40) * .07); r.addPath(path, new DOMMatrix().translate(-lx * k, -ly * k * .5)); c.fillStyle = css([mix(lit[0], L.rim[0], L.rimK), mix(lit[1], L.rim[1], L.rimK), mix(lit[2], L.rim[2], L.rimK)]);
      const big = new Path2D(); big.rect(-1e4, -1e4, 3e4, 3e4); big.addPath(r); c.fill(big, 'evenodd'); }
    if (o.pattern) o.pattern(c, lit, sh);
    if (o.edge !== false && this.edge) { c.filter = `blur(${Math.max(1.5, (o.w || 40) * .06)}px)`; c.strokeStyle = css(sh.map(q => q * .55)); c.globalAlpha = .45; c.lineWidth = Math.max(3, (o.w || 40) * .12); c.stroke(path); c.globalAlpha = 1; c.filter = 'none'; }
    c.restore();
    if (o.ink !== false) { c.lineWidth = o.lw || this.ow; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(path); }
  }
  tube(a, b, r) { const p = new Path2D(); const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1e-3, nx = -dy / L * r, ny = dx / L * r, an = Math.atan2(dy, dx);
    p.moveTo(a.x + nx, a.y + ny); p.lineTo(b.x + nx, b.y + ny); p.arc(b.x, b.y, r, an + Math.PI / 2, an - Math.PI / 2, true); p.lineTo(a.x - nx, a.y - ny); p.arc(a.x, a.y, r, an - Math.PI / 2, an + Math.PI / 2, true); p.closePath(); return p; }
  ell(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, Math.max(.5, rx), Math.max(.5, ry), rot, 0, Math.PI * 2); return p; }
  // ---------- the character ----------
  draw(c, P, feet) {
    const Lk = P.look, sc = Lk.scale || 1;
    const F = this.P(feet), k = this.ppm(feet.clone().add(V3(0, .7 * sc, 0))) * sc; if (k < 3) return null;
    // facing relative to camera: rel>0 turns toward screen-right
    const fw = this.vd(V3(Math.sin(P.yaw || 0), 0, Math.cos(P.yaw || 0))); const rel = Math.atan2(fw.x, fw.z); const cr = Math.cos(rel), sr = Math.sin(rel);
    const hrel = rel + (P.hy || 0); const hc = Math.cos(hrel), hs = Math.sin(hrel);
    // light in screen space
    const li = P.light || {}; const ld = li.dir ? this.vd(li.dir) : V3(-.5, .6, .5);
    const amb = li.amb || [.4, .4, .5], sun = li.sun || [1, .95, .85], rim = li.rim || [.2, .2, .3];
    const lxr = -ld.x, lyr = ld.y * .6; const ln = Math.hypot(lxr, lyr) || 1;
    const norm = v => { const m = Math.max(v[0], v[1], v[2], .001); return v.map(q => q / m); };
    const shT = norm(amb); const sat = 1.0;
    this.L = { sun: sun.map(q => mix(1, q, .35) * 1.0), sh: [mix(.55, shT[0] * .72, .55) * sat, mix(.55, shT[1] * .72, .55) * sat, mix(.55, shT[2] * .72, .55) * sat], rim: norm(rim).map(q => .6 + q * .4), rimK: Lk.rimK ?? 0, lx: lxr / ln, ly: -lyr / ln };
    this.flat2d = !!Lk.flat2d;
    const R = Lk.headR * k; this.ow = cl(R * .05, 2, 8);
    const vx = v => v[0] * cr + v[2] * sr, vz = v => -v[0] * sr + v[2] * cr; // local -> screen x, depth toward cam
    const sq = P.sq ?? 1, sqx = 1 / Math.sqrt(sq);
    c.save(); c.translate(F.x, F.y); c.scale(sqx, sq); c.translate(-F.x, -F.y);
    const hipY = F.y - (Lk.legL - (P.crouch || 0) * Lk.legL * .45) * k - (P.y || 0) * k;
    const bH = Lk.bodyH * k, bW = Lk.bodyW * k * mix(.78, 1, Math.abs(cr)), lean = (P.lean || 0) * sr + (P.tilt || 0);
    const pel = { x: F.x, y: hipY };
    const rot = (p, a, o = pel) => { const s = Math.sin(a), co = Math.cos(a); const dx = p.x - o.x, dy = p.y - o.y; return { x: o.x + dx * co - dy * s, y: o.y + dx * s + dy * co }; };
    // limbs: local 3D dirs -> screen
    const limb = (root, len, pitch, out, sd) => { const d = [Math.sin(out) * sd, -Math.cos(out) * Math.cos(pitch), Math.cos(out) * Math.sin(pitch)]; return { end: { x: root.x + vx(d) * len, y: root.y - d[1] * len }, depth: vz(d) }; };
    if (!Lk.noShadow) { c.fillStyle = 'rgba(70,80,150,.32)'; c.beginPath(); c.ellipse(F.x, F.y + 2, Math.max(bW, Lk.legW * k * 8) * .62, Math.max(bW, Lk.legW * k * 8) * .14, 0, 0, 7); c.fill(); }
    const parts = []; // [depth, fn]
    // legs
    const hipOff = Lk.bodyW * .26;
    for (const sd of [-1, 1]) { const lp = sd < 0 ? (P.lL || 0) : (P.lR || 0);
      const root = { x: pel.x + vx([sd * hipOff, 0, 0]) * k, y: pel.y + 2 }; const dpt = vz([sd * hipOff, 0, 0]);
      const Lg = limb(root, Lk.legL * k - Lk.legW * k * .2, lp, sd * .03, sd); const end = Lg.end; if (!(P.crouch > .01)) end.y = Math.min(end.y, F.y - Lk.legW * k * .4);
      parts.push([dpt - .5, () => this.leg(c, root, end, Lk, k, cr, sr, sd)]); }
    // body
    const top = rot({ x: pel.x, y: pel.y - bH }, lean), bot = rot({ x: pel.x, y: pel.y + Lk.legW * k * .3 }, lean);
    parts.push([0, () => this.body(c, top, bot, bW, Lk, k, cr, sr, lean)]);
    // arms (shoulders near the top of the pill)
    const shY = Lk.shoulderY ?? .8;
    for (const sd of [-1, 1]) { const a = sd < 0 ? (P.aL || [0, .12]) : (P.aR || [0, .12]);
      const sl = [sd * Lk.bodyW * (Lk.armOut ?? .5), 0, 0]; const root = rot({ x: pel.x + vx(sl) * k, y: pel.y - bH * shY }, lean); const sdep = vz(sl);
      const A = limb(root, Lk.armL * k, a[0], a[1], sd); const dep = sdep * .8 + A.depth * .5;
      parts.push([dep + (dep > 0 ? .3 : -.3), () => this.arm(c, root, A.end, Lk, k, sd, a, P)]); }
    // head + hair + hat (+ back layers)
    const head = rot({ x: pel.x, y: pel.y - bH - R * (Lk.headSink ?? .72) / k * k }, lean);
    head.x += (P.hx || 0) * k;
    parts.push([.05, () => this.head(c, head, R, hc, hs, hrel, P, Lk, k)]);
    if (Lk.back) parts.push([-1, () => Lk.back(this, c, { head, R, k, top, bot, bW, cr, sr, rel, hrel })]);
    parts.sort((a, b) => a[0] - b[0]); for (const [, f] of parts) f();
    if (Lk.front) Lk.front(this, c, { head, R, k, top, bot, bW, cr, sr, rel, hrel, P });
    c.restore();
    const x0 = Math.min(F.x, head.x) - Math.max(bW, R * 2.2) - Lk.armL * k - 40, x1 = Math.max(F.x, head.x) + Math.max(bW, R * 2.2) + Lk.armL * k + 40;
    return { x0, x1, y0: head.y - R * 3.2 - 30, y1: F.y + 40, R };
  }
  leg(c, a, b, Lk, k, cr, sr, sd) {
    const w = Lk.legW * k; const sk = Lk.legCol || Lk.skin;
    this.fillCel(c, this.tube(a, b, w), sk, { w: w * 2 });
    if (Lk.shorts) { const s = Lk.shorts; const e = { x: mix(a.x, b.x, s.len), y: mix(a.y, b.y, s.len) }; this.fillCel(c, this.tube({ x: a.x, y: a.y - w }, e, w * (s.w ?? 2.0)), s.col, { w: w * 4 });
      if (s.cuff) this.furBand(c, e.x, e.y, w * (s.w ?? 2.0) * 1.15, w * .7, s.cuff); }
    if (Lk.boot) { const bt = Lk.boot; const s0 = { x: mix(a.x, b.x, 1 - bt.len), y: mix(a.y, b.y, 1 - bt.len) }; this.fillCel(c, this.tube(s0, b, w * (bt.w ?? 1.5)), bt.col, { w: w * 3 }); if (bt.cuff) this.furBand(c, s0.x, s0.y, w * (bt.w ?? 1.5) * 1.3, w * .8, bt.cuff); }
    // rounded shoe tip pointing the way the body faces
    const fl = Lk.foot ?? [1.6, 1.0]; const fx = b.x + sr * w * 1.2, fy = b.y + w * .55;
    this.fillCel(c, this.ell(fx, fy, w * fl[0] * mix(1, 1.35, Math.abs(sr)), w * fl[1] * .95), Lk.shoe || '#f4f0ea', { w: w * 3 });
  }
  body(c, top, bot, bW, Lk, k, cr, sr, lean) {
    const r = bW / 2; let p;
    if (Lk.box !== false) { const len = Math.hypot(top.x - bot.x, top.y - bot.y); const cx0 = (top.x + bot.x) / 2, cy0 = (top.y + bot.y) / 2; const bp = new Path2D(); const hh = len / 2 + r * .25, cr0 = bW * (Lk.round ?? .3);
      bp.roundRect(-r, -hh, bW, hh * 2, [cr0, cr0, cr0 * 1.2, cr0 * 1.2]); p = new Path2D(); p.addPath(bp, new DOMMatrix().translate(cx0, cy0).rotate(lean * 180 / Math.PI)); }
    else p = this.tube(top, bot, r);
    // simple squash: draw pill as rounded rect along the axis
    const self = this;
    this.fillCel(c, p, Lk.body || '#888', { w: bW, pattern: (cx, lit, sh) => { if (Lk.print) { cx.save(); cx.translate((top.x + bot.x) / 2, (top.y + bot.y) / 2); cx.rotate(lean); Lk.print(cx, { w: bW, h: Math.hypot(top.x - bot.x, top.y - bot.y) + bW, cr, sr, k, lit, sh, L: self.L, ow: self.ow, cel: (path, col, o) => self.fillCel(cx, path, col, o) }); cx.restore(); } } });
    const hemY = bot.y + r * .25 - r * (Lk.lower?.from ?? .55) * 2;
    if (Lk.lower) { c.save(); c.clip(p); const rp = new Path2D(); rp.rect(bot.x - r * 3, hemY, r * 6, r * 4); this.fillCel(c, rp, Lk.lower.col, { w: bW, ink: false, pattern: Lk.lower.pattern }); c.restore(); this.fillCel(c, p, '#000', { ink: true, pattern: null, w: 1, rim: false, skipFill: true }); }
    if (Lk.hem) this.furBand(c, bot.x, hemY, r * 1.06, r * .2, Lk.hem);
    if (Lk.collar) this.furBand(c, top.x, top.y - r * .1, r * .9, r * .22, Lk.collar);
  }
  furBand(c, x, y, rx, ry, col) { const p = new Path2D(); const n = Math.max(5, Math.round(rx / ry * 1.3));
    p.moveTo(x - rx, y - ry * .3); for (let i = 0; i <= n; i++) { const u = i / n; const px = x - rx + u * rx * 2; p.arc(px, y + ry * .3, ry * .85, Math.PI, 0, true); } p.lineTo(x + rx, y - ry * 1.1); p.quadraticCurveTo(x, y - ry * 1.6, x - rx, y - ry * 1.1); p.closePath();
    this.fillCel(c, p, col, { w: ry * 3, band: .25 }); }
  arm(c, a, b, Lk, k, sd, ang, P) {
    const w = Lk.armW * k; this.fillCel(c, this.tube(a, b, w), Lk.sleeve || Lk.body, { w: w * 2 });
    if (Lk.shortSleeve) { const e = { x: mix(a.x, b.x, Lk.shortSleeve.len), y: mix(a.y, b.y, Lk.shortSleeve.len) }; this.fillCel(c, this.tube(a, e, w * 1.35), Lk.shortSleeve.col, { w: w * 3 }); }
    if (Lk.cuff) this.furBand(c, mix(a.x, b.x, .86), mix(a.y, b.y, .86), w * 1.35, w * .55, Lk.cuff);
    const hr = Lk.handR * k; const hx = b.x + (b.x - a.x) * .06, hy = b.y + (b.y - a.y) * .06;
    if (Lk.holds && Lk.holds[sd < 0 ? 'L' : 'R']) Lk.holds[sd < 0 ? 'L' : 'R'](this, c, { x: hx, y: hy, hr, k, ang, sd, P });
    this.fillCel(c, this.ell(hx, hy, hr, hr * 1.05), Lk.hand || Lk.skin, { w: hr * 2 });
    // thumb nub
    c.lineWidth = this.ow * .6; c.strokeStyle = INK; c.beginPath(); c.arc(hx + sd * hr * .25, hy - hr * .1, hr * .45, -1.2, .6); c.stroke();
  }
  // head: ball with face sliding around it as it turns
  head(c, h, R, hc, hs, hrel, P, Lk, k) {
    const ctx = { h, R, hc, hs, hrel, P, k, Lk };
    if (Lk.behindHead) Lk.behindHead(this, c, ctx);
    const skin = Lk.faceSkin || Lk.skin;
    const ball = this.ell(h.x, h.y, R, R);
    this.fillCel(c, ball, skin, { w: R * 2, band: .2, ink: false });
    c.save(); c.clip(ball);
    // feature projector: longitude phi (0 = front), latitude th (+ up) -> screen, with visibility
    const he = hrel - .3 * Math.sin(hrel); ctx.he = he; const pr = (phi, th) => { const a = phi + he; return { x: h.x + R * Math.sin(a) * Math.cos(th), y: h.y - R * Math.sin(th), v: Math.cos(a) * Math.cos(th), f: Math.cos(a) }; };
    ctx.pr = pr;
    if (Lk.facePaint) Lk.facePaint(this, c, ctx);
    this.face(c, ctx);
    c.restore();
    c.lineWidth = this.ow; c.strokeStyle = INK; c.stroke(ball);
    this.hair(c, ctx);
    if (Lk.onHead) Lk.onHead(this, c, ctx);
  }
  hair(c, ctx) { const { h, R, hrel, Lk, pr } = ctx; const H = Lk.hair; if (!H) return;
    const lat = phi => { const front = Math.pow(Math.cos(phi / 2), 2); let th = mix(-(H.nape ?? .3), H.fringe ?? .25, Math.pow(front, 1.1)); if (H.part && Math.abs(phi) < .3) th += (1 - Math.abs(phi) / .3) * H.part; return th; };
    // visible longitudes from left limb to right limb
    const pts = []; const N = 60; const a0 = -Math.PI / 2 - ctx.he, a1 = Math.PI / 2 - ctx.he;
    for (let i = 0; i <= N; i++) { const phi = a0 + (a1 - a0) * i / N; let th = lat(((phi + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
      const teeth = H.teeth ?? 8, amp = (H.amp ?? .14) * (H.backTeeth ? 1 : Math.pow(Math.cos(phi / 2), 2)); const ph = ((phi / (2 * Math.PI) * teeth) % 1 + 1) % 1; th -= amp * (1 - Math.abs(ph * 2 - 1) - .5);
      pts.push(pr(phi, th)); }
    const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y));
    // arc over the top from right limb back to left limb (slightly proud of the ball)
    const e = pts[pts.length - 1], s = pts[0]; const ang = q => Math.atan2(q.y - h.y, q.x - h.x); const Rh = R * (H.puff ?? 1.06);
    p.arc(h.x, h.y, Rh, ang(e), ang(s), true); p.closePath();
    // spiky tufts outside the silhouette
    if (H.tufts) for (const [phi, th, len, w] of H.tufts) { const q = pr(phi, th); if (q.v < -.25 || q.v > .45) continue; const dx = q.x - h.x, dy = q.y - h.y, L = Math.hypot(dx, dy) || 1; const tx = h.x + dx / L * (R + len * R), ty = h.y + dy / L * (R + len * R); const nx = -dy / L * w * R, ny = dx / L * w * R;
      p.moveTo(q.x - dx / L * R * .1 + nx, q.y - dy / L * R * .1 + ny); p.lineTo(tx, ty); p.lineTo(q.x - dx / L * R * .1 - nx, q.y - dy / L * R * .1 - ny); p.closePath(); }
    this.fillCel(c, p, H.col, { w: R * 2, band: .22, pattern: cx => { cx.fillStyle = H.hi || 'rgba(255,255,255,.22)'; cx.beginPath(); cx.ellipse(h.x - R * .25, h.y - R * .72, R * .4, R * .09, -.25, 0, 7); cx.fill();
      cx.strokeStyle = H.strand || 'rgba(0,0,0,.3)'; cx.lineWidth = Math.max(1, R * .02); for (let i = -3; i <= 3; i++) { cx.beginPath(); cx.moveTo(h.x + i * R * .22, h.y - R * 1.05); cx.quadraticCurveTo(h.x + i * R * .2, h.y - R * .6, h.x + i * R * .24 - R * .05, h.y - R * .3); cx.stroke(); } } });
  }
  // ---------- face kit (sliding features) ----------
  face(c, ctx) {
    const { h, R, pr, P, Lk } = ctx; const f = Lk.face || {};
    const E = typeof P.expr === 'string' ? (EXPR[P.expr] || EXPR.neutral) : (P.expr || EXPR.neutral);
    const blink = P.blink && !['happy', 'squeeze', 'closed'].includes(E.eyes);
    const eyes = blink ? 'closed' : (f.anime !== false && ['dot', 'big'].includes(E.eyes) ? 'anime' : E.eyes);
    const sp = f.eyeSp ?? .36, ey = -(f.eyeY ?? .18), my = -(f.mouthY ?? .5), eS = (f.eyeS ?? 1) * R;
    c.lineCap = 'round'; c.lineJoin = 'round';
    // hair shade band under the fringe is drawn by the hair overlapping; add soft cheek blush
    if (E.blush) for (const s of [-1, 1]) { const q = pr(s * (sp + .12), ey - .2); if (q.v > .05) { c.fillStyle = `rgba(255,110,130,${.5 * E.blush})`; c.beginPath(); c.ellipse(q.x, q.y, R * .13 * q.f, R * .07, 0, 0, 7); c.fill(); } }
    if (f.scar) { const q = pr(sp + .04, ey - .3); if (q.v > .1) { c.strokeStyle = '#a02a22'; c.lineWidth = Math.max(1, R * .025); c.beginPath(); c.moveTo(q.x - R * .1 * q.f, q.y); c.lineTo(q.x + R * .1 * q.f, q.y - R * .01); for (const d of [-.06, 0, .06]) { c.moveTo(q.x + d * R * q.f, q.y - R * .04); c.lineTo(q.x + d * R * q.f, q.y + R * .045); } c.stroke(); } }
    if (f.nose) f.nose(this, c, ctx);
    const iris = f.iris || '#1c1630';
    for (const s of [-1, 1]) {
      const q = pr(s * sp, ey); if (q.v < .08) continue; const fx = cl(q.f, .25, 1);
      c.save(); c.translate(q.x, q.y); c.scale(fx, 1);
      const w = .1 * eS, hh = .14 * eS;
      if (eyes === 'anime' || eyes === 'cry') { const ew = .125 * eS, eh = .15 * eS; const ir = f.iris || '#2a1a14';
        const al = new Path2D(); al.moveTo(-ew * s, eh * .1); al.bezierCurveTo(-ew * .7 * s, -eh * 1.15, ew * .75 * s, -eh * 1.2, ew * 1.05 * s, -eh * .25); al.bezierCurveTo(ew * .9 * s, eh * 1.0, -ew * .6 * s, eh * 1.05, -ew * s, eh * .1); al.closePath();
        c.fillStyle = '#fbf8f4'; c.fill(al); c.save(); c.clip(al);
        const g = c.createLinearGradient(0, -eh, 0, eh); g.addColorStop(0, '#000'); g.addColorStop(.35, ir); g.addColorStop(1, f.iris2 || ir); c.fillStyle = g; c.beginPath(); c.ellipse(ew * .05 * s, eh * .12, ew * .68, eh * .95, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(0,0,0,.85)'; c.beginPath(); c.ellipse(ew * .05 * s, eh * .1, ew * .3, eh * .42, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(40,20,60,.35)'; c.fillRect(-ew * 2, -eh * 2, ew * 4, eh * 1.45);
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-ew * .25 * s, -eh * .25, ew * .2, eh * .2, 0, 0, 7); c.fill(); c.beginPath(); c.arc(ew * .3 * s, eh * .45, ew * .09, 0, 7); c.fill();
        if (eyes === 'cry') { c.fillStyle = 'rgba(140,200,255,.65)'; c.fillRect(-ew * 2, eh * .25, ew * 4, eh * 2); }
        c.restore();
        // upper lash: thick lid with an outer flick; thin lower lid
        c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = R * .055; c.beginPath(); c.moveTo(-ew * 1.05 * s, eh * .05); c.bezierCurveTo(-ew * .7 * s, -eh * 1.15, ew * .75 * s, -eh * 1.2, ew * 1.05 * s, -eh * .25); c.lineTo(ew * 1.35 * s, -eh * .55); c.stroke();
        c.lineWidth = R * .02; c.beginPath(); c.moveTo(-ew * .3 * s, eh * 1.0); c.quadraticCurveTo(ew * .4 * s, eh * 1.0, ew * .85 * s, eh * .55); c.stroke(); }
      else if (eyes === 'dot') { c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, w * .62, hh * .74, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-w * .2, -hh * .32, w * .22, 0, 7); c.fill(); if (f.lash) { c.strokeStyle = INK; c.lineWidth = R * .03; c.beginPath(); c.moveTo(s * w * .1, -hh * .72); c.lineTo(s * w * 1.0, -hh * 1.0); c.stroke(); } }
      else if (['big', 'cry', 'shock', 'glow'].includes(eyes)) { const bw = w * 1.4, bh = hh * 1.3;
        c.fillStyle = eyes === 'glow' ? '#ffe4e4' : '#fff'; c.beginPath(); c.ellipse(0, 0, bw, bh, 0, 0, 7); c.fill();
        const ir = eyes === 'shock' ? .3 : .74; c.fillStyle = eyes === 'glow' ? '#ff2a2a' : iris; c.beginPath(); c.ellipse(0, bh * .08, bw * ir, bh * ir * .95, 0, 0, 7); c.fill();
        if (eyes !== 'shock') { c.fillStyle = eyes === 'glow' ? '#ffd6d6' : INK; c.beginPath(); c.ellipse(0, bh * .1, bw * .33, bh * .38, 0, 0, 7); c.fill(); }
        c.fillStyle = '#fff'; c.beginPath(); c.arc(-bw * .3, -bh * .32, bw * .27, 0, 7); c.fill(); c.beginPath(); c.arc(bw * .25, bh * .3, bw * .1, 0, 7); c.fill();
        if (eyes === 'cry') { c.fillStyle = 'rgba(140,200,255,.6)'; c.beginPath(); c.ellipse(0, bh * .5, bw * .95, bh * .48, 0, 0, Math.PI); c.fill(); }
        c.strokeStyle = INK; c.lineWidth = R * .045; c.beginPath(); c.ellipse(0, 0, bw, bh, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.lineWidth = R * .02; c.beginPath(); c.ellipse(0, 0, bw, bh, 0, 0, 7); c.stroke(); }
      else if (eyes === 'happy') { c.strokeStyle = INK; c.lineWidth = R * .05; c.beginPath(); c.arc(0, hh * .3, w * .85, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
      else if (eyes === 'closed') { c.strokeStyle = INK; c.lineWidth = R * .045; c.beginPath(); c.arc(0, -hh * .25, w * .8, Math.PI * .15, Math.PI * .85); c.stroke(); }
      else if (eyes === 'half') { c.fillStyle = INK; c.beginPath(); c.ellipse(0, hh * .12, w * .62, hh * .46, 0, 0, Math.PI); c.fill(); c.strokeStyle = INK; c.lineWidth = R * .04; c.beginPath(); c.moveTo(-w * .95, 0); c.lineTo(w * .95, 0); c.stroke(); }
      else if (eyes === 'squeeze') { c.strokeStyle = INK; c.lineWidth = R * .05; c.beginPath(); c.moveTo(-w * .85 * s, -hh * .6); c.lineTo(w * .75 * s, 0); c.lineTo(-w * .85 * s, hh * .6); c.stroke(); }
      c.restore();
      // brows
      if (E.brows && E.brows !== 'none') { const by = ey + (['big', 'cry', 'shock', 'anime'].includes(eyes) ? .27 : .21) * (f.eyeS ?? 1); const qi = pr(s * (sp - .09), by), qo = pr(s * (sp + .11), by);
        if (qi.v > .05 && qo.v > -.1) { const t = { flat: [0, 0], soft: [-.01, .01], up: [-.04, -.04], worried: [-.07, .03], angry: [.06, -.03] }[E.brows] || [0, 0];
          c.strokeStyle = f.brow || INK; c.lineWidth = R * .055; c.beginPath(); c.moveTo(qi.x, qi.y + t[0] * R * 1.6); c.lineTo(qo.x, qo.y + t[1] * R * 1.6); c.stroke(); } }
    }
    // mouth (centre longitude 0)
    const m = E.mouth, q = pr(0, my); if (q.v > 0) { const mw = R * (f.mouthW ?? 1) * cl(q.f, .3, 1); const cx = q.x, cy = q.y;
      c.strokeStyle = INK; c.lineWidth = R * .04; c.fillStyle = '#5a1020';
      const open = (w2, h2) => { c.beginPath(); c.moveTo(cx - w2, cy - h2 * .3); c.quadraticCurveTo(cx, cy - h2 * .55, cx + w2, cy - h2 * .3); c.quadraticCurveTo(cx + w2 * .9, cy + h2 * 1.1, cx, cy + h2); c.quadraticCurveTo(cx - w2 * .9, cy + h2 * 1.1, cx - w2, cy - h2 * .3); c.fill(); c.save(); c.clip(); c.fillStyle = '#ea6670'; c.beginPath(); c.ellipse(cx, cy + h2 * .95, w2 * .6, h2 * .5, 0, 0, 7); c.fill(); c.restore(); c.stroke(); };
      if (m === 'line') { c.beginPath(); c.moveTo(cx - .08 * mw, cy); c.lineTo(cx + .08 * mw, cy); c.stroke(); }
      else if (m === 'smile') { c.beginPath(); c.arc(cx, cy - .08 * mw, .1 * mw, Math.PI * .2, Math.PI * .8); c.stroke(); }
      else if (m === 'frown') { c.beginPath(); c.arc(cx, cy + .08 * mw, .08 * mw, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
      else if (m === 'open_smile') { c.beginPath(); c.moveTo(cx - .13 * mw, cy - .02 * mw); c.quadraticCurveTo(cx, cy + .24 * mw, cx + .13 * mw, cy - .02 * mw); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = '#ea6670'; c.beginPath(); c.ellipse(cx, cy + .12 * mw, .08 * mw, .06 * mw, 0, 0, 7); c.fill(); c.restore(); c.stroke(); }
      else if (m === 'grin') { c.beginPath(); c.moveTo(cx - .16 * mw, cy - .03 * mw); c.quadraticCurveTo(cx, cy + .22 * mw, cx + .16 * mw, cy - .03 * mw); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.lineWidth = R * .018; c.beginPath(); c.moveTo(cx - .13 * mw, cy + .035 * mw); c.quadraticCurveTo(cx, cy + .08 * mw, cx + .13 * mw, cy + .035 * mw); c.stroke(); }
      else if (m === 'teeth') { const w2 = .14 * mw, h2 = .06 * mw; c.fillStyle = '#fff'; c.beginPath(); c.rect(cx - w2, cy - h2, w2 * 2, h2 * 2); c.fill(); c.stroke(); c.lineWidth = R * .016; c.beginPath(); c.moveTo(cx - w2, cy); c.lineTo(cx + w2, cy); for (let i = -3; i <= 3; i++) { c.moveTo(cx + i * w2 / 4, cy - h2); c.lineTo(cx + i * w2 / 4, cy + h2); } c.stroke(); }
      else if (m === 'open') open(.13 * mw, .14 * mw); else if (m === 'wail') open(.15 * mw, .12 * mw);
      else if (m === 'o') { c.beginPath(); c.ellipse(cx, cy, .05 * mw, .065 * mw, 0, 0, 7); c.fill(); c.stroke(); }
      else if (m === 'smirk') { c.beginPath(); c.moveTo(cx - .11 * mw, cy); c.quadraticCurveTo(cx + .02 * mw, cy + .06 * mw, cx + .13 * mw, cy - .06 * mw); c.stroke(); }
      else if (m === 'wobble') { c.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8; c.lineTo(cx - .11 * mw + u * .22 * mw, cy + Math.sin(u * 12.6) * .018 * mw); } c.stroke(); }
    }
    if (E.tears) { c.fillStyle = 'rgba(130,195,255,.92)'; c.strokeStyle = '#3a6ac0'; c.lineWidth = R * .015; for (const s of [-1, 1]) { const a = pr(s * sp, ey - .12); if (a.v < .1) continue; c.beginPath(); c.moveTo(a.x - R * .035, a.y); c.quadraticCurveTo(a.x - R * .05, a.y + R * .35, a.x - R * .02, a.y + R * .7); c.lineTo(a.x + R * .05, a.y + R * .7); c.quadraticCurveTo(a.x + R * .06, a.y + R * .3, a.x + R * .035, a.y); c.fill(); c.stroke(); } }
    if (E.lines) { c.strokeStyle = 'rgba(40,30,90,.6)'; c.lineWidth = R * .02; for (let i = -2; i <= 2; i++) { const a = pr(i * .1, .62), b = pr(i * .1, .4); if (a.v < .1) continue; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } }
    if (E.shade) { const g = c.createLinearGradient(0, h.y - R, 0, h.y); g.addColorStop(0, 'rgba(40,20,70,.7)'); g.addColorStop(1, 'rgba(40,20,70,0)'); c.fillStyle = g; c.fillRect(h.x - R, h.y - R, R * 2, R); }
    // sweat drop sits outside the face (drawn later, unclipped)
    this._sweat = E.sweat ? 1 : 0;
  }
}
