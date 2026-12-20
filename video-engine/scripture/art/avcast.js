// "Zib's Time Tours" (AV series): the hosts, drawn on the same toon rig as Mio (art/toon.js), both on Mio's small host card. Original designs.
// Roles (user): Zib is serious and intelligent, the one who knows; Rivet is the robot who learns (curious, gets things wrong).
// zib: a FULL alien (user: "Make the alien an alien too", then "Zib needs a suit too"): frog-green alien head with two bendy antennae
//   with glowing tips, huge glossy black almond eyes that change shape with the expression and a tiny mouth, in a silver space suit
//   with a red collar ring, a cyan chest badge, a dark utility belt and boots.
//   Shot type 'mio' + toon: 'zib' (h ~1.05).
// rivet: a FULL robot (the learner; renamed from vera) (user: "make it entirely a robot just slightly taller"): brushed-steel body, a dark face screen with
//   glowing cyan eyes and a talking mouth bar, ear discs with lights, an antenna with a blinking red tip, a cyan chest light panel;
//   can hold the yellow TIME TOURS flag (hold: 'guideFlag'). Shot type 'mio' + toon: 'rivet' (h ~1.3, a bit taller than Zib).
function antennaT(g, L, rx, ry, o, t) {   // (single antenna, unused since Zib got two) const sw = Math.sin(t * 2.6) * .18 + (o.talk || 0) * .12, bx = 0, by = -ry * .95;
  g.save(); g.translate(bx, by); g.rotate(sw); g.lineCap = 'round'; g.strokeStyle = '#1c1418'; g.lineWidth = 16; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, -70, 4, -130); g.stroke();
  g.strokeStyle = L.skin; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, -70, 4, -130); g.stroke();
  const gl = .6 + .4 * Math.sin(t * 5); const gr = g.createRadialGradient(4, -138, 2, 4, -138, 46); gr.addColorStop(0, `rgba(160,255,240,${.85 * gl})`); gr.addColorStop(1, 'rgba(120,255,230,0)'); g.fillStyle = gr; g.beginPath(); g.arc(4, -138, 46, 0, 7); g.fill();
  tell(g, 4, -138, 18, 18, '#7af0e0', 6); tell(g, -2, -144, 6, 5, 'rgba(255,255,255,.9)', 0); g.restore(); }
function guideCapT(g, L, rx, ry, o, t) { const y = -ry * .92; g.save(); g.translate(rx * .15, y); g.rotate(-.12);
  tsh(g, `M${-rx * .5} 10 L${-rx * .46} ${-ry * .32} Q0 ${-ry * .4} ${rx * .46} ${-ry * .32} L${rx * .5} 10 Q0 22 ${-rx * .5} 10 Z`, '#c8302e', 6);
  tln(g, [-rx * .48, 0, rx * .48, 0], 7, '#f2c84a'); tell(g, 0, -ry * .16, 16, 16, '#f2c84a', 4); tln(g, [0, -ry * .16, 0, -ry * .16 - 10, 7, -ry * .16 - 4], 3, '#1c1418'); g.restore(); }

