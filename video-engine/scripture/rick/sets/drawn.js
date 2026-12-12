// Hand-drawn worlds: every layer is a painted canvas (flat colour, one hard shadow tone, navy ink line) on a flat card.
// Cards sit at different depths so camera moves give parallax, but nothing is lit or shaded by 3D: it reads as a drawing.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = '#1b1836';
function rng(seed) { let s = (Math.imul(seed + 1, 2654435761) ^ 0x9e3779b9) >>> 0; for (let i = 0; i < 4; i++) s = (s * 1664525 + 1013904223) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } return t; }
function card(c, w, h, o = {}) { const m = new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: o.alphaTest ?? .5, toneMapped: false, depthWrite: true, fog: false });
  const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const mesh = new THREE.Mesh(g, m); return mesh; }
function ink(x, w) { x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; }

// ---------- pine tree with snow on each tier ----------
function pine(seed, o = {}) { const R = rng(seed); const W = 512, H = 1024; const c = canvas(W, H); const x = c.getContext('2d');
  const lw = o.lw ?? 7, dark = o.dark || '#1f5a5c', mid = o.mid || '#2f8273', light = o.light || '#4ca889', snow = o.snow || '#f4f8ff', snowSh = o.snowSh || '#b7c6ea';
  // trunk
  x.fillStyle = '#6a4630'; ink(x, lw); x.beginPath(); x.rect(W / 2 - 22, H * .78, 44, H * .2); x.fill(); x.stroke(); x.fillStyle = '#4c3020'; x.fillRect(W / 2 + 4, H * .78 + 4, 14, H * .2 - 8);
  const tiers = 5; for (let i = 0; i < tiers; i++) { const u = i / tiers; const top = H * (.04 + u * .16), bot = H * (.3 + u * .12), hw = W * (.16 + u * .085) * (.9 + R() * .2);
    const p = new Path2D(); p.moveTo(W / 2, top); const n = 7; p.lineTo(W / 2 + hw, bot);
    for (let j = n; j >= 0; j--) { const xx = W / 2 - hw + (hw * 2) * j / n; p.lineTo(xx + hw / n, bot + (j % 2 ? 0 : -16) + R() * 8); p.lineTo(xx, bot - 22 - R() * 10); }
    p.closePath(); x.fillStyle = dark; x.fill(p);
    x.save(); x.clip(p); x.fillStyle = mid; x.beginPath(); x.moveTo(W / 2, top); x.lineTo(W / 2 - hw * 1.2, bot + 30); x.lineTo(W / 2 + hw * .15, bot + 30); x.closePath(); x.fill();
    x.fillStyle = light; x.beginPath(); x.moveTo(W / 2, top); x.lineTo(W / 2 - hw * .9, bot - 10); x.lineTo(W / 2 - hw * .55, bot - 10); x.closePath(); x.fill(); x.restore();
    ink(x, lw); x.stroke(p);
    // snow cap on the tier: wavy blanket over its upper part
    const sb = top + (bot - top) * (.45 + R() * .12); const s = new Path2D(); s.moveTo(W / 2, top - 4); s.lineTo(W / 2 + hw * (sb - top) / (bot - top) * 1.05, sb);
    const m = 6; for (let j = m; j >= 0; j--) { const xx = W / 2 - hw * (sb - top) / (bot - top) * 1.05 + (hw * (sb - top) / (bot - top) * 2.1) * j / m; s.quadraticCurveTo(xx + 12, sb + 22 + R() * 10, xx, sb + (j % 2 ? 4 : -2)); }
    s.closePath(); x.fillStyle = snow; x.fill(s); x.save(); x.clip(s); x.fillStyle = snowSh; x.beginPath(); x.moveTo(W / 2 + 6, top); x.lineTo(W / 2 + hw * 1.2, sb + 30); x.lineTo(W / 2 + 6, sb + 30); x.closePath(); x.fill(); x.restore(); ink(x, lw * .8); x.stroke(s); }
  return c; }

