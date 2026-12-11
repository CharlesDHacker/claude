// VFX pack v2 (from the anime-explainer reference): every caption beat gets a visual — name labels that slam in with a shockwave ring and sparkles,
// literal icons and stamped words that pop on the noun being said, 4-point twinkles, a hex scan for science, RGB glitch, lens flares, radial rays and colour washes.
// All screen-space on the overlay canvas O (1080 x 1920). Times are shot-relative (lt).
const cl = x => Math.max(0, Math.min(1, x)), eo = x => 1 - Math.pow(1 - x, 3), back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const rng = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
export function star4(O, x, y, r, a = 1, col = '#ffffff', rot = 0) { if (a <= 0 || r <= 0) return; O.save(); O.globalAlpha = a; O.translate(x, y); O.rotate(rot); O.fillStyle = col; O.shadowColor = col; O.shadowBlur = r * .8; O.beginPath();
  for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; O.quadraticCurveTo(Math.cos(an - Math.PI / 4) * r * .16, Math.sin(an - Math.PI / 4) * r * .16, Math.cos(an) * r, Math.sin(an) * r); O.quadraticCurveTo(Math.cos(an + Math.PI / 4) * r * .16, Math.sin(an + Math.PI / 4) * r * .16, Math.cos(an + Math.PI / 2) * r * 0, Math.sin(an + Math.PI / 2) * r * 0); }
  O.closePath(); O.fill(); O.restore(); }
function twinkle(O, x, y, s, age, col) { if (age < 0 || age > .7) return; const k = age < .18 ? age / .18 : 1 - (age - .18) / .52; star4(O, x, y, s * (.4 + .6 * k), k, col || '#ffffff', age * 2); star4(O, x, y, s * .45 * k, k, '#ffffff', -age * 3 + .785); }
const txt = (O, s, x, y, size, fill, stroke = '#120a08', font = "900 SIZEpx 'Inter Display', Inter") => { O.font = font.replace('SIZE', size); O.lineJoin = 'round'; O.lineWidth = size * .22; O.strokeStyle = stroke; O.strokeText(s, x, y); O.fillStyle = fill; O.fillText(s, x, y); };

// name label: [t0, TEXT, sub, x, y, col, t1]
function names(O, list, lt) { (list || []).forEach(([t0, text, sub, x = 540, y = 470, col = '#ffd23f', t1 = 99, sc = 1]) => { const a = lt - t0; if (a < 0 || lt > t1 + .25) return; const out = cl((t1 + .25 - lt) / .25), k = back(cl(a / .32)), r = rng(Math.round(t0 * 100) + 3);
  O.save(); O.globalAlpha = out; O.translate(x, y); O.scale(sc, sc);
  // shockwave rings
  [0, .08].forEach((d, i) => { const q = cl((a - d) / .5); if (q <= 0 || q >= 1) return; O.globalAlpha = out * (1 - q); O.lineWidth = 12 * (1 - q) + 3; O.strokeStyle = i ? col : '#ffffff'; O.beginPath(); O.ellipse(0, 0, 160 + 460 * eo(q), (160 + 460 * eo(q)) * .34, 0, 0, 7); O.stroke(); });
  // a held ring behind the name (like the reference's ellipse around the title)
  O.globalAlpha = out * cl(a / .3) * .9; O.lineWidth = 6; O.strokeStyle = col; O.beginPath(); O.ellipse(0, 6, 420 * k, 120 * k, -.06, 0, 7); O.stroke(); O.lineWidth = 2.5; O.strokeStyle = '#ffffff'; O.beginPath(); O.ellipse(0, 6, 440 * k, 132 * k, -.06, .3, 5.6); O.stroke();
  O.globalAlpha = out; O.textAlign = 'center'; O.textBaseline = 'middle'; O.save(); O.scale(.6 + .4 * k, .6 + .4 * k); O.rotate(-.04);
  let size = 104; O.font = `900 ${size}px 'Inter Display', Inter`; const w = O.measureText(text).width; if (w > 900) size *= 900 / w;
  O.shadowColor = 'rgba(0,0,0,.6)'; O.shadowBlur = 24; O.shadowOffsetY = 8; const gr = O.createLinearGradient(0, -size * .6, 0, size * .4); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.5, col); gr.addColorStop(1, col); txt(O, text, 0, 0, size, gr);
  O.shadowColor = 'transparent'; if (sub) txt(O, sub, 0, size * .82, 44, '#ffffff', '#120a08', "800 SIZEpx Nunito"); O.restore();
  for (let i = 0; i < 6; i++) twinkle(O, (r() - .5) * 860, (r() - .5) * 260, 26 + r() * 30, a - .1 - i * .07, i % 2 ? col : '#ffffff');
  O.restore(); }); }

