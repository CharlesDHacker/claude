// Realistic weapons for the toon rig, in body units (a 170 cm adult is ~860 units, so ~5 units per cm).
// Each is drawn in the hand's frame, under the gripping hand (THOLD.x.under = true) so the fingers wrap the handle.
// o.holdRot tilts the weapon; o.draw (0..1) draws a bow; o.sheathed puts a blade in its scabbard.
(function () {
  const steel = (g, y0, y1) => { const gr = g.createLinearGradient(-10, 0, 10, 0); gr.addColorStop(0, '#9aa4b4'); gr.addColorStop(.45, '#f4f7fb'); gr.addColorStop(.55, '#d8dee8'); gr.addColorStop(1, '#7a8494'); return gr; };
  // the grip wrap: dark cord in a diamond pattern over white ray skin
  function tsukaWrap(g, x, y0, y1, w) { tsh(g, `M${x - w} ${y0} L${x + w} ${y0} L${x + w} ${y1} L${x - w} ${y1} Z`, '#efe8d8', 3);
    for (let y = y0; y < y1 - 2; y += 18) { tsh(g, `M${x - w} ${y} L${x} ${y + 9} L${x + w} ${y} L${x + w} ${y + 6} L${x} ${y + 15} L${x - w} ${y + 6} Z`, '#1e1a22', 0); }
    tsh(g, `M${x - w} ${y0} L${x + w} ${y0} L${x + w} ${y1} L${x - w} ${y1} Z`, null, 3.4); }
  // ---- katana: curved single-edged blade with a temper line, gold habaki, iron tsuba, diamond-wrapped tsuka, gold kashira
  THOLD.katana = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? -.35);
    if (o.sheathed) { tsh(g, 'M-9 -40 Q-14 -220 4 -400 L16 -398 Q2 -220 9 -40 Z', '#1a1214', 4); tln(g, [-6, -120, 4, -130], 4, '#c8a040'); }
    else { const bl = 'M-8 -36 Q-12 -200 4 -372 L12 -392 Q14 -380 11 -368 Q4 -200 9 -36 Z'; tsh(g, bl, steel(g), 3.4);
      g.save(); g.clip(path(bl)); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 20; i++) { const y = -40 - i * 16.5; g.lineTo(-2 + Math.sin(i * 1.9) * 2.4 + (y < -300 ? (y + 300) * -.04 : 0), y); } g.stroke(); g.restore();
      tln(g, [6, -40, 9, -360], 1.6, 'rgba(60,70,90,.6)'); }
    tsh(g, 'M-10 -30 L10 -30 L9 -42 L-9 -42 Z', '#e0b440', 3);                                     // habaki
    tsh(g, 'M-30 -24 Q-32 -32 -20 -34 L20 -34 Q32 -32 30 -24 Q32 -16 20 -14 L-20 -14 Q-32 -16 -30 -24 Z', '#2a2626', 3.4); tln(g, [-26, -24, 26, -24], 2, '#c8a040');  // tsuba
    tsukaWrap(g, 0, -14, 112, 11); tsh(g, 'M-12 112 L12 112 L10 126 L-10 126 Z', '#c8a040', 3);     // tsuka + kashira
    g.restore(); };
  THOLD.katana.under = true; THOLD.tachi = THOLD.katana;
  // ---- yumi: the asymmetric Japanese longbow (taller than the archer), gripped a third from the bottom; rattan bindings; optional nocked arrow
  THOLD.bow = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? -.06); const d = o.draw ?? 0, up = -740, dn = 370, bend = 70 + d * 60;
    const limb = `M0 ${up} Q${-bend} ${up * .5} -6 0 Q${-bend * .6} ${dn * .5} 0 ${dn} Q${-bend * .6 + 14} ${dn * .5} 6 0 Q${-bend + 14} ${up * .5} 10 ${up} Z`;
    tsh(g, limb, '#2a1a14', 3.6); for (let k = 0; k < 9; k++) { const y = up * .9 + k * (dn - up * .9) / 9; tln(g, [-bend * .55 * (1 - Math.abs(y / up)) - 8, y, -bend * .55 * (1 - Math.abs(y / up)) + 10, y], 3, k % 3 === 0 ? '#c8342a' : '#e8dcc0'); }
    tsh(g, 'M-10 -14 L12 -14 L12 40 L-10 40 Z', '#7a5032', 3);                                     // grip wrap
    const sx = 6 + d * 150; tln(g, [6, up + 6, sx, 0, 6, dn - 6], 1.8, '#f6f0e0');
    if (d > .15 || o.arrow) { tln(g, [sx, 0, -380, -6], 5, '#8a6a3a'); tsh(g, 'M-380 -6 L-408 -2 L-380 4 Z', '#8a92a4', 2.4); [-1, 1].forEach(s => tsh(g, `M${sx - 4} 0 L${sx - 44} ${s * 14} L${sx - 54} ${s * 12} L${sx - 20} 0 Z`, '#f6f0e0', 2)); }
    g.restore(); };
  THOLD.bow.under = true; THOLD.yumi = THOLD.bow;
  // ---- yari: straight double-edged spear head on a long lacquered shaft with metal fittings
  THOLD.spear = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? .06);
    tln(g, [0, 520, 0, -760], 13, '#1c1416'); tln(g, [-3, 500, -3, -740], 3, 'rgba(255,255,255,.18)'); [-760, -730].forEach(y => tsh(g, `M-9 ${y} L9 ${y} L9 ${y + 18} L-9 ${y + 18} Z`, '#c8a040', 2.4)); tsh(g, 'M-8 510 L8 510 L6 540 L-6 540 Z', '#7a7a84', 2.4);
    const hd = 'M-11 -764 Q-15 -840 0 -930 Q15 -840 11 -764 Z'; tsh(g, hd, steel(g), 3); tln(g, [0, -770, 0, -916], 2, 'rgba(70,80,100,.7)');
    if (o.tassel) { const sw = Math.sin(t * 4) * 8; tsh(g, `M-6 -760 Q${-30 + sw} -700 ${-24 + sw} -650 L${4 + sw} -660 Q0 -710 6 -760 Z`, '#c8342a', 3); } g.restore(); };
  THOLD.spear.under = true; THOLD.yari = THOLD.spear;
  // ---- naginata: curved blade on a long shaft
  THOLD.naginata = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? .1); tln(g, [0, 380, 0, -660], 13, '#3a1e1a'); for (let y = 300; y > -620; y -= 120) tln(g, [-7, y, 7, y], 3, '#c8a040');
    tsh(g, 'M-14 -656 Q-18 -662 14 -662 L14 -644 L-14 -644 Z', '#2a2626', 3); const bl = 'M-8 -664 Q-14 -780 18 -900 Q24 -880 20 -840 Q14 -760 9 -664 Z'; tsh(g, bl, steel(g), 3.2); tln(g, [2, -680, 12, -870], 2.4, '#ffffff'); g.restore(); };
  THOLD.naginata.under = true;
  // ---- Mongol composite recurve bow: short, horn belly, birch-bark wrap, angled ear tips (siyahs)
  THOLD.mongolBow = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? -.04); const d = o.draw ?? 0, L = 300, bend = 60 + d * 50;
    const limb = (s) => `M0 0 Q${-bend} ${s * L * .5} ${-20} ${s * L} L${18} ${s * (L + 70)} L${10} ${s * (L + 76)} L${-30} ${s * L + s * 4} Q${-bend - 14} ${s * L * .5} -12 0 Z`;
    [-1, 1].forEach(s => { tsh(g, limb(s), '#c8944a', 3.4); tln(g, [-bend * .5, s * L * .3, -bend * .5 - 4, s * L * .7], 5, '#6a3e22'); }); tsh(g, 'M-16 -26 L8 -26 L8 26 L-16 26 Z', '#3a2418', 3);
    const sx = 10 + d * 120; tln(g, [14, -(L + 72), sx, 0, 14, L + 72], 1.8, '#f2ead8'); if (d > .15) tln(g, [sx, 0, -300, -4], 4, '#8a6a3a'); g.restore(); };
  THOLD.mongolBow.under = true;
  // ---- Mongol saber: curved single edge, crossguard, leather grip, pommel
  THOLD.saber = (g, h, o, t) => { g.save(); g.translate(h[0], h[1]); g.rotate(o.holdRot ?? -.3); const bl = 'M-9 -30 Q-6 -200 34 -360 L40 -352 Q12 -200 9 -30 Z'; tsh(g, bl, steel(g), 3.2); tln(g, [4, -40, 30, -330], 2, '#ffffff');
    tsh(g, 'M-34 -32 L34 -32 L30 -20 L-30 -20 Z', '#c8a040', 3); tsh(g, 'M-9 -20 L9 -20 L8 70 L-8 70 Z', '#4a2e1c', 3); for (let y = -10; y < 66; y += 14) tln(g, [-8, y, 8, y + 6], 2, '#2a1a10'); tell(g, 0, 80, 12, 12, '#c8a040', 3); g.restore(); };
  THOLD.saber.under = true;
  // ---- a quiver of arrows worn on the back/right hip (call from a character's L.behind)
  window.quiverT = function (g, L, G, o, t) { g.save(); g.translate(G.sw * .9, G.waist - 40); g.rotate(-.35); tsh(g, 'M-26 -20 L26 -20 L22 180 L-22 180 Z', L.quiverCol || '#3a2418', 4); tln(g, [-24, 10, 24, 10], 4, '#c8a040'); tln(g, [-22, 140, 22, 140], 4, '#c8a040');
    for (let i = 0; i < 5; i++) { const x = -16 + i * 8; tln(g, [x, -20, x - 4, -150], 3.4, '#8a6a3a'); tsh(g, `M${x - 4} -150 L${x - 16} -186 L${x - 4} -178 L${x + 8} -186 Z`, i % 2 ? '#f6f0e0' : '#2a2226', 2); } g.restore(); };
})();
