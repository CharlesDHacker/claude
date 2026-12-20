// "Zib's Time Tours" (AV series): the hosts, drawn on the same toon rig as Mio (art/toon.js), both on Mio's small host card. Original designs.
// Roles (user): Zib is serious and intelligent, the one who knows; Rivet is the robot who learns (curious, gets things wrong).
// zib: stern by default (user: "The alien should look more stern"): heavy lids slanting toward the nose, a flat mouth.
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
      const stern = !['shock', 'wide', 'scared', 'sad', 'worry', 'cry'].includes(ex);   // stern by default: a heavy lid slanting down toward the nose
      if (stern) { const inner = -sd, yo = -h * (ex === 'angry' ? .3 : .42), yi = h * (ex === 'angry' ? .45 : .3), xa = -w * 1.25, xb = w * 1.25, ya = inner < 0 ? yi : yo, yb = inner < 0 ? yo : yi;
        g.beginPath(); g.moveTo(xa, -h * 1.3); g.lineTo(xb, -h * 1.3); g.lineTo(xb, yb); g.lineTo(xa, ya); g.closePath(); g.fillStyle = L.skin; g.fill(); g.strokeStyle = '#1c1418'; g.lineWidth = 9; g.beginPath(); g.moveTo(xa * .85, ya + (yb - ya) * .075); g.lineTo(xb * .85, yb - (yb - ya) * .075); g.stroke(); }
      if (ex === 'angry') tln(g, [-w, -h * .9, w * .8, -h * .5], 8, '#2a5a22'); }
    g.restore(); });
  const my = ry * .58; if (talk > .08 || ex === 'shock' || ex === 'laugh') tell(g, 0, my, rx * .1, ry * (.04 + .1 * Math.max(talk, ex === 'shock' ? .7 : 0)), '#2a0e16', 4);
  else if (ex === 'sad' || ex === 'worry') tln(g, [-rx * .12, my + 6, 0, my - 2, rx * .12, my + 6], 5, '#1c1418'); else if (ex === 'happy' || ex === 'smile') tln(g, [-rx * .12, my - 2, 0, my + 5, rx * .12, my - 2], 5, '#1c1418'); else tln(g, [-rx * .13, my + 3, rx * .13, my + 1], 5, '#1c1418');   // default: a flat, unimpressed mouth
  [-1, 1].forEach(sd => tell(g, sd * rx * .62, ry * .5, rx * .1, ry * .05, 'rgba(60,150,70,.45)', 0)); }
