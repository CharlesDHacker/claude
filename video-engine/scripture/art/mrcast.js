// MR01 cast: the movie-recap hosts (Ollie the cinema usher, Kernel the living popcorn bucket) and original toon versions of
// The Maze Runner's people. Nobody is drawn after an actor: plain clothes, distinct silhouettes, no costume copies.
// The Griever is an original toon creature built from the novel's description (a slug-like body on mechanical legs with a stinger).

// ---------- Kernel: a living popcorn bucket in the paper-doll style (actor type 'draw', fn 'kernel2D') ----------
// Cut-paper look to match the paper rig: flat colours, heavy #17111c ink, a squat square-shouldered tub in navy and cream with a gold rim,
// chunky arms and big sneakers. Default attitude: unimpressed and smug, and he falls apart when scared.
// o.expr: calm | smug | excited | scared | shock | cry | happy | sneaky | panic | whisper ; o.arms: idle | up | cheeks | point | wave | hug | fists | hips ; o.spill 0..1
function kernel2D(g, o) { const t = o.t || 0, ex = o.expr || 'smug', talk = o.talk || 0, ph = o.ph || 0, arms = o.arms || 'idle', KI = '#17111c', LW = 10;
  const ink = (fill, w = LW) => { if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = w; g.strokeStyle = KI; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const pth = (pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const el = (x, y, rx, ry, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, 7); };
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
  const hop = ex === 'excited' || ex === 'panic' ? Math.abs(Math.sin(t * 7)) * 18 : 0, bob = (o.walk ? -Math.abs(Math.sin(t * 9)) * 20 : Math.sin(t * 2.2 + ph) * 4) - hop, sh = (ex === 'scared' || ex === 'panic' ? Math.sin(t * 40) * 5 : 0) + (o.shake ? Math.sin(t * 45) * 7 * o.shake : 0);
  g.fillStyle = 'rgba(20,10,20,.28)'; el(0, 4, 210, 22); g.fill();
  // legs + big sneakers
  const lw = o.walk ? Math.sin(t * 9) * 28 : 0; [[-70, 1], [70, -1]].forEach(([x, s2]) => { const fx = x + lw * s2; g.beginPath(); g.moveTo(x * .8, -80 + bob); g.lineTo(fx, -34); g.lineWidth = 26; g.strokeStyle = KI; g.lineCap = 'round'; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#f6ecd2'; g.stroke();
    pth([[fx - 46, -40], [fx - 36, -66], [fx + 10, -66], [fx + 56, -42], [fx + 58, -8], [fx - 48, -8]]); ink('#f4f2ee'); g.beginPath(); g.rect(fx - 48, -22, 106, 14); ink('#e8b84a', 6); });
  g.translate(sh, bob); const lean = o.lean || (ex === 'smug' ? -.04 : 0); g.rotate(lean);
  // the tub: squat, square shoulders, navy/cream vertical bands, gold rim, a cream label with a star
  const B = [[-178, -440], [178, -440], [146, -84], [-146, -84]]; pth(B); ink('#f6ecd2'); g.save(); pth(B); g.clip();
  for (let i = -5; i <= 5; i += 2) { g.fillStyle = '#24346a'; g.beginPath(); g.moveTo(i * 34 - 17, -450); g.lineTo(i * 34 + 17, -450); g.lineTo(i * 28 + 14, -70); g.lineTo(i * 28 - 14, -70); g.fill(); }
  g.fillStyle = 'rgba(10,10,40,.22)'; g.beginPath(); g.moveTo(90, -450); g.lineTo(190, -450); g.lineTo(160, -70); g.lineTo(76, -70); g.fill(); g.restore(); pth(B); ink(null);
  g.beginPath(); g.rect(-192, -470, 384, 40); ink('#e8b84a'); g.beginPath(); g.rect(-150, -470, 40, 40); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
  // popcorn crown: cut-paper puffs with butter spots (bounces when shocked, flies out on o.spill)
  const puff = (x, y, r, k, pass) => { const wob = Math.sin(t * 3 + k) * 2; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + k; g.moveTo(x + wob + Math.cos(a) * r * .4 + r * .5, y + Math.sin(a) * r * .36); g.arc(x + wob + Math.cos(a) * r * .4, y + Math.sin(a) * r * .36, r * .5, 0, 7); }
    if (pass === 0) { g.lineWidth = 16; g.strokeStyle = KI; g.stroke(); } else if (pass === 1) { g.fillStyle = '#fff4d2'; g.fill(); } else { g.beginPath(); g.arc(x + wob - r * .25, y - r * .2, r * .2, 3.4, 5.2); g.lineWidth = 4; g.strokeStyle = 'rgba(200,150,60,.55)'; g.stroke(); g.beginPath(); g.ellipse(x + r * .22 + wob, y + r * .16, r * .2, r * .13, 0, 0, 7); g.fillStyle = '#f2c24a'; g.fill(); } };
  const jump = ex === 'shock' || ex === 'panic';
  const CR = [[-150, -478, 40], [-92, -510, 46], [-26, -530, 48], [44, -522, 46], [110, -500, 42], [158, -476, 36], [-120, -548, 34], [10, -574, 40], [84, -556, 34], [-50, -590, 30], [50, -604, 28]].map(([x, y, r], k) => [x, y - (jump ? Math.abs(Math.sin(t * 9 + k)) * 22 : 0), r, k]);
  [0, 1, 2].forEach(ps => CR.forEach(([x, y, r, k]) => puff(x, y, r, k, ps)));
  const sp = o.spill || 0; if (sp > .01) for (let k = 0; k < 14; k++) { const q = ((t * 1.3 + k * .37) % 1), a = -Math.PI / 2 + (k % 7 - 3) * .3, x = Math.cos(a) * q * 440 * sp, y = -560 + Math.sin(a) * q * 320 * sp + q * q * 560; [0, 1, 2].forEach(ps => puff(x, y, 24, k + 30, ps)); }
  // face: a cream panel on the front, big paper eyes with heavy lids, a thick unibrow-ish pair of brows
  el(0, -262, 128, 118); ink('#f6ecd2', 8);
  const ey = -292, cx = 50, wide = ex === 'shock' || ex === 'scared' || ex === 'panic', lid = ex === 'smug' || ex === 'calm' ? .42 : ex === 'sneaky' ? .55 : ex === 'whisper' ? .25 : 0;
  [-1, 1].forEach(s2 => { const x = s2 * cx; if (ex === 'happy' || ex === 'cry') { g.beginPath(); g.moveTo(x - 28, ey + 8); g.quadraticCurveTo(x, ey - 22, x + 28, ey + 8); ink(null, 9); }
    else { const rx = wide ? 38 : 32, ry = wide ? 46 : 38; el(x, ey, rx, ry); ink('#ffffff', 8); const px = Math.sin(t * .7 + ph) * 5 + (o.look || 0) * 12, pr = wide ? 10 : 15; el(x + px, ey + 6, pr, pr * 1.15); g.fillStyle = KI; g.fill(); el(x + px - 5, ey - 2, 4.5, 4.5); g.fillStyle = '#fff'; g.fill();
      if (lid > 0) { g.save(); el(x, ey, rx, ry); g.clip(); g.fillStyle = '#e8dcbc'; g.fillRect(x - rx - 2, ey - ry - 2, rx * 2 + 4, ry * 2 * lid + 2); g.restore(); g.beginPath(); g.moveTo(x - rx, ey - ry + ry * 2 * lid); g.lineTo(x + rx, ey - ry + ry * 2 * lid); ink(null, 8); el(x, ey, rx, ry); ink(null, 8); } }
    const bA = ex === 'scared' || ex === 'cry' || ex === 'whisper' || ex === 'panic' ? .4 * s2 : ex === 'sneaky' ? -.22 * s2 : ex === 'smug' ? -.1 * s2 : ex === 'excited' ? .12 * s2 : 0;
    g.save(); g.translate(x, ey - (wide ? 66 : 56)); g.rotate(bA); g.beginPath(); g.rect(-34, -9, 68, 18); g.fillStyle = KI; g.fill(); g.restore(); });
  if (ex === 'cry') [-1, 1].forEach(s2 => { const q = (t * 1.6) % 1; el(s2 * cx + s2 * 18, ey + 30 + q * 110, 10, 15); ink('#7ac8f2', 4); });
  if (ex === 'smug' || ex === 'happy' || ex === 'excited') [-1, 1].forEach(s2 => { el(s2 * 92, ey + 66, 20, 11); g.fillStyle = 'rgba(232,90,90,.45)'; g.fill(); });
  const my = ey + 88, op = Math.max(talk, wide || ex === 'excited' ? .7 : 0);
  if (op > .05) { g.beginPath(); g.moveTo(-46, my); g.quadraticCurveTo(0, my - 8, 46, my); g.quadraticCurveTo(40, my + 26 + op * 64, 0, my + 30 + op * 68); g.quadraticCurveTo(-40, my + 26 + op * 64, -46, my); ink('#5a1a26', 8); el(0, my + 22 + op * 46, 22, 10 + op * 8); g.fillStyle = '#e8646a'; g.fill(); g.beginPath(); g.rect(-30, my, 60, 11); g.fillStyle = '#fff'; g.fill(); }
  else { g.beginPath(); if (ex === 'smug' || ex === 'sneaky' || ex === 'calm') { g.moveTo(-40, my + 10); g.quadraticCurveTo(-4, my + 18, 40, my - 6); } else if (ex === 'cry' || ex === 'whisper') { g.moveTo(-30, my + 18); g.quadraticCurveTo(0, my, 30, my + 18); } else { g.moveTo(-42, my); g.quadraticCurveTo(0, my + 32, 42, my); } ink(null, 9); }
  // arms: chunky cream noodles with white four-finger gloves
  const P = { idle: [[-236, -190], [236, -190]], up: [[-250, -600], [250, -600]], cheeks: [[-176, -230], [176, -230]], point: [[-230, -190], [330, -360]], wave: [[-230, -190], [280, -500 + Math.sin(t * 9) * 40]], hug: [[-120, -150], [120, -150]], fists: [[-230, -400], [230, -400]], hips: [[-200, -250], [200, -250]] }[arms] || [[-236, -190], [236, -190]];
  [[-1, P[0]], [1, P[1]]].forEach(([s2, [hx, hy]]) => { const sx = s2 * 160, sy = -280, mx = (sx + hx) / 2 + s2 * 34, my2 = (sy + hy) / 2 + 34; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my2, hx, hy); g.lineWidth = 30; g.strokeStyle = KI; g.lineCap = 'round'; g.stroke(); g.lineWidth = 16; g.strokeStyle = '#f6ecd2'; g.stroke();
    el(hx, hy, 34, 30); ink('#ffffff', 8); g.beginPath(); g.moveTo(hx - 12 * s2, hy - 18); g.lineTo(hx - 4 * s2, hy + 10); g.lineWidth = 4; g.strokeStyle = KI; g.stroke(); });
  g.restore(); }

