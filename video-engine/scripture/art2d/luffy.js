// LUFFY (2D vector puppet), matched to the approved turnaround sheet:
//  ~3 heads tall, oversized head with double-curved puffy cheeks, chunky asymmetric bangs, solid black oval dot eyes, single-line mouth;
//  bean torso (open red vest, double trim lines, gold buttons, double-striped yellow sash with a knot), short sleeve tabs,
//  long noodle arms to mid-thigh with C-shaped mitten hands, long blue shorts with puffy rolled cuffs, thin column legs, flat sandals.
//  Linework: a HEAVY outline around the whole silhouette (sticker-cutout weight) + thin interior lines. One soft shadow tone, subtle highlights.
//  Turning is a 2D puppet trick: parts slide around an imaginary cylinder and swap draw order. Nothing here is 3D.
const INK = '#141018', TL = 3.2;
const C = {
  skin: '#f7dcc2', skinS: '#e8b597', red: '#d63a2a', redS: '#a52620', redL: '#e85a48', blue: '#2d5bb8', blueS: '#1e3f8a', yel: '#efc24e', yelS: '#c8932c',
  straw: '#e9ba50', strawS: '#c08a2e', strawL: '#f7d987', band: '#e04a30', bandS: '#b03222', hair: '#16121b', hairL: '#3a3446', white: '#f6f2ec', whiteS: '#c8c2cc',
  sandal: '#e9d2a2', sandalS: '#c6a672', scar: '#b5432e', blush: 'rgba(242,140,128,.42)', chest: '#f3c9ae', chestS: '#e3a98e', xscar: '#ef9a86',
};
const cyl = (R, phi, yaw) => ({ x: R * Math.sin(phi - yaw), z: Math.cos(phi - yaw) });
const P = () => new Path2D();
const ell = (x, y, rx, ry, r = 0) => { const p = P(); p.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, Math.PI * 2); return p; };
const rr = (x, y, w, h, r) => { const p = P(); p.roundRect(x, y, w, h, r); return p; };
const poly = (pts) => { const p = P(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; };

// flat fill + one SOFT shadow tone on the side away from the light (upper-left), optional highlight, thin interior line
function fill(g, p, base, shade, o = {}) {
  g.fillStyle = base; g.fill(p);
  if (shade) { g.save(); g.clip(p); g.fillStyle = shade; g.fill(p); g.filter = `blur(${o.blur ?? 2.5}px)`; g.translate(-(o.sx ?? 12), -(o.sy ?? 4)); g.fillStyle = base; g.fill(p); g.restore(); }
  if (o.hi) { g.save(); g.clip(p); g.filter = 'blur(3px)'; g.fillStyle = o.hi; g.globalAlpha = .55; g.translate(o.hx ?? 8, o.hy ?? 6); g.beginPath(); g.ellipse(...o.hiE, 0, 0, 7); g.fill(); g.restore(); }
  if (o.line !== false) { g.lineWidth = o.lw || TL; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
}
function line(g, pts, w = TL, col = INK, quad = false) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (quad) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else pts.slice(1).forEach(q => g.lineTo(q[0], q[1]));
  g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.stroke();
}
// noodle limb with thin edges and a soft shade down one side
function noodle(g, a, c, b, w, col, sh) {
  const path = () => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); };
  g.lineCap = 'round'; path(); g.strokeStyle = INK; g.lineWidth = w + TL * 2; g.stroke();
  path(); g.strokeStyle = sh; g.lineWidth = w; g.stroke();
  g.save(); g.translate(-w * .16, 0); path(); g.strokeStyle = col; g.lineWidth = w * .66; g.stroke(); g.restore();
}

