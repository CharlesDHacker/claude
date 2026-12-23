// AV01 "Vikings never wore horns": paper-doll cast and props. Original designs; every person is their own kind of person.
// raider: a big broad Viking warrior: a plain round iron cap with a nose guard, a red braided beard, a mail shirt, a brown cloak, an axe
// shieldMaiden: a tall lean Viking woman: a long blonde braid, a green wool dress-tunic, a round painted shield on her back, a spear
// oldJarl: a stout old chieftain: white beard to the chest, a fur cap, a blue cloak with a brooch
// hornedRaider: the cartoon idea of a Viking (the gag fighter): a horned helmet, a fur vest, bare arms
// archaeologist: a 1940s Norwegian archaeologist: a tweed jacket, a flat cap, round glasses, a trowel
// painter: an 1820s Romantic painter: a big floppy beret, a paint-smeared smock, a curled moustache
// tenor: the 1876 opera hero: huge and round, a horned helmet, a shining breastplate, a bear-fur cape, a spear
// soprano: the 1876 opera heroine: a winged helmet, long blonde braids, a white gown under a breastplate, a spear
// designer: an 1870s costume designer: a top hat, a frock coat, a cravat, a sketchbook
// gent / lady / lady2: 1870s opera-goers (a top hat and tails; a feathered bonnet and a bustle gown; an older lady with opera glasses)
// bronzePriest / bronzePriestess / lurPlayer: Bronze Age people at a ceremony: tall curved horned bronze helmets with eye bosses,
//   wool cloaks, a corded skirt, a long bronze lur horn held up over the head
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {}, B2 = window.BACK2D = window.BACK2D || {};
  const IRON = '#8a909c', IRON2 = '#5e6470';
  // a plain round iron cap: a dome, a riveted brow band, a crest ridge, a nose guard
  const cap = (g, hx, hy, R, H, col, col2, nose) => { g.beginPath(); g.moveTo(hx - R * 1.06, hy - R * .3); g.quadraticCurveTo(hx - R * 1.06, hy - R * 1.42, hx, hy - R * 1.42); g.quadraticCurveTo(hx + R * 1.06, hy - R * 1.42, hx + R * 1.06, hy - R * .3);
    g.quadraticCurveTo(hx, hy - R * .5, hx - R * 1.06, hy - R * .3); H.ink(g, col, 6); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(hx - R * .45, hy - R * 1.0, R * .22, R * .1, -.6, 0, 7); g.fill();
    g.strokeStyle = col2; g.lineWidth = R * .07; g.beginPath(); g.moveTo(hx, hy - R * 1.4); g.lineTo(hx, hy - R * .45); g.stroke();
    g.beginPath(); g.moveTo(hx - R * 1.08, hy - R * .42); g.quadraticCurveTo(hx, hy - R * .64, hx + R * 1.08, hy - R * .42); g.lineTo(hx + R * 1.08, hy - R * .24); g.quadraticCurveTo(hx, hy - R * .46, hx - R * 1.08, hy - R * .24); g.closePath(); H.ink(g, col2, 5);
    g.fillStyle = '#d8dce4'; for (let k = 0; k < 7; k++) { const u = -.85 + k * .283; g.beginPath(); g.arc(hx + u * R, hy - R * (.4 - (1 - u * u) * .12), R * .035, 0, 7); g.fill(); }
    if (nose) { g.beginPath(); g.moveTo(hx - R * .09, hy - R * .36); g.lineTo(hx + R * .09, hy - R * .36); g.lineTo(hx + R * .07, hy + R * .2); g.quadraticCurveTo(hx, hy + R * .26, hx - R * .07, hy + R * .2); g.closePath(); H.ink(g, col2, 4); } };
  // a thick tapered horn along a cubic centreline (points in head units), ring marks across it
  const fatHorn = (g, hx, hy, R, H, sd, pts, W, col, knob) => { const P = pts.map(([x, y]) => [hx + sd * x * R, hy - y * R]), at = u => { const v = 1 - u; return [0, 1].map(i => v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i]); };
    const N = 22, L = [], Rr = []; for (let i = 0; i <= N; i++) { const u = i / N, p = at(u), q = at(Math.min(1, u + .01)), p0 = at(Math.max(0, u - .01)), dx = q[0] - p0[0], dy = q[1] - p0[1], d = Math.hypot(dx, dy) || 1, w = W * R * Math.pow(1 - u * .92, .9) / 2;
      L.push([p[0] - dy / d * w, p[1] + dx / d * w]); Rr.push([p[0] + dy / d * w, p[1] - dx / d * w]); }
    g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); Rr.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); H.ink(g, col, 5);
    g.strokeStyle = 'rgba(110,80,40,.45)'; g.lineWidth = R * .045; [.22, .4, .58].forEach(u => { const i = Math.round(u * N), a = L[i], c = Rr[N - i]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); });
    if (knob) { const p = at(1); g.beginPath(); g.arc(p[0], p[1], R * .13, 0, 7); H.ink(g, knob, 3); } };
  const horn = (g, hx, hy, R, H, sd, col, long) => fatHorn(g, hx, hy, R, H, sd, long ? [[.8, .8], [2.1, .95], [2.0, 2.0], [1.55, 2.6]] : [[.8, .8], [1.9, .9], [1.95, 1.7], [1.5, 2.2]], .5, col);
  H2.ironCap = (g, S, hx, hy, R, H) => cap(g, hx, hy, R, H, IRON, IRON2, true);
  H2.hornHelm = (g, S, hx, hy, R, H) => { [-1, 1].forEach(sd => horn(g, hx, hy, R, H, sd, '#f2e6c8')); cap(g, hx, hy, R, H, '#a8acb4', '#6a6e78', false); };
  H2.operaHorns = (g, S, hx, hy, R, H) => { [-1, 1].forEach(sd => horn(g, hx, hy, R * 1.05, H, sd, '#f6ecd0')); cap(g, hx, hy, R, H, '#c8ccd6', '#c8a040', false); g.beginPath(); g.arc(hx, hy - R * 1.0, R * .16, 0, 7); H.ink(g, '#f2c83a', 4); };
  H2.wingHelm = (g, S, hx, hy, R, H) => { const t = S.__t || 0; [-1, 1].forEach(sd => { g.save(); g.translate(hx + sd * R * .95, hy - R * .85); g.scale(sd, 1); g.rotate(-.25);
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, k * R * .1); g.quadraticCurveTo(R * (.6 + k * .1), -R * (1.3 - k * .2), R * (1.1 - k * .08), -R * (1.55 - k * .3)); g.quadraticCurveTo(R * .6, -R * (.6 - k * .1), R * .1, k * R * .1 + R * .12); g.closePath(); H.ink(g, k % 2 ? '#e8ecf2' : '#fbfcff', 4); }
      g.restore(); }); cap(g, hx, hy, R, H, '#d8dce4', '#c8a040', false); };
  // a Bronze Age ceremonial helmet: a bronze cap, two long S-curved horns, two big round eye bosses and a beak ridge on the front
  H2.veksoHelm = (g, S, hx, hy, R, H) => { const BZ = '#d0a040'; [-1, 1].forEach(sd => fatHorn(g, hx, hy, R, H, sd, [[.7, .85], [2.2, .9], [.9, 2.5], [1.7, 3.0]], .56, BZ, '#f2d070'));
    cap(g, hx, hy, R, H, BZ, '#9a6a24', false); [-1, 1].forEach(sd => { g.beginPath(); g.arc(hx + sd * R * .36, hy - R * .95, R * .2, 0, 7); H.ink(g, '#f2d070', 4); g.fillStyle = '#5a3a14'; g.beginPath(); g.arc(hx + sd * R * .36, hy - R * .95, R * .07, 0, 7); g.fill(); });
    g.beginPath(); g.moveTo(hx - R * .1, hy - R * .8); g.lineTo(hx + R * .1, hy - R * .8); g.lineTo(hx, hy - R * .5); g.closePath(); H.ink(g, '#9a6a24', 3); };
  H2.furCap = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * 1.05, hy - R * .35); for (let k = 0; k <= 12; k++) { const a = Math.PI + k / 12 * Math.PI, rr = R * (1.18 + (k % 2) * .08); g.lineTo(hx + Math.cos(a) * rr * .98, hy - R * .45 + Math.sin(a) * rr * .85); } g.closePath(); H.ink(g, '#7a5a3a', 5);
    g.beginPath(); g.moveTo(hx - R * 1.1, hy - R * .5); g.quadraticCurveTo(hx, hy - R * .7, hx + R * 1.1, hy - R * .5); g.lineTo(hx + R * 1.1, hy - R * .25); g.quadraticCurveTo(hx, hy - R * .45, hx - R * 1.1, hy - R * .25); g.closePath(); H.ink(g, '#c8a878', 5); };
  H2.flatCap = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * 1.05, hy - R * .45); g.quadraticCurveTo(hx - R * 1.0, hy - R * 1.3, hx + R * .1, hy - R * 1.25); g.quadraticCurveTo(hx + R * 1.1, hy - R * 1.15, hx + R * 1.05, hy - R * .45); g.closePath(); H.ink(g, '#8a7a5a', 5);
    g.beginPath(); g.moveTo(hx - R * .9, hy - R * .5); g.quadraticCurveTo(hx + R * .2, hy - R * .7, hx + R * 1.35, hy - R * .38); g.quadraticCurveTo(hx + R * .2, hy - R * .3, hx - R * .9, hy - R * .4); g.closePath(); H.ink(g, '#6a5a3e', 4);
    g.strokeStyle = 'rgba(60,40,20,.3)'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(hx - R * .8 + k * R * .4, hy - R * 1.15); g.lineTo(hx - R * .9 + k * R * .4, hy - R * .55); g.stroke(); } };
  H2.beret = (g, S, hx, hy, R, H) => { g.beginPath(); g.ellipse(hx - R * .25, hy - R * .95, R * 1.35, R * .55, -.18, 0, 7); H.ink(g, '#3a2a4a', 6); g.beginPath(); g.arc(hx - R * .1, hy - R * 1.48, R * .09, 0, 7); H.ink(g, '#3a2a4a', 3); };
  H2.topHat = (g, S, hx, hy, R, H) => { g.beginPath(); g.ellipse(hx, hy - R * .72, R * 1.3, R * .22, 0, 0, 7); H.ink(g, '#1e1c22', 5); g.beginPath(); g.moveTo(hx - R * .78, hy - R * .76); g.lineTo(hx - R * .86, hy - R * 2.0); g.quadraticCurveTo(hx, hy - R * 2.12, hx + R * .86, hy - R * 2.0); g.lineTo(hx + R * .78, hy - R * .76); g.closePath(); H.ink(g, '#26242c', 5);
    g.fillStyle = S.bandCol || '#7a2a2a'; g.fillRect(hx - R * .8, hy - R * 1.02, R * 1.6, R * .2); };
  H2.bonnet = (g, S, hx, hy, R, H) => { g.beginPath(); g.moveTo(hx - R * 1.15, hy + R * .1); g.quadraticCurveTo(hx - R * 1.25, hy - R * 1.4, hx, hy - R * 1.35); g.quadraticCurveTo(hx + R * 1.25, hy - R * 1.4, hx + R * 1.15, hy + R * .1); g.quadraticCurveTo(hx + R * .9, hy - R * .7, hx, hy - R * .78); g.quadraticCurveTo(hx - R * .9, hy - R * .7, hx - R * 1.15, hy + R * .1); H.ink(g, S.bonnetCol || '#7a3a6a', 5);
    g.save(); g.translate(hx + R * .5, hy - R * 1.3); g.rotate(.5); g.beginPath(); g.ellipse(0, -R * .45, R * .16, R * .6, 0, 0, 7); H.ink(g, S.featherCol || '#f2e8d8', 3); g.restore(); };
  // the opera singers' shining breastplate (drawn on the torso)
  T2.operaPlate = (g, S, H) => { if (H.BACK) return; const { torW, T0, hip } = H, w = torW * .52; g.beginPath(); g.moveTo(-w, T0 + 30); g.quadraticCurveTo(0, T0 - 10, w, T0 + 30); g.lineTo(w * .92, hip - 40); g.quadraticCurveTo(0, hip - 10, -w * .92, hip - 40); g.closePath(); H.ink(g, '#b8c0cc', 6);
    g.strokeStyle = '#c8a040'; g.lineWidth = 10; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-w * .35, T0 + 90, w * .18, 40, -.3, 0, 7); g.fill();
    g.beginPath(); g.arc(0, (T0 + hip) / 2 - 20, 26, 0, 7); H.ink(g, '#f2c83a', 4); };
  // a thick leather belt with a bronze buckle and a little pouch (Vikings)
  T2.vikingBelt = (g, S, H) => { if (H.BACK) return; const { torW, hip } = H; g.fillStyle = '#4a3020'; g.fillRect(-torW * .56, hip - 46, torW * 1.12, 30); g.strokeStyle = '#1e1410'; g.lineWidth = 4; g.strokeRect(-torW * .56, hip - 46, torW * 1.12, 30);
    g.beginPath(); g.roundRect(-16, hip - 50, 32, 38, 6); H.ink(g, '#c8963a', 4); g.beginPath(); g.roundRect(torW * .22, hip - 20, 40, 46, 8); H.ink(g, '#6a4a2e', 4);
    if (S.brooch) [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(sd * torW * .32, H.T0 + 40, 22, 30, 0, 0, 7); H.ink(g, '#d8a840', 4); }); };
  // a round painted shield slung on the back (peeks out behind one shoulder)
  B2.roundShield = (g, S, H) => { const { torW, torTop, legH } = H, cx = -torW * .95, cy = (torTop - legH) * .62, R = torW * .72;
    g.beginPath(); g.arc(cx, cy, R, 0, 7); H.ink(g, S.shieldCol || '#c8402e', 6); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = S.shieldCol2 || '#f2e6c8';
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, k * Math.PI / 2, k * Math.PI / 2 + Math.PI / 4); g.closePath(); g.fill(); } g.restore();
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.lineWidth = 12; g.strokeStyle = '#6a5a4a'; g.stroke(); g.beginPath(); g.arc(cx, cy, R * .22, 0, 7); H.ink(g, IRON, 5); };
  // a long curved bronze lur, held up so the bell rises above the head
  B2.lurHorn = (g, S, H) => { const { torW, torTop, legH, t } = H, y0 = (torTop - legH) + 30; g.save(); g.translate(torW * .35, y0); g.scale(.78, .78); g.lineCap = 'round';
    const pth = () => { g.beginPath(); g.moveTo(-40, 40); g.bezierCurveTo(120, 10, 150, -150, 110, -250); g.bezierCurveTo(70, -350, 170, -420, 260, -400); };
    pth(); g.lineWidth = 36; g.strokeStyle = '#2a1a0a'; g.stroke(); pth(); g.lineWidth = 26; g.strokeStyle = '#d8a845'; g.stroke(); pth(); g.lineWidth = 7; g.strokeStyle = 'rgba(255,240,180,.7)'; g.stroke();
    g.save(); g.translate(260, -400); g.rotate(.3); g.beginPath(); g.ellipse(0, 0, 60, 60, 0, 0, 7); g.fillStyle = '#d8a845'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2a1a0a'; g.stroke(); g.beginPath(); g.ellipse(0, 0, 36, 36, 0, 0, 7); g.strokeStyle = '#a87a2a'; g.lineWidth = 6; g.stroke();
    for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(Math.cos(k) * 48, Math.sin(k) * 48, 5, 0, 7); g.fillStyle = '#f2d070'; g.fill(); } g.restore();
    if (S.blow) for (let k = 0; k < 3; k++) { const a = ((t * 1.4 + k / 3) % 1); g.strokeStyle = `rgba(255,230,160,${.7 * (1 - a)})`; g.lineWidth = 7; g.beginPath(); g.arc(260, -400, 80 + a * 110, -1.6, .6); g.stroke(); }
    g.restore(); };

  PAPER.raider = P0({ skin: '#ecb896', build: 1.2, vshape: .7, muscles: true, headS: 1.0, legH: 470, hair: { col: '#c8642a', style: 'long', len: 1.6 }, hat2d: 'ironCap', torso2d: 'vikingBelt', face: { iris: '#3a6a9a', beard: '#c8642a', brow: '#a84a1a', browW: 1.8 },
    layers: [{ type: 'shirt', col: '#8a909c', collar: true, pat: 'scales', pat2: 'rgba(40,44,52,.35)' }], cape: { col: '#7a5434', len: .3 }, bottom: { col: '#5a4a3a', pat: 'stripes', pat2: 'rgba(30,20,10,.2)' }, wraps: '#d8c8a8', shoes: '#5a3a22', hold: 'axe' });
  PAPER.shieldMaiden = P0({ skin: '#f6d4b8', build: .96, vshape: .2, headS: 1.0, legH: 500, hair: { col: '#f2d27a', style: 'long', len: 2.6 }, back2d: 'roundShield', shieldCol: '#2a5a9a', shieldCol2: '#f2e6c8', torso2d: 'vikingBelt', brooch: 1, face: { iris: '#3a7a6a', lashes: true, brow: '#c8a850' },
    layers: [{ type: 'shirt', col: '#3a7a4a', collar: true, collarCol: '#c8a040' }], kilt: '#2e6a3e', bottom: { col: '#5a4a3a' }, wraps: '#d8c8a8', shoes: '#5a3a22', hold: 'spear' });
  PAPER.oldJarl = P0({ skin: '#e6b08e', build: 1.12, belly: .7, headS: 1.04, legH: 400, hair: { col: '#eeeaf0', style: 'long', len: 1.4 }, hat2d: 'furCap', torso2d: 'vikingBelt', face: { iris: '#4a6a8a', beard: '#f2f0f4', brow: '#eeeaf0', browW: 1.8, eyeS: .85 },
    layers: [{ type: 'shirt', col: '#a8342a', collar: true, collarCol: '#d8a840' }], cape: { col: '#2a4a8a', len: .22, collar: 1 }, bottom: { col: '#4a3a2e' }, wraps: '#c8b898', shoes: '#4a3020' });
  PAPER.hornedRaider = P0({ skin: '#e8b48e', build: 1.18, vshape: .6, belly: .4, headS: 1.02, legH: 440, hair: { col: '#e8c050', style: 'long', len: 1.3 }, hat2d: 'hornHelm', torso2d: 'vikingBelt', face: { iris: '#3a5a8a', beard: '#e8c050', brow: '#c8a030', browW: 1.7 },
    layers: [{ type: 'bare', col: '#e8b48e', sleeve: 'none' }, { type: 'vest', col: '#8a6a4a', open: .4, sleeve: 'none', pat: 'checker', pat2: 'rgba(40,24,10,.18)' }], bottom: { col: '#6a5a4a' }, wraps: '#d8c8a8', shoes: '#5a3a22', hold: 'sword' });
  PAPER.archaeologist = P0({ skin: '#f0c8a8', build: .94, headS: 1.0, legH: 480, hair: { col: '#8a6a4a', style: 'short' }, hat2d: 'flatCap', face: { iris: '#4a6a8a', brow: '#6a4a2a', goatee: '#8a6a4a', monocle: true },
    layers: [{ type: 'shirt', col: '#f2ecdc', collar: true }, { type: 'jacket', col: '#8a7454', open: .3, sleeve: 'long', collar: true, pat: 'plaid', pat2: 'rgba(60,40,20,.2)' }], bottom: { col: '#5a5040' }, shoes: '#3a2418' });
  PAPER.painter = P0({ skin: '#f2cca8', build: .92, headS: 1.04, legH: 470, hair: { col: '#4a2a1a', style: 'wild' }, hat2d: 'beret', face: { iris: '#4a3a2a', goatee: '#4a2a1a', brow: '#4a2a1a', browW: 1.4 },
    layers: [{ type: 'shirt', col: '#f4efe4', collar: true, pat: 'dots', pat2: 'rgba(220,80,60,.5)' }], bottom: { col: '#4a4a5a' }, sash: '#c8402e', shoes: '#2a1a14' });
  PAPER.tenor = P0({ skin: '#f2c8a6', build: 1.24, belly: 1.0, headS: .98, legH: 420, hair: { col: '#e8c050', style: 'long', len: 1.5 }, hat2d: 'operaHorns', torso2d: 'operaPlate', face: { iris: '#3a5a8a', beard: '#e8c050', brow: '#c8a030', browW: 1.6 },
    layers: [{ type: 'shirt', col: '#8a2a3a', collar: true }], back2d: 'furCape', fur: '#6a4a2e', bottom: { col: '#c8c0b0', pat: 'stripes', pat2: 'rgba(80,60,40,.25)' }, wraps: '#a88a5a', shoes: '#6a4a2a', hold: 'spear' });
  PAPER.soprano = P0({ skin: '#f8dcc4', build: 1.1, belly: .5, headS: 1.0, legH: 460, hair: { col: '#f2d27a', style: 'twintail' }, hat2d: 'wingHelm', torso2d: 'operaPlate', face: { iris: '#3a6a9a', lashes: true, blush: true, lips: '#d8505a' },
    layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }], cape: { col: '#c8302e', len: .2 }, kilt: '#fbfaf2', bottom: { col: '#fbfaf2' }, balloon: 1.3, shoes: '#c8a870', hold: 'spear' });
  PAPER.designer = P0({ skin: '#f2cca8', build: .9, headS: 1.0, legH: 500, hair: { col: '#3a2a22', style: 'short' }, hat2d: 'topHat', face: { iris: '#3a2a22', goatee: '#3a2a22', monocle: true, brow: '#3a2a22' },
    layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }, { type: 'coat', col: '#2a3a5a', open: .25, len: .3, sleeve: 'long', collar: true, collarCol: '#1a2440' }], bottom: { col: '#3a3a44', pat: 'stripes', pat2: 'rgba(255,255,255,.08)' }, sash: '#c8a040', shoes: '#1a1416' });
  PAPER.gent = P0({ skin: '#eec4a0', build: 1.04, belly: .5, headS: 1.0, legH: 470, hair: { col: '#6a4a32', style: 'short' }, hat2d: 'topHat', bandCol: '#1a1a1a', face: { iris: '#3a2a22', goatee: '#6a4a32', brow: '#6a4a32' },
    layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }, { type: 'coat', col: '#1e1e26', open: .3, len: .25, sleeve: 'long', collar: true }], bottom: { col: '#1e1e26' }, shoes: '#0e0e12' });
  PAPER.lady = P0({ skin: '#f8dcc4', build: .92, headS: 1.04, legH: 440, hair: { col: '#8a4a2a', style: 'bun' }, hat2d: 'bonnet', bonnetCol: '#3a6a5a', featherCol: '#f2c8d8', face: { iris: '#3a5a4a', lashes: true, blush: true, lips: '#c84a5a' },
    layers: [{ type: 'shirt', col: '#5a8a7a', collar: true, collarCol: '#f2e8d8', pat: 'flowers', pat2: 'rgba(255,230,240,.35)' }], kilt: '#4a7a6a', bottom: { col: '#4a7a6a' }, balloon: 1.45, shoes: '#2a1a14' });
  PAPER.lady2 = P0({ skin: '#ecc4a4', build: 1.0, belly: .5, headS: 1.04, legH: 400, hair: { col: '#d8d4dc', style: 'bun' }, hat2d: 'bonnet', bonnetCol: '#6a2a4a', featherCol: '#1a1a22', face: { iris: '#3a2a22', lips: '#a84a5a' },
    layers: [{ type: 'shirt', col: '#7a2a4a', collar: true, collarCol: '#e8d8c8' }], kilt: '#6a2240', bottom: { col: '#6a2240' }, balloon: 1.4, shoes: '#2a1a14' });
  PAPER.bronzePriest = P0({ skin: '#dca07e', build: 1.06, headS: 1.0, legH: 480, hair: { col: '#3a2418', style: 'long', len: 1.6 }, hat2d: 'veksoHelm', face: { iris: '#2a1a10', beard: '#3a2418', brow: '#2a1a10', browW: 1.6 },
    layers: [{ type: 'shirt', col: '#8a6a44', collar: true, pat: 'checker', pat2: 'rgba(40,24,10,.18)' }], cape: { col: '#5a3e26', len: .2, collar: 1 }, bottom: { col: '#6a5034' }, sash: '#c8963a', wraps: '#a88a62', shoes: '#4a3020' });
  PAPER.bronzePriestess = P0({ skin: '#e8b494', build: .94, headS: 1.0, legH: 480, hair: { col: '#5a3a22', style: 'long', len: 2.4 }, hat2d: 'veksoHelm', face: { iris: '#2a1a10', lashes: true, brow: '#3a2418' },
    layers: [{ type: 'shirt', col: '#a8844e', collar: true }], kilt: '#c8a060', bottom: { col: '#6a5034' }, sash: '#d8a845', necklace: '#d8a845', shoes: '#4a3020' });
  PAPER.lurPlayer = Object.assign({}, PAPER.bronzePriest, { build: 1.0, legH: 460, hair: { col: '#6a4a2a', style: 'long', len: 1.4 }, face: { iris: '#2a1a10', beard: '#6a4a2a', brow: '#4a2a1a', browW: 1.5 } });
})();

