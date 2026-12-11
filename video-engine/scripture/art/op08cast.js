// op08cast.js — original character designs for the Marineford-inspired episode.
// No copyrighted character names or look-alike designs in this file.
// Characters are purely original visual archetypes:
//   fireYouth    — lean shirtless young warrior, curly dark hair, gold-coin necklace, sun-disc buckle,
//                  spiral flame tattoo on back; variant @hurt (chest wound), @cuffed (wrist shackles)
//   grandFleet   — massive elder captain, white warrior topknot, full square white beard,
//                  battle-scarred bare chest, white captain mantle, blue sash, bisento;
//                  variant @hurt (blood spots on chest)
//   magmaOfficer — broad navy antagonist, dark flat-top hair, dark grey-crimson military coat,
//                  volcanic neck tattoos; variant @magma (glowing hands)
//   youngRescuer — compact energetic fighter, 5-spike black hair, open red vest panels, dark shorts
// Marines (marine1/2/3) and prisoners (con1/2/3) are defined in opace.js and reused here.
(function () {
  const H2 = window.HAT2D = window.HAT2D || {}, T2 = window.TORSO2D = window.TORSO2D || {};
  const K = '#141018';

  // ===================== fireYouth =====================
  // No hat — hair handled by PAPER hair property (curly, dark).
  // Torso: coin necklace, sun-disc belt buckle, spiral flame tattoo on back; wound hole when S.wound.
  T2.fireYouth = (g, S, H) => {
    if (H.coat) return;
    const { torW, T0, hip } = H;
    g.save();
    if (!H.BACK) {
      // subtle ab lines
      g.strokeStyle = 'rgba(120,65,30,.3)'; g.lineWidth = 5;
      [0, 1, 2].forEach(k => { g.beginPath(); g.moveTo(-torW * .2, T0 + 185 + k * 65); g.lineTo(torW * .2, T0 + 185 + k * 65); g.stroke(); });
      // gold-coin necklace
      g.strokeStyle = '#c8900a'; g.lineWidth = 5;
      g.beginPath(); g.arc(0, T0 + 25, torW * .4, Math.PI * .22, Math.PI * .78); g.stroke();
      g.fillStyle = '#d8a01a';
      for (let k = 0; k < 7; k++) {
        const a = Math.PI * (.22 + .56 * k / 6);
        const cx = Math.cos(a) * torW * .4, cy = T0 + 25 + Math.sin(a) * torW * .4;
        H.circ(g, cx, cy, 11); H.ink(g, '#d8a01a', 3);
        g.fillStyle = '#c8900a'; g.beginPath(); g.arc(cx, cy, 5.5, 0, 7); g.fill();
      }
      // sun-disc belt buckle
      const by = hip - 24;
      H.circ(g, 0, by, 23); H.ink(g, '#e0b828', 5);
      g.strokeStyle = '#a07010'; g.lineWidth = 3.5;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 8, by + Math.sin(a) * 8); g.lineTo(Math.cos(a) * 20, by + Math.sin(a) * 20); g.stroke();
      }
      // belt strap
      g.beginPath(); g.rect(-torW * .62, hip - 36, torW * 1.24, 26); H.ink(g, '#3a2814', 4);
    } else {
      // back: spiral flame tattoo
      g.strokeStyle = 'rgba(220,65,15,.72)'; g.lineWidth = 11; g.lineCap = 'round';
      const cy = T0 + 210;
      for (let r = 1; r <= 5; r++) { g.beginPath(); g.arc(0, cy, r * 24, .2, 1.5 * Math.PI); g.stroke(); }
      // 8 flame tongues radiating outward
      g.lineWidth = 8;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        g.beginPath(); g.moveTo(Math.cos(a) * 24, cy + Math.sin(a) * 24);
        g.quadraticCurveTo(Math.cos(a) * 68, cy + Math.sin(a) * 68 + Math.sin(a + Math.PI / 2) * 20, Math.cos(a) * 90, cy + Math.sin(a) * 90); g.stroke();
      }
    }
    // wound: magma-burned hole through chest
    if (S.wound) {
      const cy = T0 + (hip - T0) * .4;
      g.beginPath(); g.ellipse(0, cy, torW * .28, torW * .26, 0, 0, 7); g.fillStyle = '#2a0c08'; g.fill();
      g.lineWidth = 14; g.strokeStyle = '#c83a1a'; g.stroke();
      g.lineWidth = 5; g.strokeStyle = '#ffb03a'; g.stroke();
      g.strokeStyle = 'rgba(160,20,20,.85)'; g.lineWidth = 9;
      [[-.22, 1], [.14, 1.5], [.0, 1.9]].forEach(([dx, l]) => {
        g.beginPath(); g.moveTo(dx * torW, cy + torW * .24); g.lineTo(dx * torW * 1.1, cy + torW * .24 + l * 55); g.stroke();
      });
    }
    g.restore();
  };
  const FY_BASE = {
    skin: '#efc49a', build: .86, vshape: .9, muscles: true, armS: .95,
    thighW: 56, shinW: 22,
    hair: { col: '#1c1420', style: 'curly' },
    face: { iris: '#2a1a0e', noBlush: true, brow: '#1c1420' },
    torso2d: 'fireYouth',
    layers: [{ type: 'bare', col: '#efc49a', sleeve: 'none' }],
    bottom: { col: '#1e2440' }, legLow: '#1e2440', cuffs: '#1e2440', cuffAt: .55,
    shoes: '#2a1e14', hands: '#efc49a'
  };
  PAPER.fireYouth = FY_BASE;
  PAPER['fireYouth@hurt'] = Object.assign({}, FY_BASE, { wound: true,
    face: Object.assign({}, FY_BASE.face, { scar: 'stitch' }) });
  PAPER['fireYouth@cuffed'] = Object.assign({}, FY_BASE, { wristbands: '#6a7a88' });

  // ===================== grandFleet =====================
  // White warrior topknot, full square white beard (not crescent), battle scars, white mantle, bisento.
  H2.grandFleetHair = (g, S, hx, hy, R, H) => {
    g.save();
    // topknot: a tight white bun at the crown
    g.beginPath(); g.ellipse(hx, hy - R * 1.08, R * .22, R * .32, 0, 0, 7); H.ink(g, '#f2f0ea', 6);
    g.beginPath(); g.ellipse(hx, hy - R * .82, R * .28, R * .18, 0, 0, 7); H.ink(g, '#f2f0ea', 5);
    // the topknot wrapping cord
    g.beginPath(); g.ellipse(hx, hy - R * .82, R * .28, R * .1, 0, 0, Math.PI); g.strokeStyle = '#c8b880'; g.lineWidth = 6; g.stroke();
    // full square beard hanging down
    g.beginPath();
    g.moveTo(hx - R * .72, hy + R * .08);
    g.bezierCurveTo(hx - R * .88, hy + R * .55, hx - R * .78, hy + R * 1.0, hx - R * .52, hy + R * 1.42);
    g.lineTo(hx + R * .52, hy + R * 1.42);
    g.bezierCurveTo(hx + R * .78, hy + R * 1.0, hx + R * .88, hy + R * .55, hx + R * .72, hy + R * .08);
    g.closePath(); H.ink(g, '#f2f0ea', 7);
    // beard texture lines
    g.strokeStyle = 'rgba(185,175,165,.45)'; g.lineWidth = 4;
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(hx + k * R * .18, hy + R * .22); g.lineTo(hx + k * R * .14, hy + R * 1.32); g.stroke(); }
    // thick mustache bridge
    g.beginPath(); g.moveTo(hx - R * .68, hy + R * .06); g.quadraticCurveTo(hx, hy + R * .18, hx + R * .68, hy + R * .06);
    g.lineWidth = R * .15; g.strokeStyle = '#f2f0ea'; g.stroke();
    g.restore();
  };
  T2.grandFleet = (g, S, H) => {
    const { torW, T0, hip } = H;
    if (H.coat || H.BACK) return;
    g.save();
    // battle scars
    g.strokeStyle = 'rgba(215,140,120,.92)'; g.lineWidth = 10;
    [[-.62, 85, .28, 325], [.5, 115, -.18, 295], [-.18, 350, .48, 465]].forEach(([a, b, c, d]) => {
      g.beginPath(); g.moveTo(a * torW, T0 + b); g.lineTo(c * torW, T0 + d); g.stroke();
    });
    if (S.wounded) {
      g.fillStyle = 'rgba(165,18,22,.88)';
      [[-.28, 255, 32], [.32, 395, 40], [.0, 515, 28], [-.42, 465, 24]].forEach(([x, y, r]) => {
        g.beginPath(); g.ellipse(x * torW, T0 + y, r, r * 1.6, .3, 0, 7); g.fill();
      });
    }
    g.restore();
  };
  const GF_BASE = {
    skin: '#d6a070', build: 1.55, vshape: 1.0, muscles: true, armS: 1.35, legS: 1.15, headS: .82,
    hair: { col: '#f2f0ea', style: 'none' },
    face: { iris: '#c0980e', eyes: 'almond', brow: '#f0e4b8', browW: 1.5, noBlush: true, nose: 'long' },
    hat2d: 'grandFleetHair', torso2d: 'grandFleet',
    layers: [
      { type: 'bare', col: '#d6a070', sleeve: 'none' },
      { type: 'coat', col: '#f4f2ec', open: .78, len: .95, sleeve: 'none', band: '#e0dcd0', buttons: false }
    ],
    sash: '#1a3a8a', sashTail: true,
    bottom: { col: '#2a2a34' }, legLow: '#2a2a34', shoes: '#16141a', hands: '#d6a070', hold: 'bisento'
  };
  PAPER.grandFleet = GF_BASE;
  PAPER['grandFleet@hurt'] = Object.assign({}, GF_BASE, { wounded: true });

  // ===================== magmaOfficer =====================
  // Dark military flat-top, volcanic neck tattoos, grey-charcoal coat with crimson trim.
  H2.magmaOfficerHair = (g, S, hx, hy, R, H) => {
    g.save();
    g.fillStyle = '#1a1012';
    // flat-top block
    g.beginPath(); g.rect(hx - R * .68, hy - R * .95, R * 1.36, R * .44); g.fill();
    // rounded crown
    g.beginPath(); g.ellipse(hx, hy - R * .84, R * .68, R * .26, 0, 0, Math.PI * 2); g.fill();
    // slight widow's peak
    g.beginPath(); g.moveTo(hx - R * .3, hy - R * .54); g.lineTo(hx, hy - R * .4); g.lineTo(hx + R * .3, hy - R * .54); g.closePath(); g.fill();
    g.restore();
  };
  T2.magmaOfficer = (g, S, H) => {
    const { torW, T0, hip } = H;
    if (H.BACK) return;
    g.save();
    if (!H.coat) {
      // volcanic neck / upper chest tattoos (lava-crack pattern)
      g.strokeStyle = 'rgba(180,55,15,.62)'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-torW * .18, T0 + 8); g.bezierCurveTo(-torW * .32, T0 + 65, torW * .08, T0 + 85, -torW * .08, T0 + 125); g.stroke();
      g.beginPath(); g.moveTo(torW * .16, T0 + 12); g.bezierCurveTo(torW * .28, T0 + 60, -torW * .06, T0 + 78, torW * .06, T0 + 118); g.stroke();
    } else {
      // crimson trim stripe each side of coat
      g.strokeStyle = '#7a1414'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(-torW * .36, T0 + 8); g.lineTo(-torW * .36, hip - 12); g.stroke();
      g.beginPath(); g.moveTo(torW * .36, T0 + 8); g.lineTo(torW * .36, hip - 12); g.stroke();
    }
    g.restore();
  };
  const MO_BASE = {
    skin: '#d6a07a', build: 1.12, vshape: .7, armS: 1.08, legH: 560,
    hair: { col: '#1a1012', style: 'none' },
    face: { iris: '#1a1410', eyes: 'almond', brow: '#1a1012', browW: 1.5, noBlush: true, nose: 'long' },
    hat2d: 'magmaOfficerHair', torso2d: 'magmaOfficer',
    layers: [
      { type: 'shirt', col: '#8a1414', sleeve: 'long' },
      { type: 'jacket', col: '#721010', open: .3 },
      { type: 'coat', col: '#28243a', open: .6, len: .85, sleeve: 'none', band: '#d8d4cc', buttons: false }
    ],
    bottom: { col: '#8a1414' }, legLow: '#8a1414', shoes: '#16141a', hands: '#d6a07a'
  };
  PAPER.magmaOfficer = MO_BASE;
  PAPER['magmaOfficer@magma'] = Object.assign({}, MO_BASE, { hands: '#ff7a1a' });

  // ===================== youngRescuer =====================
  // 5-spike black hair, open red vest panels (bare chest between), dark blue shorts.
  H2.youngRescuerHair = (g, S, hx, hy, R, H) => {
    g.save();
    g.fillStyle = '#141020';
    // base skull
    g.beginPath(); g.ellipse(hx, hy - R * .2, R * .36, R * .28, 0, 0, Math.PI * 2); g.fill();
    // 5 spikes fanning out from crown
    const pts = [-1.1, -.6, -.05, .55, 1.05];
    pts.forEach((u, i) => {
      const a = -Math.PI * .82 + u * Math.PI * .3;
      const bx = hx + Math.cos(a) * R * .3, by = hy - R * .28 + Math.sin(a) * R * .28;
      const tx = hx + Math.cos(a) * R * .68, ty = hy - R * .28 + Math.sin(a) * R * .68;
      g.beginPath(); g.moveTo(bx - R * .08 * Math.sin(a), by + R * .08 * Math.cos(a));
      g.lineTo(tx, ty); g.lineTo(bx + R * .08 * Math.sin(a), by - R * .08 * Math.cos(a)); g.closePath(); g.fill();
    });
    g.restore();
  };
  T2.youngRescuer = (g, S, H) => {
    if (H.coat || H.BACK) return;
    const { torW, T0, hip } = H;
    g.save();
    // left vest panel
    g.fillStyle = '#cc1a1a';
    g.beginPath(); g.moveTo(-torW * .44, T0 - 18); g.lineTo(-torW * .44, hip + 10); g.lineTo(-torW * .1, hip + 10); g.lineTo(-torW * .1, T0 - 18); g.closePath(); g.fill();
    // right vest panel
    g.beginPath(); g.moveTo(torW * .44, T0 - 18); g.lineTo(torW * .44, hip + 10); g.lineTo(torW * .1, hip + 10); g.lineTo(torW * .1, T0 - 18); g.closePath(); g.fill();
    // shoulder straps
    g.beginPath(); g.rect(-torW * .5, T0 - 32, torW * .22, 48); g.fill();
    g.beginPath(); g.rect(torW * .28, T0 - 32, torW * .22, 48); g.fill();
    // vest edge highlight
    g.strokeStyle = '#ff3a2a'; g.lineWidth = 4;
    [-torW * .44, torW * .44].forEach(x => { g.beginPath(); g.moveTo(x, T0 - 18); g.lineTo(x, hip + 10); g.stroke(); });
    g.restore();
  };
  PAPER.youngRescuer = {
    skin: '#d8b888', build: .82, vshape: .75, armS: .9, legH: 480,
    hair: { col: '#141020', style: 'none' },
    face: { iris: '#1e2850', noBlush: true, brow: '#141020' },
    hat2d: 'youngRescuerHair', torso2d: 'youngRescuer',
    layers: [{ type: 'bare', col: '#d8b888', sleeve: 'none' }],
    bottom: { col: '#1a2e70' }, legLow: '#1a2e70', shoes: '#1a1a2a', hands: '#d8b888'
  };
})();