function alienHeadT(g, L, rx, ry, o, t, ex) { alienFaceT(g, L, rx, ry, o, t, ex); const AL = L.helmet ? .52 : 1;   // antennae shorten to fit inside the bubble helmet
  [-1, 1].forEach(sd => { const sw = Math.sin(t * 2.6 + sd) * .2 + (o.talk || 0) * .15; g.save(); g.translate(sd * rx * .38, -ry * .9); g.rotate(sd * .35 + sw); g.scale(AL, AL); g.lineCap = 'round';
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

// Zib's space-suit pieces: a clear bubble helmet with a gold neck ring (drawn over the head), and a life-support backpack (behind)
function bubbleHelmetT(g, L, rx, ry, o, t, ex) { alienHeadT(g, L, rx, ry, o, t, ex); const R = rx * 1.36, cy = -ry * .12;
  g.save(); g.beginPath(); g.arc(0, cy, R, 0, 7); g.fillStyle = 'rgba(190,235,255,.16)'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#1c1418'; g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(220,245,255,.9)'; g.beginPath(); g.arc(0, cy, R - 6, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(0, cy, R * .82, -2.6, -1.9); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(0, cy, R * .82, -1.75, -1.55); g.stroke(); g.restore();
  tsh(g, `M${-rx * .9} ${ry * .98} Q0 ${ry * 1.2} ${rx * .9} ${ry * .98} L${rx * .82} ${ry * 1.22} Q0 ${ry * 1.4} ${-rx * .82} ${ry * 1.22} Z`, '#e8b84a', 5); }
function backpackT(g, L, G, o, t) { const w = (G.sw || 82) + 26, y0 = G.shY - 30, y1 = G.waist + 6;
  tsh(g, `M${-w} ${y0 + 20} Q${-w} ${y0} ${-w + 20} ${y0} L${w - 20} ${y0} Q${w} ${y0} ${w} ${y0 + 20} L${w} ${y1} L${-w} ${y1} Z`, '#d8dce8', 5); tln(g, [-w + 10, y0 + 30, w - 10, y0 + 30], 4, '#6a5aa8'); tell(g, w - 18, y0 + 52, 7, 7, '#5af0a0', 3); }

// Zib's redesigned space-suit torso (drawn over the rig's default torso) and lower body
function suitTorsoT(g, L, G, o, t, breath) { const sh = G.shY, wa = G.waist, tw = 96, P = L.panel || '#6a5aa8', GO = '#e8b84a', W = L.top, WD = L.topD;
  g.save(); g.translate(0, wa); g.scale(1, breath || 1); g.translate(0, -wa);
  // padded hips under the shell
  tsh(g, `M${-tw + 6} ${wa - 6} L${tw - 6} ${wa - 6} Q${tw + 6} ${wa + 30} ${tw - 4} ${G.hip + 40} Q0 ${G.hip + 56} ${-tw + 4} ${G.hip + 40} Q${-tw - 6} ${wa + 30} ${-tw + 6} ${wa - 6} Z`, W, 5);
  [-1, 1].forEach(sd => tln(g, [sd * (tw - 16), wa + 4, sd * (tw - 12), G.hip + 34], 8, P));
  // the hard chest shell: broad rounded shoulders, tapering to the waist
  const shell = `M${-tw + 10} ${sh - 4} Q0 ${sh - 26} ${tw - 10} ${sh - 4} Q${tw + 26} ${sh + 6} ${tw + 20} ${sh + 52} Q${tw + 10} ${wa - 20} ${tw - 12} ${wa + 2} L${-tw + 12} ${wa + 2} Q${-tw - 10} ${wa - 20} ${-tw - 20} ${sh + 52} Q${-tw - 26} ${sh + 6} ${-tw + 10} ${sh - 4} Z`;
  tsh(g, shell, W, 6); g.save(); g.clip(path(shell)); g.fillStyle = 'rgba(70,70,120,.16)'; g.fillRect(tw * .3, sh - 40, 200, 300); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-tw * .5, sh + 18, 26, 9, -.3, 0, 7); g.fill(); g.restore(); tsh(g, shell, null, 6);
  // the gold waist ring with a buckle
  tsh(g, `M${-tw + 8} ${wa - 12} L${tw - 8} ${wa - 12} L${tw - 6} ${wa + 10} L${-tw + 6} ${wa + 10} Z`, GO, 5); tsh(g, `M-18 ${wa - 16} L18 ${wa - 16} L18 ${wa + 14} L-18 ${wa + 14} Z`, P, 4); tell(g, 0, wa - 1, 6, 6, '#5af0ff', 0);
  // the chest unit: a screen with a heartbeat line, three buttons, two hoses running back over the shoulders
  [-1, 1].forEach(sd => { g.strokeStyle = '#1c1418'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(sd * 40, sh + 40); g.quadraticCurveTo(sd * 76, sh + 20, sd * 70, sh - 6); g.stroke(); g.strokeStyle = P; g.lineWidth = 7; g.stroke(); });
  tsh(g, `M-48 ${sh + 30} Q-48 ${sh + 22} -40 ${sh + 22} L40 ${sh + 22} Q48 ${sh + 22} 48 ${sh + 30} L48 ${sh + 78} Q48 ${sh + 86} 40 ${sh + 86} L-40 ${sh + 86} Q-48 ${sh + 86} -48 ${sh + 78} Z`, '#2a2a40', 5);
  tsh(g, `M-38 ${sh + 32} L8 ${sh + 32} L8 ${sh + 62} L-38 ${sh + 62} Z`, '#0e2a36', 3); const ph = (t * 1.6) % 1, X = k => -36 + k * 42;
  g.save(); g.strokeStyle = '#5af0a0'; g.shadowColor = '#5af0a0'; g.shadowBlur = 8; g.lineWidth = 3; g.beginPath(); [[0, 0], [.3, 0], [.4, -10], [.5, 8], [.6, 0], [1, 0]].forEach(([k, d], i) => { const x = X((k + ph) % 1), y = sh + 47 + d; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.restore();
  [['#e8384a', 0], ['#f2c84a', 1], ['#5af0a0', 2]].forEach(([c, k]) => tell(g, 24, sh + 34 + k * 16, 6, 6, Math.sin(t * 3 + k * 2) > -.3 ? c : '#3a3a4a', 2)); tln(g, [-38, sh + 74, 38, sh + 74], 4, '#4a4a6a');
  // bolted shoulder rings (the arms come out of them) and a mission patch
  [-1, 1].forEach(sd => { tell(g, sd * (tw + 2), sh + 16, 30, 24, P, 5); for (let k = 0; k < 4; k++) { const a = k * 1.57 + .8; tell(g, sd * (tw + 2) + Math.cos(a) * 20, sh + 16 + Math.sin(a) * 15, 3, 3, GO, 0); } });
  tell(g, -tw * .62, sh + 66, 16, 16, P, 4); g.fillStyle = GO; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 12, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(-tw * .62 + Math.cos(a) * r, sh + 66 + Math.sin(a) * r); } g.fill();
  g.restore(); }
// the droid (Rivet): an ORIGINAL little rolling barrel droid (not any film robot): a blue body with white panels on two chunky wheels,
// a squat cream dome head that swivels, a dark visor strip with Rivet's cyan screen eyes (expression-aware), a short antenna with a
// blinking red tip, a round speaker grille and side lights; no arms (user: it read as having two arms). Hops, wobbles and spins on
// its body actions. Use it as { type: 'draw', fn: 'avDroid', tall: 1, h: ~1.65 } (the high-res card keeps it sharp).
function avDroid(g, o) { const t = o.t || 0, ex = o.expr || 'neutral', talk = o.talk || 0, ak = o.__ak, AKn = ak && ak[0], AKt = ak ? ak[1] : 0, AKd = ak ? ak[2] : 1, k = ak ? Math.max(0, Math.min(1, AKt / AKd)) : 0;
  const hop = AKn === 'hop' || AKn === 'jump' || AKn === 'bounce' ? Math.sin(k * Math.PI) * (AKn === 'jump' ? 90 : 50) : 0, shiv = AKn === 'shiver' ? Math.sin(t * 60) * 5 : 0, wob = Math.sin(t * 2.2) * .03 + (AKn === 'laugh' ? Math.sin(t * 24) * .06 : 0) + (AKn === 'lean' ? .18 * Math.sin(k * Math.PI) : 0);
  const head = (o.look ? o.look[0] : 0) * .25 + Math.sin(t * .9) * .08 + (AKn === 'spin' ? Math.sin(k * Math.PI * 2) * .9 : 0), roll = Math.sin(t * 1.6) * 2;
  const O = '#5a8ed8', OD = '#3a6ab8', CR = '#eef2f8', CD = '#b8c4d8', DK = '#22283a';   // blue body, white panels (user: "make the robot blue")
  const Z = o.zoom || 1.8;   // drawn big on the tall high-res card (actor: tall: 1, h ~1.65) so it stays sharp
  g.save(); g.translate(o.x + shiv, o.y); g.scale((o.flip ? -1 : 1) * (o.s || 1) * Z, (o.s || 1) * Z); g.fillStyle = 'rgba(10,10,30,.3)'; g.beginPath(); g.ellipse(0, 4, 120, 14, 0, 0, 7); g.fill();
  const moving = (o.walk || o.roll) ? 1 : 0; g.translate(0, -hop); g.rotate(wob + moving * .06 * (o.flip ? -1 : 1));
  const spin = (o.__dist || 0) * 9 + (o.roll ? t * o.roll : 0);   // wheels turn with the distance rolled (walk: 1 + a keyed position) or o.roll (rad/s)
  [-1, 1].forEach(sd => { tsh(g, `M${sd * 70} -10 L${sd * 118} -10 L${sd * 118} -96 L${sd * 70} -96 Z`, DK, 3.5);

});
  tsh(g, 'M-86 -20 L86 -20 L92 -240 Q92 -262 70 -262 L-70 -262 Q-92 -262 -92 -240 Z', O, 4.1);
  [-1, 1].forEach(sd => [[-34, 32], [-84, 20]].forEach(([wy, wr]) => { const wx = sd * 118; tell(g, wx, wy, wr, wr, '#3a3a4a', 3.5); tell(g, wx, wy, wr * .72, wr * .72, '#5a5a6a', 2);   // wheels outside the body, spokes turning
    g.save(); g.translate(wx, wy); g.rotate(spin * (32 / wr)); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); tln(g, [0, 0, wr * .7, 0], 5, '#b8b8c8'); } g.restore(); tell(g, wx, wy, 7, 7, '#e8e8f0', 2); }));
  tsh(g, 'M-60 -40 L-10 -40 L-10 -200 L-60 -200 Z', CR, 2.9); tsh(g, 'M10 -40 L60 -40 L60 -130 L10 -130 Z', CR, 2.9); tln(g, [-80, -228, 80, -228], 5, OD);
  for (let r = 0; r < 4; r++) tln(g, [18, -150 - r * 14, 52, -150 - r * 14], 4, DK); tell(g, -35, -230, 9, 9, Math.sin(t * 3) > 0 ? '#5af0a0' : '#2a5a3a', 2); tell(g, 50, -230, 9, 9, Math.sin(t * 2.2 + 1) > 0 ? '#e8384a' : '#5a2a2a', 2);
  g.save(); g.translate(0, -262); g.rotate(head * .4);
  tsh(g, 'M-100 0 Q-100 -130 0 -132 Q100 -130 100 0 Z', CR, 4.1); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-40, -92, 30, 12, -.4, 0, 7); g.fill();
  // o.horns 0..1: home-made cardboard horns taped to the dome (AV01); o.droop 0..1 lets them flop sideways when sad
  if (o.horns) { const hs = Math.min(1.15, o.horns), dr = o.droop || 0; tsh(g, 'M-98 -46 Q0 -70 98 -46 L98 -30 Q0 -54 -98 -30 Z', '#c8a46a', 3);
    [-1, 1].forEach(sd => { g.save(); g.translate(sd * 84, -86); g.rotate(sd * (.25 + dr * 1.3 + Math.sin(t * 3 + sd) * .04)); g.scale(hs, hs);
      tsh(g, `M${-sd * 20} 6 C${sd * 40} -4 ${sd * 70} -60 ${sd * 50} -128 C${sd * 34} -84 ${sd * 10} -50 ${-sd * 22} -24 Z`, '#d8b47a', 3.5); tln(g, [sd * 8, -10, sd * 34, -40], 3, 'rgba(120,80,30,.6)'); tln(g, [sd * 26, -56, sd * 44, -84], 3, 'rgba(120,80,30,.6)');
      g.fillStyle = 'rgba(240,240,220,.85)'; g.save(); g.rotate(sd * .5); g.fillRect(-14, -8, 28, 12); g.restore(); g.restore(); }); }
  g.save(); g.translate(head * 30, 0); tsh(g, 'M-78 -40 Q0 -54 78 -40 L74 -86 Q0 -98 -74 -86 Z', '#141c2c', 3.5);
  const C = '#5af0ff', y = -64; g.save(); g.shadowColor = C; g.shadowBlur = 18; g.strokeStyle = C; g.fillStyle = C; g.lineWidth = 7; g.lineCap = 'round';
  if (ex !== 'sleep') { const blink = ((t * .5 + 1.3) % 4.4) < .08; [-1, 1].forEach(sd => { const x = sd * 30;
      if (blink) { g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.stroke(); }
      else if (ex === 'happy' || ex === 'laugh' || ex === 'smile') { g.beginPath(); g.arc(x, y + 8, 14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      else if (ex === 'shock' || ex === 'wide' || ex === 'scared') { g.beginPath(); g.arc(x, y, 16, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
      else if (ex === 'sad' || ex === 'worry') { g.beginPath(); g.moveTo(x - 14, y - sd * 5); g.lineTo(x + 14, y + sd * 5); g.stroke(); }
      else if (ex === 'smug' || ex === 'serious' || ex === 'annoyed') { g.beginPath(); g.roundRect(x - 15, y - 4, 30, 9, 4); g.fill(); }
      else { g.beginPath(); g.ellipse(x, y, 11, 14, 0, 0, 7); g.fill(); } }); }
  g.restore(); g.restore();
  tell(g, 52, -26, 16, 16, '#2a2a3a', 2.9); tell(g, 52, -26, 7, 7, talk > .1 ? '#5af0ff' : '#3a6a8a', 2);   // the speaker light pulses as it talks
  g.save(); g.translate(-46, -126); g.rotate(-.3 + Math.sin(t * 2) * .06); tln(g, [0, 0, 0, -50], 8, DK); tln(g, [0, 0, 0, -50], 3, CD); tell(g, 0, -56, 10, 10, Math.sin(t * 4) > 0 ? '#ff4a3a' : '#6a2a2a', 2.3); g.restore();
  g.restore(); g.restore(); }
window.avDroid = avDroid;
Object.assign(TOON, {
  zib: { kind: 'kid', tee: true, skin: '#7ccf5e', skinD: '#58ac42', blush: 'rgba(0,0,0,0)', hair: '#7ccf5e', hairHi: '#a8f08a', hairStyle: 'none', top: '#eef0f6', topD: '#c4c8d8', collar: '#6a5aa8', print: null,
    bottom: 'spacesuit', puffy: true, glove: '#6a5aa8', pants: '#dfe2ec', shoes: '#eef0f6', obi: '#3a3a5a', obiCord: '#3a3a5a', belt: '#6a5aa8', plainBelt: true, fitted: true, panel: '#6a5aa8', cuffCol: '#e8b84a', helmet: true, torsoX: suitTorsoT, behind: backpackT, eyes: 'kid', headX: bubbleHelmetT },
  rivet: { kind: 'kid', tee: true, skin: '#c4cedc', skinD: '#94a2b8', blush: 'rgba(0,0,0,0)', hair: '#c4cedc', hairHi: '#e8eef6', hairStyle: 'none', top: '#b4c0d0', topD: '#8a98ae', collar: '#b4c0d0', print: '#3ae0ff',
    bottom: 'pants', pants: '#8a98ae', shoes: '#3a4252', obi: '#5a6a82', obiCord: '#5a6a82', belt: '#5a6a82', plainBelt: true, fitted: true, panel: '#8a98ae', cuffCol: '#5a6a82', eyes: 'kid', headX: robotHeadT },
});
// the guide flag: a short pole held upright with a yellow pennant reading TIME TOURS and a little clock
THOLD.guideFlag = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); const sw = Math.sin(t * 4) * .08; tln(g, [0, 40, 0, -300], 10, '#3a2a1a');
  g.beginPath(); g.moveTo(4, -300); for (let k = 0; k <= 8; k++) g.lineTo(4 + k * 20, -300 + k * 6 + Math.sin(t * 6 + k * .8) * 6 * (k / 8)); g.lineTo(4, -200); g.closePath(); g.fillStyle = '#f6d23a'; g.fill(); g.strokeStyle = '#1c1418'; g.lineWidth = 5; g.stroke();
  tell(g, 40, -262, 16, 16, '#fbf6e6', 4); tln(g, [40, -262, 40, -274, 48, -266], 3, '#1c1418'); g.fillStyle = '#1c1418'; g.font = 'bold 20px sans-serif'; g.fillText('TIME', 64, -262); g.fillText('TOURS', 64, -240); g.restore(); };
