// Pure 2D Luffy, drawn with canvas paths: flat colour, one crescent shadow per shape, thick ink, light halo.
// Turning (yaw) is a 2D puppet trick: parts slide around an imaginary cylinder and swap draw order; nothing is 3D-rendered.
// drawLuffy(g, {x, y, s, yaw (-1.4..1.4 rad, + = turns to viewer's left), expr, arms:{L,R}, t})
const INK = '#17121f', SKIN = '#f6c9a0', SKIN_S = '#dc9c7e', RED = '#d8262a', RED_S = '#9c1626', BLUE = '#2f62c8', BLUE_S = '#1f3f94',
  YEL = '#f4c43a', YEL_S = '#cf8e1e', HAIR = '#1b1626', WHITE = '#f6f1e8', WHITE_S = '#bdb5cb', STRAW = '#f0bd3e', STRAW_S = '#c8892a', BAND = '#d6262a';
const LW = 7;   // ink width at s=1 (1080-wide frame)

// fill a path flat, add a crescent of shadow on the lower-right (light from upper-left), then ink it
function part(g, path, fill, shade, o = {}) {
  const p = path instanceof Path2D ? path : new Path2D(path);
  g.fillStyle = fill; g.fill(p);
  if (shade) { g.save(); g.clip(p); g.fillStyle = shade; g.fill(p); g.translate(-(o.sx ?? 10), -(o.sy ?? 6)); g.fillStyle = fill; g.fill(p); g.restore(); }
  if (o.ink !== false) { g.lineWidth = o.lw || LW; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
  return p;
}
const P = () => new Path2D();
function rr(x, y, w, h, r) { const p = P(); p.roundRect(x, y, w, h, r); return p; }
function ell(x, y, rx, ry, rot = 0) { const p = P(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; }
function poly(pts, close = true) { const p = P(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (close) p.closePath(); return p; }
// noodle limb: ink, then shade, then skin offset toward the light
function noodle(g, pts, w, col, sh) {
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else pts.slice(1).forEach(q => g.lineTo(q[0], q[1])); };
  g.lineCap = g.lineJoin = 'round';
  path(); g.strokeStyle = INK; g.lineWidth = w + LW * 2; g.stroke();
  path(); g.strokeStyle = sh; g.lineWidth = w; g.stroke();
  g.save(); g.translate(-w * .14, -w * .05); path(); g.strokeStyle = col; g.lineWidth = w * .62; g.stroke(); g.restore();
}
const cyl = (R, phi, yaw) => ({ x: R * Math.sin(phi - yaw), z: Math.cos(phi - yaw) });   // position + facing on an imaginary cylinder

// ---------------- the face ----------------
function eye(g, x, y, w, h, side, sq, expr) {   // side: -1 his right (viewer left), +1; sq: horizontal foreshortening 0..1
  g.save(); g.translate(x, y); g.scale(Math.max(.25, sq), 1);
  if (expr === 'happy') { g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w, 6); g.quadraticCurveTo(0, -h * 1.4, w, 6); g.stroke(); g.restore(); return; }
  const tIn = -h * .5, tOut = -h * .95, ang = expr === 'shock' ? 0 : 1;
  const top = (u) => (u < 0 ? (side < 0 ? tOut : tIn) : (side < 0 ? tIn : tOut));
  const eyeP = P(); eyeP.moveTo(-w, ang ? top(-1) : -h); eyeP.lineTo(w, ang ? top(1) : -h);
  eyeP.bezierCurveTo(w * 1.02, h * .55, w * .55, h, 0, h); eyeP.bezierCurveTo(-w * .55, h, -w * 1.02, h * .55, -w, ang ? top(-1) : -h); eyeP.closePath();
  if (expr === 'shock') { g.fillStyle = '#fbf8f2'; g.fill(eyeP); g.fillStyle = '#14101c'; g.beginPath(); g.ellipse(0, h * .1, w * .32, h * .36, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(eyeP); g.restore(); return; }
  g.fillStyle = '#14101c'; g.fill(eyeP);
  g.save(); g.clip(eyeP); const gr = g.createRadialGradient(0, h * .5, 2, 0, h * .5, w * .9); gr.addColorStop(0, '#5a5e98'); gr.addColorStop(1, 'rgba(40,40,80,0)'); g.fillStyle = gr; g.fillRect(-w, -h, w * 2, h * 2); g.restore();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-side * w * .38, -h * .18, w * .3, w * .3, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(side * w * .3, h * .5, w * .14, w * .14, 0, 0, 7); g.fill();
  // heavy lash with an outer flick, short lower lash
  g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath();
  const ox = side * w, ix = -side * w; g.moveTo(ix - side * 3, top(-side) + 2); g.lineTo(ox + side * 6, top(side) - 1); g.lineTo(ox + side * 15, top(side) - 9); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(side * w * .2, h * 1.12); g.quadraticCurveTo(side * w * .8, h * 1.05, side * w * 1.08, h * .72); g.stroke();
  g.restore();
}
function brow(g, x, y, w, side, sq, lift) {
  g.save(); g.translate(x, y); g.scale(Math.max(.25, sq), 1); g.fillStyle = INK; g.beginPath();
  g.moveTo(-side * w * .95, 6 - lift); g.lineTo(side * w * 1.15, -12 - lift * .4); g.lineTo(side * w * 1.25, -5 - lift * .4); g.lineTo(-side * w * .95, 14 - lift); g.closePath(); g.fill(); g.restore();
}
function face(g, H, yaw, expr) {   // H: head frame {cx, cy, R}
  const ey = H.cy + 8, ew = 19, eh = 23;
  // blush
  [-1, 1].forEach(sd => { const c = cyl(H.R, sd * .78, yaw); if (c.z < .15) return; g.fillStyle = 'rgba(240,112,112,.32)'; g.beginPath(); g.ellipse(H.cx + c.x, H.cy + 40, 22 * c.z, 10, 0, 0, 7); g.fill(); });
  [-1, 1].forEach(sd => { const c = cyl(H.R, sd * .4, yaw); if (c.z < .2) return; eye(g, H.cx + c.x, ey, ew, eh, sd, c.z, expr); if (expr !== 'happy') brow(g, H.cx + c.x, ey - 42, ew, sd, c.z, expr === 'shock' ? 14 : 0); });
  // scar under his left eye (viewer's right)
  { const c = cyl(H.R, .58, yaw); if (c.z > .2) { g.save(); g.translate(H.cx + c.x, H.cy + 46); g.scale(c.z, 1); g.strokeStyle = '#b8242a'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-15, 2); g.quadraticCurveTo(0, -4, 15, 1); g.stroke(); [-6, 6].forEach(k => { g.beginPath(); g.moveTo(k - 2, -6); g.lineTo(k + 2, 6); g.stroke(); }); g.restore(); } }
  // mouth
  { const c = cyl(H.R, 0, yaw); if (c.z > 0) { g.save(); g.translate(H.cx + c.x, H.cy + 62); g.scale(Math.max(.4, c.z), 1); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 5;
    if (expr === 'happy') { g.beginPath(); g.moveTo(-18, -4); g.quadraticCurveTo(0, 14, 18, -4); g.stroke(); }
    else if (expr === 'shock' || expr === 'shout') { g.fillStyle = '#3a1016'; g.beginPath(); g.ellipse(0, 6, 13, 16, 0, 0, 7); g.fill(); g.stroke(); }
    else { g.beginPath(); g.moveTo(-12, 3); g.quadraticCurveTo(0, -4, 12, 3); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-4, 11); g.lineTo(4, 11); g.stroke(); }
    g.restore(); } }
}