// ---------- Drum's drum-shaped mountains ----------
function mountains(o = {}) { const W = 4096, H = 1024; const c = canvas(W, H); const x = c.getContext('2d'); const R = rng(7);
  const list = o.list || [[.5, .2, .1, true], [.2, .38, .07], [.78, .34, .08], [.08, .55, .05], [.93, .5, .06], [.36, .5, .05], [.64, .48, .055]];
  list.sort((a, b) => b[1] - a[1]);
  for (const [cx, top, hw, castle] of list) { const X = cx * W, T = top * H, w = hw * W; const far = top > .4;
    const body = far ? '#8fa3d4' : '#7b8fc8', sh = far ? '#7488c0' : '#5f70ad', hi = far ? '#a9badf' : '#9aaee0';
    const p = new Path2D(); p.moveTo(X - w, H); p.lineTo(X - w * .92, T + 30); p.quadraticCurveTo(X, T - 25, X + w * .92, T + 30); p.lineTo(X + w, H); p.closePath();
    x.fillStyle = body; x.fill(p); x.save(); x.clip(p); x.fillStyle = sh; x.fillRect(X + w * .2, 0, w, H); x.fillStyle = hi; x.fillRect(X - w, 0, w * .32, H);
    // vertical rock ribs
    x.strokeStyle = 'rgba(40,40,90,.35)'; x.lineWidth = 4; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(X + i * w * .2 + R() * 10, T + 60 + R() * 40); x.lineTo(X + i * w * .21, H); x.stroke(); }
    // snow top
    const s = new Path2D(); s.moveTo(X - w * .95, T + 32); s.quadraticCurveTo(X, T - 28, X + w * .95, T + 32); for (let i = 8; i >= 0; i--) { const xx = X - w * .95 + w * 1.9 * i / 8; s.quadraticCurveTo(xx + w * .1, T + 70 + R() * 40, xx, T + 40 + (i % 2) * 25); }
    x.fillStyle = '#f2f6ff'; x.fill(s); x.fillStyle = '#c6d2f0'; x.save(); x.clip(s); x.fillRect(X + w * .25, 0, w, H); x.restore(); ink(x, far ? 4 : 6); x.stroke(s);
    x.restore(); ink(x, far ? 4 : 6); x.stroke(p);
    if (castle) { const cy = T - 8; x.fillStyle = '#d9dcef'; ink(x, 5); const tw = w * .18; for (const [dx, hh, ww] of [[0, 120, 1], [-tw * 1.4, 70, .7], [tw * 1.4, 80, .7]]) { x.beginPath(); x.rect(X + dx - tw * ww / 2, cy - hh, tw * ww, hh + 10); x.fill(); x.stroke(); x.fillStyle = '#5f70ad'; x.beginPath(); x.moveTo(X + dx - tw * ww * .62, cy - hh); x.lineTo(X + dx, cy - hh - 50 * ww); x.lineTo(X + dx + tw * ww * .62, cy - hh); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#d9dcef'; } }
  }
  return c; }

// ---------- sky with painted clouds ----------
function sky(o = {}) { const W = 1024, H = 2048; const c = canvas(W, H); const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); (o.stops || [[0, '#4f8fdc'], [.5, '#8fbcec'], [.85, '#cfe0f6'], [1, '#e6eefa']]).forEach(([u, col]) => g.addColorStop(u, col)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const R = rng(3); for (let i = 0; i < 9; i++) { const cx = R() * W, cy = H * (.12 + R() * .4), s = 60 + R() * 90; x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); for (let j = 0; j < 5; j++) x.arc(cx + (j - 2) * s * .6, cy - Math.sin(j / 4 * Math.PI) * s * .35, s * (.45 + Math.sin(j / 4 * Math.PI) * .25), 0, 7); x.fill(); x.fillStyle = 'rgba(170,190,235,.55)'; x.fillRect(cx - s * 1.6, cy + s * .05, s * 3.2, s * .4); }
  return c; }