// paint over the rig's human face (head-centred coordinates) and draw a new one, expression-aware
const coverFace = (g, L, rx, ry) => { g.fillStyle = L.skin; g.beginPath(); g.ellipse(0, ry * .16, rx * .9, ry * .74, 0, 0, 7); g.fill(); };
function alienFaceT(g, L, rx, ry, o, t, ex) { coverFace(g, L, rx, ry); const talk = o.talk || 0, blink = ((t * .55 + (o.ph || 0)) % 4.1) < .09;
  [-1, 1].forEach(sd => { g.save(); g.translate(sd * rx * .42, ry * .02); g.rotate(sd * .38);
    const big = ex === 'shock' || ex === 'wide' || ex === 'scared' ? 1.18 : 1, happy = ex === 'happy' || ex === 'laugh' || ex === 'smile';
    if (blink || happy) { tln(g, [-rx * .3, ry * .06, 0, -ry * .14, rx * .3, ry * .06], 12, '#0e0a12'); }
    else { const sad = ex === 'sad' || ex === 'worry' || ex === 'cry', w = rx * .34 * big, h = ry * .5 * big;
      g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * .6, -h * (sad ? .55 : 1), w * .2, -h * .72); g.quadraticCurveTo(w * 1.1, -h * .3, w, h * .2); g.quadraticCurveTo(w * .2, h * .85, -w * .6, h * .5); g.quadraticCurveTo(-w * 1.05, h * .3, -w, 0); g.closePath();
      g.fillStyle = '#0e0a12'; g.fill(); g.strokeStyle = '#1c1418'; g.lineWidth = 6; g.stroke();
      tell(g, -w * .3, -h * .32, w * .28, h * .18, 'rgba(255,255,255,.9)', 0); tell(g, w * .35, h * .2, w * .12, h * .08, 'rgba(160,255,230,.7)', 0);
      if (ex === 'angry') tln(g, [-w, -h * .9, w * .8, -h * .5], 8, '#2a5a22'); }
    g.restore(); });
  const my = ry * .58; if (talk > .08 || ex === 'shock' || ex === 'laugh') tell(g, 0, my, rx * .1, ry * (.04 + .1 * Math.max(talk, ex === 'shock' ? .7 : 0)), '#2a0e16', 4);
  else if (ex === 'sad' || ex === 'worry') tln(g, [-rx * .12, my + 6, 0, my - 2, rx * .12, my + 6], 5, '#1c1418'); else tln(g, [-rx * .14, my - 4, 0, my + 6, rx * .14, my - 4], 5, '#1c1418');
  [-1, 1].forEach(sd => tell(g, sd * rx * .62, ry * .5, rx * .1, ry * .05, 'rgba(60,150,70,.45)', 0)); }
function alienHeadT(g, L, rx, ry, o, t, ex) { alienFaceT(g, L, rx, ry, o, t, ex);
  [-1, 1].forEach(sd => { const sw = Math.sin(t * 2.6 + sd) * .2 + (o.talk || 0) * .15; g.save(); g.translate(sd * rx * .38, -ry * .9); g.rotate(sd * .35 + sw); g.lineCap = 'round';
    g.strokeStyle = '#1c1418'; g.lineWidth = 15; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 22, -60, sd * 4, -110); g.stroke(); g.strokeStyle = L.skin; g.lineWidth = 8; g.stroke();
    const gl = .6 + .4 * Math.sin(t * 5 + sd * 2), gr = g.createRadialGradient(sd * 4, -118, 2, sd * 4, -118, 40); gr.addColorStop(0, `rgba(190,255,140,${.8 * gl})`); gr.addColorStop(1, 'rgba(190,255,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(sd * 4, -118, 40, 0, 7); g.fill();
    tell(g, sd * 4, -118, 16, 16, '#c8ff8a', 6); tell(g, sd * 4 - 5, -123, 5, 4, 'rgba(255,255,255,.9)', 0); g.restore(); }); }