// ---------------- head, hair, hat ----------------
function headPath(cx, cy, w, h, yaw) {   // fat dumpling: flat-ish top, cheeks bulging low; turned: the back side rounds off
  const L = -w / 2, Rr = w / 2, top = cy - h * .55, bot = cy + h * .45, k = Math.sin(yaw) * .12 * w;
  const p = P(); p.moveTo(cx - w * .36, top);
  p.bezierCurveTo(cx + L * .98, top, cx + L, top + h * .1, cx + L, top + h * .3);
  p.bezierCurveTo(cx + L, top + h * .55, cx + L * 1.08 - Math.max(0, k), top + h * .7, cx + L * 1.02, bot - h * .14);
  p.bezierCurveTo(cx + L * .92, bot + h * .02, cx - w * .2, bot + h * .04, cx, bot + h * .04);
  p.bezierCurveTo(cx + w * .2, bot + h * .04, cx + Rr * .92, bot + h * .02, cx + Rr * 1.02, bot - h * .14);
  p.bezierCurveTo(cx + Rr * 1.08 - Math.min(0, k), top + h * .7, cx + Rr, top + h * .55, cx + Rr, top + h * .3);
  p.bezierCurveTo(cx + Rr, top + h * .1, cx + Rr * .98, top, cx + w * .36, top); p.closePath(); return p;
}
function hairBack(g, cx, cy, w, h, yaw) {   // the mass behind the head; bulges out on the back side when turned, spikes at the sides
  const b = Math.sin(yaw) * w * .32, top = cy - h * .56, pts = [];
  const sideSpikes = (sd) => { const x0 = cx + sd * w * .5 + (sd * b > 0 ? b : b * .35);
    return [[x0, top + h * .12], [x0 + sd * 34, top + h * .2], [x0 + sd * 4, top + h * .3], [x0 + sd * 40, top + h * .38], [x0 + sd * 2, top + h * .45], [x0 + sd * 30, top + h * .56], [x0 - sd * 6, top + h * .58]]; };
  pts.push([cx - w * .45 + Math.min(0, b), top - 6], [cx + w * .45 + Math.max(0, b), top - 6]);
  pts.push(...sideSpikes(1)); pts.push([cx, top + h * .4]); pts.push(...sideSpikes(-1).reverse());
  part(g, poly(pts), HAIR, null, {});
}
function bangs(g, H, yaw) {   // jagged fringe hanging from under the brim, wrapping round the forehead cylinder
  const n = 9, top = H.cy - H.h * .56, pts = [];
  for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), phi = (u - .5) * 2.6, c = cyl(H.R * 1.02, phi, yaw); if (c.z < -.05) continue;
    const tip = i % 2 === 1, y = tip ? top + H.h * (.4 + (i % 4 === 1 ? .05 : 0) + (Math.abs(phi) > 1 ? .16 : 0)) : top + H.h * .27; pts.push([H.cx + c.x, y]); }
  if (pts.length < 2) return;
  const p = P(); p.moveTo(pts[0][0], top - 4); pts.forEach(q => p.lineTo(q[0], q[1])); p.lineTo(pts[pts.length - 1][0], top - 4); p.closePath();
  part(g, p, HAIR, null, { lw: 6 });
}
function hairSide(g, H, headP, yaw) {   // hair covering the side/back of the skull: shows as a sliver from the front, half the head from the side
  g.save(); g.clip(headP); const top = H.cy - H.h * .6;
  [-1, 1].forEach(sd => { const xb = H.cx + H.R * Math.sin(sd * 1.15 - yaw); const far = H.cx + sd * H.R * 2.5; if ((far - xb) * sd < 0) return;
    const pts = [[xb, top]]; const n = 6; for (let i = 0; i <= n; i++) { const u = i / n, x = xb + (far - xb) * u * .5; pts.push([x - sd * 4, top + H.h * (i % 2 ? .62 : .48) + u * 10]); }
    pts.push([far, top + H.h * .6], [far, top]); part(g, poly(pts), HAIR, null, { lw: 6 }); });
  g.restore();
}
function hat(g, cx, cy, s, yaw) {   // brim seen a little from above, domed crown, red band
  const bw = 168, bh = 36, cw = 96, ch = 84;
  const brim = ell(cx, cy, bw, bh, 0); part(g, brim, STRAW, STRAW_S, { sx: -6, sy: -8 });
  // straw strokes on the brim
  g.save(); g.clip(brim); g.strokeStyle = 'rgba(160,100,20,.45)'; g.lineWidth = 2.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(cx, cy, bw * (.62 + k * .12), bh * (.62 + k * .12), 0, .15, Math.PI - .15); g.stroke(); } g.restore();
  const crown = P(); crown.moveTo(cx - cw, cy - 4); crown.bezierCurveTo(cx - cw * 1.02, cy - ch * .7, cx - cw * .78, cy - ch, cx, cy - ch * 1.02); crown.bezierCurveTo(cx + cw * .78, cy - ch, cx + cw * 1.02, cy - ch * .7, cx + cw, cy - 4);
  crown.bezierCurveTo(cx + cw * .7, cy + 14, cx - cw * .7, cy + 14, cx - cw, cy - 4); crown.closePath();
  part(g, crown, STRAW, STRAW_S, { sx: 26, sy: 4 });
  g.save(); g.clip(crown); g.strokeStyle = 'rgba(160,100,20,.4)'; g.lineWidth = 2.5; [-.5, 0, .5].forEach(k => { g.beginPath(); g.moveTo(cx + k * cw * 1.3, cy - ch * .2); g.quadraticCurveTo(cx + k * cw * .9, cy - ch * .8, cx + k * cw * .2, cy - ch); g.stroke(); }); g.restore();
  const band = P(); band.moveTo(cx - cw * 1.01, cy - 30); band.bezierCurveTo(cx - cw * .7, cy - 14, cx + cw * .7, cy - 14, cx + cw * 1.01, cy - 30); band.lineTo(cx + cw, cy - 4); band.bezierCurveTo(cx + cw * .7, cy + 14, cx - cw * .7, cy + 14, cx - cw, cy - 4); band.closePath();
  part(g, band, BAND, RED_S, { sx: 26, sy: 0, lw: 6 });
}