// ---- 'draw' props for AV01, in the hosts' ink style, base at (o.x, o.y)
// a little horned-helmet icon used on the posters, books and screens
function av01Icon(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); [-1, 1].forEach(sd => tsh(g, `M${sd * 40} -20 C${sd * 90} -24 ${sd * 96} -70 ${sd * 80} -110 C${sd * 70} -76 ${sd * 60} -50 ${sd * 42} -4 Z`, '#f6ecd0', 5));
  tsh(g, 'M-56 0 C-56 -76 56 -76 56 0 Z', col || '#a8acb4', 5); tln(g, [-58, -4, 58, -4], 9, '#6a6e78'); g.restore(); }
// av01Helmet: the one nearly complete Viking-age helmet: a round iron cap of riveted plates, a spectacle guard round the eyes, a small spike;
//   on a museum stand (o.stand), o.horns 0..1 pops cartoon horns on (o.x0: a red X over them), o.glow: a soft spotlight halo
function av01Helmet(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y); g.scale(o.s || 1, o.s || 1);
  if (o.glow) { const gr = g.createRadialGradient(0, -200, 10, 0, -200, 260); gr.addColorStop(0, `rgba(255,240,200,${.5 * o.glow})`); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -200, 260, 0, 7); g.fill(); }
  if (o.stand) { tsh(g, 'M-16 0 L16 0 L12 -110 L-12 -110 Z', '#3a3440', 4); tsh(g, 'M-70 0 L70 0 L60 -16 L-60 -16 Z', '#2a2430', 4); }
  g.translate(0, o.stand ? -110 : 0); const IR = '#7a7a84', IRD = '#4e4e58';
  if (o.horns) { const h = o.horns; [-1, 1].forEach(sd => { g.save(); g.translate(sd * 100, -120); g.scale(h, h); tsh(g, `M0 0 C${sd * 70} -10 ${sd * 90} -80 ${sd * 60} -150 C${sd * 46} -100 ${sd * 30} -50 ${sd * -10} -20 Z`, '#f6ecd0', 6); g.restore(); }); }
  tsh(g, 'M-120 -40 C-124 -230 124 -230 120 -40 Z', IR, 7); tsh(g, 'M-6 -214 L6 -214 L10 -40 L-10 -40 Z', IRD, 4); tsh(g, 'M-122 -120 C-40 -140 40 -140 122 -120 L120 -100 C40 -120 -40 -120 -120 -100 Z', IRD, 4);
  g.fillStyle = '#c8ccd4'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(-100 + k * 25, -114 - Math.sin(k / 8 * Math.PI) * 14, 4, 0, 7); g.fill(); }
  tsh(g, 'M-4 -216 L0 -246 L4 -216 Z', IRD, 4); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-56, -170, 30, 12, -.6, 0, 7); g.fill();
  // the spectacle guard: two rings round the eyes and a nose bar, rusty dark iron
  tsh(g, 'M-120 -42 L120 -42 L118 -26 L-118 -26 Z', IRD, 4); [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(sd * 48, -6, 40, 30, 0, 0, 7); g.lineWidth = 16; g.strokeStyle = '#2a1e1a'; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#5e5450'; g.stroke(); });
  tsh(g, 'M-9 -30 L9 -30 L7 30 L-7 30 Z', '#5e5450', 4);
  if (o.x0) { const k = Math.min(1, o.x0); g.lineCap = 'round'; [[-1, 1], [1, -1]].forEach(([a, b], i) => { const kk = Math.max(0, Math.min(1, k * 2 - i)); if (!kk) return; g.beginPath(); g.moveTo(a * 190, -300); g.lineTo(a * 190 - a * 380 * kk, -300 + 360 * kk); g.lineWidth = 40; g.strokeStyle = '#1a0a0a'; g.stroke(); g.lineWidth = 28; g.strokeStyle = '#e8343a'; g.stroke(); }); }
  g.restore(); }