// popped words (stamps, chalk words): [t0, TEXT, x, y, size, col, rot, style, t1]; style 'stamp' slams with a box, 'pop' bounces, 'chalk' writes on letter by letter
function words(O, list, lt) { (list || []).forEach(([t0, text, x, y, size = 110, col = '#ff4a36', rot = -.08, style = 'pop', t1 = 99]) => { const a = lt - t0; if (a < 0 || lt > t1 + .2) return; const out = cl((t1 + .2 - lt) / .2);
  O.save(); O.globalAlpha = out; O.translate(x, y); O.rotate(rot); O.textAlign = 'center'; O.textBaseline = 'middle';
  O.font = `900 ${size}px 'Inter Display', Inter`; const fit = Math.min(1, 1000 / (O.measureText(text).width + 100)); O.scale(fit, fit);
  if (style === 'stamp') { const k = cl(a / .14), sc = 2.4 - 1.4 * eo(k); O.scale(sc, sc); O.globalAlpha = out * cl(k * 2); O.font = `900 ${size}px 'Inter Display', Inter`; const w = O.measureText(text).width; O.lineWidth = 12; O.strokeStyle = col; O.strokeRect(-w / 2 - 30, -size * .66, w + 60, size * 1.3);
    O.lineWidth = 4; O.strokeRect(-w / 2 - 44, -size * .8, w + 88, size * 1.58); O.fillStyle = col; O.fillText(text, 0, 4); }
  else if (style === 'chalk') { const n = Math.floor(cl(a / Math.max(.3, text.length * .05)) * text.length); O.font = `700 ${size}px 'Comic Sans MS', Nunito`; O.fillStyle = col; O.shadowColor = 'rgba(255,255,255,.4)'; O.shadowBlur = 6; O.fillText(text.slice(0, n), 0, 0); }
  else { const k = back(cl(a / .3)); O.scale(k, k); txt(O, text, 0, 0, size, col); }
  O.restore(); }); }

