// JP15 Kiyohime cast (drawn with the toon rig onto 3D cards): Kiyohime, the monk Anchin, the ferryman.
function strawHatW(g, L, rx, ry) { tsh(g, `M${-rx * 1.6} ${-ry * .5} Q0 ${-ry * 1.9} ${rx * 1.6} ${-ry * .5} Q0 ${-ry * .72} ${-rx * 1.6} ${-ry * .5} Z`, '#c8a45a', 5);
  for (let k = -3; k <= 3; k++) tln(g, [k * rx * .42, -ry * .6, k * rx * .12, -ry * 1.32], 2, 'rgba(110,70,20,.45)'); }
Object.assign(TOON, {
  // Kiyohime: the innkeeper's daughter, in the white kimono with red scale (uroko) triangles the legend gives her
  kiyohime: { kind: 'adult', female: true, age: .12, skin: '#fbeadc', skinD: '#e8ccb8', hair: '#100c14', hairHi: '#3e3658', hairStyle: 'long', top: '#f7f1ea', topD: '#e2d8cc', pat: 'diamond', patCol: 'rgba(200,50,60,.42)', collar: '#c8323c',
    layers: ['#c8323c'], sleeve: 'wide', bottom: 'skirt', skirt: '#b42a36', skirtD: '#8e1e2a', pleats: '#f7f1ea', belt: '#e2b04a', feet: 'straw', eyes: 'adult', eyeShape: 'almond', eyeS: 1.12, iris: '#3a2214', lashes: true, brow: 3, lips: '#c8323c', jaw: 'pointed', nose: 'button', h: .94 },
  // Anchin: a young travelling monk, shaved head, grey robe with an ochre kesa
  anchin: { kind: 'adult', age: .1, skin: '#ecc4a0', skinD: '#d0a47e', hair: '#2a2228', hairHi: '#4a4048', hairStyle: 'buzz', top: '#45454f', topD: '#36363e', pat: null, collar: '#f2ecde', layers: ['#c8902a'],
    sleeve: 'wide', bottom: 'skirt', skirt: '#3a3a44', skirtD: '#2c2c34', pleats: '#45454f', belt: '#c8902a', feet: 'straw', eyes: 'adult', eyeShape: 'almond', iris: '#2a1810', brow: 5, jaw: 'round', nose: 'line', bulk: 1.0, h: 1.0 },
  // the ferryman: old, weathered, a straw hat
  ferryman: { kind: 'adult', age: .85, skin: '#c48a5e', skinD: '#a46e44', hair: '#d8d2c8', hairHi: '#ffffff', hairStyle: 'bald', beard: 'short', top: '#5a5040', topD: '#463e32', pat: null, collar: '#d8ccb0', trimCol: '#3a2e22', trimDot: '#d8ccb0',
    sleeve: 'kinu', bottom: 'hakama', hakama: '#4a4438', hakamaD: '#3a362c', belt: '#8a6a3a', feet: 'straw', wraps: '#d8ccb0', eyes: 'adult', eyeShape: 'droopy', iris: '#2a1810', brow: 7, browCol: '#e8e4dc', jaw: 'wide', nose: 'broad', bulk: 1.1, h: .92, stoop: .06, headX: strawHatW },
});
// kitsune() and toon() need these when drawn outside the 2D player
if (typeof sakura !== 'function') var sakura = function (g, x, y, r, col, ink) { g.save(); g.translate(x, y); for (let i = 0; i < 5; i++) { g.rotate(Math.PI * 2 / 5); ell(g, 0, -r * .9, r * .55, r * .8, col, ink ? 2.4 : 0); } ell(g, 0, 0, r * .3, r * .3, '#f6e27a', 0); g.restore(); };