window.av01Helmet = av01Helmet;
// av01X: a big red X that slashes in (o.prog 0..1), for "never"
function av01X(g, o) { const k = Math.min(1, o.prog ?? 1); g.save(); g.translate(o.x, o.y - 200); g.scale(o.s || 1, o.s || 1); g.lineCap = 'round';
  [[-1, 1], [1, -1]].forEach(([a, b], i) => { const kk = Math.max(0, Math.min(1, k * 2 - i)); if (!kk) return; g.beginPath(); g.moveTo(a * 170, -170); g.lineTo(a * 170 - a * 340 * kk, -170 + 340 * kk); g.lineWidth = 46; g.strokeStyle = '#1a0a0a'; g.stroke(); g.lineWidth = 32; g.strokeStyle = '#e8343a'; g.stroke(); }); g.restore(); }
window.av01X = av01X;
// av01Media: everything that copied the horns. o.kind: 'tv' (a cartoon on an old TV), 'poster' (a movie poster), 'pennant' (a sports
//   team's pennant), 'book' (an old illustrated book); each shows the horned helmet. o.pop 0..1 scales it in with an overshoot
function av01Media(g, o) { const t = o.t || 0, kd = o.kind || 'tv', p = o.pop ?? 1, sc = p < 1 ? p * (1 + .25 * Math.sin(p * Math.PI)) : 1 + Math.sin(t * 3) * .015; g.save(); g.translate(o.x, o.y); g.scale((o.s || 1) * sc, (o.s || 1) * sc); g.rotate(Math.sin(t * 1.7) * .03 + (o.rot || 0));
  if (kd === 'tv') { tsh(g, 'M-60 0 L-80 40 M60 0 L80 40', null, 0); tln(g, [-60, -10, -90, 30], 10, '#3a2a1a'); tln(g, [60, -10, 90, 30], 10, '#3a2a1a'); tsh(g, 'M-200 -10 L200 -10 L200 -300 L-200 -300 Z', '#c8844a', 7); tsh(g, 'M-170 -40 L120 -40 L120 -270 L-170 -270 Z', '#7ac8e8', 5);
    tell(g, 160, -230, 16, 16, '#3a2a1a', 4); tell(g, 160, -180, 16, 16, '#3a2a1a', 4); g.save(); g.beginPath(); g.rect(-170, -270, 290, 230); g.clip(); tell(g, -25 + Math.sin(t * 4) * 20, -80, 70, 60, '#f2c8a0', 5); av01Icon(g, -25 + Math.sin(t * 4) * 20, -120, .9); tell(g, -45 + Math.sin(t * 4) * 20, -80, 6, 9, '#1a1214', 0); tell(g, -5 + Math.sin(t * 4) * 20, -80, 6, 9, '#1a1214', 0);
      tsh(g, `M${-60 + Math.sin(t * 4) * 20} -50 Q${-25 + Math.sin(t * 4) * 20} -30 ${10 + Math.sin(t * 4) * 20} -50`, null, 5); g.restore(); tln(g, [-80, -300, -120, -370], 5, '#3a2a1a'); tln(g, [-40, -300, 0, -380], 5, '#3a2a1a'); }
  else if (kd === 'poster') { tsh(g, 'M-170 0 L170 0 L170 -460 L-170 -460 Z', '#2a1a3a', 7); const gr = g.createLinearGradient(0, -460, 0, 0); gr.addColorStop(0, '#e8643a'); gr.addColorStop(1, '#2a1a3a'); g.fillStyle = gr; g.fillRect(-160, -450, 320, 440);
    tsh(g, 'M-120 -40 L-40 -230 L0 -150 L60 -280 L130 -40 Z', '#1a1020', 0); av01Icon(g, 0, -300, 1.1); g.fillStyle = '#f2d27a'; g.font = 'bold 54px Impact, sans-serif'; g.textAlign = 'center'; g.fillText('RAIDERS', 0, -90); g.font = 'bold 26px sans-serif'; g.fillText('OF THE NORTH', 0, -54); }
  else if (kd === 'pennant') { tln(g, [-180, 0, -180, -420], 12, '#6a4a2a'); g.beginPath(); g.moveTo(-174, -410); for (let k = 0; k <= 8; k++) g.lineTo(-174 + 360 * k / 8, -410 + 85 * k / 8 + Math.sin(t * 5 + k) * 8); for (let k = 8; k >= 0; k--) g.lineTo(-174 + 360 * k / 8, -240 - 85 * k / 8 + Math.sin(t * 5 + k) * 8); g.closePath();
    g.fillStyle = '#5a2a8a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1020'; g.stroke(); av01Icon(g, -60, -300, .8, '#f2c83a'); g.fillStyle = '#f2c83a'; g.font = 'bold 40px Impact, sans-serif'; g.fillText('GO!', 10, -310); }
  else if (kd === 'book') { tsh(g, 'M-230 0 L0 14 L230 0 L230 -250 L0 -236 L-230 -250 Z', '#f4ead0', 6); tln(g, [0, 14, 0, -236], 4, '#b8a888'); tsh(g, 'M-200 -30 L-30 -22 L-30 -214 L-200 -222 Z', '#e8dcc0', 3);
    tsh(g, 'M-190 -60 C-150 -90 -90 -90 -40 -60 L-50 -40 L-180 -40 Z', '#6a4a2a', 4); tsh(g, 'M-180 -62 L-180 -120 L-150 -62 Z', '#c8402e', 3); av01Icon(g, -115, -140, .65);
    g.strokeStyle = '#8a7a6a'; g.lineWidth = 4; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(30, -200 + k * 24); g.lineTo(200, -198 + k * 24); g.stroke(); } }
  g.restore(); }