function robotFaceT(g, L, rx, ry, o, t, ex) { coverFace(g, L, rx, ry); const talk = o.talk || 0, blink = ((t * .5 + 1.3) % 4.4) < .08;
  g.beginPath(); g.roundRect(-rx * .78, -ry * .4, rx * 1.56, ry * 1.02, rx * .22); g.fillStyle = '#141c2c'; g.fill(); g.strokeStyle = '#1c1418'; g.lineWidth = 7; g.stroke();
  g.fillStyle = 'rgba(120,180,255,.12)'; g.beginPath(); g.roundRect(-rx * .7, -ry * .34, rx * .9, ry * .2, rx * .1); g.fill();
  if (ex === 'sleep') return;   // powered off: a dark, empty screen (boot-up = switch the expression on)
  const C = '#5af0ff'; g.save(); g.shadowColor = C; g.shadowBlur = 24;
  [-1, 1].forEach(sd => { const x = sd * rx * .34, y = ry * .02; g.strokeStyle = C; g.fillStyle = C; g.lineWidth = 11; g.lineCap = 'round';
    if (blink) { g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 24, y); g.stroke(); }
    else if (ex === 'happy' || ex === 'laugh' || ex === 'smile') { g.beginPath(); g.arc(x, y + 12, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else if (ex === 'shock' || ex === 'wide' || ex === 'scared') { g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
    else if (ex === 'sad' || ex === 'worry') { g.beginPath(); g.moveTo(x - 22, y - sd * 8); g.lineTo(x + 22, y + sd * 8); g.stroke(); }
    else if (ex === 'smug' || ex === 'serious' || ex === 'annoyed') { g.beginPath(); g.roundRect(x - 24, y - 6, 48, 14, 6); g.fill(); }
    else { g.beginPath(); g.ellipse(x, y, 17, 22, 0, 0, 7); g.fill(); } });
  const mw = rx * .34, mh = 6 + 26 * talk, my = ry * .42; g.beginPath(); g.roundRect(-mw / 2, my - mh / 2, mw, mh, 5); g.fillStyle = C; g.fill(); g.restore(); }
function robotHeadT(g, L, rx, ry, o, t, ex) { robotFaceT(g, L, rx, ry, o, t, ex);
  g.strokeStyle = 'rgba(60,72,92,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -ry * .98); g.lineTo(0, -ry * .46); g.stroke(); [[-.55, -.62], [.55, -.62]].forEach(([a, b]) => tell(g, rx * a, ry * b, 6, 6, '#e8eef6', 2));
  [-1, 1].forEach(sd => { tell(g, sd * rx * 1.0, ry * .05, rx * .2, ry * .26, '#8a98ae', 6); const gl = .6 + .4 * Math.sin(t * 3 + sd); tell(g, sd * rx * 1.0, ry * .05, rx * .09, ry * .12, `rgba(90,230,255,${gl})`, 0); });
  g.save(); g.translate(rx * .3, -ry * .92); g.rotate(.25 + Math.sin(t * 2) * .06); tln(g, [0, 0, 0, -ry * .62], 9, '#1c1418'); tln(g, [0, 0, 0, -ry * .62], 4, '#c8d2de');
  const bl = Math.sin(t * 4) > 0 ? 1 : .35; tell(g, 0, -ry * .68, 14, 14, `rgba(255,70,60,${bl})`, 5); g.restore(); }
Object.assign(TOON, {
  zib: { kind: 'kid', tee: true, skin: '#7ccf5e', skinD: '#58ac42', blush: 'rgba(0,0,0,0)', hair: '#7ccf5e', hairHi: '#a8f08a', hairStyle: 'none', top: '#c8d0e0', topD: '#98a2bc', collar: '#e8384a', print: '#5ad8e8',
    bottom: 'pants', pants: '#a8b0c8', shoes: '#3a3a5a', obi: '#3a3a5a', obiCord: '#5ad8e8', belt: '#3a3a5a', plainBelt: true, eyes: 'kid', headX: alienHeadT },
  rivet: { kind: 'kid', tee: true, skin: '#c4cedc', skinD: '#94a2b8', blush: 'rgba(0,0,0,0)', hair: '#c4cedc', hairHi: '#e8eef6', hairStyle: 'none', top: '#b4c0d0', topD: '#8a98ae', collar: '#b4c0d0', print: '#3ae0ff',
    bottom: 'pants', pants: '#8a98ae', shoes: '#3a4252', obi: '#5a6a82', obiCord: '#5a6a82', belt: '#5a6a82', plainBelt: true, eyes: 'kid', headX: robotHeadT },
});
// the guide flag: a short pole held upright with a yellow pennant reading TIME TOURS and a little clock
THOLD.guideFlag = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); const sw = Math.sin(t * 4) * .08; tln(g, [0, 40, 0, -300], 10, '#3a2a1a');
  g.beginPath(); g.moveTo(4, -300); for (let k = 0; k <= 8; k++) g.lineTo(4 + k * 20, -300 + k * 6 + Math.sin(t * 6 + k * .8) * 6 * (k / 8)); g.lineTo(4, -200); g.closePath(); g.fillStyle = '#f6d23a'; g.fill(); g.strokeStyle = '#1c1418'; g.lineWidth = 5; g.stroke();
  tell(g, 40, -262, 16, 16, '#fbf6e6', 4); tln(g, [40, -262, 40, -274, 48, -266], 3, '#1c1418'); g.fillStyle = '#1c1418'; g.font = 'bold 20px sans-serif'; g.fillText('TIME', 64, -262); g.fillText('TOURS', 64, -240); g.restore(); };