// ---------------- pieces ----------------
function sandal(g, x, y, yaw) {
  const k = Math.abs(Math.sin(yaw)), fx = -Math.sin(yaw) * 12;
  fill(g, ell(x + fx, y - 5, 25 + k * 10, 8), C.sandal, C.sandalS, { sx: 6, sy: 2 });
  line(g, [[x + fx - 12 - k * 6, y - 9], [x + fx, y - 15], [x + fx + 12 - k * 2, y - 9]], 3, '#8a6a3a', true);
}
function legPiece(g, x, hipY, yaw) {   // column leg + sandal (drawn before the shorts)
  const p = rr(x - 9, hipY + 140, 18, -hipY - 150, 8); fill(g, p, C.skin, C.skinS, { sx: 6, sy: 0 });
  sandal(g, x, 0, yaw);
}
function shortsPiece(g, x, hipY, w, yaw) {
  const p = P(); p.moveTo(x - w / 2, hipY); p.lineTo(x + w / 2, hipY); p.lineTo(x + w / 2 + 2, hipY + 152); p.lineTo(x - w / 2 - 2, hipY + 152); p.closePath();
  fill(g, p, C.blue, C.blueS, { sx: w * .22, sy: 0 });
  line(g, [[x + w * .1, hipY + 30], [x + w * .05, hipY + 120]], 2, 'rgba(20,30,60,.35)');
  // puffy rolled cuff: a row of soft rolls
  const n = 3; for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5, cx = x + u * (w + 14); fill(g, ell(cx, hipY + 158, (w + 14) / n * .6, 19), C.white, C.whiteS, { sx: 5, sy: 4, blur: 1.5 }); }
}
function torsoPiece(g, top, bot, w, yaw) {
  const k = Math.cos(yaw);
  const p = P(); const L = -w / 2, R = w / 2;
  p.moveTo(L + 26, top); p.lineTo(R - 26, top); p.quadraticCurveTo(R, top, R, top + 30);
  p.lineTo(R + 2, bot - 70); p.bezierCurveTo(R + 2, bot - 10, R - 40, bot, 0, bot); p.bezierCurveTo(L + 40, bot, L - 2, bot - 10, L - 2, bot - 70);
  p.lineTo(L, top + 30); p.quadraticCurveTo(L, top, L + 26, top); p.closePath();
  fill(g, p, C.red, C.redS, { sx: w * .2, sy: 0, hi: C.redL, hiE: [L + w * .22, top + 60, w * .1, 50] });
  g.save(); g.clip(p);
  // open front of the vest: bare chest panel sliding with the turn, double trim lines, X scar, buttons
  const c = cyl(w / 2, 0, yaw); const vw = 34 * Math.max(.15, c.z), vx = c.x;
  if (c.z > .05) {
    const v = P(); v.moveTo(vx - vw, top - 4); v.lineTo(vx + vw, top - 4); v.lineTo(vx + vw * .92, bot); v.lineTo(vx - vw * .92, bot); v.closePath();
    fill(g, v, C.chest, C.chestS, { sx: 10, sy: 0, line: false });
    g.save(); g.clip(v); g.translate(vx, top); g.scale(Math.max(.2, c.z), 1);
    line(g, [[-26, 26], [26, 104]], 6, C.xscar); line(g, [[26, 26], [-26, 104]], 6, C.xscar);
    g.globalAlpha = .35; for (let i = 0; i < 4; i++) { line(g, [[-30, 40 + i * 20], [30, 40 + i * 20]], 1.5, '#b06a58'); } line(g, [[0, 30], [0, 120]], 1.5, '#b06a58'); g.globalAlpha = 1;
    g.restore();
    [-1, 1].forEach(sd => { const ex = vx + sd * vw; line(g, [[ex, top - 4], [ex + sd * -vw * .08, bot]], TL); line(g, [[ex + sd * 13 * Math.max(.3, c.z), top - 4], [ex + sd * 12 * Math.max(.3, c.z), bot]], 2.2); });
    if (c.z > .3) [.18, .36, .54].forEach(u => { const y = top + (bot - top) * u, x = vx - vw - 30 * c.z; fill(g, ell(x, y, 9 * c.z, 9), C.yel, C.yelS, { sx: 3, sy: 2, blur: 1, lw: 2.4 }); });
  }
  // sash: two stripes and a knot with short tails
  const sy = bot - 82; const sp = P(); sp.rect(-w, sy, w * 2, 30); fill(g, sp, C.yel, C.yelS, { sx: w * .2, sy: 0, line: false });
  line(g, [[-w, sy], [w, sy]], TL); line(g, [[-w, sy + 30], [w, sy + 30]], TL); line(g, [[-w, sy + 15], [w, sy + 15]], 2, 'rgba(120,80,20,.7)');
  g.restore();
  if (c.z > .15) { const kx = vx; fill(g, poly([[kx - 3, sy + 18], [kx - 14, sy + 52], [kx - 6, sy + 54], [kx + 2, sy + 22]]), C.yel, C.yelS, { sx: 3, sy: 0, lw: 2.4 });
    fill(g, poly([[kx + 1, sy + 18], [kx + 10, sy + 50], [kx + 17, sy + 47], [kx + 7, sy + 18]]), C.yel, C.yelS, { sx: 3, sy: 0, lw: 2.4 });
    fill(g, ell(kx, sy + 15, 10 * Math.max(.5, c.z), 9), C.yel, C.yelS, { sx: 3, sy: 2, blur: 1, lw: 2.4 }); }
  g.lineWidth = TL; g.strokeStyle = INK; g.stroke(p);
  return p;
}
function sleeve(g, x, y, sd, yaw, sq) {
  g.save(); g.translate(x, y); g.rotate(sd * .1); g.scale(sq, 1);
  fill(g, rr(-28, -36, 56, 70, 10), C.red, C.redS, { sx: 10, sy: 0 }); line(g, [[-24, 22], [24, 22]], 2, 'rgba(60,10,10,.45)'); g.restore();
}
function hand(g, x, y, sd, yaw) {   // C-shaped mitten: the palm curls toward the body
  const f = Math.cos(yaw) > 0 ? -sd : sd;
  g.save(); g.translate(x, y); g.scale(1.3, 1.3);
  const p = P(); p.moveTo(f * 4, -20); p.bezierCurveTo(-f * 26, -22, -f * 28, 22, f * 0, 24); p.bezierCurveTo(f * 14, 24, f * 20, 14, f * 18, 6);
  p.bezierCurveTo(f * 16, 2, f * 8, 4, f * 6, 10); p.bezierCurveTo(f * 2, 12, -f * 8, 6, -f * 6, -2); p.bezierCurveTo(-f * 4, -10, f * 8, -10, f * 4, -20); p.closePath();
  fill(g, p, C.skin, C.skinS, { sx: 5, sy: 3, blur: 1.5 }); g.restore();
}
function armPiece(g, sx, sy, sd, yaw, pose) {
  const out = 30 + 26 * Math.abs(Math.cos(yaw)); const hx = sx + sd * out * (pose?.out ?? 1), hy = sy + (pose?.down ?? 236);
  noodle(g, [sx, sy], [sx + sd * out * .45, sy + 120], [hx, hy - 16], 19, C.skin, C.skinS);
  hand(g, hx, hy, sd, yaw);
}
// ---------- head ----------
function headPieces(g, H, yaw, expr) {
  const k = Math.abs(Math.cos(yaw)), W = 180 + 26 * k, top = H.top, chin = H.chin;
  const core = P(); core.roundRect(H.cx - W / 2, top, W, chin - top, [46, 46, 76, 76]);
  const cheeks = [-1, 1].map(sd => ({ sd, ...cyl(108, sd * .95, yaw) })).filter(c => c.z > -.2).map(c => ({ ...c, p: ell(H.cx + c.x, chin - 58, 40, 40) }));
  // union of the face and the two cheek puffs, filled as one shape, soft shade lower-right
  const u = P(); u.addPath(core); cheeks.forEach(c => u.addPath(c.p));
  g.fillStyle = C.skin; cheeks.forEach(c => g.fill(c.p)); g.fill(core);
  g.save(); g.beginPath(); cheeks.forEach(c => g.fill(c.p)); g.restore();
  g.save(); g.clip(core); g.filter = 'blur(6px)'; g.fillStyle = C.skinS; g.globalAlpha = .7; g.beginPath(); g.ellipse(H.cx + W * .46 - Math.sin(yaw) * 30, (top + chin) / 2 + 20, W * .16, (chin - top) * .55, 0, 0, 7); g.fill(); g.restore();
  cheeks.forEach(c => { g.save(); g.clip(c.p); g.filter = 'blur(5px)'; g.fillStyle = C.skinS; g.globalAlpha = .55; g.beginPath(); g.ellipse(H.cx + c.x + 20, chin - 34, 30, 20, 0, 0, 7); g.fill();
    g.globalAlpha = 1; g.fillStyle = C.blush; g.beginPath(); g.ellipse(H.cx + c.x - c.sd * 2, chin - 62, 24 * Math.max(.4, c.z), 14, 0, 0, 7); g.fill(); g.restore(); });
  // the thin inner curve where each cheek puff meets the jaw
  cheeks.forEach(c => { if (c.z < .25) return; const x = H.cx + c.x; g.beginPath(); g.arc(x, chin - 58, 40, c.sd > 0 ? Math.PI * .55 : Math.PI * .1, c.sd > 0 ? Math.PI * .9 : Math.PI * .45); g.lineWidth = TL; g.strokeStyle = INK; g.stroke(); });
  // features: dot eyes under the bangs, single-line mouth, stitched scar
  const ey = top + (chin - top) * .5;
  [-1, 1].forEach(sd => { const c = cyl(100, sd * .5, yaw); if (c.z < .15) return; const ex = H.cx + c.x;
    if (expr === 'happy' || expr === 'laugh') { line(g, [[ex - 11 * c.z, ey + 4], [ex, ey - 9], [ex + 11 * c.z, ey + 4]], 4.5, INK, true); return; }
    if (expr === 'angry') { fill(g, ell(ex, ey + 2, 8 * c.z, 10), INK, null, { line: false }); line(g, [[ex - sd * 13 * c.z, ey - 22], [ex + sd * 13 * c.z, ey - 13]], 4.5); return; }
    if (expr === 'shock') { fill(g, ell(ex, ey, 9 * c.z, 13), '#fff', null, { lw: 3 }); fill(g, ell(ex, ey, 3.5 * c.z, 4.5), INK, null, { line: false }); return; }
    fill(g, ell(ex, ey, 9 * c.z, 13), INK, null, { line: false });
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(ex - 3 * c.z, ey - 6, 2.4 * c.z, 2.8, 0, 0, 7); g.fill(); });
  { const c = cyl(100, .72, yaw); if (c.z > .15) { const x = H.cx + c.x, y = ey + 26; g.save(); g.translate(x, y); g.scale(c.z, 1); line(g, [[-14, 3], [0, -3], [14, 1]], 3.2, C.scar, true); line(g, [[-5, -7], [-3, 7]], 2.6, C.scar); line(g, [[5, -7], [7, 7]], 2.6, C.scar); g.restore(); } }
  { const c = cyl(100, 0, yaw); if (c.z > .05) { const x = H.cx + c.x, y = ey + 44; g.save(); g.translate(x, y); g.scale(Math.max(.35, c.z), 1);
    if (expr === 'frown' || expr === 'angry') line(g, [[-14, 5], [0, -2], [14, 5]], 4, INK, true);
    else if (expr === 'neutral') line(g, [[-12, 0], [12, 0]], 4);
    else if (expr === 'laugh' || expr === 'shock') { const m = P(); m.moveTo(-18, -4); m.quadraticCurveTo(0, -8, 18, -4); m.quadraticCurveTo(14, 26, 0, 26); m.quadraticCurveTo(-14, 26, -18, -4); fill(g, m, '#4a1a20', null, { lw: 3.5 }); }
    else line(g, [[-20, -5], [0, 9], [20, -5]], 4, INK, true);
    g.restore(); } }
}
function hairBack(g, H, yaw) {   // behind the head: chunky spikes sticking out at the sides above the cheeks
  const sn = Math.sin(yaw), top = H.top - 10, pts = [];
  const side = sd => { const b = sd * sn > 0 ? 1 + Math.abs(sn) * .5 : 1 - Math.abs(sn) * .45, x0 = H.cx + sd * 100 * b; return [[x0 - sd * 10, top + 8], [x0 + sd * 26, top + 22], [x0 + sd * 2, top + 34], [x0 + sd * 34, top + 52], [x0 + sd * 4, top + 62], [x0 + sd * 22, top + 82], [x0 - sd * 6, top + 84]]; };
  pts.push(...side(-1).reverse()); pts.push(...side(1)); pts.push([H.cx + 60, top + 90], [H.cx - 60, top + 90]);
  // reorder into a closed outline: left side top->bottom reversed... build as two lobes instead
  [-1, 1].forEach(sd => { if (sd * sn < 0 && Math.abs(sn) > .75) return; const s = side(sd); const p = poly([[H.cx, top], ...s, [H.cx, top + 84]]); fill(g, p, C.hair, null, { lw: 2.5 }); });
}
function bangs(g, H, yaw) {   // chunky asymmetric fringe hanging from under the brim
  const top = H.top - 6, T = [[-1.25, 50], [-1.0, 30], [-.8, 58], [-.55, 34], [-.3, 64], [-.05, 40], [.18, 70], [.4, 38], [.62, 60], [.85, 30], [1.05, 52], [1.28, 26]];
  const pts = []; T.forEach(([phi, d], i) => { const c = cyl(104, phi, yaw); if (c.z < -.1) return; pts.push([H.cx + c.x, top + (i % 2 ? d * .45 : d) + 6]); });
  if (pts.length < 2) return; const p = P(); p.moveTo(pts[0][0] - 4, top); pts.forEach(q => p.lineTo(q[0], q[1])); p.lineTo(pts[pts.length - 1][0] + 4, top); p.closePath();
  fill(g, p, C.hair, null, { lw: 2.5 });
  g.save(); g.clip(p); line(g, [[pts[2][0], top + 6], [pts[3][0] - 4, top + 24]], 2.5, C.hairL); line(g, [[pts[6]?.[0] ?? H.cx, top + 6], [(pts[6]?.[0] ?? H.cx) + 6, top + 26]], 2.5, C.hairL); g.restore();
}
function hairSide(g, H, headClip, yaw) {   // turned: the back of the skull is hair, with a jagged edge toward the face
  const sn = Math.sin(yaw); if (Math.abs(sn) < .25) return; const sd = sn > 0 ? 1 : -1;
  const xb = H.cx + 100 * Math.sin(sd * 1.05 - yaw), far = H.cx + sd * 220, top = H.top - 10;
  g.save(); g.clip(headClip);
  const pts = [[xb, top]]; for (let i = 0; i <= 6; i++) { const u = i / 6, x = xb + (far - xb) * u * .45; pts.push([x - sd * 8, top + (i % 2 ? 96 : 70) + u * 20]); } pts.push([far, top + 120], [far, top]);
  fill(g, poly(pts), C.hair, null, { lw: 2.5 }); g.restore();
  // spikes sticking out of the back of the head
  const bx = H.cx + sd * (96 + 8 * Math.abs(sn));
  fill(g, poly([[bx - sd * 10, top + 30], [bx + sd * 40, top + 44], [bx + sd * 4, top + 56], [bx + sd * 36, top + 78], [bx - sd * 6, top + 84]]), C.hair, null, { lw: 2.5 });
}
function hat(g, cx, by, yaw) {
  const rx = 188, ry = 30;
  // crown spikes of hair peeking above the hat (behind it)
  fill(g, poly([[cx - 40, by - 70], [cx - 30, by - 112], [cx - 14, by - 80], [cx + 2, by - 118], [cx + 14, by - 84], [cx + 34, by - 108], [cx + 40, by - 70]]), C.hair, null, { lw: 2.5 });
  const brim = ell(cx, by, rx, ry); fill(g, brim, C.straw, C.strawS, { sx: 0, sy: -10, blur: 3 });
  g.save(); g.clip(brim); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(cx, by, rx * (.6 + i * .11), ry * (.6 + i * .11), 0, .05, Math.PI - .05); g.lineWidth = 1.6; g.strokeStyle = 'rgba(150,96,24,.55)'; g.stroke(); }
  g.beginPath(); g.ellipse(cx, by - 4, rx * .92, ry * .7, 0, Math.PI + .2, Math.PI * 2 - .2); g.lineWidth = 4; g.strokeStyle = 'rgba(255,240,190,.5)'; g.stroke(); g.restore();
  // flat-topped boater crown
  const w = 92, h = 78, top = by - h;
  const cr = P(); cr.moveTo(cx - w, by - 2); cr.lineTo(cx - w + 4, top + 20); cr.quadraticCurveTo(cx - w + 6, top, cx - w + 30, top); cr.lineTo(cx + w - 30, top); cr.quadraticCurveTo(cx + w - 6, top, cx + w - 4, top + 20); cr.lineTo(cx + w, by - 2);
  cr.bezierCurveTo(cx + w * .6, by + 16, cx - w * .6, by + 16, cx - w, by - 2); cr.closePath();
  fill(g, cr, C.straw, C.strawS, { sx: 30, sy: 0, hi: C.strawL, hiE: [cx - 30, top + 12, 50, 10] });
  g.save(); g.clip(cr); for (let i = 0; i < 5; i++) line(g, [[cx - w, top + 14 + i * 9], [cx + w, top + 14 + i * 9]], 1.4, 'rgba(150,96,24,.45)');
  const bd = P(); bd.moveTo(cx - w, by - 38); bd.bezierCurveTo(cx - w * .6, by - 22, cx + w * .6, by - 22, cx + w, by - 38); bd.lineTo(cx + w, by - 14); bd.bezierCurveTo(cx + w * .6, by + 2, cx - w * .6, by + 2, cx - w, by - 14); bd.closePath();
  fill(g, bd, C.band, C.bandS, { sx: 30, sy: 0 }); g.restore();
  g.lineWidth = TL; g.strokeStyle = INK; g.stroke(cr);
}

