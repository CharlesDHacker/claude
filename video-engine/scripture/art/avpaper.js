// AV series: paper-doll stand-ins used ONLY as glowing hologram silhouettes in Zib's ship (holo: 'sil'), generic shapes that nod to
// other storytellers without copying anyone's character design: a boy, a winged siren, a kid, a girl, a jackal-headed god, a grandma.
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o), H2 = window.HAT2D = window.HAT2D || {};
  H2.jackalEars = (g, S, hx, hy, R, H) => { [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(hx + sd * R * .2, hy - R * .7); g.lineTo(hx + sd * R * .55, hy - R * 2.1); g.lineTo(hx + sd * R * .85, hy - R * .55); g.closePath(); H.ink(g, '#2a2a3a', 5); }); };
  PAPER.silBoy = P0({ skin: '#c88e66', build: .9, headS: 1.1, legH: 330, hair: { col: '#2a1a14', style: 'wild' }, face: {}, layers: [{ type: 'shirt', col: '#c8642a', collar: true }], bottom: { col: '#c8642a' }, kilt: '#a8502a', shoes: '#5a3a22' });
  PAPER.silSiren = P0({ skin: '#c88e66', build: .95, legH: 400, hair: { col: '#2a1a14', style: 'tied' }, face: {}, back2d: 'kingWings', layers: [{ type: 'shirt', col: '#c8642a', collar: true }], bottom: { col: '#c8642a' }, kilt: '#a8502a', shoes: '#5a3a22' });
  PAPER.silKid = P0({ skin: '#f2cca8', build: .88, headS: 1.12, legH: 330, hair: { col: '#e8c84a', style: 'short' }, face: {}, cape: { col: '#3a5a6a', len: .3 }, layers: [{ type: 'shirt', col: '#c8402a', collar: true }], bottom: { col: '#3a4a5a' }, shoes: '#3a2a1a' });
  PAPER.silGirl = P0({ skin: '#c88e66', build: .86, headS: 1.12, legH: 320, hair: { col: '#16121a', style: 'long', len: 3.6 }, face: {}, layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }], bottom: { col: '#fbfaf2' }, balloon: 1.1, shoes: '#c8a870' });
  PAPER.silJackal = P0({ skin: '#c88e66', build: 1.15, headS: 1.0, legH: 470, hair: { col: '#22222a', style: 'none' }, hat2d: 'jackalEars', face: {}, layers: [{ type: 'bare', col: '#c88e66', sleeve: 'none' }], bottom: { col: '#fbfaf2' }, kilt: '#fbfaf2', shoes: '#c8a870' });
  PAPER.silGranny = P0({ skin: '#a87a5a', build: 1.05, belly: .4, headS: 1.04, legH: 360, hair: { col: '#e8e6ea', style: 'bun' }, face: {}, layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }, { type: 'jacket', col: '#3a7ac8', open: .5, sleeve: 'wide' }], bottom: { col: '#2a3a7a' }, kilt: '#2a3a7a', shoes: '#5a3a22' });
  PAPER.silPonytail = P0({ skin: '#a87a5a', build: .86, headS: 1.12, legH: 300, hair: { col: '#16121a', style: 'tied' }, face: {}, layers: [{ type: 'shirt', col: '#fbfaf2', collar: true }], bottom: { col: '#c8302e' }, kilt: '#c8302e', shoes: '#5a3a22' });
})();
// ---- 'draw' pieces for the launch episode
// avUFO: a silver saucer with a glass dome, a blinking light ring and a green underglow; o.streak > 0 adds speed lines behind it
function avUFO(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y - 120 + Math.sin(t * 3) * 6); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1); g.rotate(-.08 + Math.sin(t * 2) * .03);
  if (o.streak) { g.globalAlpha = Math.min(1, o.streak); for (let k = 0; k < 6; k++) tln(g, [-180 - k * 40, -10 + (k % 3 - 1) * 22, -420 - k * 60, -10 + (k % 3 - 1) * 26], 8 - k, 'rgba(200,255,220,.8)'); g.globalAlpha = 1; }
  const gr = g.createRadialGradient(0, 40, 10, 0, 40, 200); gr.addColorStop(0, 'rgba(120,255,140,.7)'); gr.addColorStop(1, 'rgba(120,255,140,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 50, 200, 90, 0, 0, 7); g.fill();
  tsh(g, 'M-60 -30 C-60 -110 60 -110 60 -30 Z', 'rgba(170,230,255,.75)', 5); tell(g, -20, -70, 14, 8, 'rgba(255,255,255,.9)', 0);
  tsh(g, 'M-170 0 C-150 -44 150 -44 170 0 C150 40 -150 40 -170 0 Z', '#c8d0dc', 6); tsh(g, 'M-170 0 C-120 22 120 22 170 0 C150 40 -150 40 -170 0 Z', '#8a94a8', 4);
  for (let k = 0; k < 7; k++) { const x = -120 + k * 40, on = Math.sin(t * 9 + k * 1.3) > 0; tell(g, x, 6 + Math.abs(x) * -.04, 9, 7, on ? '#7aff8a' : '#2a5a3a', 3); }
  g.restore(); }
window.avUFO = avUFO;
// avVortex: a big swirling green time portal (a standing disc of spinning light)
function avVortex(g, o) { const t = o.t || 0, k = o.open ?? 1, R = 300 * k; if (R < 2) return; g.save(); g.translate(o.x, o.y - 360);
  const gr = g.createRadialGradient(0, 0, R * .1, 0, 0, R * 1.3); gr.addColorStop(0, 'rgba(230,255,240,1)'); gr.addColorStop(.35, 'rgba(90,255,150,.95)'); gr.addColorStop(.8, 'rgba(20,140,80,.85)'); gr.addColorStop(1, 'rgba(20,140,80,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, R * 1.3, R * 1.3, 0, 0, 7); g.fill();
  g.lineCap = 'round'; for (let a = 0; a < 6; a++) { g.strokeStyle = a % 2 ? 'rgba(200,255,220,.9)' : 'rgba(60,220,120,.9)'; g.lineWidth = 12 - a; g.beginPath(); for (let j = 0; j <= 40; j++) { const ang = a * 1.047 + t * 4 + j * .12, rr = R * (1 - j / 46); j ? g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr) : g.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } g.stroke(); }
  g.strokeStyle = '#1c1418'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.strokeStyle = 'rgba(160,255,190,.9)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R - 8, 0, 7); g.stroke(); g.restore(); }
window.avVortex = avVortex;
// avRaven: a perched raven (used as a hologram silhouette)
function avRaven(g, o) { const t = o.t || 0; g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1), o.s || 1);
  tln(g, [-10, 0, -14, -40], 6, '#2a2a2a'); tln(g, [14, 0, 10, -40], 6, '#2a2a2a'); tsh(g, 'M-60 -40 C-80 -120 40 -160 70 -110 C80 -80 40 -40 -60 -40 Z', '#1a1a24', 5); tsh(g, 'M-60 -50 L-130 -20 L-120 -40 L-60 -66 Z', '#1a1a24', 4);
  tsh(g, 'M40 -150 C40 -190 100 -196 108 -160 C110 -140 80 -120 50 -124 Z', '#1a1a24', 5); tsh(g, 'M104 -160 L150 -148 L104 -140 Z', '#3a3a44', 4); tell(g, 84, -162, 6, 6, '#f2c83a', 0); g.restore(); }
window.avRaven = avRaven;
