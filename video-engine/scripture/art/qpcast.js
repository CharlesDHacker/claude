// MR02 (A Quiet Place): the Abbott family as original paper dolls, the blind creature (an original design), and the lobby poster.
// No actor likenesses, no film creature design: the creature here is an eyeless armored stalker with ribbed ear-fins that flare when it listens
// and chest plates that split open (glowing) when the feedback screech hits it.
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: '#3a2a1e', wraps: null }, o);
  // everyone wears worn shoes (per-character colour)
  const SH = { '#e6b894': '#4a3424', '#f2d0b4': '#5e4232', '#f4dcc4': '#7a5a44', '#f0c8a8': '#3e4448', '#f4d4b8': '#c0503c', '#e2b896': '#3a2a1e', '#eac6a8': '#4e3e34' };
  const bare = (skin) => ({ skin, shoes: SH[skin] || '#3a2a22' });
  PAPER.leeP = P0(Object.assign(bare('#e6b894'), { worn: .45, build: 1.16, legH: 500, hair: { col: '#3a2a1e', style: 'short' }, face: { iris: '#3a2a1a', beard: '#3a2a1e' },
    layers: [{ type: 'shirt', col: '#6a7458', collar: false, cuffRoll: '#5a6448' }, { type: 'jacket', col: '#6a4e34', open: .55 }], bottom: { col: '#3e4a5e' }, belt: '#2a1e16' }));
  PAPER.evelynP = P0(Object.assign(bare('#f2d0b4'), { worn: 0, build: .88, legH: 470, hair: { col: '#6a4228', style: 'long', len: 1.5 }, face: { iris: '#4a5a3a', lashes: true },
    layers: [{ type: 'shirt', col: '#d8c4a4', sleeve: 'long' }, { type: 'jacket', col: '#8a5a4a', open: .7 }], bottom: { col: '#4a4a56' }, belt: null }));
  PAPER.evelynPreg = Object.assign({}, PAPER.evelynP, { belly: 1, layers: [{ type: 'shirt', col: '#7c8ea4', sleeve: 'long' }] });
  PAPER.reganP = P0(Object.assign(bare('#f4dcc4'), { worn: .4, build: .84, legH: 450, hair: { col: '#8a5a34', style: 'tied' }, face: { iris: '#4a6a8a', lashes: true, aid: '#d8b48a' },
    layers: [{ type: 'shirt', col: '#5a7a96', sleeve: 'long' }, { type: 'vest', col: '#c89a5a', open: .7, sleeve: 'none' }], bottom: { col: '#3a3a44' }, belt: null }));
  PAPER.marcusP = P0(Object.assign(bare('#f0c8a8'), { worn: .5, build: .9, headS: 1.06, legH: 390, hair: { col: '#4a3020', style: 'swept', fringe: .4 }, face: { iris: '#4a3a2a' },
    layers: [{ type: 'shirt', col: '#b0663a', sleeve: 'long' }], bottom: { col: '#3e4a40' }, belt: null }));
  PAPER.beauP = P0(Object.assign(bare('#f4d4b8'), { worn: .25, build: .9, headS: 1.16, legH: 250, hair: { col: '#c8985a', style: 'swept', fringe: .5 }, face: { iris: '#4a6a8a', blush: true, freckles: true },
    layers: [{ type: 'shirt', col: '#4a86c8', sleeve: 'short' }], bottom: { col: '#c8a878' }, belt: null }));
  PAPER.oldmanP = P0(Object.assign(bare('#e2b896'), { worn: 1, build: 1.02, legH: 470, hair: { col: '#c8c8c2', style: 'short' }, face: { iris: '#3a3a3a', beard: '#d8d8d2' },
    layers: [{ type: 'shirt', col: '#6a5a4a' }, { type: 'vest', col: '#3a3a30', open: .5, sleeve: 'none' }], bottom: { col: '#4a4438' } }));
  PAPER.oldwomanP = P0(Object.assign(bare('#eac6a8'), { worn: .8, build: .92, legH: 450, hair: { col: '#d0ccc6', style: 'bun' }, face: { iris: '#3a3a3a' },
    layers: [{ type: 'shirt', col: '#7a6a8a', sleeve: 'long' }], bottom: { col: '#5a4e62' }, belt: null }));
})();