// ---------------- the figure ----------------
const layers = new WeakMap();
function layer(G, key) { let m = layers.get(G); if (!m) layers.set(G, m = {}); if (!m[key]) { const c = document.createElement('canvas'); c.width = G.canvas.width; c.height = G.canvas.height; m[key] = c.getContext('2d'); } return m[key]; }
export function drawLuffy(G, o = {}) {
  const g = layer(G, 'fig'), sil = layer(G, 'sil'), W = G.canvas.width, Hh = G.canvas.height;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, Hh);
  const yaw = o.yaw || 0, s = o.s || 1, expr = o.expr || 'smile';
  g.translate(o.x ?? W / 2, o.y ?? Hh * .92); g.scale(s, s);
  const k = Math.abs(Math.cos(yaw)), sn = Math.sin(yaw);
  const hipY = -332, tTop = -604, tBot = -318, tW = 150 + 52 * k;
  const H = { cx: -sn * 6, top: -752, chin: -588 };
  // far side first
  const legs = [-1, 1].map(sd => ({ sd, ...cyl(48, sd * Math.PI / 2, yaw) })).sort((a, b) => a.z - b.z);
  const arms = [-1, 1].map(sd => ({ sd, ...cyl(tW / 2 + 8, sd * 1.38, yaw) }));
  g.save(); g.translate(H.cx, H.chin); g.scale(1.1, 1.1); g.translate(-H.cx, -H.chin); hairBack(g, H, yaw); g.restore();
  arms.filter(a => a.z < 0).forEach(a => { armPiece(g, a.x, -548, a.sd, yaw, o.arms?.[a.sd < 0 ? 'R' : 'L']); sleeve(g, a.x + a.sd * 4, -566, a.sd, yaw, .5 + .5 * Math.abs(a.z)); });
  legs.forEach(l => legPiece(g, l.x, hipY, yaw));
  legs.forEach(l => shortsPiece(g, l.x, hipY, 70 + 18 * k, yaw));
  torsoPiece(g, tTop, tBot, tW, yaw);
  arms.filter(a => a.z >= 0).forEach(a => { armPiece(g, a.x, -548, a.sd, yaw, o.arms?.[a.sd < 0 ? 'R' : 'L']); sleeve(g, a.x + a.sd * 4, -566, a.sd, yaw, .5 + .5 * Math.abs(a.z)); });
  // head: cheeks + face, features, hair, hat
  g.save(); g.translate(H.cx, H.chin); g.scale(1.1, 1.1); g.translate(-H.cx, -H.chin);
  headPieces(g, H, yaw, expr);
  const hk = 180 + 26 * k, clip = P(); clip.roundRect(H.cx - hk / 2, H.top, hk, H.chin - H.top, [46, 46, 76, 76]);
  bangs(g, H, yaw); hairSide(g, H, clip, yaw);
  hat(g, H.cx - sn * 4, H.top + 6, yaw); g.restore();
  // composite: HEAVY silhouette outline (dilated alpha, black) under the figure; thin interior lines stay thin
  const ow = (o.outline ?? 7) * s;
  sil.setTransform(1, 0, 0, 1, 0, 0); sil.globalCompositeOperation = 'source-over'; sil.clearRect(0, 0, W, Hh); sil.drawImage(g.canvas, 0, 0);
  sil.globalCompositeOperation = 'source-in'; sil.fillStyle = INK; sil.fillRect(0, 0, W, Hh);
  G.save(); G.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; G.drawImage(sil.canvas, Math.cos(a) * ow, Math.sin(a) * ow); }
  G.drawImage(sil.canvas, 0, 0); G.drawImage(g.canvas, 0, 0); G.restore();
}