// ---------------- body ----------------
function vest(g, cx, top, bot, w, yaw) {
  const k = Math.sin(yaw), wt = w, wb = w * .94;
  const body = poly([[cx - wt / 2, top + 14], [cx - wt / 2 + 18, top], [cx + wt / 2 - 18, top], [cx + wt / 2, top + 14], [cx + wb / 2, bot], [cx - wb / 2, bot]]);
  part(g, body, RED, RED_S, { sx: w * .2, sy: 0 });
  // the open V of bare chest, sliding toward the front as he turns
  const c = cyl(w * .5, 0, yaw), vx = cx + c.x, vw = 40 * Math.max(.2, c.z), vb = 14 * Math.max(.2, c.z);
  if (c.z > .1) { const v = poly([[vx - vw, top], [vx + vw, top], [vx + vb, bot - 2], [vx - vb, bot - 2]]);
    g.save(); g.clip(body); part(g, v, SKIN, SKIN_S, { sx: 12, sy: 0, lw: 6 });
    g.save(); g.clip(v); g.translate(vx, top); g.scale(Math.max(.3, c.z), 1);
    g.strokeStyle = '#d65e54'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, 16); g.lineTo(22, 70); g.moveTo(22, 16); g.lineTo(-22, 70); g.stroke();
    g.strokeStyle = 'rgba(40,24,36,.85)'; g.lineWidth = 3.5; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 3, 92); g.quadraticCurveTo(sd * 18, 102, sd * 36, 86); g.stroke(); }); g.beginPath(); g.moveTo(0, 100); g.lineTo(0, 124); g.stroke();
    g.restore(); g.restore();
    // buttons on his right panel
    g.save(); g.clip(body); if (c.z > .35) [.25, .5, .75].forEach(u => { const y = top + (bot - top) * u, x = vx - vw + (vw - vb) * u - 14 * Math.max(.3, c.z); g.fillStyle = YEL; g.beginPath(); g.ellipse(x, y, 5.5 * Math.max(.4, c.z), 5.5, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); }); g.restore(); }
  return body;
}
function flap(g, x, y, sd, yaw, scale) {   // flat shoulder flap of the vest, sticking out and down
  g.save(); g.translate(x, y); g.rotate(sd * .42); g.scale(scale, 1);
  part(g, rr(-36, -22, 72, 46, 7), RED, RED_S, { sx: 10, sy: -6 }); g.restore();
}
function sash(g, cx, y, w, yaw) {
  const p = P(); p.moveTo(cx - w / 2, y - 14); p.quadraticCurveTo(cx, y - 8, cx + w / 2, y - 14); p.lineTo(cx + w / 2, y + 12); p.quadraticCurveTo(cx, y + 18, cx - w / 2, y + 12); p.closePath();
  part(g, p, YEL, YEL_S, { sx: w * .18, sy: 0, lw: 6 });
  const c = cyl(w * .5, -.55, yaw); if (c.z < 0) return; const kx = cx + c.x;
  part(g, poly([[kx - 4, y + 6], [kx - 18, y + 58], [kx - 6, y + 60], [kx + 4, y + 10]]), YEL, YEL_S, { sx: 4, sy: 0, lw: 5 });
  part(g, poly([[kx + 2, y + 6], [kx + 12, y + 52], [kx + 22, y + 48], [kx + 10, y + 6]]), YEL, YEL_S, { sx: 4, sy: 0, lw: 5 });
  part(g, ell(kx, y + 2, 14 * Math.max(.5, c.z), 12), YEL, YEL_S, { sx: 5, sy: 3, lw: 5 });
}
function leg(g, x, ground, hipY, yaw, near) {
  const fx = -Math.sin(yaw) * 14;
  noodle(g, [[x, hipY + 120], [x, ground - 14]], 12, SKIN, SKIN_S);
  part(g, ell(x + fx, ground - 8, 22 + Math.abs(Math.sin(yaw)) * 6, 11), WHITE, WHITE_S, { sx: 5, sy: 3, lw: 6 });
  // short leg tube + rolled cuff
  part(g, poly([[x - 36, hipY], [x + 36, hipY], [x + 40, hipY + 108], [x - 40, hipY + 108]]), BLUE, BLUE_S, { sx: 16, sy: 0 });
  const cuff = rr(x - 42, hipY + 100, 84, 26, 10); part(g, cuff, WHITE, WHITE_S, { sx: 12, sy: 0, lw: 6 });
  g.save(); g.clip(cuff); g.strokeStyle = 'rgba(50,40,64,.75)'; g.lineWidth = 3; [-24, 0, 24].forEach(d => { g.beginPath(); g.moveTo(x + d, hipY + 102); g.lineTo(x + d + 3, hipY + 124); g.stroke(); }); g.restore();
}
function arm(g, sx, sy, sd, yaw, pose) {
  const out = Math.cos(yaw) * 26 + 10, fx = sx + sd * out, fy = sy + 162;
  const a = pose || [[sx + sd * (out + 16), sy + 70], [fx, fy]];
  noodle(g, [[sx, sy], a[0], a[1]], 24, SKIN, SKIN_S);
  part(g, ell(a[1][0], a[1][1] + 6, 22, 22), SKIN, SKIN_S, { sx: 7, sy: 5 });
  g.strokeStyle = 'rgba(60,30,30,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(a[1][0] - 9, a[1][1] + 2); g.quadraticCurveTo(a[1][0], a[1][1] + 8, a[1][0] + 9, a[1][1] + 2); g.stroke();
}