// ---------- snow ground ----------
function snowGround(seed = 11) { const W = 2048; const c = canvas(W, W); const x = c.getContext('2d'); const R = rng(seed);
  x.fillStyle = '#eef3fc'; x.fillRect(0, 0, W, W);
  // cel shadow drifts (hard-edged)
  for (let i = 0; i < 26; i++) { const cx = R() * W, cy = R() * W, rx = 80 + R() * 220, ry = rx * (.25 + R() * .2); x.fillStyle = '#d3ddf3'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.fillStyle = '#eef3fc'; x.beginPath(); x.ellipse(cx - rx * .08, cy - ry * .35, rx * .92, ry * .85, 0, 0, 7); x.fill(); }
  // small rocks + twigs + grass tufts
  for (let i = 0; i < 40; i++) { const cx = R() * W, cy = R() * W, r = 8 + R() * 16; x.fillStyle = '#8a8fb0'; ink(x, 3); x.beginPath(); x.ellipse(cx, cy, r * 1.3, r, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#f4f8ff'; x.beginPath(); x.ellipse(cx - r * .2, cy - r * .5, r * .9, r * .35, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 60; i++) { const cx = R() * W, cy = R() * W; x.strokeStyle = '#3d6f62'; x.lineWidth = 3; for (let j = -2; j <= 2; j++) { x.beginPath(); x.moveTo(cx + j * 4, cy); x.lineTo(cx + j * 7, cy - 14 - R() * 10); x.stroke(); } }
  return c; }

// ---------- the drawn Drum forest ----------
export function drawnForest(renderer, o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe8eefa);
  const add = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const skyM = card(sky(), 600, 200, { alphaTest: 0 }); add(skyM, 0, -80, -260);
  const mt = card(mountains(), 200, 50, { alphaTest: .1 }); add(mt, 0, -14, -170);
  // far tree band (bluish, thin ink)
  const R = rng(21);
  const farT = [0, 1, 2].map(i => pine(100 + i, { dark: '#5f84a6', mid: '#7298b8', light: '#88acc8', snowSh: '#c9d5f0', lw: 9 }));
  for (let i = 0; i < 60; i++) { const s = 5 + R() * 3; add(card(farT[i % 3], s * .5, s), -70 + i * 2.4 + R() * 1.5, 0, -42 - R() * 6); }
  const midT = [0, 1, 2, 3].map(i => pine(200 + i, { dark: '#2c6466', mid: '#3d8a7c', light: '#5bb093' }));
  for (let i = 0; i < 34; i++) { const s = 3.6 + R() * 2.4; add(card(midT[i % 4], s * .5, s), -36 + i * 2.2 + R() * 1.2, 0, -16 - R() * 10); }
  const nearT = [0, 1, 2].map(i => pine(300 + i));
  for (const [x, z, s] of o.near || [[-3.2, -5, 4.2], [3.4, -6.5, 4.6], [-6, -8, 4.8], [6.4, -4.2, 4.4], [-1.2, -9.5, 4.0], [1.6, -12, 4.4]]) add(card(nearT[Math.abs(Math.round(x * 3)) % 3], s * .5, s), x, 0, z);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ map: tex(snowGround(), 10), toneMapped: false })); gr.rotation.x = -Math.PI / 2; scene.add(gr);
  // falling snow as drawn flakes (screen overlay)
  const flakes = Array.from({ length: 140 }, (_, i) => { const r = rng(900 + i); return [r(), r(), .6 + r() * 1.6, r()]; });
  const overlay2d = (O, t) => { const W = O.canvas.width, H = O.canvas.height; for (const [a, b, s, p] of flakes) { const y = ((b + t * .05 * s) % 1) * H, xx = ((a + Math.sin(t * .8 + p * 9) * .01) % 1) * W; O.fillStyle = '#ffffff'; O.strokeStyle = 'rgba(60,70,140,.5)'; O.lineWidth = 1.5; O.beginPath(); O.arc(xx, y, 2.5 * s, 0, 7); O.fill(); O.stroke(); } };
  const charLight = () => ({ dir: V(-.6, .7, .4).normalize(), amb: [.62, .68, .95], sun: [1, .98, .95], rim: [0, 0, 0] });
  return { scene, drawn: true, noWarm: true, noInk: true, bloom: 0, exposure: 1, aperture: .0002, grade: { vig: .18, grain: .015, sat: 1.05 }, charLight, overlay2d };
}