// ---------- two monks of Dojo-ji (distinct) ----------
Object.assign(TOON, {
  monkOld: { kind: 'adult', age: .9, skin: '#e2b48c', skinD: '#c4946c', hair: '#d8d2c8', hairHi: '#ffffff', hairStyle: 'buzz', top: '#6a4a8a', topD: '#54386e', pat: null, collar: '#f2ecde', layers: ['#c8902a'],
    sleeve: 'wide', bottom: 'skirt', skirt: '#3e3048', skirtD: '#2e2438', pleats: '#6a4a8a', belt: '#c8902a', feet: 'straw', eyes: 'adult', eyeShape: 'droopy', iris: '#2a1810', brow: 8, browCol: '#e8e4dc', jaw: 'wide', nose: 'broad', bulk: 1.25, h: .92 },
  monkYoung: { kind: 'adult', age: .25, skin: '#f0c8a2', skinD: '#d4a882', hair: '#2a2228', hairHi: '#4a4048', hairStyle: 'buzz', top: '#2e3a4a', topD: '#222c3a', pat: null, collar: '#f2ecde', layers: ['#7a5a3a'],
    sleeve: 'wide', bottom: 'skirt', skirt: '#26303e', skirtD: '#1c2430', pleats: '#2e3a4a', belt: '#7a5a3a', feet: 'straw', eyes: 'adult', eyeShape: 'narrow', iris: '#2a1810', brow: 5, jaw: 'long', nose: 'long', glasses: true, bulk: .95, h: 1.06 },
});
THOLD.staff = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? .08); tln(g, [0, 380, 0, -420], 14, '#5a3a22'); tln(g, [0, 380, 0, -420], 6, '#8a6040'); [-1, 1].forEach(s => tell(g, s * 16, -420, 14, 14, null, 4, 0, '#c8a040')); tell(g, 0, -440, 12, 12, '#c8a040', 3); g.restore(); };
THOLD.scroll = (g, h, o, t) => { g.save(); g.translate(h[0] - 150, h[1] - 120); const w = 300, k = o.unroll ?? 1; tsh(g, `M0 0 L${w * k} 0 L${w * k} 200 L0 200 Z`, '#f2e6c8', 4);
  if (k > .4) { g.save(); g.beginPath(); g.rect(0, 0, w * k, 200); g.clip(); g.fillStyle = '#c8323c'; g.beginPath(); g.moveTo(40, 150); g.bezierCurveTo(90, 40, 160, 180, 230, 70); g.lineWidth = 16; g.strokeStyle = '#4a9a74'; g.stroke(); tell(g, 238, 64, 16, 12, '#4a9a74', 3); tsh(g, 'M150 150 L190 150 L186 110 Q170 92 154 110 Z', '#5a6a4e', 3); g.restore(); }
  [0, w * k].forEach(x => { tsh(g, `M${x - 10} -12 L${x + 10} -12 L${x + 10} 212 L${x - 10} 212 Z`, '#8a5a2a', 3); }); g.restore(); };

