// JP16 Urashima Taro cast (toon rig on 3D cards): Taro young and old, Princess Otohime, the village kids, an old villager,
// a drawn sea turtle (actor type 'draw', fn 'turtle2D'), and held props: the tamatebako box, a fishing rod, sticks.

// Taro's hachimaki headband, tied at the back with two tails
function hachimakiT(g, L, rx, ry, o, t) { tsh(g, `M${-rx * 1.02} ${-ry * .42} Q0 ${-ry * .62} ${rx * 1.02} ${-ry * .42} L${rx * 1.0} ${-ry * .24} Q0 ${-ry * .44} ${-rx * 1.0} ${-ry * .24} Z`, '#f4f0e6', 4);
  const sw = Math.sin(t * 3) * 6; [0, 1].forEach(k => tsh(g, `M${-rx * .98} ${-ry * .34} Q${-rx * 1.3} ${-ry * .3 + k * 18 + sw} ${-rx * 1.5} ${-ry * .1 + k * 26 + sw} L${-rx * 1.42} ${-ry * .02 + k * 26 + sw} Q${-rx * 1.2} ${-ry * .2 + k * 18} ${-rx * .96} ${-ry * .26} Z`, '#f4f0e6', 3.4)); }
// Otohime's gold kanzashi: a comb, a flower and dangling ornaments that sway
function kanzashiT(g, L, rx, ry, o, t) { const sw = Math.sin(t * 1.8) * .12;
  tsh(g, `M${-rx * .5} ${-ry * 1.02} Q0 ${-ry * 1.22} ${rx * .5} ${-ry * 1.02} L${rx * .44} ${-ry * .9} Q0 ${-ry * 1.08} ${-rx * .44} ${-ry * .9} Z`, '#e8b83a', 4);
  for (let i = -3; i <= 3; i++) tell(g, i * rx * .13, -ry * 1.08 + Math.abs(i) * 3, 4, 4, '#fff2b0', 0);
  [-1, 1].forEach(sd => { g.save(); g.translate(sd * rx * 1.04, -ry * .5); g.rotate(sd * .12 + sw); tln(g, [0, 0, 0, 44], 3, '#c8962a'); [16, 32].forEach(y => tell(g, 0, y, 6, 6, '#f2c84a', 3)); tell(g, 0, 50, 8, 11, '#e05a7a', 3); g.restore(); });
  sakura(g, rx * .62, -ry * .98, 22, '#f6a8c0', true); }
// Otohime's floating hagoromo stole, drawn behind the body
function stoleT(g, L, G, o, t) { const w1 = Math.sin(t * 1.4) * 30, w2 = Math.sin(t * 1.4 + 1.6) * 30;
  const d = `M${-G.sw - 20} ${G.shY + 20} C${-G.sw - 160} ${G.shY + 40 + w1} ${-G.sw - 200} ${G.waist + 60 + w2} ${-G.sw - 120} ${G.waist + 220 + w1} L${-G.sw - 80} ${G.waist + 210 + w1} C${-G.sw - 140} ${G.waist + 60 + w2} ${-G.sw - 110} ${G.shY + 60 + w1} ${-G.sw + 10} ${G.shY + 40} Z
             M${G.sw + 20} ${G.shY + 20} C${G.sw + 160} ${G.shY + 40 + w2} ${G.sw + 200} ${G.waist + 60 + w1} ${G.sw + 120} ${G.waist + 220 + w2} L${G.sw + 80} ${G.waist + 210 + w2} C${G.sw + 140} ${G.waist + 60 + w1} ${G.sw + 110} ${G.shY + 60 + w2} ${G.sw - 10} ${G.shY + 40} Z`;
  g.save(); g.globalAlpha = .9; tsh(g, d, '#fbcfe2', 3.4); g.restore(); }