// ---------- the creature (actor type 'draw', fn 'stalker2D'). Feet at (0,0), about 560 units tall, facing +x.
// o.pose: 'stalk' (hunched, default) | 'listen' (still, fins flared, head cocked) | 'lunge' | 'pain' (head back, fins wide, chest split) | 'crouch'
// o.walk / o.walkRate, o.flare 0..1 (fins), o.crack 0..1 (chest), o.flip
function stalker2D(g, o) { const t = o.t || 0, ph = o.ph || 0, pose = o.pose || 'stalk', w = o.walk ? t * (o.walkRate || 6) + ph : 0;
  const AR = '#3c434b', AH = '#5e6872', AD = '#22272c', MEM = '#7a4250', HOT = '#ff8aa8';
  const P = { stalk: { s: [118, -418], h: [72, -22], ha: .35, el: [40, 120], wr: [96, 250], cr: .55 }, listen: { s: [70, -452], h: [62, -50], ha: -.25, el: [36, 118], wr: [80, 236], cr: .2 },
    lunge: { s: [196, -352], h: [92, 4], ha: .15, el: [118, 36], wr: [250, 10], cr: .9 }, pain: { s: [28, -462], h: [-18, -72], ha: -1.0, el: [-30, -70], wr: [40, -170], cr: .1 },
    crouch: { s: [120, -300], h: [80, -10], ha: .3, el: [70, 90], wr: [140, 170], cr: .7 } }[pose] || {};
  const flare = o.flare ?? (pose === 'listen' ? .85 : pose === 'pain' ? 1 : pose === 'lunge' ? .5 : .15 + .08 * Math.sin(t * 2.3 + ph)), crack = o.crack ?? (pose === 'pain' ? 1 : 0);
  const bob = o.walk ? Math.abs(Math.sin(w)) * -14 : Math.sin(t * 1.7 + ph) * 5, shake = pose === 'pain' ? Math.sin(t * 60) * 6 : 0;
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
  g.fillStyle = rg(g, 0, 0, 10, 360, [[0, 'rgba(8,8,10,.42)'], [1, 'rgba(8,8,10,0)']]); g.beginPath(); g.ellipse(40, 6, 330, 26, 0, 0, 7); g.fill();
  const crouchK = pose === 'crouch' ? .7 : pose === 'lunge' ? .85 : 1, H = [0 + shake, -270 * crouchK + bob], S = [P.s[0] + shake, P.s[1] + bob], HD = [S[0] + P.h[0], S[1] + P.h[1]];
  // a leg: hip -> knee (forward) -> ankle (back) -> long clawed foot
  const leg = (k, near) => { const a = w + k * Math.PI, lift = o.walk ? Math.max(0, Math.sin(a)) * 46 : 0, sw = o.walk ? Math.cos(a) * 56 : (k ? 30 : -24);
    const hx = H[0] + (near ? 14 : -14), hy = H[1], ky = hy + 96 * crouchK, kx = hx + 58 + sw * .5, ax = kx - 66 + sw * .3, ay = -64 - lift * .5, fx = ax + 70 + sw * .4, fy = -lift * .25;
    const col = near ? AR : AD; ttube(g, hx, hy, kx, ky, near ? 40 : 34, near ? 30 : 26, col, 5); ttube(g, kx, ky, ax, ay, near ? 28 : 24, near ? 18 : 16, col, 5); tell(g, kx, ky, 20, 20, near ? AH : AR, 4);
    ttube(g, ax, ay, fx, fy, near ? 16 : 14, 10, col, 5); [-14, 0, 14].forEach(d => tsh(g, `M${fx - 6} ${fy - 6 + d * .3} Q${fx + 30} ${fy + d * .4 - 4} ${fx + 42} ${fy + 6}`, null, 6, '#cfd4d8')); };
  // an arm: shoulder -> elbow -> wrist -> three long hooked claws
  const arm = (near) => { const sx = S[0] + (near ? 12 : -16), sy = S[1] + 18, swing = o.walk ? Math.sin(w + (near ? Math.PI : 0)) * 24 : 0, ex = sx + P.el[0] + swing * .4, ey = sy + P.el[1], wx = sx + P.wr[0] + swing, wy = sy + P.wr[1];
    const col = near ? AR : AD; ttube(g, sx, sy, ex, ey, near ? 30 : 26, near ? 22 : 20, col, 5); ttube(g, ex, ey, wx, wy, near ? 22 : 18, 14, col, 5); tell(g, ex, ey, 14, 14, near ? AH : AR, 4);
    const ca = Math.atan2(wy - ey, wx - ex), spread = pose === 'lunge' ? .45 : pose === 'pain' ? .6 : .22; [-1, 0, 1].forEach(k => { const a = ca + k * spread, L = near ? 92 : 80, cx1 = wx + Math.cos(a) * L * .6, cy1 = wy + Math.sin(a) * L * .6, cx2 = wx + Math.cos(a + .5) * L, cy2 = wy + Math.sin(a + .5) * L;
      tsh(g, `M${wx} ${wy} Q${cx1} ${cy1} ${cx2} ${cy2}`, null, 13, OUT); tsh(g, `M${wx} ${wy} Q${cx1} ${cy1} ${cx2} ${cy2}`, null, 7, '#d8dcd6'); }); };
  // ear-fins: ribbed fans rooted at the back of the head; flare spreads them and shows the pink membrane
  const fin = (near) => { const rx = HD[0] - 30, ry = HD[1] - 22, base = -Math.PI / 2 - .55 + (near ? .18 : -.18) + P.ha * .3, span = .5 + flare * .95, len = (near ? 150 : 128) * (1 + flare * .25), n = 5, pts = [];
    for (let i = 0; i <= n; i++) { const a = base - span / 2 + span * i / n; pts.push([rx + Math.cos(a) * len * (i % 2 ? 1 : .9), ry + Math.sin(a) * len * (i % 2 ? 1 : .9)]); }
    const memC = flare > .45 ? lg(g, rx, ry, pts[2][0], pts[2][1], [[0, '#4a2a34'], [.6, near ? MEM : '#5a3240'], [1, HOT]]) : (near ? '#4a525c' : '#343a40');
    tsh(g, `M${rx} ${ry} ` + pts.map(p => `L${p[0]} ${p[1]}`).join(' ') + ' Z', memC, 5);
    pts.forEach(p => tln(g, [rx, ry, p[0], p[1]], near ? 7 : 6, near ? AH : AR));
    if (flare > .5 && near) pts.slice(1, -1).forEach((p, i) => tln(g, [rx + (p[0] - rx) * .4, ry + (p[1] - ry) * .4, rx + (p[0] - rx) * .8 + 6, ry + (p[1] - ry) * .8], 2.5, 'rgba(255,170,190,.55)')); };
  fin(false); arm(false); leg(0, false);
  // the torso: a hunched armored ribcage from hip to shoulder, overlapping plates
  const mx = (H[0] + S[0]) / 2, my = (H[1] + S[1]) / 2, D = `M${H[0] - 44} ${H[1] + 10} C${mx - 70} ${my + 10} ${S[0] - 90} ${S[1] + 10} ${S[0] - 20} ${S[1] - 40} C${S[0] + 40} ${S[1] - 50} ${S[0] + 60} ${S[1] + 10} ${S[0] + 46} ${S[1] + 60} C${mx + 70} ${my + 70} ${H[0] + 70} ${H[1] - 10} ${H[0] + 40} ${H[1] + 30} Z`;
  tsh(g, D, lg(g, S[0] - 60, S[1] - 40, H[0] + 60, H[1] + 30, [[0, AH], [.5, AR], [1, AD]]), 6); g.save(); g.clip(path(D));
  for (let i = 0; i < 6; i++) { const u = (i + .5) / 6, px = H[0] + (S[0] - H[0]) * u, py = H[1] + (S[1] - H[1]) * u; tsh(g, `M${px - 90} ${py + 40} Q${px - 10} ${py - 26} ${px + 90} ${py + 30}`, null, 6, AD); tsh(g, `M${px - 80} ${py + 32} Q${px - 10} ${py - 30} ${px + 80} ${py + 22}`, null, 3, 'rgba(255,255,255,.16)'); }
  if (crack > 0) { const k = crack, jag = []; for (let i = 0; i <= 8; i++) { const u = .15 + i / 8 * .75; jag.push([mx + 36 + (S[0] - H[0]) * (u - .5) + (i % 2 ? 1 : -1) * 12 * k, H[1] + (S[1] - H[1]) * u]); }
    g.lineJoin = 'round'; tln(g, jag.flat(), 10 + 34 * k, '#3a0a14'); tln(g, jag.flat(), 4 + 22 * k, HOT); tln(g, jag.flat(), 2 + 8 * k, '#fff0f4');
    glow(g, mx + 36, my, 160 * k, 'rgba(255,120,160,1)', .55 * k + .2 * Math.sin(t * 30) * k); }
  g.restore(); tsh(g, D, null, 6);
  // spines along the back
  for (let i = 0; i < 6; i++) { const u = .15 + i * .14, px = H[0] - 40 + (S[0] - 20 - H[0] + 40) * u - Math.sin(u * Math.PI) * 50, py = H[1] + (S[1] - 40 - H[1]) * u; tsh(g, `M${px - 10} ${py + 8} L${px - 34} ${py - 34} L${px + 10} ${py - 2} Z`, AH, 4); }
  leg(1, true);
  // neck and head: a smooth eyeless helmet with a seam, a forward snout and a slit jaw that opens to lunge / scream
  ttube(g, S[0] + 10, S[1] - 10, HD[0] - 20, HD[1] + 6, 34, 26, AR, 5);
  g.save(); g.translate(HD[0], HD[1]); g.rotate(P.ha); const jaw = pose === 'lunge' ? .9 : pose === 'pain' ? 1 : o.talk ? o.talk : .08 + .05 * Math.sin(t * 3 + ph);
  tsh(g, `M-58 10 Q-60 ${30 + jaw * 34} 10 ${40 + jaw * 40} L104 ${28 + jaw * 30} Q90 ${18 + jaw * 10} 20 ${22 + jaw * 6} Z`, AD, 5);
  if (jaw > .3) for (let i = 0; i < 6; i++) { const x = 10 + i * 15; tsh(g, `M${x} ${22 + jaw * 6} l6 ${14 + jaw * 6} l6 ${-14 - jaw * 6} Z`, '#e8e6dc', 2); tsh(g, `M${x - 2} ${40 + jaw * 40 - i * 2} l6 ${-12 - jaw * 4} l6 ${12 + jaw * 4} Z`, '#e8e6dc', 2); }
  tsh(g, `M-70 0 C-70 -52 -10 -66 50 -46 C96 -32 120 -6 112 14 C104 28 60 26 10 24 C-30 22 -70 30 -70 0 Z`, lg(g, 0, -60, 0, 30, [[0, AH], [1, AR]]), 6);
  tsh(g, `M-40 -40 C0 -52 50 -42 96 -14`, null, 3, AD); tell(g, 30, -30, 40, 9, 'rgba(255,255,255,.18)', 0, -.15);
  [[0, 10], [26, 6], [52, 4]].forEach(([x, y]) => tell(g, x, y, 5, 3, AD, 0));
  g.restore();
  fin(true); arm(true);
  g.restore(); }
