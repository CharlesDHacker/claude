// KAELFX: 2D visual effects in the style of Kael's videos (studied from docs/ref/up2/ref.mp4 and docs/ref/op10/creator_living_world.mp4).
// Each effect draws in canvas device pixels: fx(g, { t (seconds since the effect started), x, y, s (scale), col, ... }).
// How he uses them: an effect lands on the same beat as a gesture and a face change, pops in over ~0.1 s with an overshoot, often with a
// small camera shake, and everything bright blooms (a soft additive glow under a sharp core).
(function () {
  const TAU = Math.PI * 2, R = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const pop = (t, d = .12) => t < d ? (t / d) * (1.25 - .25 * t / d) : 1 + .06 * Math.exp(-(t - d) * 12) * Math.sin((t - d) * 30);   // fast scale-in with an overshoot wobble
  const fade = (t, life, out = .25) => Math.max(0, Math.min(1, (life - t) / out));
  // a glow stroke: a wide soft coloured pass, a mid pass, a white-ish core
  function glowStroke(g, path, col, w, core = '#ffffff') { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    g.filter = `blur(${w * .9}px)`; g.strokeStyle = col; g.lineWidth = w * 3; g.globalAlpha *= .55; g.stroke(path); g.filter = 'none'; g.globalAlpha /= .55;
    g.strokeStyle = col; g.lineWidth = w * 1.3; g.stroke(path); g.globalCompositeOperation = 'source-over'; g.strokeStyle = core; g.lineWidth = w * .45; g.stroke(path); g.restore(); }
  function glowDot(g, x, y, r, col, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
  const FX = {};
  // shock burst: two jagged starburst outlines (red outside, violet inside) behind a character, jittering
  FX.zigzag = (g, o) => { const t = o.t, life = o.life ?? .9; if (t > life) return; const k = pop(t) * (o.s || 1), a = fade(t, life), j = Math.floor(t * 20); g.save(); g.globalAlpha = a; g.translate(o.x, o.y);
    [[o.col || '#ff2a4a', 1.0, 0], [o.col2 || '#8a3aff', .78, 1]].forEach(([c, sc, i]) => { const rr = R(j * 7 + i * 3), n = 14, p = new Path2D();
      for (let q = 0; q <= n * 2; q++) { const ang = q / (n * 2) * TAU + i * .2, r = (q % 2 ? 420 : 250 + rr() * 60) * sc * k; q ? p.lineTo(Math.cos(ang) * r, Math.sin(ang) * r * .9) : p.moveTo(Math.cos(ang) * r, Math.sin(ang) * r * .9); } p.closePath();
      g.fillStyle = i ? 'rgba(40,10,60,.0)' : 'rgba(30,6,40,.35)'; g.fill(p); glowStroke(g, p, c, 9); }); g.restore(); };
  // expanding ring: a thin glowing ring that grows and fades (often several in a row)
  FX.ring = (g, o) => { const t = o.t, life = o.life ?? .55; if (t > life) return; const u = t / life, r = (o.r0 ?? 60) + (o.r1 ?? 520) * (1 - Math.pow(1 - u, 2.2)), p = new Path2D(); p.ellipse(o.x, o.y, r * (o.s || 1), r * (o.s || 1) * (o.flat ?? 1), o.rot || 0, 0, TAU);
    g.save(); g.globalAlpha = 1 - u; glowStroke(g, p, o.col || '#ff3a5a', 6 * (1 - u * .5)); g.restore(); };
  // energy orb: a pulsing ball (white core, coloured body), swirl arcs turning, crackle arcs and sparks
  FX.orb = (g, o) => { const t = o.t, S = (o.s || 1) * pop(t, .15), r = 54 * S * (1 + .06 * Math.sin(t * 14)), c = o.col || '#5ab0ff', c2 = o.col2 || '#c84aff'; g.save(); g.translate(o.x, o.y);
    glowDot(g, 0, 0, r * 3.2, c, .55); const gr = g.createRadialGradient(-r * .2, -r * .25, r * .05, 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, c); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = r * .08; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, r * (.55 + k * .14), t * (5 + k) + k * 2, t * (5 + k) + k * 2 + 1.3); g.stroke(); }
    const rr = R(Math.floor(t * 15)); for (let k = 0; k < 3; k++) { const a0 = rr() * TAU, p = new Path2D(); let x = Math.cos(a0) * r, y = Math.sin(a0) * r; p.moveTo(x, y); for (let q = 0; q < 4; q++) { x += Math.cos(a0) * r * .35 + (rr() - .5) * r * .5; y += Math.sin(a0) * r * .35 + (rr() - .5) * r * .5; p.lineTo(x, y); } glowStroke(g, p, c, 3 * S); }
    for (let k = 0; k < 8; k++) { const a = k * .785 + t * 3, d = r * (1.3 + .5 * ((t * 2 + k * .37) % 1)); glowDot(g, Math.cos(a) * d, Math.sin(a) * d, r * .14, '#ffffff', 1 - ((t * 2 + k * .37) % 1)); } g.restore(); };
  // lightning: a bolt from (x0,y0) to (x1,y1), re-jagged every 2 frames, with branches; white core, coloured glow, a flash at the strike point
  FX.bolt = (g, o) => { const t = o.t, life = o.life ?? .6; if (t > life) return; const rr = R(Math.floor(t * 15) * 13 + (o.seed || 1)), seg = (a, b, n, off) => { const P = [a]; for (let k = 1; k < n; k++) { const u = k / n, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); P.push([a[0] + dx * u + (-dy / L) * (rr() - .5) * off, a[1] + dy * u + (dx / L) * (rr() - .5) * off]); } P.push(b); return P; };
    const main = seg([o.x0, o.y0], [o.x1, o.y1], 14, o.jag ?? 120), path = (P) => { const p = new Path2D(); P.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p; };
    g.save(); g.globalAlpha = fade(t, life, .2) * (rr() > .15 ? 1 : .4); glowStroke(g, path(main), o.col || '#7ac8ff', 8 * (o.s || 1));
    for (let k = 0; k < 4; k++) { const i0 = 2 + Math.floor(rr() * 10), a = main[i0], b = [a[0] + (rr() - .3) * 260, a[1] + rr() * 220]; glowStroke(g, path(seg(a, b, 6, 60)), o.col || '#7ac8ff', 4 * (o.s || 1)); }
    glowDot(g, o.x1, o.y1, 220 * (o.s || 1), o.col || '#7ac8ff', .8 * fade(t, life, .3)); glowDot(g, o.x1, o.y1, 70 * (o.s || 1), '#ffffff', .9 * fade(t, life, .3)); g.restore(); };
  // neon slash: a glowing zigzag ribbon across the frame (a sword swing / a "cut" beat)
  FX.slash = (g, o) => { const t = o.t, life = o.life ?? .8; if (t > life) return; const u = Math.min(1, t / .12), W = g.canvas.width; g.save(); g.globalAlpha = fade(t, life, .3); g.translate(o.x, o.y); g.rotate(o.rot ?? -.18);
    for (let b = 0; b < (o.bands || 2); b++) { const p = new Path2D(), y0 = b * 70 - 35; p.moveTo(-W * .7, y0); for (let k = 0; k <= 24; k++) p.lineTo(-W * .7 + k * W * 1.4 / 24 * u, y0 + (k % 2 ? -18 : 18)); glowStroke(g, p, o.col || '#ff2a3a', 7 * (o.s || 1)); } g.restore(); };
  // aura: a glow round a silhouette canvas (pass o.sil, the figure drawn alone); draw it BEFORE the figure so only the outline glows; flickers; rising motes
  FX.aura = (g, o) => { const t = o.t, k = .75 + .25 * Math.sin(t * 9) * Math.sin(t * 5.3), col = o.col || '#9ad8ff', W = g.canvas.width, H = g.canvas.height;
    const tint = FX.aura.cv || (FX.aura.cv = document.createElement('canvas')); tint.width = W; tint.height = H; const q = tint.getContext('2d'); q.drawImage(o.sil, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8 * k; g.filter = `blur(${34 * (o.s || 1)}px)`; g.drawImage(tint, 0, 0); g.drawImage(tint, 0, 0); g.filter = `blur(${12 * (o.s || 1)}px)`; g.globalAlpha = .9 * k; g.drawImage(tint, 0, 0); g.filter = 'none'; g.restore();
    const rr = R(7); for (let i = 0; i < 26; i++) { const x = o.x + (rr() - .5) * (o.w || 400), ph = (t * .6 + rr()) % 1, y = o.y - ph * (o.h || 700); glowDot(g, x + Math.sin(t * 3 + i) * 10, y, 14 * (o.s || 1), col, (1 - ph) * .9); } };
  // sparkles: four-point stars that twinkle around a spot
  FX.sparkles = (g, o) => { const t = o.t, rr = R(o.seed || 3), n = o.n || 10; for (let i = 0; i < n; i++) { const x = o.x + (rr() - .5) * (o.w || 500), y = o.y + (rr() - .5) * (o.h || 500), ph = (t * 1.6 + rr()) % 1, s = Math.sin(ph * Math.PI) * (16 + rr() * 22) * (o.s || 1); if (s < 1) continue;
    const p = new Path2D(); p.moveTo(x, y - s); p.quadraticCurveTo(x, y, x + s, y); p.quadraticCurveTo(x, y, x, y + s); p.quadraticCurveTo(x, y, x - s, y); p.quadraticCurveTo(x, y, x, y - s); g.save(); g.globalCompositeOperation = 'lighter'; glowDot(g, x, y, s * 2.2, o.col || '#fff4c0', .6); g.fillStyle = '#fffbe8'; g.fill(p); g.restore(); } };
  // focus lines: manga speed lines rushing in from the frame edges toward a point
  FX.focus = (g, o) => { const t = o.t, life = o.life ?? .7, W = g.canvas.width, H = g.canvas.height; if (t > life) return; const rr = R(Math.floor(t * 12)); g.save(); g.globalAlpha = fade(t, life, .3) * .85; g.fillStyle = o.col || '#ffffff';
    for (let i = 0; i < 70; i++) { const a = rr() * TAU, r0 = Math.hypot(W, H) * .62, r1 = (o.inner ?? 420) + rr() * 220, w = 4 + rr() * 10; g.beginPath(); g.moveTo(o.x + Math.cos(a) * r0, o.y + Math.sin(a) * r0); g.lineTo(o.x + Math.cos(a + w / r0) * r0, o.y + Math.sin(a + w / r0) * r0); g.lineTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1); g.closePath(); g.fill(); } g.restore(); };
  // beam: a straight glowing beam that shoots out from a point and holds, with a hot tip
  FX.beam = (g, o) => { const t = o.t, life = o.life ?? 1.0; if (t > life) return; const u = Math.min(1, t / .15), x1 = o.x + (o.x1 - o.x) * u, y1 = o.y + (o.y1 - o.y) * u, p = new Path2D(); p.moveTo(o.x, o.y); p.lineTo(x1, y1);
    g.save(); g.globalAlpha = fade(t, life, .3); glowStroke(g, p, o.col || '#c8a0ff', (o.w || 16) * (1 + .15 * Math.sin(t * 40))); glowDot(g, x1, y1, 90, o.col || '#c8a0ff', .9); g.restore(); };
  // name tag: bold condensed text that arrives with an RGB-split glitch and settles inside a thin ellipse ring with tick marks
  FX.nameTag = (g, o) => { const t = o.t, life = o.life ?? 2.2; if (t > life) return; const a = fade(t, life, .3), gl = Math.max(0, 1 - t / .35), rr = R(Math.floor(t * 24)), sz = (o.size || 110) * (o.s || 1);
    g.save(); g.globalAlpha = a; g.translate(o.x, o.y); g.font = `${sz}px Anton, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const txt = o.text || 'NAME', tw = g.measureText(txt).width;
    if (t > .15) { const ru = Math.min(1, (t - .15) / .25), p = new Path2D(); p.ellipse(0, 0, (tw / 2 + sz * .5) * (.6 + .4 * ru), sz * .75 * (.6 + .4 * ru), 0, 0, TAU); g.globalAlpha = a * ru; glowStroke(g, p, o.ring || '#e8f0ff', 3, '#ffffff');
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (let k = 0; k < 24; k++) { const an = k / 24 * TAU + t * .4, rx = tw / 2 + sz * .5, ry = sz * .75; const x = Math.cos(an) * rx, y = Math.sin(an) * ry; g.beginPath(); g.moveTo(x, y); g.lineTo(x * 1.06, y * 1.1); g.stroke(); } g.globalAlpha = a; }
    const jx = gl * (rr() - .5) * 40, sl = gl * 14 + 3; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,40,80,.9)'; g.fillText(txt, jx - sl, 0); g.fillStyle = 'rgba(40,220,255,.9)'; g.fillText(txt, jx + sl, 0); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 12; g.fillText(txt, jx, 0); if (gl > .3) { g.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 3; k++) g.fillRect(-tw / 2 + rr() * tw - 40, (rr() - .5) * sz, 80 + rr() * 120, 6); } g.restore(); };
  // impact: a white starburst flash with debris sparks (the frame of a hit or a landing)
  FX.impact = (g, o) => { const t = o.t, life = o.life ?? .45; if (t > life) return; const u = t / life, k = pop(t, .06) * (o.s || 1), rr = R(o.seed || 5); g.save(); g.translate(o.x, o.y); g.globalAlpha = 1 - u;
    const p = new Path2D(); for (let q = 0; q <= 20; q++) { const a = q / 20 * TAU, r = (q % 2 ? 80 : 210 + rr() * 80) * k; q ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); glowDot(g, 0, 0, 300 * k, o.col || '#ffd870', .8); g.fillStyle = '#fffdf0'; g.fill(p);
    for (let i = 0; i < 12; i++) { const a = rr() * TAU, d = (120 + rr() * 300) * u * (o.s || 1); glowDot(g, Math.cos(a) * d, Math.sin(a) * d, 14, '#ffffff', 1); } g.restore(); };
  // camera shake offset for a beat at time tb (seconds), decaying over ~0.35 s
  FX.shake = (t, tb, amp = 22) => { const d = t - tb; if (d < 0 || d > .35) return [0, 0]; const k = amp * (1 - d / .35); return [Math.sin(d * 90) * k, Math.cos(d * 73) * k * .7]; };
  window.KFX = FX;
})();