Object.assign(TOON, {
  // Urashima Taro: a young fisherman in indigo with a wave pattern, sleeves tied up, a white hachimaki
  taro: { kind: 'adult', age: .12, skin: '#e8b88e', skinD: '#cc9a70', hair: '#16121a', hairHi: '#44405a', hairStyle: 'lowtie', top: '#2e4f86', topD: '#243f6e', pat: 'waves', patCol: 'rgba(220,236,255,.45)', collar: '#f2ecde',
    bottom: 'hakama', hakama: '#3a4a5e', hakamaD: '#2c3a4c', belt: '#c8a04a', feet: 'straw', wraps: '#e8e0cc', eyes: 'adult', eyeShape: 'round', iris: '#2a1810', brow: 5, jaw: 'round', nose: 'button', bulk: 1.0, h: .97, headX: hachimakiT },
  // the same man, a breath later: three hundred years in his face
  taroOld: { kind: 'adult', age: 1, skin: '#dcae88', skinD: '#c09070', hair: '#ecebe6', hairHi: '#ffffff', hairStyle: 'lowtie', beard: 'storm', beardCol: '#f2f0ea', top: '#2e4f86', topD: '#243f6e', pat: 'waves', patCol: 'rgba(220,236,255,.45)', collar: '#f2ecde',
    bottom: 'hakama', hakama: '#3a4a5e', hakamaD: '#2c3a4c', belt: '#c8a04a', feet: 'straw', wraps: '#e8e0cc', eyes: 'adult', eyeShape: 'droopy', iris: '#2a1810', brow: 8, browCol: '#f2f0ea', jaw: 'round', nose: 'broad', bulk: .95, h: .9, stoop: .14, headX: hachimakiT },
  // Princess Otohime of the Dragon Palace: layered pink and sea-green, gold ornaments, a floating stole
  otohime: { kind: 'adult', female: true, age: .1, skin: '#fbeee2', skinD: '#ead2c0', blush: 'rgba(240,120,140,.35)', hair: '#0e0a16', hairHi: '#4a3e70', hairStyle: 'long', top: '#f4a6c0', topD: '#de88a6', pat: 'waves', patCol: 'rgba(255,255,255,.55)', collar: '#2aa59a',
    layers: ['#f2d04a', '#2aa59a'], sleeve: 'wide', bottom: 'skirt', skirt: '#2aa59a', skirtD: '#1e8278', pleats: '#f4a6c0', belt: '#f2d04a', feet: 'straw', eyes: 'adult', eyeShape: 'almond', eyeS: 1.14, iris: '#3a1e3a', lashes: true, brow: 3, lips: '#d8486a', jaw: 'pointed', nose: 'button', h: .95, headX: kanzashiT, behind: stoleT },
  // the old villager three hundred years later: a farmer, bent, a grey topknot
  villagerOld: { kind: 'adult', age: .92, skin: '#d29c74', skinD: '#b47e58', hair: '#b8b4ac', hairHi: '#e8e6e0', hairStyle: 'bun', beard: 'stubble', top: '#7a6a48', topD: '#625538', pat: 'dots', patCol: 'rgba(240,230,200,.35)', collar: '#e0d6bc',
    bottom: 'pants', pants: '#5a4a34', shoes: '#c8a868', belt: '#3a2e22', feet: 'straw', eyes: 'adult', eyeShape: 'droopy', iris: '#2a1810', brow: 7, browCol: '#d8d4cc', jaw: 'wide', nose: 'broad', bulk: 1.05, h: .9, stoop: .1 },
  // the village kids who were tormenting the turtle
  kidA: { kind: 'kid', skin: '#eec09a', skinD: '#d6a07a', hair: '#16121a', hairHi: '#44405a', hairStyle: 'spiky', top: '#9a6a3a', topD: '#7e5430', pat: 'dots', patCol: 'rgba(255,240,210,.45)', collar: '#f2ecde', bottom: 'robe', obi: '#2a3a5a', obiCord: '#f2c94c', feet: 'geta', eyes: 'kid' },
  kidB: { kind: 'kid', skin: '#f2cca8', skinD: '#dcac88', hair: '#1c1418', hairHi: '#4a4048', hairStyle: 'bob', top: '#4a8a5a', topD: '#3a6e48', pat: 'diamond', patCol: 'rgba(230,255,235,.45)', collar: '#f6f0e2', bottom: 'robe', obi: '#8a3a2a', obiCord: '#f2c94c', feet: 'geta', eyes: 'kid' },
  kidC: { kind: 'kid', skin: '#e8b890', skinD: '#d09870', hair: '#141016', hairHi: '#3e3848', hairStyle: 'short', top: '#d87a3a', topD: '#b8622a', pat: 'clouds', patCol: 'rgba(255,245,225,.5)', collar: '#f6f0e2', bottom: 'robe', obi: '#3a5a8a', obiCord: '#f2c94c', feet: 'geta', eyes: 'kid' },
});