// ---------------- the whole figure (drawn to an offscreen layer, then halo + grain) ----------------
const _layers = new WeakMap();
export function drawLuffy(G, o = {}) {
  const W = G.canvas.width, H0 = G.canvas.height; let L = _layers.get(G); if (!L) { const c = document.createElement('canvas'); c.width = W; c.height = H0; L = c.getContext('2d'); _layers.set(G, L); }
  const g = L; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H0);
  const yaw = o.yaw || 0, expr = o.expr || 'neutral', s = o.s || 1;
  g.translate(o.x ?? W / 2, o.y ?? H0 * .9); g.scale(s, s);
  const cz = Math.cos(yaw), sn = Math.sin(yaw);
  const torsoW = 120 + 50 * Math.abs(cz), hipY = -265, top = -490, bot = -292;
  // legs: far leg first
  const legs = [-1, 1].map(sd => ({ sd, ...cyl(36, sd * Math.PI / 2, yaw) })).sort((a, b) => a.z - b.z);
  // crotch block behind the legs
  part(g, rr(-74 * (.6 + .4 * Math.abs(cz)), hipY - 30, 148 * (.6 + .4 * Math.abs(cz)), 60, 14), BLUE, BLUE_S, { sx: 20, sy: 0 });
  legs.forEach(l => leg(g, l.x, 0, hipY, yaw, l.z > 0));
  // arms + flaps behind the torso when on the far side
  const sh = [-1, 1].map(sd => ({ sd, ...cyl(torsoW * .5 + 4, sd * 1.45, yaw) }));
  sh.filter(a => a.z < 0).forEach(a => { arm(g, a.x, top + 26, a.sd, yaw); flap(g, a.x + a.sd * 6, top + 8, a.sd, yaw, .55 + .45 * Math.abs(a.z)); });
  vest(g, 0, top, bot, torsoW, yaw);
  sash(g, 0, bot - 8, torsoW + 10, yaw);
  sh.filter(a => a.z >= 0).forEach(a => { arm(g, a.x, top + 26, a.sd, yaw); flap(g, a.x + a.sd * 6, top + 8, a.sd, yaw, .55 + .45 * Math.abs(a.z)); });
  // head
  const hw = 196 + 36 * Math.abs(cz), hh = 206, Hd = { cx: 0, cy: -588, R: hw * .5, h: hh };
  hairBack(g, Hd.cx, Hd.cy, hw, hh, yaw);
  const headP = part(g, headPath(Hd.cx, Hd.cy, hw, hh, yaw), SKIN, SKIN_S, { sx: 30 + 20 * sn, sy: 14 });
  face(g, Hd, yaw, expr);
  hairSide(g, Hd, headP, yaw); g.lineWidth = LW; g.strokeStyle = INK; g.stroke(headP);
  bangs(g, Hd, yaw);
  hat(g, sn * -6, Hd.cy - hh * .5, 1, yaw);
  // composite: light halo around the silhouette, then the figure, then a little paper grain on it
  G.save(); G.setTransform(1, 0, 0, 1, 0, 0);
  const hal = o.halo ?? 8; if (hal) { if (!L.tint) { const c = document.createElement('canvas'); c.width = W; c.height = H0; L.tint = c.getContext('2d'); }
    const T = L.tint; T.setTransform(1, 0, 0, 1, 0, 0); T.globalCompositeOperation = 'source-over'; T.clearRect(0, 0, W, H0); T.drawImage(L.canvas, 0, 0); T.globalCompositeOperation = 'source-in'; T.fillStyle = 'rgba(252,246,234,.9)'; T.fillRect(0, 0, W, H0);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; G.drawImage(T.canvas, Math.cos(a) * hal * s, Math.sin(a) * hal * s); } }
  G.drawImage(L.canvas, 0, 0); G.restore();
}