window.av01Media = av01Media;
// av01Canvas: an easel with a big canvas. o.kind 'viking': a Romantic painting of a horned hero on a dragon ship under a stormy sky
//   (o.paint 0..1 paints it in from left to right, a wet brush line at the edge); 'sketch': a costume sketch of a singer in a winged helmet
function av01Canvas(g, o) { const t = o.t || 0, p = o.paint ?? 1, kd = o.kind || 'viking'; g.save(); g.translate(o.x, o.y); g.scale(o.s || 1, o.s || 1);
  tln(g, [-150, 0, -40, -520], 14, '#6a4a2a'); tln(g, [150, 0, 40, -520], 14, '#6a4a2a'); tln(g, [0, -10, 0, -480], 12, '#5a3a20'); tln(g, [-160, -110, 160, -110], 14, '#6a4a2a');
  const W = 220, T = -480, Bm = -120; tsh(g, `M${-W} ${Bm} L${W} ${Bm} L${W} ${T} L${-W} ${T} Z`, '#f4efe2', 7);
  g.save(); g.beginPath(); g.rect(-W + 8, T + 8, (2 * W - 16) * p, Bm - T - 16); g.clip();
  if (kd === 'viking') { const gr = g.createLinearGradient(0, T, 0, Bm); gr.addColorStop(0, '#3a3a6a'); gr.addColorStop(.6, '#e88a4a'); gr.addColorStop(1, '#2a4a6a'); g.fillStyle = gr; g.fillRect(-W, T, 2 * W, Bm - T);
    tsh(g, 'M-200 -170 C-120 -200 80 -200 200 -170 L200 -120 L-200 -120 Z', '#1e3a5a', 0); tsh(g, 'M-150 -190 C-80 -150 60 -150 140 -190 L120 -160 C40 -140 -60 -140 -130 -160 Z', '#5a3a22', 4); tsh(g, 'M140 -190 C160 -230 150 -260 130 -270 C150 -250 150 -220 130 -200 Z', '#5a3a22', 4);
    tsh(g, 'M-30 -180 L-30 -400 M-30 -400', null, 0); tln(g, [-30, -170, -30, -400], 7, '#4a2a14'); tsh(g, 'M-30 -390 L60 -360 L60 -240 L-30 -220 Z', '#c8402e', 4); for (let k = 0; k < 3; k++) tln(g, [-30 + k * 30, -380 + k * 10, -30 + k * 30, -228 - k * 6], 6, '#f2e6c8');
    tell(g, -110, -250, 26, 30, '#f2c8a0', 4); av01Icon(g, -110, -270, .55); tsh(g, 'M-140 -230 L-80 -230 L-70 -170 L-150 -170 Z', '#8a909c', 4); tln(g, [-80, -220, -30, -300], 6, '#c8ccd4'); }
  else { g.fillStyle = '#f6f0e0'; g.fillRect(-W, T, 2 * W, Bm - T); g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -330, 50, 56, 0, 0, 7); g.stroke();
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 46, -370); g.quadraticCurveTo(sd * 140, -470, sd * 170, -420); g.quadraticCurveTo(sd * 110, -400, sd * 60, -350); g.stroke(); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(sd * (80 + k * 25), -390 - k * 15); g.lineTo(sd * (100 + k * 25), -410 - k * 15); g.stroke(); } });
    g.beginPath(); g.moveTo(-60, -270); g.lineTo(-90, -140); g.lineTo(90, -140); g.lineTo(60, -270); g.stroke(); g.fillStyle = '#3a2a1a'; g.font = 'italic 28px serif'; g.fillText('Act I', 90, -170); }
  g.restore(); if (p > 0 && p < 1) { const ex = -W + 8 + (2 * W - 16) * p; tln(g, [ex, T + 20, ex, Bm - 20], 8, 'rgba(232,100,58,.8)'); }
  g.restore(); }