// held props
THOLD.tamatebako = (g, h, o, t) => { g.save(); g.translate(h[0] - 40, h[1] - 10); g.rotate(o.holdRot ?? 0); const s = o.boxS || 1; g.scale(s, s); const op = o.boxOpen || 0;
  // body: black lacquer, gold trim, the red cord (untied once it opens)
  tsh(g, 'M-78 -40 L78 -40 L78 52 L-78 52 Z', '#1a1416', 5); tln(g, [-70, 44, 70, 44], 3, '#e8b84a'); tsh(g, 'M-40 6 Q-20 -10 0 6 Q20 -10 40 6 Q20 22 0 6 Q-20 22 -40 6 Z', null, 2.4, '#e8b84a');
  if (op < .05) { tln(g, [0, -40, 0, 52], 9, '#d0343a'); tln(g, [-78, 6, 78, 6], 9, '#d0343a'); } else { tln(g, [-78, 6, -100, 60], 7, '#d0343a'); tln(g, [78, 6, 104, 56], 7, '#d0343a'); }
  // light pouring out of the opening
  if (op > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -44, 4, 0, -60, 220 * (.4 + op)); gr.addColorStop(0, `rgba(255,255,240,${.95 * op})`); gr.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = gr; g.fillRect(-320, -340, 640, 420); g.restore(); }
  // lid + bow, lifting and tilting back
  g.save(); g.translate(-78, -40); g.rotate(-op * .9); g.translate(78, 40 - op * 10);
  tsh(g, 'M-84 -62 L84 -62 L78 -40 L-78 -40 Z', '#241c20', 5); tln(g, [-70, -50, 70, -50], 3, '#e8b84a'); tln(g, [-60, -56, -40, -56], 4, 'rgba(255,255,255,.55)');
  if (op < .05) { tln(g, [0, -62, 0, -40], 9, '#d0343a'); tsh(g, 'M0 -66 Q-34 -96 -30 -62 Q-14 -58 0 -66 Z M0 -66 Q34 -96 30 -62 Q14 -58 0 -66 Z', '#e0444a', 3.4); tln(g, [0, -64, -18, -30], 5, '#d0343a'); tln(g, [0, -64, 20, -32], 5, '#d0343a'); }
  g.restore(); g.restore(); };
THOLD.rod = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? .55); tln(g, [0, 60, 0, -620], 9, '#7a5a32'); tln(g, [0, 60, 0, -620], 4, '#b08a52'); const sw = Math.sin(t * 1.4) * 16; g.rotate(-(o.holdRot ?? .55)); const tx = Math.sin(o.holdRot ?? .55) * 620, ty = -Math.cos(o.holdRot ?? .55) * 620; tln(g, [tx, ty, tx + 30 + sw, ty + 300, tx + 24 + sw, ty + 520], 1.8, 'rgba(250,250,250,.85)'); g.restore(); };
if (!THOLD.stick) THOLD.stick = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? -.7 + Math.sin(t * 6) * .25); tln(g, [0, 30, 0, -230], 12, '#6a4a2a'); tln(g, [0, 30, 0, -230], 5, '#9a7244'); tln(g, [0, -140, 24, -176], 6, '#6a4a2a'); g.restore(); };

