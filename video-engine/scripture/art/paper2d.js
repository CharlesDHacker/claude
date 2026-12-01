// Paper-doll anime characters (the anime-explainer reference base style), drawn on a card each frame:
//   a big round head (~1/3 of the height) sitting straight on the body, a small simple face low on the head,
//   a flat hair cap with a jagged sawtooth edge, a wide rectangular torso printed with the outfit pattern,
//   thick sleeve-tube arms with round mitten hands, short chunky block legs, small rounded feet, dark ink outline (the engine adds the white sticker rim).
// 3D props (hats, weapons, masks) attach at the anchors written to o.__anch. Units: feet at y=0, top of head at about y=-1000.
const PAPER = window.PAPER = window.PAPER || {};
(function () {
  const K = '#17111c', LW = 9;
  const P = (g, pts, f = .2) => { const n = pts.length, m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; g.beginPath(); if (!f) { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); return; }
    const s0 = m(pts[0], pts[1], f); g.moveTo(s0[0], s0[1]); for (let i = 0; i < n; i++) { const c = pts[(i + 1) % n], a = m(pts[i], c, 1 - f), b = m(c, pts[(i + 2) % n], f); g.lineTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); } g.closePath(); };
  const ink = (g, col, w = LW) => { if (col) { g.fillStyle = col; g.fill(); } g.lineWidth = w; g.strokeStyle = K; g.lineJoin = 'round'; g.stroke(); };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); };
  const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); };
  const shade = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
  const lerp = (a, b, k) => a + (b - a) * k, eio = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

  // fabric patterns, clipped to the current path
  function pattern(g, kind, c1, c2, box) { if (!kind) return; const [x0, y0, x1, y1] = box; g.save(); g.clip();
    if (kind === 'checker') { const s = 46; for (let y = y0 - s; y < y1 + s; y += s) for (let x = x0 - s; x < x1 + s; x += s) if (((Math.round((x - x0) / s) + Math.round((y - y0) / s)) & 1) === 0) { g.fillStyle = c2; g.fillRect(x, y, s, s); } }
    if (kind === 'clouds') { g.fillStyle = c2; for (let y = y0; y < y1 + 60; y += 70) for (let x = x0 + ((y / 70) % 2) * 40; x < x1 + 60; x += 84) { [[0, 0, 18], [16, -8, 20], [34, 0, 16], [17, 6, 18]].forEach(([dx, dy, r]) => { circ(g, x + dx, y + dy, r); g.fill(); }); } }
    if (kind === 'stripes') { g.fillStyle = c2; for (let x = x0 - 40; x < x1 + 40; x += 44) g.fillRect(x, y0, 18, y1 - y0); }
    if (kind === 'dots') { g.fillStyle = c2; for (let y = y0; y < y1; y += 40) for (let x = x0 + ((y / 40) % 2) * 20; x < x1; x += 40) { circ(g, x, y, 7); g.fill(); } }
    if (kind === 'flowers') { g.fillStyle = c2; for (let y = y0; y < y1; y += 64) for (let x = x0 + ((y / 64) % 2) * 32; x < x1; x += 64) for (let k = 0; k < 5; k++) { circ(g, x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 7); g.fill(); } }
    if (kind === 'scales') { g.strokeStyle = c2; g.lineWidth = 5; for (let y = y0; y < y1 + 30; y += 30) for (let x = x0 + ((y / 30) % 2) * 22; x < x1 + 44; x += 44) { g.beginPath(); g.arc(x, y, 22, 0, Math.PI); g.stroke(); } }
    g.restore(); }

  // ---------- the face: 30 expressions built from eyes, brows, mouth and effects; every pose has a matching one ----------
  // brow: [inner, outer] raise (+ up); lid: how open the upper lid is; fx: blush, vein, sweat, lines, gloom, tears, pale, shine, question, shadow
  const EX = { neutral: { eye: 'open', lid: 1, brow: [0, 0], mouth: 'line' }, smile: { eye: 'open', lid: .9, brow: [.15, .1], mouth: 'smile' }, happy: { eye: 'arc', brow: [.3, .15], mouth: 'grin', fx: ['blush'] },
    laugh: { eye: 'arc', brow: [.4, .2], mouth: 'laugh', fx: ['blush'] }, excited: { eye: 'sparkle', brow: [.5, .35], mouth: 'grin', fx: ['shine'] }, smug: { eye: 'open', lid: .45, brow: [-.05, .3], mouth: 'smirk' },
    confident: { eye: 'open', lid: .7, brow: [-.25, .2], mouth: 'smirk' }, determined: { eye: 'open', lid: .72, brow: [-.5, .05], mouth: 'set' }, angry: { eye: 'open', lid: .55, brow: [-.8, .15], mouth: 'teeth', fx: ['vein'] },
    furious: { eye: 'white', brow: [-1, .25], mouth: 'shout', fx: ['vein', 'shadow'] }, shout: { eye: 'open', lid: .85, brow: [-.6, .15], mouth: 'shout' }, shock: { eye: 'white', brow: [.7, .45], mouth: 'o', fx: ['lines'] },
    surprised: { eye: 'wide', brow: [.7, .55], mouth: 'o' }, scared: { eye: 'white', brow: [.8, -.25], mouth: 'wavy', fx: ['sweat', 'pale'] }, worry: { eye: 'open', lid: .9, brow: [.55, -.3], mouth: 'wavy', fx: ['sweat'] },
    sad: { eye: 'open', lid: .62, brow: [.55, -.35], mouth: 'frown', fx: ['gloom'] }, cry: { eye: 'closedSad', brow: [.7, -.35], mouth: 'cry', fx: ['tears'] }, strain: { eye: 'x', brow: [-.6, .2], mouth: 'teeth', fx: ['sweat'] },
    hurt: { eye: 'x', brow: [.5, -.2], mouth: 'shout', fx: ['sweat'] }, think: { eye: 'open', lid: .8, brow: [.5, -.1], asym: .45, mouth: 'pout', look: [.55, -.5] }, confused: { eye: 'open', brow: [.55, -.3], asym: .6, mouth: 'wavy', fx: ['question'] },
    awkward: { eye: 'dots', brow: [.35, -.2], mouth: 'wavy', fx: ['sweat'] }, embarrassed: { eye: 'arc', brow: [.45, -.2], mouth: 'wavy', fx: ['blush', 'sweat'] }, tired: { eye: 'open', lid: .35, brow: [.15, -.25], mouth: 'line' },
    serious: { eye: 'open', lid: .66, brow: [-.35, .05], mouth: 'line' }, love: { eye: 'heart', brow: [.45, .2], mouth: 'grin', fx: ['blush'] }, evil: { eye: 'open', lid: .5, brow: [-.7, .35], mouth: 'evil', fx: ['shadow'] },
    closed: { eye: 'closed', brow: [.15, .1], mouth: 'smile' }, eat: { eye: 'arc', brow: [.35, .2], mouth: 'chomp', fx: ['blush'] }, dots: { eye: 'dots', brow: [0, 0], mouth: 'line' }, eel: { eye: 'open', lid: .95, brow: [.4, .3], mouth: 'eel' }, munch: { eye: 'arc', brow: [.35, .2], mouth: 'eel', fx: ['blush'] }, fierce: { eye: 'open', lid: .6, brow: [-.75, .2], mouth: 'shout' } };
  // the face every pose wears when no expression is given
  const POSE_EX = { idle: 'neutral', wave: 'happy', cheer: 'laugh', up: 'excited', hips: 'confident', point: 'shout', fists: 'determined', punch: 'fierce', cross: 'smug', cheeks: 'shock', chin: 'think', hold: 'smile', show: 'excited',
    sword: 'fierce', slash: 'shout', grab: 'determined', strain: 'strain', shrug: 'awkward', sad: 'sad', eat: 'eat', reach: 'worry', face: 'tired', hug: 'cry',
    twohand: 'determined', overhead: 'shout', chop: 'fierce', run: 'determined', balance: 'worry', guard: 'scared', windup: 'determined', throw: 'shout', carry: 'strain', knees: 'tired', stab: 'hurt', flex: 'confident', stretch: 'shout', pray: 'closed' };
  window.PAPER_EX = EX; window.PAPER_POSE_EX = POSE_EX;
  const hsh = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  function brows(g, F, hx, hy, R, o, t, exName) { const X = EX[exName] || EX.neutral, talk = o.talk || 0, browUp = talk * .3 * Math.max(0, Math.sin(t * 5.1)), ey = hy + R * .06, dx = R * (F.eyeGap || .38);
    [-1, 1].forEach(s => { const x = hx + s * dx, asym = (X.asym || 0) * (s > 0 ? 1 : -.3), bi = (X.brow[0] + browUp + asym) * 26, bo = (X.brow[1] + browUp * .6 + asym) * 26, by = ey - 44;
      g.beginPath(); g.moveTo(x - s * 24, by - bi); g.quadraticCurveTo(x + s * 2, by - (bi + bo) / 2 - 6, x + s * 28, by - bo); g.lineWidth = 9; g.strokeStyle = F.brow || K; g.lineCap = 'round'; g.stroke(); });
  }
  function face(g, F, hx, hy, R, o, t, exName) { const X = EX[exName] || EX.neutral, fx = X.fx || [], talk = o.talk || 0;
    // natural blinking: irregular gaps per character (2-5 s), lids ease shut and open over ~0.16 s, sometimes a quick double blink
    let bAmt = 0; { const seed = (o.ph || 0) * 13.7 + (o.k ? o.k.length * 3.1 : 0); let tt = 0, n = 0; const ti = t + 50; while (tt <= ti && n < 400) { const gap = 2 + hsh(seed + n) * 3; if (ti < tt + gap) { const u = ti - tt; const b = (x) => x >= 0 && x < .16 ? Math.sin(x / .16 * Math.PI) : 0; bAmt = Math.max(b(u), hsh(seed + n + .5) < .25 ? b(u - .22) : 0); break; } tt += gap; n++; } }
    const blink = bAmt > .82 && ['open', 'wide', 'sparkle'].includes(X.eye);
    // eyes dart a little between holds; the expression's own look direction wins
    const sc = Math.floor(t * .9 + (o.ph || 0)), dart = [(hsh(sc) - .5) * 8, (hsh(sc + 7) - .5) * 5], look = X.look || o.look || [0, 0], lx = look[0] * 12 + dart[0], ly = look[1] * 8 + dart[1];
    const ey = hy + R * .06, dx = R * (F.eyeGap || .38), K2 = K, browUp = talk * .3 * Math.max(0, Math.sin(t * 5.1));
    if (fx.includes('pale')) { g.save(); circ(g, hx, hy, R - 6); g.clip(); g.fillStyle = 'rgba(90,110,200,.28)'; g.fillRect(hx - R, hy - R, R * 2, R * .9); g.restore(); }
    if (fx.includes('shadow')) { g.save(); circ(g, hx, hy, R - 6); g.clip(); const gr = g.createLinearGradient(0, hy - R, 0, hy + R * .1); gr.addColorStop(0, 'rgba(20,10,30,.65)'); gr.addColorStop(1, 'rgba(20,10,30,0)'); g.fillStyle = gr; g.fillRect(hx - R, hy - R, R * 2, R * 1.1); g.restore(); }
    if (fx.includes('gloom')) { g.save(); circ(g, hx, hy, R - 6); g.clip(); g.strokeStyle = 'rgba(80,50,140,.55)'; g.lineWidth = 6; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(hx + i * 22, hy - R); g.lineTo(hx + i * 22, hy - R * .35 - (i % 2) * 20); g.stroke(); } g.restore(); }
    if (fx.includes('blush') || F.blush) [-1, 1].forEach(s => { ell(g, hx + s * R * .55, ey + R * .32, 30, 13); g.fillStyle = 'rgba(240,100,120,.5)'; g.fill(); g.strokeStyle = 'rgba(220,70,90,.7)'; g.lineWidth = 3; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(hx + s * R * .55 + k * 12 - 4, ey + R * .32 + 8); g.lineTo(hx + s * R * .55 + k * 12 + 4, ey + R * .32 - 8); g.stroke(); } });
    // eyes
    [-1, 1].forEach(s => { const x = hx + s * dx, y = ey; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = K2;
      const e = blink ? 'closed' : X.eye, lid = (X.lid ?? 1) * (1 - Math.min(.8, bAmt) * (['open', 'wide', 'sparkle'].includes(X.eye) ? 1 : 0));
      if (e === 'closed') { g.beginPath(); g.moveTo(x - 24, y + 2); g.quadraticCurveTo(x, y + 12, x + 24, y + 2); g.lineWidth = 8; g.stroke(); return; }
      if (e === 'closedSad') { g.beginPath(); g.moveTo(x - 24, y + 8); g.quadraticCurveTo(x, y - 6, x + 24, y + 8); g.lineWidth = 8; g.stroke(); return; }
      if (e === 'arc') { g.beginPath(); g.moveTo(x - 25, y + 9); g.quadraticCurveTo(x, y - 22, x + 25, y + 9); g.lineWidth = 9; g.stroke(); return; }
      if (e === 'x') { g.beginPath(); g.moveTo(x - s * 24, y - 18); g.lineTo(x + s * 16, y); g.lineTo(x - s * 24, y + 18); g.lineWidth = 9; g.stroke(); return; }
      if (e === 'dots') { ell(g, x + lx * .5, y, 8, 11); g.fillStyle = K2; g.fill(); return; }
      if (e === 'heart') { g.save(); g.translate(x, y); g.scale(1.3, 1.3); g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-26, -6, -12, -24, 0, -10); g.bezierCurveTo(12, -24, 26, -6, 0, 12); ink(g, '#e83a5a', 4); g.restore(); return; }
      if (e === 'white') { circ(g, x, y, 23); ink(g, '#ffffff', 6); circ(g, x + lx * .3, y + ly * .3, 5); g.fillStyle = K2; g.fill(); return; }
      const W = e === 'wide' ? 27 : 24, Hh = (e === 'wide' ? 26 : 21) * lid + 2, ir = e === 'wide' ? 13 : e === 'sparkle' ? 21 : 18;
      g.save(); ell(g, x, y, W, Hh); g.fillStyle = '#fbf6ee'; g.fill(); g.clip(); circ(g, x + lx * .6, y + 2 + ly * .5, ir); g.fillStyle = F.iris || '#3a2414'; g.fill(); circ(g, x + lx * .6, y + 3 + ly * .5, ir * .45); g.fillStyle = K2; g.fill();
      if (e === 'sparkle') { g.fillStyle = '#ffffff'; [[-7, -7, 8], [7, 6, 4]].forEach(([a, b, r]) => { g.beginPath(); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, rr = k % 2 ? r * .35 : r; g.lineTo(x + lx * .6 + a + Math.cos(an) * rr, y + b + Math.sin(an) * rr); } g.fill(); }); }
      else { circ(g, x + lx * .6 - 6, y - 5 + ly * .5, 5); g.fillStyle = '#ffffff'; g.fill(); }
      g.restore(); ell(g, x, y, W, Hh); g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(x - s * 28, y - Hh * .5); g.quadraticCurveTo(x, y - Hh - 9, x + s * 30, y - Hh * .75 + 2); g.lineWidth = 11; g.stroke();
      if (F.lashes) { g.beginPath(); g.moveTo(x + s * 28, y - Hh * .8); g.lineTo(x + s * 40, y - Hh - 6); g.lineWidth = 6; g.stroke(); } });
    // mouth: shaped by the expression, opened by the voice (cycling vowel shapes while talking)
    const my = hy + R * .46; let M = X.mouth; const v = Math.floor(t * 9), vow = hsh(v) < .35 ? 'a' : hsh(v) < .7 ? 'o' : 'e';
    if (talk > .1 && ['line', 'smile', 'set', 'smirk', 'frown', 'pout', 'wavy', 'teeth'].includes(M)) M = M === 'teeth' ? 'shout' : 'talk';
    g.lineWidth = 7; g.strokeStyle = K; g.lineCap = 'round'; const open = (w, h, teethTop, col = '#5a1a20') => { g.beginPath(); g.moveTo(hx - w, my - 6); g.lineTo(hx + w, my - 6); g.quadraticCurveTo(hx + w, my + h, hx, my + h); g.quadraticCurveTo(hx - w, my + h, hx - w, my - 6); ink(g, col, 6);
      g.save(); g.clip(); ell(g, hx, my + h * .8, w * .7, h * .4); g.fillStyle = '#e0606e'; g.fill(); if (teethTop) { g.fillStyle = '#ffffff'; g.fillRect(hx - w, my - 8, w * 2, Math.min(14, h * .35)); } g.restore(); };
    if (M === 'line') { g.beginPath(); g.moveTo(hx - 14, my + 2); g.lineTo(hx + 14, my + 2); g.stroke(); }
    else if (M === 'smile') { g.beginPath(); g.moveTo(hx - 22, my - 2); g.quadraticCurveTo(hx, my + 16, hx + 22, my - 2); g.stroke(); }
    else if (M === 'set') { g.beginPath(); g.moveTo(hx - 20, my + 6); g.lineTo(hx - 12, my + 2); g.lineTo(hx + 12, my + 2); g.lineTo(hx + 20, my + 6); g.stroke(); }
    else if (M === 'smirk') { g.beginPath(); g.moveTo(hx - 20, my + 2); g.quadraticCurveTo(hx + 6, my + 10, hx + 26, my - 10); g.stroke(); }
    else if (M === 'frown') { g.beginPath(); g.moveTo(hx - 20, my + 8); g.quadraticCurveTo(hx, my - 8, hx + 20, my + 8); g.stroke(); }
    else if (M === 'pout') { ell(g, hx + 10, my + 2, 8, 6); g.stroke(); }
    else if (M === 'wavy') { g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(hx - 24 + i * 8, my + (i % 2 ? -5 : 5)); g.lineWidth = 6; g.stroke(); }
    else if (M === 'o') { ell(g, hx, my + 6, 12, 16); ink(g, '#5a1a20', 6); }
    else if (M === 'grin') open(30, 26, true); else if (M === 'laugh') open(40, 46 + Math.sin(t * 14) * 6, true); else if (M === 'shout') open(34, 44, true); else if (M === 'cry') { open(32, 34 + Math.sin(t * 10) * 4, false); }
    else if (M === 'talk') { const w = vow === 'o' ? 14 : vow === 'e' ? 26 : 20, h = 6 + talk * (vow === 'o' ? 30 : vow === 'e' ? 14 : 26); if (vow === 'o') { ell(g, hx, my + h * .3, w, h * .7); ink(g, '#5a1a20', 6); } else open(w, h, vow === 'e'); }
    else if (M === 'teeth') { g.beginPath(); g.roundRect(hx - 40, my - 14, 80, 28, 6); ink(g, '#ffffff', 6); g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(hx - 40 + i * 16, my - 14); g.lineTo(hx - 40 + i * 16, my + 14); } g.moveTo(hx - 40, my); g.lineTo(hx + 40, my); g.lineWidth = 3; g.stroke(); }
    else if (M === 'chomp') { open(34, 20 + Math.abs(Math.sin(t * 12)) * 26, true); [-1, 1].forEach(s => { ell(g, hx + s * R * .62, my - 10, 22, 26); ink(g, F.skinC || '#f4e2cc', 5); }); }
    else if (M === 'eel') { g.beginPath(); g.moveTo(hx - R * .78, my - 30); g.quadraticCurveTo(hx, my - 10, hx + R * .78, my - 30); g.quadraticCurveTo(hx + R * .5, my + 70, hx, my + 78); g.quadraticCurveTo(hx - R * .5, my + 70, hx - R * .78, my - 30); ink(g, '#4a0e14', 7);
      g.save(); g.clip(); ell(g, hx, my + 60, R * .4, 26); g.fillStyle = '#c84a5a'; g.fill(); g.fillStyle = '#ffffff'; for (let k = -5; k <= 5; k++) { const x = hx + k * R * .13; g.beginPath(); g.moveTo(x - 12, my - 26 + Math.abs(k) * 3); g.lineTo(x, my + 4); g.lineTo(x + 12, my - 26 + Math.abs(k) * 3); g.fill(); g.beginPath(); g.moveTo(x - 10, my + 74 - Math.abs(k) * 6); g.lineTo(x, my + 46 - Math.abs(k) * 6); g.lineTo(x + 10, my + 74 - Math.abs(k) * 6); g.fill(); } g.restore(); }
    else if (M === 'evil') { open(46, 24, false); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(hx - 40 + i * 16, my - 6); g.lineTo(hx - 32 + i * 16, my + 8); g.lineTo(hx - 24 + i * 16, my - 6); g.fill(); } }
    // marks
    if (F.scar === 'stitch') { const sx = hx + dx, sy = ey + 40; g.strokeStyle = '#a8302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(sx - 20, sy); g.lineTo(sx + 20, sy - 4); [-8, 8].forEach(d => { g.moveTo(sx + d - 3, sy - 12); g.lineTo(sx + d + 3, sy + 9); }); g.stroke(); }
    if (F.freckles) [-1, 1].forEach(s => [[-12, 0], [0, 8], [12, -2]].forEach(([a, b]) => { circ(g, hx + s * dx + a, ey + 42 + b, 4); g.fillStyle = '#b05a3a'; g.fill(); }));
    if (F.scar === 'eye') { g.strokeStyle = '#8a2a24'; g.lineWidth = 6; g.beginPath(); g.moveTo(hx + dx - 6, ey - 52); g.lineTo(hx + dx + 8, ey + 42); g.stroke(); }
    // effects that pop outside the face
    if (fx.includes('sweat') || o.sweat) { const x = hx + R * .8, y = hy - R * .35 + (t * 30) % 20; g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 20, y, x, y + 14); g.quadraticCurveTo(x - 20, y, x, y - 30); ink(g, '#9ad8ff', 4); }
    if (fx.includes('vein')) { const x = hx + R * .55, y = hy - R * .6, p = 1 + Math.sin(t * 12) * .12; g.save(); g.translate(x, y); g.scale(p, p); g.strokeStyle = '#d82a2a'; g.lineWidth = 7; [[0, 1], [1, 0]].forEach(() => {}); g.beginPath(); g.moveTo(-18, -6); g.quadraticCurveTo(-4, -4, -6, -18); g.moveTo(6, -18); g.quadraticCurveTo(4, -4, 18, -6); g.moveTo(18, 6); g.quadraticCurveTo(4, 4, 6, 18); g.moveTo(-6, 18); g.quadraticCurveTo(-4, 4, -18, 6); g.stroke(); g.restore(); }
    if (fx.includes('lines')) { g.strokeStyle = 'rgba(60,80,200,.7)'; g.lineWidth = 6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(hx + i * 26, hy - R - 30 - (i % 2) * 14); g.lineTo(hx + i * 30, hy - R - 70 - (i % 2) * 14); g.stroke(); } }
    if (fx.includes('tears') || o.tears) [-1, 1].forEach(s => { const x = hx + s * dx; g.fillStyle = 'rgba(130,200,255,.92)'; g.beginPath(); g.moveTo(x - 10, ey + 8); g.quadraticCurveTo(x - 14 + Math.sin(t * 8) * 3, ey + 80, x - 4, ey + 120); g.lineTo(x + 8, ey + 120); g.quadraticCurveTo(x + 14, ey + 70, x + 10, ey + 8); g.fill(); });
    if (fx.includes('shine')) { g.fillStyle = '#fff6c0'; [[R * 1.1, -R * .7, 16], [-R * 1.15, -R * .4, 11], [R * .9, R * .1, 9]].forEach(([a, b, r], i) => { const k = .7 + .3 * Math.sin(t * 6 + i); g.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, rr = (j % 2 ? r * .3 : r) * k; g.lineTo(hx + a + Math.cos(an) * rr, hy + b + Math.sin(an) * rr); } g.fill(); }); }
    if (fx.includes('question')) { g.save(); g.font = "900 110px 'Inter Display', Inter, sans-serif"; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = K; g.strokeText('?', hx + R * .9, hy - R * 1.05 + Math.sin(t * 4) * 6); g.fillStyle = '#ffffff'; g.fillText('?', hx + R * .9, hy - R * 1.05 + Math.sin(t * 4) * 6); g.restore(); } }
  // the hair: a flat cap with a jagged sawtooth outline; styles change the silhouette and the fringe
  function sawPath(g, pts, amp, step) { g.beginPath(); for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step)), nx = (y1 - y0) / L, ny = -(x1 - x0) / L;
      for (let k = 0; k < n; k++) { const u = k / n, u2 = (k + .5) / n; if (i === 0 && k === 0) g.moveTo(x0, y0); else g.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); g.lineTo(x0 + (x1 - x0) * u2 + nx * amp, y0 + (y1 - y0) * u2 + ny * amp); } } g.closePath(); }
  function hair(g, S, hx, hy, R, back) { const H = S.hair || {}, col = H.col || '#1a141c', st = H.style || 'short', amp = H.jag ?? 5, step = H.step ?? 90;
    const arc = (a0, a1, r, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [hx + Math.cos(a) * r, hy + Math.sin(a) * r]; });
    if (back) { if (st === 'long' || st === 'tied') { const L = R * (H.len || 1.6); sawPath(g, [...arc(Math.PI * .95, Math.PI * 2.05, R * 1.08, 14), [hx + R * 1.02, hy + L], [hx - R * 1.02, hy + L]], amp * .7, step); ink(g, shade(col, .85)); }
      if (st === 'flame') { const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.02 + .96 * i / 16), r = i % 2 ? R * 1.0 : R * (1.32 + (i % 4 === 0 ? .14 : 0)); pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r * 1.05]); } P(g, [[hx - R * .98, hy - R * .05], ...pts, [hx + R * .98, hy - R * .05]], .05); ink(g, shade(col, .8)); return; }
      if (st === 'spiky' || st === 'wild') { const pts = [], n = st === 'wild' ? 9 : 7; for (let i = 0; i <= n * 2; i++) { const a = Math.PI * (.88 + 1.24 * i / (n * 2)), r = i % 2 ? R * 1.04 : R * (1.22 + ((i * 7) % 5) * .025); pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r]); } P(g, [[hx - R * .98, hy + R * .3], ...pts, [hx + R * .98, hy + R * .3]]); ink(g, col); }
      if (st === 'bun') { circ(g, hx, hy - R * 1.05, R * .38); ink(g, col); } return; }
    // front cap: covers the top of the head down to a fringe line, sides come down past the ears
    const fy = hy - R * (H.fringe ?? .1), side = R * (H.side ?? .45);
    if (st === 'flame') { const cap = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.04 + .92 * i / 12), r = i % 2 ? R * 1.02 : R * 1.2; cap.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r]); }
      P(g, [[hx - R * 1.0, hy - R * .02], ...cap, [hx + R * 1.0, hy - R * .02], [hx + R * .72, hy - R * .42], [hx + R * .35, hy - R * .5], [hx + R * .12, hy - R * .36], [hx - R * .12, hy - R * .52], [hx - R * .42, hy - R * .44], [hx - R * .76, hy - R * .4]], .12); ink(g, col);
      g.save(); g.clip(); g.strokeStyle = shade(col, 1.35); g.lineWidth = 6; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(hx + i * R * .2, hy - R * .45); g.lineTo(hx + i * R * .26, hy - R * 1.2); g.stroke(); } g.restore(); return; }
    const cap = [...arc(Math.PI * .97, Math.PI * 2.03, R * 1.04, 18), [hx + R * 1.0, hy + side]];
    const fr = st === 'swept' ? [[hx + R * .9, hy + R * .35], [hx + R * .1, fy + R * .1], [hx - R * .5, fy - R * .05], [hx - R * .98, fy + R * .05]]
      : st === 'buzz' ? [[hx + R * .9, hy - R * .3], [hx, hy - R * .42], [hx - R * .9, hy - R * .3]]
      : [[hx + R * .92, hy + R * .3], [hx + R * .7, fy - R * .05], [hx + R * .52, fy + R * .1], [hx + R * .2, fy - R * .3], [hx - R * .05, fy + R * .05], [hx - R * .3, fy - R * .25], [hx - R * .6, fy + R * .12], [hx - R * .8, fy - R * .02], [hx - R * .94, hy + R * .3]];
    sawPath(g, [...cap, ...fr, [hx - R * 1.0, hy + side]], amp, step); ink(g, col);
    g.save(); g.clip(); g.strokeStyle = shade(col, 1.35); g.lineWidth = 6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(hx + i * R * .22, hy - R * .95); g.quadraticCurveTo(hx + i * R * .26, hy - R * .6, hx + i * R * .3, fy + R * .05); g.stroke(); } g.restore();
    if (S.headband) { g.beginPath(); g.rect(hx - R * 1.02, hy - R * .52, R * 2.04, R * .2); ink(g, S.headband, 6); } }

  // 2D arm poses: per arm [shoulder angle from straight down (+ = out/up), elbow bend (+ = outward, - = across the body)] (index 0 = right arm, on the viewer's left)
  const POSE = { idle: [[.12, -.25], [.12, -.25]], hips: [[.85, -2.0], [.85, -2.0]], wave: [[2.55, .4], [.12, -.25]], point: [[1.5, -.05], [.12, -.25]], up: [[2.7, .15], [2.7, .15]], cheer: [[2.65, .2], [.12, -.25]],
    fists: [[.35, -2.0], [.35, -2.0]], punch: [[1.6, 0], [.4, -2.1]], cross: [[.3, -2.25], [.35, -2.15]], cheeks: [[.3, -2.65], [.3, -2.65]], chin: [[.25, -2.75], [.3, -2.1]], hold: [[.4, -1.25], [.12, -.25]], show: [[1.1, -.7], [.12, -.25]],
    sword: [[2.9, .25], [.3, -.6]], slash: [[1.25, -.3], [.5, .4]], grab: [[1.3, -.25], [1.3, -.25]], strain: [[.3, .25], [.3, .25]], shrug: [[.9, 1.1], [.9, 1.1]], sad: [[.04, -.1], [.04, -.1]], eat: [[.25, -2.55], [.35, -1.9]], reach: [[1.65, -.1], [.12, -.25]], face: [[.25, -2.85], [.12, -.25]], hug: [[1.1, -1.5], [1.1, -1.5]] };

  const LEGS = { stand: { w: 0, drop: 0, lift: [0, 0], kx: [0, 0] }, wide: { w: 45, drop: 20, lift: [0, 0], kx: [0, 0] }, ready: { w: 60, drop: 70, lift: [0, 0], kx: [0, 0] }, crouch: { w: 75, drop: 160, lift: [0, 0], kx: [0, 0] },
    squat: { w: 100, drop: 240, lift: [0, 0], kx: [0, 0] }, sit: { w: 40, drop: 300, lift: [0, 0], kx: [10, 10] }, jump: { w: 15, drop: 40, lift: [130, 130], kx: [0, 0] }, tiptoe: { w: 0, drop: -10, lift: [16, 16], kx: [0, 0] },
    kickR: { w: 10, drop: 20, lift: [330, 0], kx: [150, 0] }, kickL: { w: 10, drop: 20, lift: [0, 330], kx: [0, 150] }, stepR: { w: 0, drop: 10, lift: [80, 0], kx: [20, 0] }, stepL: { w: 0, drop: 10, lift: [0, 80], kx: [0, 20] }, cross: { w: -40, drop: 0, lift: [0, 6], kx: [0, -30] } };
  Object.assign(POSE, { twohand: [[.55, -1.55], [.75, -1.85]], overhead: [[2.75, -.35], [2.85, -.5]], chop: [[.6, -1.0], [.62, -1.5]], run: [[.35, -1.6], [.35, -1.6]], balance: [[1.55, .1], [1.55, .1]], guard: [[.75, -2.45], [.85, -2.3]],
    windup: [[2.2, .7], [.6, .2]], throw: [[1.35, -.2], [.4, -.3]], carry: [[2.75, -.7], [2.75, -.7]], knees: [[.25, -.05], [.25, -.05]], flex: [[1.45, 1.6], [1.45, 1.6]], stretch: [[1.57, 0], [.4, -.5]], pray: [[.45, -2.2], [.45, -2.2]], stab: [[.45, -2.55], [.55, -2.25]] });

  // ================= SIDE PROFILE (facing right; o.flip faces left) =================
  // used when a character walks or runs across the frame: profile head and face, hair from the side, a narrower torso,
  // near and far limbs (the far ones drawn behind and darker), a real stride with knee bend and heel-to-toe feet
  const SIDEARM = { idle: [.12, .25], hold: [.7, 1.3], point: [1.55, .05], punch: [1.6, 0], up: [2.8, .2], cheer: [2.7, .3], wave: [2.6, .5], fists: [.5, 1.9], hips: [-.3, 1.6], cross: [.5, 1.8], cheeks: [1.0, 2.6], sword: [2.9, .3], slash: [1.3, .1], twohand: [.7, 1.4], run: [.3, 1.6], reach: [1.6, .1], knees: [.3, .2], strain: [.2, .4], windup: [-.9, .8], throw: [1.6, .1] };
  const dk = c => shade(c, .78);
  function paperSide(g, o, S) { const t = o.t || 0, ph = o.ph || 0, skin = S.skin || '#f4e2cc', R = 136 * (S.headS || 1), legH = S.legH || 470, torTop = -(legH + 255 * (S.torsoS || 1)), Wd = 168 * (S.build || 1) * .88;
    const LAY = S.layers || [{ type: 'jacket', col: (S.top || {}).col || '#2a3048' }], outer = LAY[LAY.length - 1], inner = LAY.length > 1 ? LAY[LAY.length - 2] : null, bc = (S.bottom && S.bottom.col) || '#24243a', legC = S.legCol || bc;
    const run = !!o.run, rate = o.walkRate || (run ? 12 : 7.5), wk = (o.walk || o.run) ? t * rate : null, sw = run ? .75 : .48, L1 = legH * .5, L2 = legH * .5;
    const exName = o.expr && o.expr !== 'auto' ? o.expr : (wk != null ? (run ? 'determined' : 'neutral') : 'neutral'), X = EX[exName] || EX.neutral;
    // legs: hip angle swings, the knee bends while the leg travels forward, the foot stays level
    const legPose = i => { const f = wk != null ? wk + i * Math.PI : 0, th = wk != null ? Math.sin(f) * sw : (i ? .06 : -.06), kb = wk != null ? Math.max(0, Math.cos(f)) * (run ? 1.3 : .75) + (run ? .2 : 0) : .04;
      const K = [Math.sin(th) * L1, Math.cos(th) * L1], A2 = [K[0] + Math.sin(th - kb) * L2, K[1] + Math.cos(th - kb) * L2]; return { th, kb, K, A: A2 }; };
    const LPs = [legPose(0), legPose(1)], low = Math.max(LPs[0].A[1], LPs[1].A[1]), hipY = -(low + 24) - (o.jump || 0) * 300;   // the lowest ankle rests 24 above the floor
    g.save(); g.translate(o.x + (o.shake ? Math.sin(t * 50) * 8 * o.shake : 0), o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
    if (o.shadow !== false) { ell(g, 0, 4, 150, 20); g.fillStyle = 'rgba(20,10,24,.3)'; g.fill(); }
    const ln = (run ? .12 : .04) + (o.lean || 0); g.translate(0, hipY + legH); const hip = [0, -legH];
    const leg = (i, far) => { const L = LPs[i], H0 = hip, K0 = [hip[0] + L.K[0], hip[1] + L.K[1]], Aa = [hip[0] + L.A[0], hip[1] + L.A[1]], c = far ? dk(legC) : legC;
      const n1 = (p2, q) => { const ex = q[0] - p2[0], ey = q[1] - p2[1], l = Math.hypot(ex, ey) || 1; return [-ey / l, ex / l]; }, na = n1(H0, K0), nb = n1(K0, Aa), nm = [(na[0] + nb[0]) / 2, (na[1] + nb[1]) / 2], mk = 1 / Math.max(.5, Math.hypot(nm[0], nm[1]));
      const shape = (w0, wk2, w1, col) => { P(g, [[H0[0] + na[0] * w0, H0[1] + na[1] * w0], [K0[0] + nm[0] * wk2, K0[1] + nm[1] * wk2], [Aa[0] + nb[0] * w1, Aa[1] + nb[1] * w1], [Aa[0] - nb[0] * w1, Aa[1] - nb[1] * w1], [K0[0] - nm[0] * wk2, K0[1] - nm[1] * wk2], [H0[0] - na[0] * w0, H0[1] - na[1] * w0]], .3); ink(g, col); };
      const ls = S.legS || 1; if (S.shinW) { const cfp = [K0[0] + (Aa[0] - K0[0]) * .2, K0[1] + (Aa[1] - K0[1]) * .2]; P(g, [[cfp[0] + nb[0] * S.shinW, cfp[1] + nb[1] * S.shinW], [Aa[0] + nb[0] * S.shinW * .9, Aa[1] + nb[1] * S.shinW * .9], [Aa[0] - nb[0] * S.shinW * .9, Aa[1] - nb[1] * S.shinW * .9], [cfp[0] - nb[0] * S.shinW, cfp[1] - nb[1] * S.shinW]], .3); ink(g, far ? dk(S.legLow || skin) : (S.legLow || skin));
        const tw = S.thighW; P(g, [[H0[0] + na[0] * tw, H0[1] + na[1] * tw], [K0[0] + nm[0] * tw * mk, K0[1] + nm[1] * tw * mk], [cfp[0] + nb[0] * tw * 1.05, cfp[1] + nb[1] * tw * 1.05], [cfp[0] - nb[0] * tw * 1.05, cfp[1] - nb[1] * tw * 1.05], [K0[0] - nm[0] * tw * mk, K0[1] - nm[1] * tw * mk], [H0[0] - na[0] * tw, H0[1] - na[1] * tw]], .3); ink(g, c); }
      else shape(50 * ls, 46 * mk * ls, 40 * ls, c); if (S.legLow && !S.shinW) { const k2 = [(K0[0] + Aa[0]) / 2, (K0[1] + Aa[1]) / 2]; P(g, [[K0[0] + nb[0] * 44, K0[1] + nb[1] * 44], [Aa[0] + nb[0] * 40, Aa[1] + nb[1] * 40], [Aa[0] - nb[0] * 40, Aa[1] - nb[1] * 40], [K0[0] - nb[0] * 44, K0[1] - nb[1] * 44]], .25); ink(g, far ? dk(S.legLow) : S.legLow); }
      if (S.wraps) { P(g, [[K0[0] + nb[0] * 44, K0[1] + nb[1] * 44], [Aa[0] + nb[0] * 41, Aa[1] + nb[1] * 41], [Aa[0] - nb[0] * 41, Aa[1] - nb[1] * 41], [K0[0] - nb[0] * 44, K0[1] - nb[1] * 44]], .25); ink(g, far ? dk(S.wraps) : S.wraps); }
      if (S.cuffs) { const q = [K0[0] + (Aa[0] - K0[0]) * .2, K0[1] + (Aa[1] - K0[1]) * .2], cw2 = S.thighW ? S.thighW * 1.15 : 52; g.save(); g.translate(q[0], q[1]); g.rotate(Math.atan2(Aa[1] - K0[1], Aa[0] - K0[0]) - Math.PI / 2); g.beginPath(); g.roundRect(-cw2, -14, cw2 * 2, 28, 12); ink(g, far ? dk(S.cuffs) : S.cuffs, 6); g.restore(); }
      // the foot: heel under the ankle, toe pointing forward; it rolls onto the toe as the leg lifts
      const roll = wk != null ? Math.max(0, -Math.cos(wk + i * Math.PI)) * .35 * (Math.sin(wk + i * Math.PI) < 0 ? 1 : 0) : 0; g.save(); g.translate(Aa[0], Aa[1]); g.rotate(-roll); P(g, [[-26, -14], [20, -16], [62, -6], [66, 12], [-28, 14]], .4); ink(g, far ? dk(S.shoes || '#3a2a22') : (S.shoes || '#3a2a22'));
      if (S.sandals) { g.strokeStyle = far ? dk(S.sandals) : S.sandals; g.lineWidth = 8; g.beginPath(); g.moveTo(-10, -12); g.lineTo(30, -10); g.stroke(); } g.restore(); };
    const armPose = i => { const nm = (o.arms && SIDEARM[o.arms]) ? o.arms : (wk != null ? (run ? 'run' : 'idle') : (o.arms || 'idle')), base = SIDEARM[nm] || SIDEARM.idle, f = wk != null ? wk + i * Math.PI : 0;
      const swing = wk != null && (nm === 'idle' || nm === 'run') ? -Math.sin(f) * (run ? .9 : .55) : .04 * Math.sin(t * 1.3 + i); return [base[0] + swing, base[1] + (wk != null && nm === 'run' ? 0 : Math.max(0, -Math.sin(f)) * .3)]; };
    const shoulder = [-Wd * .05, torTop + 56];
    const arm = (i, far) => { const [a, b] = armPose(i), U = 160, F = 145 * (i === 0 ? (o.stretch || 1) : 1), el = [shoulder[0] + Math.sin(a) * U, shoulder[1] + Math.cos(a) * U], h = [el[0] + Math.sin(a + b) * F, el[1] + Math.cos(a + b) * F];
      const sleeved = outer.sleeve !== 'none' || (inner && inner.sleeve !== 'none' && inner.type !== 'bare'), col = (i === 0 ? o.hakiR : o.hakiL) ? '#1c1418' : sleeved ? (outer.sleeve !== 'none' ? outer.col : inner.col) : skin, c2 = far ? dk(col) : col;
      const n1 = (p2, q) => { const ex = q[0] - p2[0], ey = q[1] - p2[1], l = Math.hypot(ex, ey) || 1; return [-ey / l, ex / l]; }, na = n1(shoulder, el), nb = n1(el, h), nm2 = [(na[0] + nb[0]) / 2, (na[1] + nb[1]) / 2], mk = 1 / Math.max(.5, Math.hypot(nm2[0], nm2[1])), W0 = (sleeved ? 44 : 34) * (S.armS || 1), W1 = (sleeved ? 40 : 28) * (S.armS || 1);
      P(g, [[shoulder[0], shoulder[1] - W0], [shoulder[0] + na[0] * W0, shoulder[1] + na[1] * W0], [el[0] + nm2[0] * W0 * mk, el[1] + nm2[1] * W0 * mk], [h[0] + nb[0] * W1, h[1] + nb[1] * W1], [h[0] - nb[0] * W1, h[1] - nb[1] * W1], [el[0] - nm2[0] * W0 * mk, el[1] - nm2[1] * W0 * mk], [shoulder[0] - na[0] * W0, shoulder[1] - na[1] * W0]], .32); ink(g, c2);
      if (sleeved && outer.cuffRoll) { const q = [el[0] + (h[0] - el[0]) * .15, el[1] + (h[1] - el[1]) * .15]; ell(g, q[0], q[1], W0 * 1.05, 16, Math.atan2(h[1] - el[1], h[0] - el[0]) + Math.PI / 2); ink(g, far ? dk(outer.cuffRoll) : outer.cuffRoll, 6); }
      const d = [(h[0] - el[0]) / F, (h[1] - el[1]) / F], hc = [h[0] + d[0] * 32, h[1] + d[1] * 32]; circ(g, hc[0], hc[1], 36); ink(g, far ? dk(S.hands || skin) : (S.hands || skin)); g.strokeStyle = 'rgba(40,20,20,.5)'; g.lineWidth = 4; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(hc[0] + 6, hc[1] + k * 11); g.lineTo(hc[0] + 26, hc[1] + k * 12); g.stroke(); } return hc; };
    // draw order: far arm, far leg, near leg, body, near arm, head
    g.save(); g.translate(0, -legH); g.rotate(ln * .5); g.translate(0, legH); arm(1, true); g.restore();
    leg(1, true); leg(0, false);
    g.save(); g.translate(0, -legH); g.rotate(ln); g.translate(0, legH);
    // seat of the trousers / shorts
    P(g, [[-Wd * .95, -legH - 60], [Wd * .85, -legH - 60], [Wd * .9, -legH + 50], [-Wd * 1.0, -legH + 60]], .3); ink(g, bc);
    // torso in profile: back panel in the outer colour, the open front showing the inner layer, collar, sash
    const hem = outer.type === 'coat' ? Math.max(-legH * (outer.len ?? .32), -legH + 14) : -legH + 14, body = () => P(g, [[-Wd * .5, torTop - 8], [Wd * .4, torTop - 8], [Wd * .88, torTop + 40], [Wd * .98, torTop + (hem - torTop) * .35], [Wd * .86, torTop + (hem - torTop) * .75], [Wd * .9, hem], [-Wd * .95, hem], [-Wd * .9, torTop + (hem - torTop) * .6], [-Wd * 1.0, torTop + (hem - torTop) * .2], [-Wd * .9, torTop + 24]], .42);
    body(); ink(g, outer.col); body(); pattern(g, outer.pat, outer.col, outer.pat2 || '#ffffff', [-Wd * 1.2, torTop, Wd * 1.2, hem]); body(); g.lineWidth = LW; g.strokeStyle = K; g.stroke();
    if ((outer.open || 0) > 0 && inner) { P(g, [[Wd * .45, torTop - 4], [Wd * .82, torTop + 26], [Wd * .88, Math.min(hem, -legH + 10)], [Wd * .5, Math.min(hem, -legH + 10)]], .2); ink(g, inner.col, 6); if (inner.scarX) { g.strokeStyle = '#c8605a'; g.lineWidth = 9; g.beginPath(); g.moveTo(Wd * .55, torTop + 40); g.lineTo(Wd * .8, torTop + 120); g.moveTo(Wd * .8, torTop + 40); g.lineTo(Wd * .55, torTop + 120); g.stroke(); }
      P(g, [[Wd * .42, torTop - 4], [Wd * .5, torTop - 4], [Wd * .52, hem], [Wd * .44, hem]], 0); ink(g, outer.band || shade(outer.col, .7), 5); }
    if (outer.buttons) [.2, .36, .52, .68].forEach(u => { circ(g, Wd * .38, torTop + (hem - torTop) * u, 8); ink(g, outer.buttonCol || '#f2e6c8', 3); });
    if (S.sash) { const y = -legH - 60; P(g, [[-Wd * 1.0, y], [Wd * .9, y], [Wd * .92, y + 46], [-Wd * 1.02, y + 46]], .15); ink(g, S.sash, 6); if (S.knot) { g.beginPath(); g.moveTo(Wd * .7, y + 24); g.lineTo(Wd * .75, y + 90); g.moveTo(Wd * .7, y + 24); g.lineTo(Wd * .88, y + 84); g.lineWidth = 9; g.strokeStyle = shade(S.sash, .7); g.stroke(); } }
    if (S.belt) { const y = -legH - 40; P(g, [[-Wd * 1.0, y], [Wd * .9, y], [Wd * .9, y + 30], [-Wd * 1.0, y + 30]], 0); ink(g, S.belt, 5); g.beginPath(); g.rect(Wd * .6, y - 3, 34, 36); ink(g, '#e8c050', 4); }
    if (S.hatBack) { g.beginPath(); g.moveTo(Wd * .45, torTop + 6); g.quadraticCurveTo(0, torTop + 60, -Wd * .9, torTop + 90); g.lineWidth = 5; g.strokeStyle = '#5a4a3a'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = S.hatCord || '#e8dcc0'; g.stroke(); }
    if (S.studs) for (let k = 0; k < 5; k++) { circ(g, -Wd * .6 + k * Wd * .3, torTop + 24, 7); ink(g, '#c8c8d0', 3); }
    // head in profile
    const hx = Wd * .08, hy = torTop - R * .86, tilt = (o.tilt || 0) + (run ? .08 : .03) + (wk != null ? Math.sin(wk * 2) * .02 : .02 * Math.sin(t * .6));
    g.save(); g.translate(hx, hy + R); g.rotate(tilt); g.translate(-hx, -hy - R);
    const H = S.hair || {}, hcol = H.col || '#1a141c';
    if (H.style === 'long' || H.style === 'longBangs') { P(g, [[hx - R * .9, hy - R * .3], [hx - R * .2, hy - R], [hx - R * 1.05, hy + R * (H.len || 1.4)], [hx - R * .3, hy + R * (H.len || 1.4)]], .3); ink(g, shade(hcol, .85)); }
    circ(g, hx, hy, R); const gr = g.createRadialGradient(hx + R * .2, hy - R * .4, 10, hx, hy, R * 1.05); gr.addColorStop(0, shade(skin, .99)); gr.addColorStop(.75, shade(skin, .95)); gr.addColorStop(1, shade(skin, .88)); g.fillStyle = gr; g.fill(); g.lineWidth = LW + 2; g.strokeStyle = K; g.stroke();
    // the profile eye, brow and mouth
    const ex = hx + R * .5, ey = hy + R * .04, bl = (t + ph) % 3.6 < .12;
    if (o.observe) { const gr = g.createRadialGradient(ex, ey, 2, ex, ey, 70); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, 'rgba(255,80,110,.75)'); gr.addColorStop(1, 'rgba(255,40,80,0)'); g.save(); g.fillStyle = gr; g.beginPath(); g.arc(ex, ey, 70, 0, 7); g.fill(); g.restore(); }
    if (bl || X.eye === 'closed' || X.eye === 'arc') { g.beginPath(); g.moveTo(ex - 16, ey + 2); g.quadraticCurveTo(ex, ey + (X.eye === 'arc' ? -14 : 10), ex + 16, ey + 2); g.lineWidth = 8; g.strokeStyle = K; g.stroke(); }
    else if (X.eye === 'x') { g.beginPath(); g.moveTo(ex + 12, ey - 16); g.lineTo(ex - 10, ey); g.lineTo(ex + 12, ey + 16); g.lineWidth = 8; g.strokeStyle = K; g.stroke(); }
    else { const lid = X.lid ?? 1; g.save(); ell(g, ex, ey, 15, 20 * lid + 2); g.fillStyle = '#fbf6ee'; g.fill(); g.clip(); circ(g, ex + 4, ey + 2, 13); g.fillStyle = (S.face || {}).iris || '#3a2414'; g.fill(); circ(g, ex + 5, ey + 3, 6); g.fillStyle = K; g.fill(); circ(g, ex + 1, ey - 5, 4); g.fillStyle = '#fff'; g.fill(); g.restore(); ell(g, ex, ey, 15, 20 * lid + 2); g.lineWidth = 4; g.strokeStyle = K; g.stroke(); g.beginPath(); g.moveTo(ex - 18, ey - 14 * lid); g.quadraticCurveTo(ex, ey - 24 * lid - 4, ex + 20, ey - 16 * lid); g.lineWidth = 9; g.stroke(); }
    { const bi = (X.brow[0]) * 24, bo = (X.brow[1]) * 24; g.beginPath(); g.moveTo(ex + 18, ey - 42 - bi); g.quadraticCurveTo(ex, ey - 50 - (bi + bo) / 2, ex - 20, ey - 42 - bo); g.lineWidth = 8; g.strokeStyle = K; g.stroke(); }
    const mx = hx + R * .66, my = hy + R * .44, talk = o.talk || 0; g.lineCap = 'round';
    if (X.mouth === 'shout' || X.mouth === 'laugh' || X.mouth === 'grin' || talk > .12) { const hgt = 8 + Math.max(talk, X.mouth === 'grin' ? .4 : .8) * 26; g.beginPath(); g.moveTo(mx - 22, my - 4); g.lineTo(mx + 10, my - 6); g.quadraticCurveTo(mx + 6, my + hgt, mx - 16, my + hgt * .8); g.closePath(); ink(g, '#5a1a20', 5); }
    else if (X.mouth === 'eel') { g.beginPath(); g.moveTo(mx - R * .7, my - 20); g.lineTo(mx + 18, my - 14); g.quadraticCurveTo(mx, my + 70, mx - R * .5, my + 40); g.closePath(); ink(g, '#4a0e14', 6); }
    else { g.beginPath(); g.moveTo(mx - 18, my); g.quadraticCurveTo(mx - 4, my + (X.mouth === 'frown' ? -6 : 8), mx + 8, my - 2); g.lineWidth = 6; g.strokeStyle = K; g.stroke(); }
    if ((S.face || {}).scar === 'stitch' && o.flip) { g.strokeStyle = '#a8302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(ex - 14, ey + 36); g.lineTo(ex + 18, ey + 32); g.moveTo(ex - 4, ey + 26); g.lineTo(ex, ey + 44); g.moveTo(ex + 8, ey + 25); g.lineTo(ex + 11, ey + 42); g.stroke(); }
    if (S.scarf && !o.unmask) { const sc = S.scarf, pf = [[hx + R * .95, hy + R * .5, R * .26], [hx + R * .7, hy + R * .38, R * .28], [hx + R * .35, hy + R * .42, R * .3], [hx, hy + R * .5, R * .32], [hx - R * .4, hy + R * .62, R * .32], [hx - R * .85, hy + R * .75, R * .3], [hx + R * 1.0, hy + R * .85, R * .3], [hx + R * .6, hy + R * 1.05, R * .32], [hx + R * .1, hy + R * 1.1, R * .34], [hx - R * .45, hy + R * 1.08, R * .32], [hx - R * .9, hy + R * 1.0, R * .28]];
      g.strokeStyle = K; g.lineWidth = 14; pf.forEach(([x, y, r]) => { circ(g, x, y, r); g.stroke(); }); g.fillStyle = sc; pf.forEach(([x, y, r]) => { circ(g, x, y, r); g.fill(); }); g.fillStyle = 'rgba(255,255,255,.35)'; pf.slice(0, 5).forEach(([x, y, r]) => { ell(g, x - r * .2, y - r * .3, r * .45, r * .25); g.fill(); }); }
    // hair: a cap over the top and back with a jagged edge and the fringe at the front
    const st = H.style || 'spiky', spk = st === 'spiky' || st === 'wild' || st === 'flame', pts = [], n = spk ? 13 : 0;
    if (st === 'flame') pts.push([hx + R * .62, hy - R * .42], [hx + R * .9, hy - R * .5], [hx + R * 1.04, hy - R * .55]); else pts.push([hx + R * .5, hy - R * .12], [hx + R * .82, hy - R * .2], [hx + R * 1.06, hy - R * .3]);
    if (spk) for (let k = 0; k <= n * 2; k++) { const th = -.42 - k * (3.4 / (n * 2)), r = k % 2 ? R * 1.02 : R * (1.2 + ((k * 7) % 3) * .05); pts.push([hx + Math.cos(th) * r, hy + Math.sin(th) * r]); }
    else [[hx + R * .4, hy - R * .92], [hx - R * .3, hy - R * 1.06], [hx - R * .95, hy - R * .5], [hx - R * 1.04, hy + R * .2], [hx - R * .82, hy + R * .62]].forEach(q => pts.push(q));
    pts.push([hx - R * .6, hy + R * .62], [hx - R * .42, hy + R * .25], [hx - R * .15, hy - R * .02], [hx + R * .05, hy - R * .3], [hx + R * .18, hy - R * .06], [hx + R * .3, hy - R * .34], [hx + R * .4, hy - R * .02]);
    P(g, pts, .08); ink(g, hcol); g.save(); P(g, pts, .08); g.clip(); g.strokeStyle = shade(hcol, 1.6); g.lineWidth = 5; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(hx - R * .1, hy - R * .1, R * (.55 + k * .12), -2.6, -1.4); g.stroke(); } g.restore();
    g.restore(); g.restore();
    const near = arm(0, false);
    const M = g.getTransform(), tp = p2 => { const q = M.transformPoint({ x: p2[0], y: p2[1] }); return [q.x, q.y]; }; const hp = tp([hx, hy - R * .74]), fp = tp([hx + R * .3, hy + R * .1]);
    o.__anch = { head: hp, face: fp, headR: R * Math.abs(M.a), hand: tp(near), handL: tp(near), handAng: Math.PI / 2, handAngL: Math.PI / 2, hip: tp([-Wd * .6, -legH - 10]), back: tp([-Wd * .95, torTop + 90]), side: true, tilt: tilt * (o.flip ? -1 : 1), flip: !!o.flip };
    g.restore(); }

  // ---- forms and haki: Gear Second (pink skin, steam), Gear Fourth Snakeman (haki-black limbs with red flame marks, flaring hair, steam),
  //      Armament Haki on the arms (o.haki = 'arms' | 'right'), Observation Haki (o.observe: glowing eyes), Conqueror's Haki (o.conqueror: black-red lightning)
  const mixHex = (a, b, k) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = (x, y) => Math.round(x + (y - x) * k); return '#' + [f(A >> 16, B >> 16), f(A >> 8 & 255, B >> 8 & 255), f(A & 255, B & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  function applyForm(S, o) { if (!S) return { S, o };
    if (o.haki === 'arms' || o.haki === 'both') { o.hakiR = 1; o.hakiL = 1; } if (o.haki === 'right') o.hakiR = 1;
    if (o.gear === 'second') { const sk = mixHex(S.skin || '#f4e2cc', '#f06a84', .5); S = Object.assign({}, S, { skin: sk, legLow: S.legLow ? sk : S.legLow, hands: sk, layers: (S.layers || []).map(L => L.type === 'bare' ? Object.assign({}, L, { col: sk }) : L) }); o.steam = 1; }
    if (o.gear === 'snakeman' || o.gear === 'fourth') { S = Object.assign({}, S, { hair: Object.assign({}, S.hair, { style: 'flame', col: '#1a0c10' }), build: (S.build || 1) * 1.08, armS: (S.armS || 1) * 1.12, thighW: S.thighW ? S.thighW * 1.08 : S.thighW, shinW: S.shinW ? S.shinW * 1.4 : S.shinW, legLow: '#1c1418', hands: '#1c1418' }); o.hakiR = 1; o.hakiL = 1; o.flames = 1; o.steam = 1; if (!o.expr) o.expr = 'fierce'; }
    return { S, o }; }
  function steamFx(g, o, top, w) { const t = o.t || 0; for (let k = 0; k < 14; k++) { const u = ((t * .55 + k / 14) % 1), sd = k % 2 ? 1 : -1, x = sd * (w * .75 + (k * 37 % 90) + u * 120) + Math.sin(t * 2 + k) * 18, y = top + 140 - u * 420; g.globalAlpha = Math.sin(u * Math.PI) * .75; circ(g, x, y, 26 + u * 52); g.fillStyle = '#fbf8fa'; g.fill(); } g.globalAlpha = 1; }
  function crackle(g, o, cx, cy, r) { const t = o.t || 0, rr = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(Math.floor(t * 14) + 3);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + rr() * .5; let x = cx + Math.cos(a) * r * .3, y = cy + Math.sin(a) * r * .45; const pts = [[x, y]]; for (let j = 0; j < 6; j++) { x += Math.cos(a) * r * .12 + (rr() - .5) * 70; y += Math.sin(a) * r * .14 + (rr() - .5) * 70; pts.push([x, y]); }
      [[3, '#ffd0d6'], [8, '#ff2a3a'], [20, '#120408']].forEach(([lw, c]) => { g.beginPath(); pts.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineWidth = lw; g.strokeStyle = c; g.lineJoin = 'miter'; g.stroke(); }); } }
  window.paper2D = function (g, o) {
    let S0 = typeof o.c === 'string' ? PAPER[o.c] : o.c; ({ S: S0, o } = applyForm(S0, o));
    if (o.view === 'side') return paperSide(g, o, S0); const S = S0, t = o.t || 0, ph = o.ph || 0, skin = S.skin || '#f4e2cc';
    const R = 136 * (S.headS || 1), legH = S.legH || 470, torTop = -(legH + 255 * (S.torsoS || 1)), torW = 168 * (S.build || 1), coatHem = S.coat ? -legH * (S.coatLen ?? .32) : -legH + 14;
    const pa = POSE[o.arms] || POSE.idle, pb = o.arms2 ? POSE[o.arms2] || POSE.idle : null, k = pb && o.mix != null ? eio(Math.min(1, Math.max(0, o.mix))) : 0;
    const Q0 = [0, 1].map(i => [lerp(pa[i][0], pb ? pb[i][0] : pa[i][0], k), lerp(pa[i][1], pb ? pb[i][1] : pa[i][1], k)]);
    // ---- fluid motion: each new pose eases in with a little overshoot, forearms trail the upper arms, nothing ever stops completely, the voice drives hand gestures ----
    const LT = o.__lt ?? t, PL = o.poses, backOut = x => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    const poseAt = tt => { if (!PL) return { Q: Q0, u: 1, name: k > .5 ? o.arms2 : (o.arms || 'idle'), age: 9 }; let i = 0; while (i < PL.length - 1 && tt >= PL[i + 1][0] - .12) i++; const cur = POSE[PL[i][1]] || POSE.idle;
      if (i === 0) return { Q: cur, u: 1, name: PL[0][1], age: tt - PL[0][0] + 9 }; const prv = POSE[PL[i - 1][1]] || POSE.idle, t0 = PL[i][0] - .12, u = Math.min(1, Math.max(0, (tt - t0) / .5)), e = backOut(u);
      return { Q: [0, 1].map(j => [lerp(prv[j][0], cur[j][0], e), lerp(prv[j][1], cur[j][1], e)]), u, name: PL[i][1], age: tt - t0 }; };
    const P1 = poseAt(LT), P2 = poseAt(LT - .09), talkA = o.talk || 0, calm = ['idle', 'hold', 'hips', 'cross', 'show', 'point', 'chin', 'shrug'].includes(P1.name);
    const Q = [0, 1].map(j => [P1.Q[j][0] + .045 * Math.sin(t * 1.1 + ph + j * 2.1), P2.Q[j][1] + .07 * Math.sin(t * 1.7 + ph + j * 1.3)]);
    if (talkA > .05 && calm) { Q[0][0] += .22 * talkA * Math.sin(t * 3.3 + ph); Q[0][1] -= .55 * talkA * Math.max(0, Math.sin(t * 5.2 + ph)); Q[1][1] -= .25 * talkA * Math.max(0, Math.sin(t * 4.1 + 1)); }
    if (P1.name === 'wave') Q[0][1] += Math.sin(t * 9) * .4; if (P1.name === 'cheer' || P1.name === 'up') { Q[0][0] += Math.sin(t * 7) * .12; Q[1][0] += Math.sin(t * 7 + 1) * .12; }
    // the face for this moment: an explicit expression, an expression track, or the one that goes with the pose
    let exName = o.expr && o.expr !== 'auto' ? o.expr : null, exAge = P1.age; if (!exName && o.exprs) { let i = 0; while (i < o.exprs.length - 1 && LT >= o.exprs[i + 1][0]) i++; exName = o.exprs[i][1]; exAge = LT - o.exprs[i][0] + (i ? 0 : 9); } if (!exName) exName = POSE_EX[P1.name] || 'neutral';
    // body reactions: a dip through every pose change, a bounce when laughing, a recoil when shocked, a slump when sad
    const trans = P1.u < 1 ? Math.sin(Math.PI * P1.u) : 0; let xBob = -16 * trans, xLean = .04 * trans * (Q[0][0] > 1 ? -1 : 1);
    if (exName === 'laugh' || exName === 'excited') xBob -= Math.abs(Math.sin(t * 10)) * 12; if ((exName === 'shock' || exName === 'scared' || exName === 'surprised') && exAge < .8) { xLean -= .07 * Math.exp(-exAge * 3); xBob -= 30 * Math.sin(Math.min(1, exAge * 4) * Math.PI); }
    if (exName === 'sad' || exName === 'cry' || exName === 'tired') xLean += .05; if (exName === 'furious' || exName === 'strain') xLean += Math.sin(t * 40) * .006;
    const pop = exAge < .45 ? Math.sin(exAge * 24) * Math.exp(-exAge * 7) * .07 : 0, headDown = (exName === 'sad' || exName === 'cry') ? .08 : exName === 'think' ? -.06 : 0;
    const wk = o.walk || o.run ? t * (o.walkRate || (o.run ? 13 : 8)) : null, sw = wk != null ? Math.sin(wk) : 0, bob = wk != null ? -Math.abs(Math.cos(wk)) * 14 : Math.sin(t * 1.9 + ph) * 2.5, hop = o.hop ? -Math.abs(Math.sin(t * 9)) * 50 * o.hop : 0;
    const top = S.top || {}, tc = top.col || '#2a6a3a', bc = (S.bottom && S.bottom.col) || '#24243a', legC = S.legCol || bc;
    g.save(); g.translate(o.x + (o.shake ? Math.sin(t * 50) * 8 * o.shake : 0), o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); if (o.conqueror || o.steam) { const TM = g.getTransform(); o.__post = gg => { gg.save(); gg.setTransform(TM); gg.globalCompositeOperation = 'destination-over'; if (o.steam) steamFx(gg, o, torTop, torW); if (o.conqueror) crackle(gg, o, 0, torTop + 200, 470); gg.restore(); }; }
    if (o.shadow !== false) { ell(g, 0, 4, 170, 22); g.fillStyle = 'rgba(20,10,24,.3)'; g.fill(); }
    // ---- legs: hip-knee-ankle chains solved so the feet stay planted; stances, crouches, kicks, jumps, walking and running ----
    const LG = LEGS, lname = n => LG[n] || LG.stand, LP = o.legPoses, legAt = tt => { if (!LP) { const L0 = lname(o.legs || 'stand'); return { L: L0, u: 1 }; } let i = 0; while (i < LP.length - 1 && tt >= LP[i + 1][0] - .1) i++; const cur = lname(LP[i][1]); if (i === 0) return { L: cur, u: 1 };
      const prv = lname(LP[i - 1][1]), u = Math.min(1, Math.max(0, (tt - (LP[i][0] - .1)) / .42)), e = backOut(u) * .85 + eio(u) * .15, mixv = (a2, b2) => lerp(a2, b2, e);
      return { L: { w: mixv(prv.w, cur.w), drop: mixv(prv.drop, cur.drop), lift: [mixv(prv.lift[0], cur.lift[0]), mixv(prv.lift[1], cur.lift[1])], kx: [mixv(prv.kx[0], cur.kx[0]), mixv(prv.kx[1], cur.kx[1])] }, u }; };
    const LS = legAt(LT).L, run = !!o.run, stride = run ? 115 : 52, jump = o.jump || 0;
    let drop = LS.drop + (run ? 34 : 0), swayX = wk != null ? Math.sin(wk) * (run ? 6 : 11) : 6 * Math.sin(t * .5 + ph);
    g.translate(0, -jump * 300 + hop);
    // feet: ankles sit above the floor so the soles rest on it. Walking toward the camera: the swinging leg lifts its knee and lands nearer (lower on screen, a touch wider); the planted leg pushes back (higher, narrower)
    const depth = [0, 0];
    const feet = [-1, 1].map((sd, i) => { const ph2 = wk != null ? Math.sin(wk + i * Math.PI) : 0, c2 = wk != null ? Math.cos(wk + i * Math.PI) : 0, lift = LS.lift[i] + (wk != null ? Math.max(0, ph2) * stride : 0) + jump * 110; depth[i] = wk != null ? -c2 : 0;
      const ax = sd * ((S.thighW ? S.thighW * 1.05 : 56 * (S.legS || 1) ** .5) + LS.w + LS.kx[i]) - (wk != null ? Math.max(0, ph2) * sd * 12 : 0); return [ax, -lift - 24 + (wk != null ? -c2 * (run ? 22 : 14) : 0)]; });
    const hipY = -legH + drop + (bob + xBob) * .6, LL = legH * .505;
    [-1, 1].forEach((sd, i) => { const near = 1 + depth[i] * .06, H0 = [sd * 56 + swayX * .4, hipY - (wk != null ? Math.max(0, Math.sin(wk + i * Math.PI)) * 10 : 0)], A0 = feet[i], dx = A0[0] - H0[0], dy = A0[1] - H0[1], d = Math.min(Math.hypot(dx, dy), LL * 2 - .5), hh = Math.sqrt(Math.max(0, LL * LL - d * d / 4)), ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
      const Aa = [H0[0] + ux * d, H0[1] + uy * d], K0 = [(H0[0] + Aa[0]) / 2 + sd * Math.abs(uy) * hh, (H0[1] + Aa[1]) / 2 - Math.sign(ux * sd || 1) * 0 + (Math.abs(uy) < .5 ? -hh : 0)];
      const n1 = (p2, q) => { const ex = q[0] - p2[0], ey = q[1] - p2[1], l = Math.hypot(ex, ey) || 1; return [-ey / l, ex / l]; }, na = n1(H0, K0), nb = n1(K0, Aa), nm = [(na[0] + nb[0]) / 2, (na[1] + nb[1]) / 2], mk = 1 / Math.max(.5, Math.hypot(nm[0], nm[1]));
      const LS2 = S.legS || 1, W0 = 52 * near * LS2, W1 = 42 * near * LS2, Wk = 47 * mk * near * LS2, legP = (w0, wk2, w1, f0 = 0, f1 = 1) => { const at = (p2, q, f) => [p2[0] + (q[0] - p2[0]) * f, p2[1] + (q[1] - p2[1]) * f]; const s0 = f0 <= .5 ? at(H0, K0, f0 * 2) : at(K0, Aa, f0 * 2 - 1), s1 = f1 <= .5 ? at(H0, K0, f1 * 2) : at(K0, Aa, f1 * 2 - 1), nA = f0 < .5 ? na : nb, nB = f1 <= .5 ? na : nb;
        const pts = [[s0[0] + nA[0] * w0, s0[1] + nA[1] * w0]]; if (f0 < .5 && f1 > .5) pts.push([K0[0] + nm[0] * wk2, K0[1] + nm[1] * wk2]); pts.push([s1[0] + nB[0] * w1, s1[1] + nB[1] * w1], [s1[0] - nB[0] * w1, s1[1] - nB[1] * w1]); if (f0 < .5 && f1 > .5) pts.push([K0[0] - nm[0] * wk2, K0[1] - nm[1] * wk2]); pts.push([s0[0] - nA[0] * w0, s0[1] - nA[1] * w0]); P(g, pts, .3); };
      const cf = S.cuffAt ?? .6;
      if (S.shinW) { legP(S.shinW, S.shinW * 1.05, S.shinW * .92, cf - .04, 1); ink(g, S.legLow || skin); const tw = S.thighW || W0; legP(tw, tw * 1.03, tw * 1.07, 0, cf); ink(g, legC); }
      else { legP(W0, Wk, W1); ink(g, legC); if (S.legLow) { legP(Wk * .97, Wk, W1 * .98, .52, 1); ink(g, S.legLow); } }
      if (S.wraps) { legP(Wk * .95, Wk, W1 * .98, .5, .97); ink(g, S.wraps); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 4; [.68, .84].forEach(u => { const q = [K0[0] + (Aa[0] - K0[0]) * (u * 2 - 1), K0[1] + (Aa[1] - K0[1]) * (u * 2 - 1)]; g.beginPath(); g.moveTo(q[0] - nb[0] * W1 * .9, q[1] - nb[1] * W1 * .9); g.lineTo(q[0] + nb[0] * W1 * .9, q[1] + nb[1] * W1 * .9 + 10); g.stroke(); }); }
      if (S.cuffs) { const u = S.cuffAt ?? .56, q = u >= .5 ? [K0[0] + (Aa[0] - K0[0]) * (u * 2 - 1), K0[1] + (Aa[1] - K0[1]) * (u * 2 - 1)] : [H0[0] + (K0[0] - H0[0]) * u * 2, H0[1] + (K0[1] - H0[1]) * u * 2]; g.save(); g.translate(q[0], q[1]); g.rotate(Math.atan2(Aa[1] - K0[1], Aa[0] - K0[0]) - Math.PI / 2); const wC = S.thighW ? S.thighW * 1.12 : W1 * 1.55; g.beginPath(); g.moveTo(-wC, -20); for (let k = 0; k <= 8; k++) g.quadraticCurveTo(-wC + (k - .5) * wC / 4, -34, -wC + k * wC / 4, -20); g.lineTo(wC, 18); for (let k = 8; k >= 0; k--) g.quadraticCurveTo(-wC + (k + .5) * wC / 4, 34, -wC + k * wC / 4, 18); g.closePath(); ink(g, S.cuffs, 5);
        g.strokeStyle = 'rgba(120,110,100,.35)'; g.lineWidth = 3; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * wC / 4, -14); g.lineTo(k * wC / 4 + 4, 12); g.stroke(); } g.restore(); }
      const fa = Math.atan2(Aa[1] - K0[1], Aa[0] - K0[0]) - Math.PI / 2; g.save(); g.translate(Aa[0], Aa[1]); g.rotate(fa * .6 + sd * .12); ell(g, sd * 12, 6, 55, 22); ink(g, S.shoes || '#3a2a22'); if (S.sandals) { [-14, 6].forEach(yy => { g.beginPath(); g.moveTo(sd * 12 - 38, yy); g.quadraticCurveTo(sd * 12, yy - 14, sd * 12 + 38, yy); g.lineWidth = 8; g.strokeStyle = S.sandals; g.stroke(); }); for (let k = 0; k < 4; k++) { circ(g, sd * 12 + (k - 1.5) * 16, 22, 7); ink(g, skin, 3); } } g.restore(); });
    g.translate(swayX, drop + bob + xBob); { const ln = (o.lean || 0) + xLean + (wk == null ? .018 * Math.sin(t * .8 + ph) + .012 : Math.sin(wk) * (run ? .02 : .035)); g.translate(0, -legH); g.rotate(ln); g.translate(0, legH); }
    // ---- clothes in layers (inner to outer). Each garment has its own outline, collar and edges, and casts a soft shadow on the one beneath ----
    const hip = -legH + 14, T0 = torTop, top0 = S.top || {};
    const LAY = S.layers || (top0.inner ? [{ type: 'shirt', col: top0.inner, buttons: top0.buttons }, { type: S.coat ? 'coat' : 'jacket', open: .3, col: top0.col, pat: top0.pat, pat2: top0.pat2 }]
      : [{ type: 'jacket', col: top0.col, pat: top0.pat, pat2: top0.pat2, v: top0.v, collar: top0.collar, tie: top0.tie, chest: top0.chest, sleeve: top0.sleeve }]);
    const shapeOf = L => { const w = torW * ({ bare: .96, shirt: .97, jacket: 1, vest: 1.01, coat: 1.07 }[L.type] || 1), hem = L.type === 'coat' ? Math.max(coatHem, -legH * (L.len ?? .32)) : L.type === 'jacket' ? hip + (L.long ? 90 : 26) : hip, sh = L.type === 'coat' ? 14 : 0;
      const fl = L.type === 'coat' ? 1.08 : .98, Hh = hem - T0; const vs = S.vshape || 0; return { w, hem, path: () => P(g, [[-w * .5, T0 - sh - 4], [w * .5, T0 - sh - 4], [w * (.97 + vs * .22), T0 + 34], [w * (1.03 + vs * .12), T0 + Hh * .28], [w * (.93 - vs * .14), T0 + Hh * .7], [w * fl, hem], [0, hem + 12], [-w * fl, hem], [-w * (.93 - vs * .14), T0 + Hh * .7], [-w * (1.03 + vs * .12), T0 + Hh * .28], [-w * (.97 + vs * .22), T0 + 34]], .42) }; };
    let prev = null;
    const drawLayer = (L) => { const sp = shapeOf(L), H = sp.hem - T0, op = (L.open ?? (L.type === 'coat' ? .3 : 0)) * torW;
      // the garment: closed garments are one panel, open ones are two front panels that leave the inner layer showing
      const fl = L.type === 'coat' ? 1.1 : 1.02, panels = op > 0 ? [-1, 1].map(sd => () => P(g, [[sd * op, T0 - 2], [sd * sp.w * .94, T0 - (L.type === 'coat' ? 14 : 0)], [sd * sp.w * 1.04, T0 + 60], [sd * sp.w * .99, (T0 + sp.hem) / 2], [sd * sp.w * fl, sp.hem], [sd * op * 1.08, sp.hem + 6]], .22)) : [sp.path];
      if (prev) panels.forEach(pp => { g.save(); prev(); g.clip(); g.translate(10, 14); pp(); g.fillStyle = 'rgba(24,12,34,.28)'; g.fill(); g.restore(); });
      panels.forEach(pp => { pp(); ink(g, L.col); pp(); pattern(g, L.pat, L.col, L.pat2 || '#ffffff', [-sp.w * 1.1, T0 - 20, sp.w * 1.1, sp.hem]); pp(); g.lineWidth = LW; g.strokeStyle = K; g.stroke(); });
      g.save(); sp.path(); g.clip();
      if (L.type === 'shirt' || (L.type === 'jacket' && !op)) { if (L.buttons !== false && L.type !== 'shirt' || L.buttons) { g.beginPath(); g.moveTo(0, T0 + 40); g.lineTo(0, sp.hem); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.45)'; g.stroke(); [.22, .4, .58, .76].forEach(u => { if (T0 + H * u < sp.hem - 20) { circ(g, 0, T0 + H * u, 7); ink(g, '#e8c050', 3); } }); } }
      if (L.type === 'bare' && o.flames) { const fl = [[-sp.w * 1.2, T0 - 20], [sp.w * 1.2, T0 - 20]]; for (let k = 6; k >= -6; k--) { const x = k / 6 * sp.w * 1.1, dpt = 70 + (Math.abs(k) % 2 ? 40 : 95) + Math.abs(k) * 6; fl.push([x + 14, T0 + dpt * .45], [x, T0 + dpt]); } P(g, fl, .15); ink(g, '#1c1418', 0); g.strokeStyle = '#d82838'; g.lineWidth = 5; P(g, fl, .15); g.stroke(); }
      if (L.type === 'bare') { g.strokeStyle = 'rgba(90,40,30,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, T0 + H * .22); g.lineTo(0, T0 + H * .6); g.moveTo(-torW * .6, T0 + H * .25); g.quadraticCurveTo(-torW * .3, T0 + H * .36, 0, T0 + H * .27); g.quadraticCurveTo(torW * .3, T0 + H * .36, torW * .6, T0 + H * .25); g.stroke();
        if (S.muscles) { g.strokeStyle = 'rgba(110,50,40,.5)'; g.lineWidth = 5; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * torW * .08, T0 + H * .3); g.quadraticCurveTo(sd * torW * .5, T0 + H * .36, sd * torW * .7, T0 + H * .2); g.stroke(); for (let r = 0; r < 3; r++) { g.beginPath(); g.moveTo(sd * torW * .06, T0 + H * (.44 + r * .12)); g.lineTo(sd * torW * .26, T0 + H * (.43 + r * .12)); g.stroke(); } }); }
        if (L.scars) { g.strokeStyle = 'rgba(170,80,70,.8)'; g.lineWidth = 5; [[-.3, .3, .1, .4], [.05, .5, .3, .44], [-.2, .62, -.05, .7]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(torW * a, T0 + H * b); g.lineTo(torW * c, T0 + H * d); g.stroke(); }); }
        if (L.scarX) { g.strokeStyle = '#c8605a'; g.lineWidth = 12; g.beginPath(); g.moveTo(-torW * .35, T0 + H * .08); g.lineTo(torW * .35, T0 + H * .5); g.moveTo(torW * .35, T0 + H * .08); g.lineTo(-torW * .35, T0 + H * .5); g.stroke(); } }
      if (L.v) { P(g, [[-torW * .34, T0 - 4], [0, T0 + H * .5], [torW * .34, T0 - 4]]); ink(g, L.v, 6); }
      if (L.tie) { P(g, [[-12, T0 + 6], [12, T0 + 6], [18, T0 + H * .5], [0, T0 + H * .58], [-18, T0 + H * .5]]); ink(g, L.tie, 5); }
      if (L.chest) { g.strokeStyle = 'rgba(80,40,30,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, T0 + H * .2); g.lineTo(0, T0 + H * .55); g.stroke(); }
      g.restore();
      // collars: a stand collar on shirts and jackets, a contrast front band down the opening of a coat
      if ((L.type === 'shirt' || L.type === 'jacket') && L.collar !== false) { g.beginPath(); g.roundRect(-torW * .34, T0 - 12, torW * .68, 30, 10); ink(g, L.collarCol || L.col, 6); }
      if (op > 0) [-1, 1].forEach(sd => { P(g, [[sd * op, T0 - 4], [sd * (op + 22), T0 - 4], [sd * (op + 22), sp.hem], [sd * op, sp.hem]]); ink(g, L.band || shade(L.col, .7), 5); });
      if (L.spikes) [-1, 1].forEach(sd => { const px = sd * sp.w * (.82 + (S.vshape || 0) * .2), py = T0 + 18; ell(g, px, py, sp.w * .32, 40, sd * .25); ink(g, shade(L.col, 1.25), 6); for (let k = 0; k < 3; k++) { const x = px + sd * (k - 1) * sp.w * .16, y = py - 22 + Math.abs(k - 1) * 8; g.beginPath(); g.moveTo(x - 16, y + 10); g.lineTo(x + sd * (10 + k * 6), y - 70 + Math.abs(k - 1) * 14); g.lineTo(x + 16, y + 12); g.closePath(); ink(g, '#b8bcc8', 5); g.beginPath(); g.moveTo(x - 4, y + 4); g.lineTo(x + sd * (8 + k * 5), y - 56 + Math.abs(k - 1) * 14); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke(); }
        for (let k = 0; k < 7; k++) { circ(g, sd * (sp.w * .36 + 4), T0 + 60 + k * 46, 7); ink(g, '#c8ccd8', 3); } });
      if (L.buttons && op > 0) [-1, 1].forEach(sd => [.12, .26, .4, .54, .68, .82].forEach(u => { if (T0 + H * u < sp.hem - 14) { circ(g, sd * (op + 11), T0 + H * u, 7); ink(g, L.buttonCol || '#f2e6c8', 3); circ(g, sd * (op + 11) - 2, T0 + H * u - 2, 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); } }));
      prev = sp.path; };
    { const bcol = (S.bottom && S.bottom.col) || legC, py0 = hip - 70, py1 = hip + 70; P(g, [[-torW * .9, py0], [torW * .9, py0], [torW * .95, py1 - 20], [torW * .35, py1 + 10], [0, py1 - 18], [-torW * .35, py1 + 10], [-torW * .95, py1 - 20]], .25); ink(g, bcol);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, py0 + 30); g.lineTo(0, py1 - 22); g.stroke(); }
    LAY.filter(L => L.type !== 'coat').forEach(drawLayer);
    if (S.sashTail) { const y = hip - 50; P(g, [[torW * .55, y], [torW * 1.0, y + 10], [torW * 1.25, y + 330], [torW * .95, y + 360], [torW * .6, y + 40]], .3); ink(g, shade(S.sash, .92)); }
    if (S.sash) { const y = S.sashY ?? hip - 70; P(g, [[-torW * 1.0, y], [torW * 1.0, y], [torW * 1.0, y + 46], [-torW * 1.0, y + 46]]); ink(g, S.sash, 6); if (S.knot) { g.beginPath(); g.moveTo(0, y + 22); g.lineTo(-16, y + 80); g.moveTo(0, y + 22); g.lineTo(16, y + 80); g.lineWidth = 8; g.strokeStyle = shade(S.sash, .7); g.stroke(); } }
    if (S.belt) { const y = hip - 36; P(g, [[-torW * .98, y], [torW * .98, y], [torW * .98, y + 30], [-torW * .98, y + 30]]); ink(g, S.belt, 5); g.beginPath(); g.rect(-22, y - 2, 44, 34); ink(g, '#e8c050', 4); }
    LAY.filter(L => L.type === 'coat').forEach(drawLayer);
    if (S.necklace) { g.beginPath(); g.moveTo(-torW * .28, T0 + 4); g.quadraticCurveTo(0, T0 + 120, torW * .28, T0 + 4); g.lineWidth = 3.5; g.strokeStyle = S.necklace; g.stroke(); P(g, [[-8, T0 + 96], [8, T0 + 96], [0, T0 + 116]], 0); ink(g, S.necklace, 3); }
    if (S.hatBack) { g.beginPath(); g.moveTo(-torW * .36, T0 - 2); g.quadraticCurveTo(-torW * .05, T0 + 70, 0, T0 + 74); g.quadraticCurveTo(torW * .05, T0 + 70, torW * .36, T0 - 2); g.lineWidth = 5; g.strokeStyle = '#5a4a3a'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = S.hatCord || '#e8dcc0'; g.stroke(); }
    // arms: one smooth sleeve from shoulder to wrist (no joints showing), the inner layer's cuff peeking out, a round mitten hand
    const sleeveL = [...LAY].reverse().find(L => L.sleeve !== 'none') , innerL = LAY.filter(L => L.sleeve !== 'none' && L !== sleeveL).pop();
    const shY = torTop + 46, arm = i => { const sd = i ? 1 : -1, runArms = o.run && ['idle', 'run'].includes(P1.name), [a, b] = runArms ? [.4, -1.65] : Q[i], swing = wk != null ? (i ? -sw : sw) * (o.run ? .8 : .35) : 0, aa = a + swing, s0 = [sd * (torW - 40), shY];
      const st = i === 0 ? (o.stretch || 1) : (o.stretchL || 1), L1 = 168 * (1 + (st - 1) * .45), L2 = 150 * st, el = [s0[0] + Math.sin(aa) * sd * L1, s0[1] + Math.cos(aa) * L1], fa = aa + b, w2 = [el[0] + Math.sin(fa) * sd * L2, el[1] + Math.cos(fa) * L2];
      const bare = !sleeveL || (i === 0 ? o.hakiR : o.hakiL), wide = sleeveL && sleeveL.puff ? 1.35 : sleeveL && sleeveL.type === 'coat' ? 1.3 : 1, W0 = (bare ? 34 : 44) * wide * (S.armS || 1), W1 = (bare ? 28 : 42) * wide * (wide > 1 ? 1.18 : 1) * (S.armS || 1), col = (i === 0 ? o.hakiR : o.hakiL) ? '#1c1418' : bare ? skin : sleeveL.col;
      const n1 = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; }, na = n1(s0, el), nb = n1(el, w2), nm = [(na[0] + nb[0]) / 2, (na[1] + nb[1]) / 2], mk = 1 / Math.max(.45, Math.hypot(nm[0], nm[1]));
      const We = (W0 + W1) / 2 * mk, up = [-Math.sin(aa) * sd, -Math.cos(aa)], path = () => P(g, [[s0[0] + up[0] * W0 * .9, s0[1] + up[1] * W0 * .9], [s0[0] + na[0] * W0, s0[1] + na[1] * W0], [el[0] + nm[0] * We, el[1] + nm[1] * We], [w2[0] + nb[0] * W1, w2[1] + nb[1] * W1], [w2[0] - nb[0] * W1, w2[1] - nb[1] * W1], [el[0] - nm[0] * We, el[1] - nm[1] * We], [s0[0] - na[0] * W0, s0[1] - na[1] * W0]], .32);
      const d0 = [(w2[0] - el[0]) / (Math.hypot(w2[0] - el[0], w2[1] - el[1]) || 1), (w2[1] - el[1]) / (Math.hypot(w2[0] - el[0], w2[1] - el[1]) || 1)];
      if (sleeveL && sleeveL.puff && !(i === 0 ? o.hakiR : o.hakiL)) { const cq = [w2[0] - d0[0] * 14, w2[1] - d0[1] * 14]; g.save(); g.translate(cq[0], cq[1]); g.rotate(Math.atan2(w2[1] - el[1], w2[0] - el[0]) - Math.PI / 2); g.beginPath(); g.roundRect(-W1 * .72, -18, W1 * 1.44, 36, 10); ink(g, sleeveL.cuffCol || sleeveL.col, 5); g.restore(); }
      const shortS = sleeveL && sleeveL.sleeve === 'short' && !(i === 0 ? o.hakiR : o.hakiL);
      if (shortS) { path(); ink(g, skin); const e2 = [s0[0] + (el[0] - s0[0]) * .72, s0[1] + (el[1] - s0[1]) * .72], cw = W0 * 1.12; P(g, [[s0[0] - up[0] * W0, s0[1] - up[1] * W0], [s0[0] + na[0] * cw, s0[1] + na[1] * cw], [e2[0] + na[0] * cw, e2[1] + na[1] * cw], [e2[0] - na[0] * cw, e2[1] - na[1] * cw], [s0[0] - na[0] * cw, s0[1] - na[1] * cw]], .3); ink(g, sleeveL.col);
        g.save(); g.translate(e2[0], e2[1]); g.rotate(Math.atan2(el[1] - s0[1], el[0] - s0[0]) - Math.PI / 2); g.beginPath(); g.roundRect(-cw * 1.05, -12, cw * 2.1, 24, 10); ink(g, sleeveL.cuffRoll || shade(sleeveL.col, .8), 5); g.restore(); }
      else path(), ink(g, col);
      if (i === 0 ? o.hakiR : o.hakiL) { if (o.flames) { g.save(); path(); g.clip(); g.strokeStyle = '#e8303a'; g.lineWidth = 7; for (let k = 0; k < 3; k++) { const q = [s0[0] + (w2[0] - s0[0]) * (.2 + k * .25), s0[1] + (w2[1] - s0[1]) * (.2 + k * .25)]; g.beginPath(); g.moveTo(q[0] - na[0] * W0, q[1] - na[1] * W0); g.quadraticCurveTo(q[0] + na[0] * 10 + 30, q[1] - 40, q[0] + na[0] * W0, q[1] + na[1] * W0 - 30); g.stroke(); } g.restore(); } g.save(); path(); g.clip(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 9; g.beginPath(); g.moveTo(s0[0] + na[0] * W0 * .5, s0[1] + na[1] * W0 * .5); g.lineTo(el[0] + nm[0] * We * .5, el[1] + nm[1] * We * .5); g.lineTo(w2[0] + nb[0] * W1 * .5, w2[1] + nb[1] * W1 * .5); g.stroke(); g.strokeStyle = 'rgba(200,30,50,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(s0[0] - na[0] * W0 * .55, s0[1] - na[1] * W0 * .55); g.lineTo(el[0] - nm[0] * We * .55, el[1] - nm[1] * We * .55); g.lineTo(w2[0] - nb[0] * W1 * .55, w2[1] - nb[1] * W1 * .55); g.stroke(); g.restore(); }
      if (S.tattoo && (bare || shortS)) { g.save(); path(); g.clip(); const tf = (u) => [s0[0] + (el[0] - s0[0]) * u, s0[1] + (el[1] - s0[1]) * u]; g.fillStyle = S.tattoo; [[.32, .5], [.62, .8]].forEach(([u0, u1]) => { const a0 = tf(u0), a1 = tf(u1), W = W0 * 1.3; g.beginPath(); g.moveTo(a0[0] - na[0] * W, a0[1] - na[1] * W); for (let k = 0; k <= 4; k++) { const q = [a0[0] + (k / 4 - .5) * 0 + na[0] * W * (k / 2 - 1), a0[1] + na[1] * W * (k / 2 - 1)]; g.lineTo(q[0] + (k % 2 ? (a1[0] - a0[0]) * .6 : 0), q[1] + (k % 2 ? (a1[1] - a0[1]) * .6 : 0)); } g.lineTo(a1[0] + na[0] * W, a1[1] + na[1] * W); g.lineTo(a1[0] - na[0] * W, a1[1] - na[1] * W); g.closePath(); g.fill(); }); g.restore(); }
      if (S.wristbands) { const q = [w2[0] - d0[0] * 26, w2[1] - d0[1] * 26]; g.save(); g.translate(q[0], q[1]); g.rotate(Math.atan2(w2[1] - el[1], w2[0] - el[0]) - Math.PI / 2); g.beginPath(); g.roundRect(-W1 * 1.15, -16, W1 * 2.3, 32, 8); ink(g, S.wristbands, 5); [-1, 0, 1].forEach(k => { circ(g, k * W1 * .6, 0, 6); ink(g, '#d8d8e0', 2); }); g.restore(); }
      if (sleeveL && sleeveL.pat && !shortS) { path(); pattern(g, sleeveL.pat, col, sleeveL.pat2 || '#ffffff', [Math.min(s0[0], w2[0]) - 80, Math.min(s0[1], w2[1]) - 80, Math.max(s0[0], w2[0]) + 80, Math.max(s0[1], w2[1]) + 80]); path(); g.lineWidth = LW; g.strokeStyle = K; g.stroke(); }
      const d = [(w2[0] - el[0]) / L2, (w2[1] - el[1]) / L2], hc = [w2[0] + d[0] * 34, w2[1] + d[1] * 34];
      if (innerL) { const c0 = [w2[0] - d[0] * 6, w2[1] - d[1] * 6], c1 = [w2[0] + d[0] * 16, w2[1] + d[1] * 16], cw = W1 * .72; P(g, [[c0[0] + nb[0] * cw, c0[1] + nb[1] * cw], [c1[0] + nb[0] * cw, c1[1] + nb[1] * cw], [c1[0] - nb[0] * cw, c1[1] - nb[1] * cw], [c0[0] - nb[0] * cw, c0[1] - nb[1] * cw]]); ink(g, innerL.col, 6); }
      armAng[i] = [d[0], d[1]]; const fist = (gg) => { const ang = Math.atan2(d[1], d[0]), grip = (o.hold && i === 0) || ['fists', 'punch', 'guard', 'twohand', 'chop', 'overhead'].includes(P1.name), hcol = (i === 0 ? o.hakiR : o.hakiL) ? '#1c1418' : (S.hands || skin);
        gg.save(); gg.translate(hc[0], hc[1]); gg.rotate(ang - Math.PI / 2);
        // thumb bump on the inner side, then the round palm, then finger creases
        ell(gg, -sd * 26, -14, 15, 19, -sd * .4); ink(gg, hcol, 6); circ(gg, 0, 0, 38); ink(gg, hcol);
        gg.strokeStyle = (i === 0 ? o.hakiR : o.hakiL) ? 'rgba(255,80,80,.7)' : 'rgba(40,20,20,.55)'; gg.lineWidth = 4.5; gg.lineCap = 'round';
        if (grip) { for (let f = -1; f <= 1; f++) { gg.beginPath(); gg.moveTo(-22, 6 + f * 11); gg.quadraticCurveTo(0, 12 + f * 11, 22, 6 + f * 11); gg.stroke(); } }
        else { for (let f = -1; f <= 1; f++) { gg.beginPath(); gg.moveTo(f * 13, 10); gg.lineTo(f * 15, 32); gg.stroke(); } }
        gg.fillStyle = 'rgba(255,255,255,.35)'; ell(gg, -8, -14, 11, 7); gg.fill(); gg.restore(); };
      if (o.__front && i === 0 && o.hold) { const f = o.__front, m = g.getTransform(); f.setTransform(m); fist(f); f.setTransform(1, 0, 0, 1, 0, 0); } fist(g); return hc; };
    let hR, hL; const armAng = [[0, 1], [0, 1]];
    // head: hair behind, round head, ears, face, hair cap
    const hx = 0, hy = torTop - R * .92, tilt = (o.tilt || 0) + (o.look ? o.look[0] * .05 : 0) + .035 + .03 * Math.sin(t * .6 + ph * 1.3) + (o.talk || 0) * .05 * Math.sin(t * 6.2) + (exName === 'confused' || exName === 'think' ? .12 : 0);
    g.save(); g.translate(hx, hy + R); g.rotate(tilt); g.scale(1 + pop, 1 - pop); g.translate(0, headDown * R); g.translate(-hx, -hy - R);
    hair(g, S, hx, hy, R, true);
    [-1, 1].forEach(sd => { ell(g, hx + sd * R * .98, hy + R * .12, 20, 30); ink(g, skin, 7); if (S.earrings) { g.beginPath(); g.rect(hx + sd * R * .98 - 12, hy + R * .3, 24, 40); ink(g, S.earrings, 5); } });
    circ(g, hx, hy, R); const gr = g.createRadialGradient(hx - R * .3, hy - R * .4, 10, hx, hy, R * 1.05); gr.addColorStop(0, shade(skin, .99)); gr.addColorStop(.75, shade(skin, .95)); gr.addColorStop(1, shade(skin, .9)); g.fillStyle = gr; g.fill(); g.lineWidth = LW + 2; g.strokeStyle = K; g.stroke();
    face(g, Object.assign({ skinC: skin }, S.face || {}), hx, hy, R, o, t, exName);
    if (S.scarf && !o.unmask) { const sc = S.scarf, top = hy + R * .38, bot = hy + R * 1.12, Wsc = R * 1.16, puffs = [];
      for (let k = 0; k <= 9; k++) { const u = k / 9 - .5; puffs.push([hx + u * Wsc * 2, top + Math.abs(u) * R * .25, R * (.24 + (k % 2) * .05)]); }
      for (let k = 0; k <= 5; k++) { const u = k / 5; [-1, 1].forEach(sd => puffs.push([hx + sd * Wsc * (1.0 + Math.sin(u * 3) * .05), top + u * (bot - top), R * (.26 + (k % 2) * .05)])); }
      for (let k = 0; k <= 7; k++) { const u = k / 7 - .5; puffs.push([hx + u * Wsc * 1.8, bot + Math.cos(u * 3) * R * .1, R * .26]); }
      const base = () => { g.beginPath(); g.moveTo(hx - Wsc, top); g.lineTo(hx + Wsc, top); g.lineTo(hx + Wsc, bot); g.lineTo(hx - Wsc, bot); g.closePath(); };
      g.strokeStyle = K; g.lineWidth = 14; puffs.forEach(([x, y, r]) => { circ(g, x, y, r); g.stroke(); }); base(); g.stroke();
      g.fillStyle = sc; puffs.forEach(([x, y, r]) => { circ(g, x, y, r); g.fill(); }); base(); g.fill();
      g.strokeStyle = shade(sc, .8); g.lineWidth = 5; for (let k = 0; k < 3; k++) { const y0 = top + R * (.22 + k * .22); g.beginPath(); g.moveTo(hx - Wsc * .85, y0 + R * .06); g.bezierCurveTo(hx - Wsc * .3, y0 - R * .08, hx + Wsc * .3, y0 + R * .14, hx + Wsc * .85, y0 - R * .02); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; puffs.slice(0, 10).forEach(([x, y, r]) => { ell(g, x - r * .2, y - r * .3, r * .45, r * .25); g.fill(); }); }
    if (o.observe) g.globalAlpha = Math.min(1, o.observe), [-1, 1].forEach(sd => { const ex = hx + sd * R * .38, ey = hy + R * .06; const gr = g.createRadialGradient(ex, ey, 2, ex, ey, 60); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, 'rgba(255,80,110,.75)'); gr.addColorStop(1, 'rgba(255,40,80,0)'); g.fillStyle = gr; g.beginPath(); g.arc(ex, ey, 60, 0, 7); g.fill(); }); g.globalAlpha = 1;
    hair(g, S, hx, hy, R, false); brows(g, Object.assign({}, S.face || {}), hx, hy, R, o, t, exName);
    if (S.mark) { g.save(); circ(g, hx, hy, R - 4); g.clip(); g.fillStyle = S.mark; g.beginPath(); g.moveTo(hx - R * .5, hy - R * .55); g.quadraticCurveTo(hx - R * .2, hy - R * .7, hx - R * .1, hy - R * .3); g.quadraticCurveTo(hx - R * .35, hy - R * .35, hx - R * .5, hy - R * .55); g.fill(); g.restore(); }
    g.restore();
    hR = arm(0); hL = arm(1);
    const M = g.getTransform(), tp = p => { const q = M.transformPoint({ x: p[0], y: p[1] }); return [q.x, q.y]; }, Mh = new DOMMatrix([M.a, M.b, M.c, M.d, M.e, M.f]).translate(hx, hy + R).rotate(tilt * 180 / Math.PI).translate(-hx, -hy - R);
    const hp = Mh.transformPoint({ x: hx, y: hy - R * .74 }), fp = Mh.transformPoint({ x: hx, y: hy + R * .08 });
    const ang = d => Math.atan2(M.b * d[0] + M.d * d[1], M.a * d[0] + M.c * d[1]);
    o.__anch = { head: [hp.x, hp.y], face: [fp.x, fp.y], headR: R * Math.abs(M.a), hand: tp(hR), handL: tp(hL), handAng: ang(armAng[0]), handAngL: ang(armAng[1]), hip: tp([torW * .82, -legH - 10]), back: tp([0, torTop + 30]), tilt: tilt * (o.flip ? -1 : 1), flip: !!o.flip };
    g.restore(); };
})();