window.stalker2D = stalker2D;

// ---------- the lobby poster for this episode: an original design (a red bulb over a dark cornfield and farmhouse)
(function () { const base = window.posterArt;
  window.posterArt = function (g, w, h, kind) { if (kind !== 'quiet') return base(g, w, h, kind);
    g.save(); g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#05070a'], [.55, '#141a22'], [1, '#0a0c0e']]); g.fillRect(0, 0, w, h);
    // farmhouse silhouette with one red window, corn rows below
    g.fillStyle = '#020304'; g.beginPath(); g.moveTo(w * .18, h * .66); g.lineTo(w * .18, h * .52); g.lineTo(w * .36, h * .42); g.lineTo(w * .54, h * .52); g.lineTo(w * .54, h * .66); g.fill(); g.fillRect(w * .62, h * .48, w * .1, h * .18); g.beginPath(); g.ellipse(w * .67, h * .48, w * .05, h * .025, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#ff2a2a'; g.fillRect(w * .32, h * .55, w * .06, h * .05); glow(g, w * .35, h * .575, w * .22, 'rgba(255,40,40,1)', .7);
    for (let r = 0; r < 9; r++) { const y = h * (.66 + r * .038); for (let x = 0; x < w; x += 18) { g.fillStyle = r % 2 ? '#0e1410' : '#121a14'; g.beginPath(); g.moveTo(x, y + 30); g.lineTo(x + 6, y - 18 - (x * 7 % 13)); g.lineTo(x + 12, y + 30); g.fill(); } }
    // the hanging red bulb
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .5, 0); g.lineTo(w * .5, h * .2); g.stroke(); glow(g, w * .5, h * .26, w * .42, 'rgba(255,30,30,1)', .85);
    g.fillStyle = '#ff3a32'; g.beginPath(); g.arc(w * .5, h * .26, w * .07, 0, 7); g.fill(); g.fillStyle = '#ffd0c8'; g.beginPath(); g.arc(w * .48, h * .245, w * .022, 0, 7); g.fill(); g.fillStyle = '#5a5a5a'; g.fillRect(w * .465, h * .19, w * .07, h * .03);
    g.fillStyle = '#f4f0ea'; g.textAlign = 'center'; g.font = `900 ${w * .14}px Inter, sans-serif`; g.fillText('A QUIET', w / 2, h * .44); g.fillText('PLACE', w / 2, h * .44 + w * .15);
    g.fillStyle = '#c8c4bc'; g.font = `700 ${w * .045}px Inter, sans-serif`; g.fillText('IF THEY HEAR YOU, THEY HUNT YOU.', w / 2, h * .95);
    g.restore(); };
})();