// ---------- the Griever: an original toon creature (actor type 'draw', fn 'griever2D'). Slick slug body on six mechanical legs, a curled stinger tail, a cluster of red sensor eyes.
// o.walk (gait), o.lunge 0..1, o.sting 0..1 (tail strikes), o.crushed 0..1 (squashed flat between walls), o.dead
function griever2D(g, o) { const t = o.t || 0, ph = o.ph || 0, w = o.walk ? t * (o.walkRate || 5) : 0, lu = o.lunge || 0, cr = o.crushed || 0, st = o.sting || 0;
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); g.scale(1 - cr * .55, 1 - cr * .2);
  g.fillStyle = rg(g, 0, 0, 10, 520, [[0, 'rgba(10,8,10,.4)'], [1, 'rgba(10,8,10,0)']]); g.beginPath(); g.ellipse(0, 6, 520, 34, 0, 0, 7); g.fill();
  const by = -300 + Math.sin(t * 3 + ph) * 8 + (o.dead ? 160 : 0), bx = lu * 60;
  // legs: three pairs, metal segments with piston joints
  const legs = [[-260, -1], [-40, 1], [190, -1]]; const leg = (x0, s, k, back) => { const lift = o.walk ? Math.max(0, Math.sin(w + k * 2.1)) * 60 : 0, sw = o.walk ? Math.cos(w + k * 2.1) * 50 : 0, dir = x0 < 0 ? -1 : 1, kx = x0 + dir * (back ? 120 : 170) + sw * .5, ky = by + (back ? -250 : -40) - lift * .5, fx = x0 + dir * (back ? 230 : 280) + sw, fy = o.dead ? -10 : -lift * .3, ay = back ? by - 120 : by + 50;
    ttube(g, x0, ay, kx, ky, back ? 24 : 34, back ? 20 : 28, back ? '#3a3e42' : '#5a6066', 5); ttube(g, kx, ky, fx, fy, back ? 18 : 26, 12, back ? '#33373a' : '#4a5056', 5); tell(g, kx, ky, 22, 22, '#8a9096', 4); tln(g, [x0, ay, (x0 + kx) / 2, (ay + ky) / 2], 4, '#a8aeb4'); tsh(g, `M${fx - 12} ${fy} L${fx + 12} ${fy} L${fx} ${fy + 22} Z`, '#c8ccd0', 3); };
  legs.forEach(([x, s], k) => leg(x + bx, s, k + 3, true));
  // the tail: segmented, curling over the back, a long needle stinger
  const ta = st ? Math.sin(Math.min(1, st) * Math.PI) * 1.2 : Math.sin(t * 1.6 + ph) * .12; g.save(); g.translate(-300 + bx, by - 60); let tx = 0, ty = 0, ang = -2.2 + ta * .4;
  for (let i = 0; i < 9; i++) { const r = 46 - i * 3.6; tell(g, tx, ty, r, r * .86, i % 2 ? '#3e4446' : '#4a5254', 5); ang += .22 + ta * .18; tx += Math.cos(ang) * r * 1.2; ty += Math.sin(ang) * r * 1.2; }
  g.save(); g.translate(tx, ty); g.rotate(ang + 1.6); tsh(g, 'M-16 0 L16 0 L0 120 Z', '#e2e6dc', 4); tln(g, [0, 10, 0, 100], 2, 'rgba(120,140,110,.6)'); g.restore(); g.restore();
  // the body: a glistening bloated slug, darker underside, wet highlights
  const D = `M${-380 + bx} ${by + 40} C${-420 + bx} ${by - 170} ${-120 + bx} ${by - 250} ${80 + bx} ${by - 220} C${300 + bx} ${by - 190} ${420 + bx} ${by - 90} ${400 + bx} ${by + 10} C${380 + bx} ${by + 90} ${0 + bx} ${by + 110} ${-380 + bx} ${by + 40} Z`;
  tsh(g, D, lg(g, 0, by - 240, 0, by + 100, [[0, '#6a7468'], [.5, '#4a524a'], [1, '#2a302c']]), 6); g.save(); g.clip(path(D));
  for (let i = 0; i < 7; i++) { const x = -300 + i * 100 + bx; tln(g, [x, by - 240, x + 30, by + 100], 4, 'rgba(20,24,20,.35)'); } tell(g, -60 + bx, by - 150, 180, 30, 'rgba(255,255,255,.18)', 0, -.08); tell(g, 140 + bx, by - 120, 70, 14, 'rgba(255,255,255,.22)', 0, .1);
  for (let i = 0; i < 9; i++) tell(g, -260 + i * 70 + bx, by - 40 + (i % 3) * 30, 14, 10, 'rgba(160,190,150,.25)', 0); g.restore(); tsh(g, D, null, 6);
  // spikes along the back
  for (let i = 0; i < 6; i++) { const x = -220 + i * 80 + bx, y = by - 210 + Math.abs(i - 2.5) * 12; tsh(g, `M${x - 14} ${y + 10} L${x} ${y - 54} L${x + 14} ${y + 10} Z`, '#8a9086', 4); }
  // near legs
  legs.forEach(([x, s], k) => leg(x + 40 + bx, s, k, false));
  // the head end: a cluster of red sensor eyes and a drooling maw
  const hx = 360 + bx, hy = by - 60; tsh(g, `M${hx - 30} ${hy + 40} Q${hx + 70} ${hy + 50 + lu * 30} ${hx + 90} ${hy + 80 + lu * 40} Q${hx + 20} ${hy + 100} ${hx - 20} ${hy + 70} Z`, '#2a1014', 5);
  for (let i = 0; i < 5; i++) tsh(g, `M${hx + 8 + i * 16} ${hy + 50 + i * 6} l8 18 l8 -16 Z`, '#e8e4d0', 2);
  if (!o.dead) [[hx + 10, hy - 50, 14], [hx + 46, hy - 34, 11], [hx - 20, hy - 26, 9], [hx + 30, hy - 66, 8]].forEach(([x, y, r]) => { tell(g, x, y, r, r, '#ff3a2a', 3); glow(g, x, y, r * 6, 'rgba(255,60,40,1)', .5 + .3 * Math.sin(t * 6 + x)); });
  else [[hx + 10, hy - 50, 14], [hx + 46, hy - 34, 11]].forEach(([x, y, r]) => tell(g, x, y, r, r, '#3a2a28', 3));
  const dr = (t * .8 + ph) % 1; tln(g, [hx + 60, hy + 84, hx + 62, hy + 84 + dr * 80], 4, 'rgba(160,200,150,.6)');
  g.restore(); }