// ---------- the 2D serpent: a scaled ribbon body with fins, and a horned dragon head ----------
function serpent2D(g, P, o = {}) { const t = o.t || 0, w = o.w || 60; if (P.length < 3) return;
  const S = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) { const u = k / 8, u2 = u * u, u3 = u2 * u; S.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3), .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]); } }
  S.push(P[P.length - 1]); const n = S.length, L = [], R = [], ang = [], half = []; let acc = 0, len = [0];
  for (let i = 1; i < n; i++) { acc += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); len.push(acc); }
  for (let i = 0; i < n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]), u = (o.u0 ?? 0) + ((o.u1 ?? 1) - (o.u0 ?? 0)) * (i / (n - 1));
    const hw = w * (.14 + .86 * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2)) * (u > .93 ? 1 - (u - .93) * 3 : 1); ang.push(an); half.push(hw);
    L.push([S[i][0] - Math.sin(an) * hw, S[i][1] + Math.cos(an) * hw]); R.push([S[i][0] + Math.sin(an) * hw, S[i][1] - Math.cos(an) * hw]); }
  // dorsal fins along the top edge
  for (let i = 6; i < n - 10; i += (o.finStep || 7)) { const p = R[i], an = ang[i], h = half[i] * .9 + Math.sin(t * 6 + i * .3) * 3; g.save(); g.translate(p[0], p[1]); g.rotate(an); tsh(g, `M-8 0 Q-2 ${-h} 14 ${-h * .9} Q8 ${-h * .3} 10 0 Z`, '#d8323a', 3.4, '#3a0c10'); g.restore(); }
  const body = new Path2D(); body.moveTo(...L[0]); for (let i = 1; i < n; i++) body.lineTo(...L[i]); for (let i = n - 1; i >= 0; i--) body.lineTo(...R[i]); body.closePath();
  g.fillStyle = '#7ec8a2'; g.fill(body); g.save(); g.clip(body);
  for (let i = 0; i < n; i += 2) { const p = S[i], an = ang[i], hw = half[i]; g.save(); g.translate(p[0], p[1]); g.rotate(an);   // belly plates on the lower edge, scales above
    g.fillStyle = 'rgba(246,236,200,.95)'; g.fillRect(-5, hw * .35, 11, hw * .7); g.strokeStyle = 'rgba(150,120,70,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-5, hw * .35); g.lineTo(-5, hw * 1.05); g.stroke();
    for (let r = -1; r <= .2; r += .4) { const yy = hw * r, sz = hw * .34; g.beginPath(); g.arc(((i / 2) % 2) * sz * .5, yy, sz, Math.PI * .5, Math.PI * 1.5, true); const gr = g.createLinearGradient(0, yy - sz, 0, yy + sz); gr.addColorStop(0, '#d8f6e4'); gr.addColorStop(1, '#3e9070'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(20,60,44,.7)'; g.lineWidth = 2.4; g.stroke(); } g.restore(); }
  const sh = g.createLinearGradient(0, 0, 0, 1); g.restore(); g.lineWidth = 6; g.strokeStyle = '#123a2a'; g.lineJoin = 'round'; g.stroke(body);
  if (o.head === false) return;
  // the head, pointing along the last tangent
  const hp = S[n - 1], ha = ang[n - 1], hs = w / 60, roar = o.roar || 0; g.save(); g.translate(hp[0], hp[1]); g.rotate(ha); g.scale(hs, hs);
  for (let k = 0; k < 7; k++) { const a = -1.2 + k * .4, fl = Math.sin(t * 8 + k) * 6; tsh(g, `M-20 0 Q${-60 + Math.cos(a) * 30} ${Math.sin(a) * 60 + fl} ${-120 + Math.cos(a) * 40} ${Math.sin(a) * 90 + fl} Q-60 ${Math.sin(a) * 30} -10 0 Z`, k % 2 ? '#e8443a' : '#f2a03a', 3, '#4a1010'); }
  tsh(g, `M60 ${12 + roar * 18} Q110 ${16 + roar * 40} 140 ${28 + roar * 46} L136 ${40 + roar * 46} Q90 ${44 + roar * 40} 40 ${34 + roar * 16} Z`, '#8ad0aa', 5, '#123a2a');   // lower jaw
  if (roar) { tsh(g, `M58 ${14} Q100 ${18 + roar * 30} 136 ${30 + roar * 40} L60 ${30 + roar * 10} Z`, '#6a1420', 0); for (let k = 0; k < 4; k++) tsh(g, `M${70 + k * 18} 10 l6 14 l6 -14 Z`, '#fbf6ea', 2); }
  tsh(g, 'M-30 -30 C10 -56 80 -50 120 -24 C150 -14 156 4 144 14 L60 16 C20 30 -20 30 -36 10 Z', '#9ad8b6', 6, '#123a2a');   // skull and snout
  tsh(g, 'M-6 -40 C-40 -100 -10 -140 30 -150 C10 -120 6 -90 20 -46 Z', '#f2e6c8', 4, '#3a2a14'); tsh(g, 'M20 -44 C10 -96 40 -128 76 -132 C50 -106 46 -80 50 -40 Z', '#f2e6c8', 4, '#3a2a14');   // horns
  const ey = -14; tell(g, 66, ey, 15, 11, '#ffd23a', 4, -.2, '#3a1a08'); tell(g, 68, ey, 3.4, 9, '#140804', 0); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,200,60,.5)'; g.beginPath(); g.arc(66, ey, 30, 0, 7); g.fill(); g.restore();
  tln(g, [52, -28, 86, -34], 5, '#123a2a'); tell(g, 140, 0, 5, 4, '#123a2a', 0);
  [-1, 1].forEach(s => { const wv = Math.sin(t * 4 + s) * 14; g.save(); g.lineWidth = 4; g.strokeStyle = '#f2e6c8'; g.beginPath(); g.moveTo(128, 6); g.bezierCurveTo(170, 20 + s * 10 + wv, 200, 60 + wv, 240, 40 + s * 30 + wv); g.stroke(); g.restore(); });
  g.restore(); }

// straw kasa (same drawing as fx.js, which the 3D player doesn't load)
if (typeof kasaT === 'undefined') var kasaT = function (g, rx, ry, s = 1) { g.save(); g.scale(s, s);
  tsh(g, `M${-rx * 2.1} ${-ry * .46} Q0 ${-ry * 1.9} ${rx * 2.1} ${-ry * .46} Q0 ${-ry * .3} ${-rx * 2.1} ${-ry * .46} Z`, '#c8a060', 5);
  for (let i = -4; i <= 4; i++) tln(g, [i * rx * .18, -ry * 1.5, i * rx * .48, -ry * .5], 2, 'rgba(90,60,20,.45)');
  tln(g, [-rx * 1.7, -ry * .56, rx * 1.7, -ry * .56], 3, 'rgba(90,60,20,.5)'); g.restore(); }