window.av01Canvas = av01Canvas;
// av01Lur: a long curved Bronze Age lur, mouthpiece at the base point (o.x, o.y), the tube rising up and over to a round decorated bell;
//   o.blow adds sound rings from the bell
function av01Lur(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); g.rotate(Math.sin(t * 1.5) * .02); g.lineCap = 'round';
  const pth = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(60, -40, 150, -160, 110, -300); g.bezierCurveTo(80, -400, 170, -500, 290, -480); };
  pth(); g.lineWidth = 34; g.strokeStyle = '#2a1a0a'; g.stroke(); pth(); g.lineWidth = 24; g.strokeStyle = '#d8a845'; g.stroke(); pth(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,240,180,.75)'; g.stroke();
  tell(g, 0, 0, 14, 14, '#b8862a', 4); g.save(); g.translate(290, -480); g.rotate(.35); tell(g, 0, 0, 62, 62, '#d8a845', 6); tell(g, 0, 0, 38, 38, '#b8862a', 4);
  for (let k = 0; k < 8; k++) tell(g, Math.cos(k * .785) * 50, Math.sin(k * .785) * 50, 6, 6, '#f2d070', 0); g.restore();
  if (o.blow) for (let k = 0; k < 3; k++) { const a = ((t * 1.4 + k / 3) % 1); g.strokeStyle = `rgba(255,230,160,${.75 * (1 - a)})`; g.lineWidth = 8; g.beginPath(); g.arc(290, -480, 80 + a * 120, -1.5, .7); g.stroke(); }
  g.restore(); }
window.av01Lur = av01Lur;