// icons: [t0, kind, x, y, size, t1, col]
const ICON = {
  // a Devil Fruit: a round fruit covered in swirls, a curly stem (c = body colour)
  fruit(O, s, c) { const col = c || '#8a4ad8'; O.fillStyle = col; O.beginPath(); O.arc(0, s * .1, s * .78, 0, 7); O.fill(); O.stroke(); O.save(); O.beginPath(); O.arc(0, s * .1, s * .78, 0, 7); O.clip(); O.strokeStyle = 'rgba(30,10,50,.55)'; O.lineWidth = s * .07;
    for (let k = 0; k < 7; k++) { const x = -s * .6 + (k % 3) * s * .6 + (k > 2 ? s * .3 : 0), y = -s * .35 + Math.floor(k / 3) * s * .5; O.beginPath(); for (let a = 0; a < 9; a += .3) O.lineTo(x + Math.cos(a) * a * s * .022, y + Math.sin(a) * a * s * .022); O.stroke(); } O.restore();
    O.fillStyle = 'rgba(255,255,255,.4)'; O.beginPath(); O.ellipse(-s * .35, -s * .25, s * .14, s * .24, -.5, 0, 7); O.fill(); O.strokeStyle = '#120a08'; O.lineWidth = s * .1; O.beginPath(); O.moveTo(0, -s * .65); O.quadraticCurveTo(s * .1, -s * 1.0, s * .35, -s * .95); O.arc(s * .35, -s * .82, s * .13, -1.5, 3); O.stroke(); O.fillStyle = '#4ab04a'; O.beginPath(); O.ellipse(-s * .25, -s * .85, s * .25, s * .1, .4, 0, 7); O.fill(); O.lineWidth = s * .05; O.stroke(); },
  // a SMILE: a pink fruit with a swirl and a grin carved on it
  smileF(O, s) { ICON.fruit(O, s, '#f07ab0'); O.strokeStyle = '#120a08'; O.lineWidth = s * .09; O.beginPath(); O.arc(0, s * .15, s * .42, .3, Math.PI - .3); O.stroke(); O.fillStyle = '#120a08'; [-1, 1].forEach(d => { O.beginPath(); O.ellipse(d * s * .25, -s * .1, s * .07, s * .12, 0, 0, 7); O.fill(); }); },
  // a gold berry coin
  coin(O, s) { O.fillStyle = '#f2c43a'; O.beginPath(); O.arc(0, 0, s * .8, 0, 7); O.fill(); O.stroke(); O.strokeStyle = '#a8761a'; O.lineWidth = s * .08; O.beginPath(); O.arc(0, 0, s * .62, 0, 7); O.stroke();
    O.fillStyle = '#8a5a10'; O.font = `900 ${s * .95}px Inter`; O.textAlign = 'center'; O.textBaseline = 'middle'; O.fillText('B', 0, s * .05); O.fillRect(-s * .05, -s * .62, s * .1, s * 1.24); },
  // a crown
  crown(O, s) { O.fillStyle = '#f2c43a'; O.beginPath(); O.moveTo(-s * .8, s * .5); O.lineTo(-s * .85, -s * .4); O.lineTo(-s * .4, 0); O.lineTo(0, -s * .6); O.lineTo(s * .4, 0); O.lineTo(s * .85, -s * .4); O.lineTo(s * .8, s * .5); O.closePath(); O.fill(); O.stroke();
    O.fillStyle = '#e0262e'; [-.42, 0, .42].forEach(x => { O.beginPath(); O.arc(x * s, s * .28, s * .1, 0, 7); O.fill(); }); },
  brain(O, s, c) { O.fillStyle = c || '#f4a2bc'; O.beginPath(); O.ellipse(0, 0, s, s * .78, 0, 0, 7); O.fill(); O.stroke(); O.lineWidth = s * .07; O.strokeStyle = 'rgba(150,40,80,.8)'; O.beginPath(); O.moveTo(0, -s * .75); O.lineTo(0, s * .7); for (let i = -2; i <= 2; i++) { if (!i) continue; O.moveTo(i * s * .32, -s * .55); O.bezierCurveTo(i * s * .5, -s * .1, i * s * .1, 0, i * s * .4, s * .45); } O.stroke(); },
  apple(O, s) { O.fillStyle = '#e0262e'; O.beginPath(); O.arc(-s * .3, 0, s * .62, 0, 7); O.arc(s * .3, 0, s * .62, 0, 7); O.fill(); O.stroke(); O.fillStyle = '#4ab04a'; O.beginPath(); O.ellipse(s * .3, -s * .78, s * .32, s * .14, -.5, 0, 7); O.fill(); O.stroke(); O.fillStyle = 'rgba(255,255,255,.5)'; O.beginPath(); O.ellipse(-s * .5, -s * .2, s * .1, s * .2, -.4, 0, 7); O.fill(); },
  flame(O, s) { const g = O.createRadialGradient(0, s * .2, 0, 0, s * .2, s); g.addColorStop(0, '#fff6c8'); g.addColorStop(.45, '#ffb13a'); g.addColorStop(1, '#ff4a1a'); O.fillStyle = g; O.beginPath(); O.moveTo(0, -s); O.bezierCurveTo(s * .9, -s * .2, s * .8, s * .8, 0, s * .8); O.bezierCurveTo(-s * .8, s * .8, -s * .9, -s * .2, 0, -s); O.fill(); O.stroke(); },
  skull(O, s) { O.fillStyle = '#f6f2ea'; O.beginPath(); O.arc(0, -s * .15, s * .7, Math.PI * .85, Math.PI * 2.15); O.lineTo(s * .35, s * .7); O.lineTo(-s * .35, s * .7); O.closePath(); O.fill(); O.stroke(); O.fillStyle = '#1a1416'; [-1, 1].forEach(d => { O.beginPath(); O.ellipse(d * s * .27, -s * .1, s * .17, s * .2, 0, 0, 7); O.fill(); }); O.beginPath(); O.moveTo(0, s * .12); O.lineTo(-s * .08, s * .28); O.lineTo(s * .08, s * .28); O.fill(); },
  globe(O, s) { O.fillStyle = '#2a7ad0'; O.beginPath(); O.arc(0, 0, s, 0, 7); O.fill(); O.stroke(); O.fillStyle = '#5ab04a'; [[-.3, -.3, .3], [.35, .1, .25], [-.1, .45, .2]].forEach(([a, b, r]) => { O.beginPath(); O.ellipse(a * s, b * s, r * s, r * s * .7, a, 0, 7); O.fill(); }); O.strokeStyle = '#b8483a'; O.lineWidth = s * .12; O.beginPath(); O.moveTo(0, -s); O.lineTo(0, s); O.stroke(); },
  bolt(O, s) { O.fillStyle = '#ffd23f'; O.beginPath(); [[.1, -1], [-.5, .1], [-.05, .1], [-.2, 1], [.55, -.2], [.08, -.2], [.3, -1]].forEach(([a, b]) => O.lineTo(a * s, b * s)); O.closePath(); O.fill(); O.stroke(); },
  warn(O, s) { O.fillStyle = '#ffd23f'; O.beginPath(); O.moveTo(0, -s); O.lineTo(s * .95, s * .75); O.lineTo(-s * .95, s * .75); O.closePath(); O.fill(); O.stroke(); O.fillStyle = '#1a1416'; O.fillRect(-s * .08, -s * .45, s * .16, s * .65); O.beginPath(); O.arc(0, s * .45, s * .1, 0, 7); O.fill(); },
  eye(O, s) { O.fillStyle = '#ffffff'; O.beginPath(); O.moveTo(-s, 0); O.quadraticCurveTo(0, -s * .9, s, 0); O.quadraticCurveTo(0, s * .9, -s, 0); O.fill(); O.stroke(); O.fillStyle = '#3a8ad8'; O.beginPath(); O.arc(0, 0, s * .38, 0, 7); O.fill(); O.fillStyle = '#120a08'; O.beginPath(); O.arc(0, 0, s * .18, 0, 7); O.fill(); },
  wave(O, s) { O.fillStyle = '#3a8ad8'; O.beginPath(); O.moveTo(-s, s * .6); O.bezierCurveTo(-s * .8, -s * .6, s * .2, -s * 1.1, s * .5, -s * .2); O.bezierCurveTo(s * .1, -s * .5, -s * .1, 0, s * .2, s * .1); O.bezierCurveTo(s * .6, s * .2, s * .9, 0, s, s * .6); O.closePath(); O.fill(); O.stroke(); },
  knife(O, s) { O.fillStyle = '#dfe6f0'; O.beginPath(); O.moveTo(-s * .2, -s); O.lineTo(s * .2, -s * .85); O.lineTo(s * .15, s * .1); O.lineTo(-s * .15, s * .1); O.closePath(); O.fill(); O.stroke(); O.fillStyle = '#6a3a22'; O.fillRect(-s * .17, s * .1, s * .34, s * .7); O.strokeRect(-s * .17, s * .1, s * .34, s * .7); },
  copy(O, s) { [[-.25, -.25], [0, 0], [.25, .25]].forEach(([a, b], i) => { O.fillStyle = ['#7ec8ff', '#ff8ac8', '#ffffff'][i]; O.beginPath(); O.roundRect(a * s - s * .5, b * s - s * .6, s, s * 1.2, s * .12); O.fill(); O.stroke(); }); },
  cross(O, s) { O.strokeStyle = '#ff3a2a'; O.lineWidth = s * .3; O.lineCap = 'round'; O.beginPath(); O.moveTo(-s * .7, -s * .7); O.lineTo(s * .7, s * .7); O.moveTo(s * .7, -s * .7); O.lineTo(-s * .7, s * .7); O.stroke(); },
  snail(O, s) { O.fillStyle = '#8ad05a'; O.beginPath(); O.ellipse(0, s * .45, s * .95, s * .3, 0, 0, 7); O.fill(); O.stroke(); O.fillStyle = '#e8a050'; O.beginPath(); O.arc(-s * .1, 0, s * .55, 0, 7); O.fill(); O.stroke(); O.beginPath(); O.arc(-s * .1, 0, s * .28, 0, 7); O.stroke(); O.fillStyle = '#8ad05a'; O.beginPath(); O.arc(s * .7, -s * .1, s * .22, 0, 7); O.fill(); O.stroke(); },
};
function icons(O, list, lt, T) { (list || []).forEach(([t0, kind, x, y, s = 90, t1 = 99, col]) => { const a = lt - t0; if (a < 0 || lt > t1 + .25 || !ICON[kind]) return; const out = cl((t1 + .25 - lt) / .25), k = back(cl(a / .34));
  O.save(); O.globalAlpha = out; O.translate(x, y + Math.sin(T * 2.2 + t0) * 8); O.rotate(Math.sin(T * 1.6 + t0) * .08); O.scale(k, k);
  O.fillStyle = 'rgba(255,255,255,.95)'; O.shadowColor = 'rgba(0,0,0,.45)'; O.shadowBlur = 20; O.shadowOffsetY = 8; O.beginPath(); O.arc(0, 0, s * 1.45, 0, 7); O.fill(); O.shadowColor = 'transparent'; O.lineWidth = 8; O.strokeStyle = '#120a08'; O.stroke();
  O.lineWidth = 7; O.strokeStyle = '#120a08'; O.lineJoin = 'round'; ICON[kind](O, s, col); O.restore();
  for (let i = 0; i < 3; i++) twinkle(O, x + Math.cos(i * 2.1 + t0) * s * 1.7, y + Math.sin(i * 2.1 + t0) * s * 1.5, 26, a - .12 - i * .08, '#ffe88a'); }); }