// the sea turtle, side view facing right; ground at y=0. o.swim paddles the flippers, o.expr: 'happy' | 'sad' | 'calm'
function turtle2D(g, o) { const t = o.t || 0, sw = o.swim ? Math.sin(t * (o.swimRate || 4)) : Math.sin(t * 1.2) * .25, ex = o.expr || 'calm', bob = o.swim ? Math.sin(t * 2) * 8 : 0;
  g.save(); g.translate(o.x, o.y + bob); const s = o.s || 1; g.scale((o.flip ? -1 : 1) * s, s);
  if (!o.swim) { g.fillStyle = 'rgba(20,10,18,.32)'; g.beginPath(); g.ellipse(0, 6, 320, 22, 0, 0, 7); g.fill(); }
  const skin = '#8ac0a0', skinD = '#6a9e80', shell = '#3e7e5a', shellD = '#2e6246', plate = '#5a9a72';
  // back flipper and tail
  g.save(); g.translate(-230, -70); g.rotate(-.2 - sw * .5); tsh(g, 'M0 0 Q-90 10 -150 60 Q-80 50 10 30 Z', skinD, 5); g.restore(); tsh(g, 'M-300 -90 L-370 -70 L-300 -60 Z', skinD, 4);
  // far front flipper
  g.save(); g.translate(170, -80); g.rotate(.5 + sw * .9); tsh(g, 'M0 0 Q80 40 120 150 Q40 110 -20 40 Z', skinD, 5); g.restore();
  // belly (plastron)
  tsh(g, 'M-300 -70 Q0 -10 300 -70 Q240 -30 0 -24 Q-240 -30 -300 -70 Z', '#e8d8a0', 4.4);
  // shell dome with plates, painted highlight
  const dome = 'M-320 -70 C-300 -300 300 -320 330 -70 Q0 -40 -320 -70 Z'; tsh(g, dome, shell, 6);
  g.save(); g.clip(path(dome)); g.fillStyle = shellD; g.fillRect(-340, -120, 700, 80);
  [[-150, -170], [0, -200], [150, -170], [-230, -110], [-75, -110], [75, -110], [230, -110]].forEach(([x, y], i) => { const r = i < 3 ? 62 : 52; let d = ''; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; d += (k ? ' L' : 'M') + (x + Math.cos(a) * r) + ' ' + (y + Math.sin(a) * r * .8); } d += ' Z'; tsh(g, d, plate, 4); tsh(g, d.replace(/[\d.-]+ [\d.-]+/g, m => { const [a, b] = m.split(' ').map(Number); return (x + (a - x) * .55) + ' ' + (y + (b - y) * .55); }), mix(plate, '#ffffff', .18), 0); });
  g.restore(); tsh(g, dome, null, 6); tln(g, [-180, -250, -60, -282], 9, 'rgba(255,255,255,.55)');
  // head and neck
  g.save(); g.translate(300, -110 + Math.sin(t * 1.5) * 4); g.rotate(-.12 + (o.headUp || 0));
  tsh(g, 'M-40 30 Q20 -10 70 -20 Q130 -40 170 0 Q190 40 150 60 Q90 74 30 64 Q-10 60 -40 30 Z', skin, 5);
  tln(g, [110, 44, 160, 38], 4, OUT); if (ex === 'happy') tln(g, [118, 44, 140, 52, 160, 40], 4, OUT);
  const blink = (t * .7) % 4 < .12; if (blink || ex === 'happy') tln(g, [100, 0, 112, -8, 124, 0], 5, OUT); else { tell(g, 112, 0, 16, 18, '#ffffff', 4); tell(g, 116 + (o.look || 0) * 4, 2, 9, 10, '#1a1210', 0); tell(g, 119, -3, 3.4, 3.4, '#ffffff', 0); if (ex === 'sad') tln(g, [92, -24, 128, -16], 4, OUT); }
  tell(g, 70, 20, 12, 8, 'rgba(255,140,140,.35)', 0); g.restore();
  // near front flipper
  g.save(); g.translate(200, -70); g.rotate(.3 + sw); tsh(g, 'M0 0 Q90 30 150 140 Q60 120 -10 50 Z', skin, 5); tln(g, [30, 40, 110, 110], 3, skinD); g.restore();
  if (o.bubbles) for (let i = 0; i < 5; i++) { const q = (t * .6 + i / 5) % 1; tell(g, 420 + Math.sin(i * 3 + t * 2) * 20, -150 - q * 300, 8 + i % 3 * 4, 8 + i % 3 * 4, 'rgba(220,245,255,.35)', 2.4, 0, 'rgba(255,255,255,.8)'); }
  g.restore(); }
