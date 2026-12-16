// three fresh style directions for the curly-haired admiral, drawn in code (no generated images)
const { chromium } = require('playwright'); const fs = require('fs');
const page = `<canvas id=c width=1800 height=1150></canvas><script>
const c = document.getElementById('c'), g = c.getContext('2d');
// closed / open Catmull-Rom spline through points
function sp(P, closed = true, t = .5) { const n = P.length; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
  const at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3, p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3, p2[0], p2[1]); }
  if (closed) g.closePath(); }
function poly(P) { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
function fill(c) { g.fillStyle = c; g.fill(); }
function ink(c, w, col) { if (c) fill(c); g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function clipDo(path, fn) { g.save(); path(); g.clip(); fn(); g.restore(); }
const M = (P, dx = 0, mirror = false) => P.map(([x, y]) => [mirror ? 600 - x + dx * 0 : x, y]);
const mir = P => P.map(([x, y]) => [600 - x, y]).reverse();

// ======================= A: GRAPHIC POSTER (angular, heavy ink, hard two-tone shadows) =======================
function styleA() { const K = '#120e18', W = 7, S = 'rgba(40,20,80,.28)';
  g.fillStyle = '#1c2140'; g.fillRect(0, 0, 600, 1150);
  g.fillStyle = '#28305a'; for (let i = 0; i < 14; i++) { g.save(); g.translate(300, 430); g.rotate(i / 14 * Math.PI * 2); g.fillRect(0, -16, 900, 32); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(300, 1012, 210, 26, 0, 0, 7); g.fill();
  // cape: sharp sweeping triangles with zigzag tips
  const capeL = [[300, 370], [205, 372], [150, 620], [92, 985], [150, 960], [190, 1000], [240, 965], [300, 975]];
  poly([...capeL, ...mir(capeL).slice(1)]); ink('#eeecf4', W, K);
  poly([[300, 470], [205, 470], [165, 960], [210, 990], [300, 960], [390, 990], [435, 960], [395, 470]]); ink('#232036', W * .6, K);
  poly([[300, 372], [395, 372], [450, 620], [508, 985], [450, 960], [410, 1000], [360, 965]]); fill(S);
  // trousers: long tapered blades, hard shadow on the right of each
  [[-1, 1]].forEach(() => {});
  const leg = s => [[300 + s * 8, 612], [300 + s * 74, 612], [300 + s * 60, 958], [300 + s * 14, 958]];
  [-1, 1].forEach(s => { poly(leg(s)); ink('#efedf5', W, K); clipDo(() => poly(leg(s)), () => { poly([[300 + s * (s > 0 ? 40 : 8), 600], [300 + s * 90, 600], [300 + s * 90, 970], [300 + s * (s > 0 ? 36 : 8), 970]]); fill(S); }); });
  [-1, 1].forEach(s => { poly([[300 + s * 6, 952], [300 + s * 66, 952], [300 + s * 96, 990], [300 + s * 92, 1008], [300 + s * 4, 1008]]); ink('#2a2232', W, K); });
  // vest: long trapezoid with a pointed hem, purple V, yellow tie, purple buttons
  const vest = [[300, 380], [388, 386], [380, 600], [300, 642], [220, 600], [212, 386]];
  poly(vest); ink('#f2f0f7', W, K); clipDo(() => poly(vest), () => { poly([[330, 370], [400, 370], [400, 660], [330, 660]]); fill(S); poly([[262, 376], [338, 376], [300, 470]]); ink('#4a2470', 4, K); poly([[292, 382], [308, 382], [313, 452], [300, 468], [287, 452]]); ink('#f3c93a', 3, K);
    g.fillStyle = '#3a1c58'; [0, 1, 2, 3].forEach(k => { g.beginPath(); g.arc(282, 492 + k * 34, 6, 0, 7); g.fill(); }); });
  g.lineWidth = 3; g.strokeStyle = K; g.beginPath(); g.moveTo(300, 470); g.lineTo(300, 636); g.stroke();
  // arms: elbows out, hands buried in the trouser pockets
  [-1, 1].forEach(s => { const P = [[300 + s * 80, 392], [300 + s * 118, 402], [300 + s * 140, 532], [300 + s * 98, 640], [300 + s * 70, 628], [300 + s * 104, 530], [300 + s * 86, 430]]; poly(P); ink('#5a2c86', W, K);
    clipDo(() => poly(P), () => { poly([[300 + s * 120, 380], [300 + s * 160, 380], [300 + s * 160, 660], [300 + s * 112, 660]]); fill(S); }); });
  // tall collar blades
  [-1, 1].forEach(s => { poly([[300 + s * 40, 372], [300 + s * 112, 238], [300 + s * 98, 372]]); ink('#f4f2f8', W, K); });
  // epaulettes: gold slabs with hard fringe
  [-1, 1].forEach(s => { for (let i = 0; i < 7; i++) { const x = 300 + s * (78 + i * 9); g.beginPath(); g.moveTo(x, 392); g.lineTo(x + s * 4, 452); g.lineWidth = 7; g.strokeStyle = K; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#f2c94a'; g.stroke(); }
    poly([[300 + s * 72, 372], [300 + s * 140, 380], [300 + s * 146, 398], [300 + s * 76, 396]]); ink('#f6d04e', 5, K); });
  // hair: a mass of hard-edged curls
  const curls = [[300, 112, 42], [250, 128, 38], [350, 128, 38], [212, 165, 36], [388, 165, 36], [195, 210, 34], [405, 210, 34], [200, 255, 32], [400, 255, 32], [215, 295, 28], [385, 295, 28], [275, 100, 30], [325, 100, 30]];
  curls.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + W * .6, 0, 7); fill(K); }); curls.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); fill('#17131c'); g.strokeStyle = '#3a3448'; g.lineWidth = 3; g.beginPath(); g.arc(x - r * .2, y - r * .2, r * .5, 3.4, 5.4); g.stroke(); });
  // head: long angular face with a hard shadow side
  const face = [[300, 172], [352, 186], [356, 262], [336, 318], [300, 340], [264, 318], [244, 262], [248, 186]];
  poly(face); ink('#8a5a3c', W, K); clipDo(() => poly(face), () => { poly([[312, 160], [370, 160], [370, 350], [300, 350], [318, 300], [322, 240]]); fill('rgba(60,25,15,.35)'); });
  // sleep mask with printed eyes
  poly([[240, 190], [360, 190], [362, 222], [238, 222]]); ink('#5f9a6c', 5, K); clipDo(() => poly([[240, 190], [360, 190], [362, 222], [238, 222]]), () => { g.strokeStyle = '#3c6e48'; g.lineWidth = 2.5; for (let x = 220; x < 380; x += 16) { g.beginPath(); g.moveTo(x, 190); g.lineTo(x + 16, 222); g.moveTo(x + 16, 190); g.lineTo(x, 222); g.stroke(); } });
  [-1, 1].forEach(s => { g.beginPath(); g.ellipse(300 + s * 24, 206, 12, 7, 0, 0, 7); ink('#f6f4ea', 3, K); g.beginPath(); g.arc(300 + s * 24, 206, 3, 0, 7); fill(K); });
  // face: flat heavy brows, half-lidded bored eyes, long nose, small mouth
  [-1, 1].forEach(s => { poly([[300 + s * 10, 240], [300 + s * 44, 236], [300 + s * 44, 246], [300 + s * 10, 250]]); fill(K);
    g.lineWidth = 5; g.strokeStyle = K; g.beginPath(); g.moveTo(300 + s * 12, 262); g.lineTo(300 + s * 42, 262); g.stroke(); g.beginPath(); g.ellipse(300 + s * 27, 263, 8, 6, 0, 0, Math.PI); fill(K); });
  g.lineWidth = 3.5; g.beginPath(); g.moveTo(302, 262); g.lineTo(306, 292); g.lineTo(296, 294); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(286, 312); g.lineTo(316, 310); g.stroke();
}

// ======================= B: VINYL TOY (round, chunky, glossy) =======================
function styleB() { const K = '#1d1626', W = 6;
  const bg = g.createLinearGradient(0, 0, 0, 1150); bg.addColorStop(0, '#f4c6a0'); bg.addColorStop(1, '#e47c6a'); g.fillStyle = bg; g.fillRect(0, 0, 600, 1150);
  g.fillStyle = 'rgba(120,40,40,.3)'; g.beginPath(); g.ellipse(300, 1000, 190, 26, 0, 0, 7); g.fill();
  const gloss = (x, y, rx, ry, a = .5) => { g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.beginPath(); g.ellipse(x, y, rx, ry, -.4, 0, 7); g.fill(); };
  const shade = (path, col, dx, dy) => clipDo(path, () => { g.translate(dx, dy); path(); g.fillStyle = col; g.globalCompositeOperation = 'source-atop'; g.fill(); });
  // cape: a big soft bell behind, collar puffs up
  const cape = () => sp([[300, 560], [190, 570], [140, 760], [120, 960], [300, 990], [480, 960], [460, 760], [410, 570]]);
  cape(); ink('#f3f1f8', W, K); clipDo(cape, () => { g.fillStyle = '#d8d3e6'; g.beginPath(); g.ellipse(430, 820, 90, 220, 0, 0, 7); g.fill(); });
  sp([[300, 620], [200, 640], [190, 940], [300, 960], [410, 940], [400, 640]]); ink('#332e4a', W * .7, K);
  // stubby legs and big round shoes
  [-1, 1].forEach(s => { const L = () => sp([[300 + s * 10, 760], [300 + s * 70, 760], [300 + s * 72, 900], [300 + s * 12, 905]]); L(); ink('#f1eff7', W, K);
    const sh = () => sp([[300 + s * 4, 900], [300 + s * 80, 892], [300 + s * 100, 940], [300 + s * 70, 975], [300 + s * 6, 972]]); sh(); ink('#3a2f45', W, K); gloss(300 + s * 52, 918, 18, 8, .35); });
  // body: chubby egg of a vest
  const body = () => sp([[300, 560], [372, 572], [388, 680], [370, 778], [300, 800], [230, 778], [212, 680], [228, 572]]);
  body(); ink('#f4f2f9', W, K); clipDo(body, () => { g.fillStyle = '#dcd6ea'; g.beginPath(); g.ellipse(380, 700, 50, 140, 0, 0, 7); g.fill();
    sp([[262, 556], [338, 556], [300, 650]]); ink('#5c2c8c', 4, K); sp([[292, 566], [308, 566], [312, 628], [300, 642], [288, 628]], true, .2); ink('#ffd23f', 3, K);
    g.fillStyle = '#4a2370'; [0, 1, 2].forEach(k => { g.beginPath(); g.arc(282, 676 + k * 34, 8, 0, 7); g.fill(); }); }); gloss(250, 610, 22, 12, .45);
  // arms: little sausages tucked into pockets
  [-1, 1].forEach(s => { const A = () => sp([[300 + s * 70, 580], [300 + s * 104, 590], [300 + s * 118, 680], [300 + s * 92, 752], [300 + s * 66, 742], [300 + s * 86, 676]]); A(); ink('#6a36a0', W, K); gloss(300 + s * 98, 640, 8, 22, .3); });
  // epaulettes: fat gold buns with a fringe skirt
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) { const x = 300 + s * (76 + i * 8); g.beginPath(); g.moveTo(x, 580); g.lineTo(x + s * 3, 620); g.lineWidth = 7; g.strokeStyle = K; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#ffcf3a'; g.stroke(); }
    g.beginPath(); g.ellipse(300 + s * 96, 574, 40, 18, s * .15, 0, 7); ink('#ffd84a', 5, K); gloss(300 + s * 88, 568, 16, 5, .6); });
  // collar puffs
  [-1, 1].forEach(s => { sp([[300 + s * 40, 566], [300 + s * 92, 470], [300 + s * 112, 520], [300 + s * 96, 572]]); ink('#f6f4fa', W, K); });
  // huge round head with a big cloud of curls
  const curls = []; for (let i = 0; i < 16; i++) { const a = Math.PI * (.85 + 1.3 * i / 15); curls.push([300 + Math.cos(a) * 150, 330 + Math.sin(a) * 140, 52 + (i % 3) * 8]); }
  curls.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + W * .6, 0, 7); fill(K); }); curls.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); fill('#211a28'); gloss(x - r * .3, y - r * .35, r * .35, r * .18, .18); });
  g.beginPath(); g.ellipse(300, 360, 128, 122, 0, 0, 7); ink('#8e5c3e', W, K); clipDo(() => { g.beginPath(); g.ellipse(300, 360, 128, 122, 0, 0, 7); }, () => { g.fillStyle = 'rgba(60,25,15,.25)'; g.beginPath(); g.ellipse(400, 400, 90, 150, 0, 0, 7); g.fill(); });
  gloss(240, 300, 34, 16, .35);
  // sleep mask: a soft green band with big printed eyes
  sp([[176, 282], [300, 262], [424, 282], [426, 324], [300, 306], [174, 324]], true, .3); ink('#6ab07a', 5, K);
  [-1, 1].forEach(s => { g.beginPath(); g.ellipse(300 + s * 46, 292, 22, 13, 0, 0, 7); ink('#fbfaf2', 3.5, K); g.beginPath(); g.arc(300 + s * 46, 293, 6, 0, 7); fill(K); });
  // big sleepy eyes, tiny nose, small flat mouth
  [-1, 1].forEach(s => { g.beginPath(); g.ellipse(300 + s * 48, 378, 26, 24, 0, 0, Math.PI); ink('#fbfaf6', 4, K); g.beginPath(); g.ellipse(300 + s * 48, 382, 12, 14, 0, 0, Math.PI); fill(K);
    g.lineWidth = 7; g.strokeStyle = K; g.beginPath(); g.moveTo(300 + s * 20, 378); g.lineTo(300 + s * 76, 378); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(300 + s * 22, 344); g.lineTo(300 + s * 72, 342); g.stroke(); });
  g.lineWidth = 5; g.beginPath(); g.moveTo(286, 440); g.quadraticCurveTo(300, 436, 316, 440); g.stroke(); g.fillStyle = 'rgba(60,25,15,.5)'; g.beginPath(); g.ellipse(300, 412, 8, 5, 0, 0, 7); g.fill();
}

// ======================= C: LONG-LIMB MODERN (tall, thin lines, flat pastel, elegant) =======================
function styleC() { const K = '#2b2340', W = 3.2;
  g.fillStyle = '#cfe6ee'; g.fillRect(0, 0, 600, 1150); g.fillStyle = '#b6d6e2'; g.beginPath(); g.arc(300, 330, 230, 0, 7); g.fill();
  g.fillStyle = 'rgba(40,60,90,.18)'; g.beginPath(); g.ellipse(300, 1040, 150, 16, 0, 0, 7); g.fill();
  const S = 'rgba(70,60,120,.14)';
  // cape flowing in the wind behind
  const cape = () => sp([[300, 300], [228, 300], [196, 520], [150, 820], [120, 1000], [210, 985], [300, 1005], [400, 980], [470, 1010], [440, 830], [400, 520], [372, 300]]);
  cape(); ink('#f7f6fa', W, K); clipDo(cape, () => { sp([[300, 330], [372, 330], [420, 700], [470, 1010], [400, 980]]); fill(S); });
  sp([[300, 520], [240, 520], [228, 990], [300, 1000], [372, 990], [360, 520]]); ink('#3e3c5a', W, K);
  // very long legs
  [-1, 1].forEach(s => { const L = () => sp([[300 + s * 6, 600], [300 + s * 44, 600], [300 + s * 36, 1010], [300 + s * 12, 1010]], true, .2); L(); ink('#f6f5fa', W, K); clipDo(L, () => { g.fillStyle = S; g.fillRect(s > 0 ? 326 : 270, 590, 14, 440); });
    sp([[300 + s * 8, 1004], [300 + s * 40, 1004], [300 + s * 64, 1030], [300 + s * 6, 1034]], true, .2); ink('#3a3346', W, K); });
  // narrow torso and vest
  const vest = () => sp([[300, 300], [350, 304], [346, 470], [340, 600], [300, 616], [260, 600], [254, 470], [250, 304]], true, .3);
  vest(); ink('#f8f7fb', W, K); clipDo(vest, () => { g.fillStyle = S; g.fillRect(322, 290, 40, 340);
    sp([[276, 298], [324, 298], [300, 380]], true, .1); ink('#9b78cc', 2, K); sp([[296, 302], [304, 302], [307, 360], [300, 372], [293, 360]], true, .1); ink('#f4d566', 2, K);
    g.fillStyle = '#6e4aa0'; [0, 1, 2, 3, 4].forEach(k => { g.beginPath(); g.arc(288, 400 + k * 40, 4, 0, 7); g.fill(); }); });
  // long arms, hands in pockets
  [-1, 1].forEach(s => { const A = () => sp([[300 + s * 48, 312], [300 + s * 70, 320], [300 + s * 82, 470], [300 + s * 56, 600], [300 + s * 40, 594], [300 + s * 62, 470], [300 + s * 52, 350]], true, .3); A(); ink('#a585d6', W, K); });
  // epaulettes: neat gold ovals with fine fringe
  [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) { const x = 300 + s * (46 + i * 5); g.beginPath(); g.moveTo(x, 316); g.lineTo(x + s * 2, 356); g.lineWidth = 2.4; g.strokeStyle = '#d9a832'; g.stroke(); }
    g.beginPath(); g.ellipse(300 + s * 66, 312, 26, 9, s * .1, 0, 7); ink('#f6d36a', W, K); });
  // collar
  [-1, 1].forEach(s => { sp([[300 + s * 26, 306], [300 + s * 64, 220], [300 + s * 70, 306]], true, .2); ink('#f8f7fb', W, K); });
  // small head, afro cloud, long face
  const cl = []; for (let i = 0; i < 13; i++) { const a = Math.PI * (.8 + 1.4 * i / 12); cl.push([300 + Math.cos(a) * 60, 196 + Math.sin(a) * 58, 22 + (i % 2) * 4]); }
  cl.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); ink('#231c2c', W, K); }); cl.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r - 1.5, 0, 7); fill('#231c2c'); });
  const face = () => sp([[300, 156], [336, 168], [338, 222], [322, 262], [300, 272], [278, 262], [262, 222], [264, 168]], true, .4);
  face(); ink('#9a6848', W, K); clipDo(face, () => { g.fillStyle = 'rgba(70,30,20,.2)'; g.fillRect(310, 150, 40, 130); });
  sp([[262, 176], [300, 170], [338, 176], [338, 194], [300, 188], [262, 194]], true, .2); ink('#79b58a', 2.5, K);
  [-1, 1].forEach(s => { g.beginPath(); g.ellipse(300 + s * 16, 183, 7, 4, 0, 0, 7); ink('#fbfaf3', 1.8, K); g.beginPath(); g.arc(300 + s * 16, 183, 1.8, 0, 7); fill(K);
    g.lineWidth = 3; g.strokeStyle = K; g.beginPath(); g.moveTo(300 + s * 8, 206); g.lineTo(300 + s * 28, 205); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(300 + s * 9, 218); g.lineTo(300 + s * 27, 218); g.stroke();
    g.beginPath(); g.ellipse(300 + s * 18, 219, 5, 3.5, 0, 0, Math.PI); fill(K); });
  g.lineWidth = 2; g.beginPath(); g.moveTo(301, 220); g.lineTo(304, 238); g.lineTo(297, 240); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(290, 252); g.lineTo(310, 251); g.stroke();
}
const label = (x, t) => { g.fillStyle = '#ffffff'; g.font = '700 30px sans-serif'; g.textAlign = 'center'; g.fillText(t, x, 1110); };
[[0, styleA, 'A  Graphic poster'], [600, styleB, 'B  Vinyl toy'], [1200, styleC, 'C  Long-limb modern']].forEach(([x, f, t]) => { g.save(); g.translate(x, 0); g.beginPath(); g.rect(0, 0, 600, 1150); g.clip(); f(); g.restore(); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, 1070, 600, 80); label(x + 300, t); });
</script>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1800, height: 1150 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.setContent(page); await p.screenshot({ path: __dirname + '/styles.png' }); await b.close(); })();