// sparkles: o.sparkles = [[t, x, y, s, col]]; o.twinkle = density (random twinkles across the frame, every ~.25 s)
function sparkles(O, sh, lt, T) { (sh.o.sparkles || []).forEach(([t0, x, y, s = 40, col]) => twinkle(O, x, y, s, lt - t0, col)); const d = sh.o.twinkle; if (d) { const slot = Math.floor(T * 4); for (let j = slot - 3; j <= slot; j++) { const r = rng(j * 7 + 11); for (let i = 0; i < d; i++) twinkle(O, 80 + r() * 920, 160 + r() * 1100, 18 + r() * 26, T - j / 4 - r() * .2, r() < .5 ? '#ffffff' : '#ffe88a'); } } }

// hex scan: {k, col}; a honeycomb fades in with a bright sweep line moving down
function hexScan(O, hs, T) { if (!hs || !(hs.k > .01)) return; const col = hs.col || '120,240,255'; O.save(); O.globalAlpha = hs.k; const r = 44, dx = r * 1.5, dy = r * Math.sqrt(3), sweep = (T * 600) % 2300 - 200;
  for (let i = -1; i < 1080 / dx + 1; i++) for (let j = -1; j < 1920 / dy + 1; j++) { const cx = i * dx, cy = j * dy + (i % 2 ? dy / 2 : 0), near = Math.max(0, 1 - Math.abs(cy - sweep) / 260); O.strokeStyle = `rgba(${col},${.12 + near * .55})`; O.lineWidth = 2 + near * 2; O.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2; O.lineTo(cx + Math.cos(a) * r * .94, cy + Math.sin(a) * r * .94); } O.stroke(); if (near > .6) { O.fillStyle = `rgba(${col},${(near - .6) * .35})`; O.fill(); } }
  const g = O.createLinearGradient(0, sweep - 60, 0, sweep + 60); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},.45)`); g.addColorStop(1, `rgba(${col},0)`); O.fillStyle = g; O.fillRect(0, sweep - 60, 1080, 120); O.restore(); }

// glitch: [[t0, dur]]; horizontal slices of the rendered frame jump sideways with a red/cyan split
function glitch(O, glc, list, lt, T) { (list || []).forEach(([t0, d = .3]) => { const a = lt - t0; if (a < 0 || a > d) return; const r = rng(Math.floor(T * 30) * 13 + 5); O.save();
  for (let i = 0; i < 9; i++) { const y = r() * 1920, h = 20 + r() * 120, off = (r() - .5) * 120; O.drawImage(glc, 0, y / 1920 * glc.height, glc.width, h / 1920 * glc.height, off, y, 1080, h); }
  O.globalCompositeOperation = 'screen'; O.globalAlpha = .35; O.fillStyle = '#ff2a4a'; O.fillRect(0, r() * 1900, 1080, 8 + r() * 30); O.fillStyle = '#2affff'; O.fillRect(0, r() * 1900, 1080, 8 + r() * 30); O.restore(); }); }

// lens flare: {x, y, k, col}
function flare(O, f) { if (!f || !(f.k > .01)) return; O.save(); O.globalCompositeOperation = 'lighter'; const col = f.col || '255,220,160'; const g = O.createRadialGradient(f.x, f.y, 0, f.x, f.y, 420 * f.k); g.addColorStop(0, `rgba(255,255,255,${.9 * f.k})`); g.addColorStop(.15, `rgba(${col},${.5 * f.k})`); g.addColorStop(1, `rgba(${col},0)`); O.fillStyle = g; O.fillRect(0, 0, 1080, 1920);
  O.strokeStyle = `rgba(${col},${.5 * f.k})`; O.lineWidth = 4; O.beginPath(); O.moveTo(f.x - 600 * f.k, f.y); O.lineTo(f.x + 600 * f.k, f.y); O.stroke(); const vx = 540 - f.x, vy = 960 - f.y; [.4, .8, 1.3, 1.7].forEach((u, i) => { O.fillStyle = `rgba(${i % 2 ? '160,220,255' : col},${.18 * f.k})`; O.beginPath(); O.arc(f.x + vx * u * 2, f.y + vy * u * 2, 30 + i * 22, 0, 7); O.fill(); }); O.restore(); }

// radial rays behind a reveal: {x, y, k, col}
function rays(O, rs, T) { if (!rs || !(rs.k > .01)) return; O.save(); O.globalCompositeOperation = 'lighter'; O.translate(rs.x ?? 540, rs.y ?? 800); O.rotate(T * .25); const col = rs.col || '255,230,160';
  for (let i = 0; i < 16; i++) { O.rotate(Math.PI * 2 / 16); O.fillStyle = `rgba(${col},${.12 * rs.k})`; O.beginPath(); O.moveTo(0, 0); O.lineTo(-60, -1400); O.lineTo(60, -1400); O.closePath(); O.fill(); } O.restore(); }

// colour wash: {col:'r,g,b', k}
function wash(O, w) { if (!w || !(w.k > .01)) return; O.save(); O.globalCompositeOperation = w.mode || 'multiply'; O.fillStyle = `rgba(${w.col},${w.k})`; O.fillRect(0, 0, 1080, 1920); O.restore(); }

export function fx2(O, glc, sh, lt, T, avAll) { const o = sh.o;
  if (o.rays) rays(O, avAll(o.rays, lt), T); if (o.wash) wash(O, avAll(o.wash, lt)); if (o.hex) hexScan(O, avAll(o.hex, lt), T); glitch(O, glc, o.glitch, lt, T);
  if (o.flare) flare(O, avAll(o.flare, lt)); icons(O, o.icons, lt, T); words(O, o.words, lt); names(O, o.names, lt); sparkles(O, sh, lt, T); }
// camera: o.punch = [[t, amount, hold]] snap zoom-ins (fov *= 1 - amount); sh.trOut = 'whip' rotates and blurs out over the last .2 s
export function camFx(sh, lt, dur) { let f = 1, rot = 0, blur = 0; (sh.o.punch || []).forEach(([t0, amt = .2, hold = 99]) => { const a = lt - t0; if (a < 0) return; const k = a < .12 ? eo(a / .12) : a > hold ? Math.max(0, 1 - (a - hold) / .25) : 1; f *= 1 - amt * k; });
  if (sh.trOut === 'whip' && dur - lt < .2) { const k = 1 - (dur - lt) / .2; rot = -k * k * .45; blur = k * 12; } return { f, rot, blur }; }