// ---------- a movie poster for the lobby wall and the suck-in (actor type 'draw', fn 'poster2D'): o.title, o.k glow
// Posters are original designs: a title over a graphic, never the studio artwork.
function posterArt(g, w, h, kind) { g.save();
  if (kind === 'maze') { g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#0e1a12'], [.5, '#1e3a24'], [1, '#0a120c']]); g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6aa872'; g.lineWidth = w * .022; g.lineCap = 'square'; const cx = w / 2, cy = h * .5; for (let r = 1; r <= 5; r++) { const R = r * w * .085; g.beginPath(); g.arc(cx, cy, R, (r * 1.3) % 6.28, (r * 1.3) % 6.28 + 5.2); g.stroke(); g.beginPath(); g.moveTo(cx + Math.cos(r * 2) * R, cy + Math.sin(r * 2) * R); g.lineTo(cx + Math.cos(r * 2) * (R + w * .085), cy + Math.sin(r * 2) * (R + w * .085)); g.stroke(); }
    g.fillStyle = '#e8f2d8'; g.beginPath(); g.arc(cx, cy, w * .03, 0, 7); g.fill(); g.fillStyle = 'rgba(232,242,216,.9)'; g.textAlign = 'center'; g.font = `900 ${w * .14}px Inter, sans-serif`; g.fillText('THE MAZE', cx, h * .14); g.fillText('RUNNER', cx, h * .25);
    g.font = `800 ${w * .05}px Inter, sans-serif`; g.fillStyle = '#9ad0a0'; g.fillText('REMEMBER. SURVIVE. RUN.', cx, h * .9); }
  else { const P = { space: ['#1a1440', '#5a3ab8', 'SPACE LLAMA 3', '#ffd84a'], donut: ['#f2b8c8', '#d8507a', 'THE LAST DONUT', '#fff6e8'], karaoke: ['#101828', '#2ac8c8', 'HAUNTED KARAOKE', '#ff6ad8'], cowboy: ['#e8a050', '#8a3a1a', 'COWBOY DETECTIVE', '#fff0c8'] }[kind];
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, P[0]], [1, P[1]]]); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(w / 2, h * .5, w * .3, 0, 7); g.fill();
    g.fillStyle = P[3]; g.textAlign = 'center'; g.font = `900 ${w * .1}px Inter, sans-serif`; const words = P[2].split(' '); const half = Math.ceil(words.length / 2); g.fillText(words.slice(0, half).join(' '), w / 2, h * .14); g.fillText(words.slice(half).join(' '), w / 2, h * .24); g.font = `800 ${w * .045}px Inter, sans-serif`; g.fillText('COMING SOON', w / 2, h * .92); }
  g.restore(); }

// ---------- worn-out clothes for the paper rig: dirt smudges, grime at the hems, torn holes showing skin, a little grime on the face ----------
// Called by the engine after paper2D when the character has S.worn (0..1). Paints only over the figure (source-atop), at fixed spots per character.
function wornFx(g, an, K, key, skin, amt) { if (!an || !an.head) return; const [hx, hy] = an.head, R = an.headR, k = Math.min(1, amt || 1);
  let s = 0; for (const ch of String(key)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const top = hy + R * 1.05, bot = K.y - 6, x0 = hx - R * 1.35, x1 = hx + R * 1.35, inHead = (x, y) => Math.hypot(x - hx, y - hy) < R * 1.12;
  g.save(); g.globalCompositeOperation = 'source-atop';
  // grime rising from the hems and knees
  const gr = g.createLinearGradient(0, bot - R * 1.4, 0, bot); gr.addColorStop(0, 'rgba(70,52,32,0)'); gr.addColorStop(1, `rgba(70,52,32,${.42 * k})`); g.fillStyle = gr; g.fillRect(x0 - R, bot - R * 1.4, (x1 - x0) + R * 2, R * 1.4 + 6);
  // dirt smudges
  for (let i = 0; i < 18 * k; i++) { const x = x0 + rnd() * (x1 - x0), y = top + rnd() * (bot - top), r = R * (.06 + rnd() * .16); if (inHead(x, y)) continue;
    g.fillStyle = `rgba(${80 + rnd() * 30 | 0},${60 + rnd() * 20 | 0},${36 + rnd() * 14 | 0},${(.3 + rnd() * .25) * k})`; g.beginPath(); g.ellipse(x, y, r, r * (.5 + rnd() * .6), rnd() * 3, 0, 7); g.fill(); }
  // torn holes: ragged edge, skin showing through, frayed threads
  for (let i = 0; i < Math.round(5 * k); i++) { const cx = x0 + R * .25 + rnd() * (x1 - x0 - R * .5), cy = top + R * .3 + rnd() * (bot - top - R * .8), r = R * (.1 + rnd() * .08); if (inHead(cx, cy)) continue;
    g.beginPath(); const n = 9; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, rr = r * (j % 2 ? .55 : 1) * (.8 + rnd() * .4); g.lineTo(cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr); } g.closePath();
    g.fillStyle = skin || '#e8b890'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = 'rgba(40,26,16,.85)'; g.stroke();
    g.strokeStyle = 'rgba(40,26,16,.6)'; g.lineWidth = 2; for (let j = 0; j < 3; j++) { const a = rnd() * 6.28; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * .9); g.lineTo(cx + Math.cos(a) * r * 1.7, cy + Math.sin(a) * r * 1.4 + 6); g.stroke(); } }
  // a few scuffs and a streak of grime on the face
  if (an.face) { const [fx, fy] = an.face; [[-.42, .15], [.38, -.1]].forEach(([dx, dy], i) => { if (rnd() < .3 && i) return; g.fillStyle = `rgba(110,80,50,${.2 * k})`; g.beginPath(); g.ellipse(fx + dx * R, fy + dy * R, R * .13, R * .06, -.4, 0, 7); g.fill(); }); }
  g.restore(); }
