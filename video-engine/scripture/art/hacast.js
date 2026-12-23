// MR03 (Home Alone): the family, the two burglars, the old neighbour, the polka-band leader and a cop, as original paper dolls,
// plus the lobby poster. No actor likenesses or film costume designs: colours, hair and builds are this series' own.
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  // the youngest: messy brown hair, green knit sweater, red sneakers
  PAPER.kevinP = P0({ worn: 0, skin: '#f6dcc4', build: .78, headS: 1.14, legH: 300, shoes: '#c8423a', hair: { col: '#7a4a28', style: 'swept', fringe: .55 }, face: { iris: '#4a6a8a', freckles: true, blush: true },
    layers: [{ type: 'shirt', col: '#2f7a52', sleeve: 'long', cuffRoll: '#25603f' }], bottom: { col: '#3a4a6e' } });
  PAPER.kevinPJ = Object.assign({}, PAPER.kevinP, { shoes: '#f0dcc4', layers: [{ type: 'shirt', col: '#8ab4dc', sleeve: 'long' }], bottom: { col: '#8ab4dc' } });
  PAPER.kevinCoat = Object.assign({}, PAPER.kevinP, { layers: [{ type: 'shirt', col: '#2f7a52', sleeve: 'long' }, { type: 'coat', col: '#3a5a9a', open: .2 }] });
  // big brother: tall, ginger buzz cut, maroon hoodie
  PAPER.buzzP = P0({ worn: 0, skin: '#f2cca8', build: 1.12, legH: 480, shoes: '#2a2a2e', hair: { col: '#c0642a', style: 'buzz' }, face: { iris: '#3a5a3a', freckles: true },
    layers: [{ type: 'shirt', col: '#7a2a34', sleeve: 'long' }], bottom: { col: '#4a4a52' } });
  // mom and dad
  PAPER.kateP = P0({ worn: 0, skin: '#f2d2b8', build: .9, legH: 470, shoes: '#3a2a22', hair: { col: '#3a2418', style: 'long', len: 1.0 }, face: { iris: '#4a3a2a', lashes: true },
    layers: [{ type: 'shirt', col: '#ece0cc', sleeve: 'long' }, { type: 'coat', col: '#8a2a36', open: .55 }], bottom: { col: '#2e2e3a' } });
  PAPER.peterP = P0({ worn: 0, skin: '#ecc6a4', build: 1.06, legH: 500, shoes: '#2a1e18', hair: { col: '#4a3626', style: 'short' }, face: { iris: '#3a2a1a' },
    layers: [{ type: 'shirt', col: '#c8d4e4', sleeve: 'long' }, { type: 'jacket', col: '#5a4a3a', open: .6 }], bottom: { col: '#3a3a44' } });
  // relatives (for the crowded house and the airport rush)
  PAPER.auntP = P0({ worn: 0, skin: '#e8c0a0', build: .92, legH: 460, shoes: '#4a2a2a', hair: { col: '#b88a4a', style: 'bun' }, face: { iris: '#3a4a2a', lashes: true },
    layers: [{ type: 'shirt', col: '#6a8a5a', sleeve: 'long' }], bottom: { col: '#4a3a4a' } });
  PAPER.uncleP = P0({ worn: 0, skin: '#e2b896', build: 1.2, legH: 480, shoes: '#2a2a2a', hair: { col: '#8a8078', style: 'buzz' }, face: { iris: '#3a3a3a', beard: '#6a5a4a' },
    layers: [{ type: 'shirt', col: '#d8c098', sleeve: 'long' }, { type: 'vest', col: '#5a3a2a', open: .5, sleeve: 'none' }], bottom: { col: '#3a3a30' } });
  PAPER.cousinP = P0({ worn: 0, skin: '#f4d6be', build: .8, headS: 1.1, legH: 330, shoes: '#3a6a9a', hair: { col: '#d8a860', style: 'tied' }, face: { iris: '#4a6a8a', lashes: true, freckles: true },
    layers: [{ type: 'shirt', col: '#c86a9a', sleeve: 'long' }], bottom: { col: '#4a4a6a' } });
  PAPER.cousin2P = P0({ worn: 0, skin: '#f0d0b4', build: .82, headS: 1.08, legH: 350, shoes: '#2a2a2a', hair: { col: '#2a1e18', style: 'curly' }, face: { iris: '#3a2a1a', blush: true },
    layers: [{ type: 'shirt', col: '#e8b440', sleeve: 'short' }], bottom: { col: '#3a3e4a' } });
  // the neighbour's kid who gets counted by mistake: red beanie, puffy blue coat
  PAPER.neighborP = P0({ worn: 0, skin: '#f2d0b0', build: .8, headS: 1.12, legH: 300, shoes: '#2a2a2a', hat2d: 'beanie', hatCol: '#c83a3a', hair: { col: '#3a2a1e', style: 'short' }, face: { iris: '#3a2a1a', blush: true },
    layers: [{ type: 'shirt', col: '#e8e0d0', sleeve: 'long' }, { type: 'coat', col: '#2a6ab8', open: .1 }], bottom: { col: '#3a3a4a' } });
  // the burglars: Harry short and stocky in a knit cap and goatee; Marv tall and lanky, short messy hair, scruffy beard, patchy jacket (both clearly grown men: no blush)
  PAPER.harryP = P0({ worn: .3, skin: '#e2b48e', build: 1.22, headS: 1.02, legH: 400, shoes: '#1a1a1e', hat2d: 'beanie', hatCol: '#1e1e24', hair: { col: '#2a2018', style: 'short' }, face: { iris: '#2a1e14', goatee: '#3a2e24', mask: '#16161a', noBlush: true },
    hands: '#232328', layers: [{ type: 'shirt', col: '#1e1e24', sleeve: 'long', pat: 'stripes', pat2: '#e8e4dc' }], bottom: { col: '#1e1e24' } });
  PAPER.marvP = P0({ worn: .4, skin: '#ecc4a0', build: .86, headS: .96, legH: 560, shoes: '#1a1a1e', hat2d: 'beanie', hatCol: '#5a2a2a', hair: { col: '#5a3a20', style: 'wild' }, face: { iris: '#3a4a5a', beard: '#6a4a2c', mask: '#16161a', noBlush: true },
    hands: '#232328', layers: [{ type: 'shirt', col: '#e8e4dc', sleeve: 'long', pat: 'stripes', pat2: '#1e1e24' }, { type: 'vest', col: '#26262c', open: .7, sleeve: 'none' }], bottom: { col: '#26262c' } });
  PAPER.marvBare = Object.assign({}, PAPER.marvP, { shoes: '#ecc4a0' });   // lost his shoes in the tar: bare feet
  // the old neighbour: white beard, long dark coat (he carries the snow shovel)
  PAPER.marleyP = P0({ worn: .2, skin: '#e8c4a4', build: 1.04, legH: 500, shoes: '#1e1a18', hair: { col: '#e8e6e0', style: 'short' }, face: { iris: '#4a4a4a', beard: '#f2f0ea' },
    layers: [{ type: 'shirt', col: '#4a4a54', sleeve: 'long' }, { type: 'coat', col: '#2a2a30', open: .3 }], bottom: { col: '#2e2e34' } });
  PAPER.sonP = P0({ worn: 0, skin: '#ecc8a8', build: 1.0, legH: 490, shoes: '#2a2a2a', hair: { col: '#1e1a16', style: 'spiky' }, face: { iris: '#4a4a4a' },
    layers: [{ type: 'shirt', col: '#c8c0b0', sleeve: 'long' }, { type: 'coat', col: '#4a5a6a', open: .5 }], bottom: { col: '#3a3a40' } });
  PAPER.granddaughterP = P0({ worn: 0, skin: '#f6dcc8', build: .74, headS: 1.16, legH: 260, shoes: '#c83a5a', hair: { col: '#c89a5a', style: 'twintail' }, face: { iris: '#4a6a8a', blush: true },
    layers: [{ type: 'shirt', col: '#e85a6a', sleeve: 'long' }, { type: 'coat', col: '#f0e8dc', open: .2 }], bottom: { col: '#5a4a6a' } });
  // the polka-band leader: big, cheerful, mustard band jacket
  PAPER.gusP = P0({ worn: 0, skin: '#ecc0a0', build: 1.5, belly: .7, legH: 460, shoes: '#2a1e18', hair: { col: '#3a2a1e', style: 'afro' }, face: { iris: '#3a2a1a', beard: null },
    layers: [{ type: 'shirt', col: '#f0e8dc', sleeve: 'long' }, { type: 'jacket', col: '#d8a83a', open: .5 }], bottom: { col: '#3a3230' } });
  PAPER.bandP = P0({ worn: 0, skin: '#e8c4a4', build: 1.05, legH: 470, shoes: '#2a2a2a', hair: { col: '#9a9088', style: 'buzz' }, face: { iris: '#3a3a3a', goatee: '#8a7a6a' },
    layers: [{ type: 'shirt', col: '#f0e8dc', sleeve: 'long' }, { type: 'vest', col: '#d8a83a', open: .5, sleeve: 'none' }], bottom: { col: '#3a3230' } });
  PAPER.copP = P0({ worn: 0, skin: '#d8a882', build: 1.1, legH: 490, shoes: '#111111', hat2d: 'copCap', hatCol: '#1e2a4a', hair: { col: '#2a1e18', style: 'short' }, face: { iris: '#2a1e14' },
    layers: [{ type: 'shirt', col: '#3a4a7a', sleeve: 'long' }, { type: 'jacket', col: '#1e2a4a', open: .3 }], bottom: { col: '#1e2a4a' } });
  PAPER.agentP = P0({ worn: 0, skin: '#f0d0b8', build: .9, legH: 470, shoes: '#2a2a3a', hair: { col: '#1e1a18', style: 'bob' }, face: { iris: '#3a3a4a', lashes: true },
    layers: [{ type: 'shirt', col: '#f4f4f0', sleeve: 'long' }, { type: 'jacket', col: '#2a3a6a', open: .7 }], bottom: { col: '#2a3a6a' } });
})();

// ---------- the 'home' poster: a snowy house at night, one lit upstairs window, two shadows creeping up the path ----------
(function () { const base = window.posterArt;
  window.posterArt = function (g, w, h, kind) { if (kind !== 'home') return base(g, w, h, kind);
    g.save(); g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#0a1430'], [.6, '#1e2c58'], [1, '#2a3a6a']]); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc((i * 97) % w, (i * 53) % (h * .9), 2 + (i % 3), 0, 7); g.fill(); }
    // the house: brick front, white trim, pitched roof with snow, a wreath on the door
    const hx = w * .5, hy = h * .66; g.fillStyle = '#6a2a22'; g.fillRect(hx - w * .3, hy - h * .2, w * .6, h * .2); g.fillStyle = '#e8eef4'; g.beginPath(); g.moveTo(hx - w * .36, hy - h * .19); g.lineTo(hx, hy - h * .36); g.lineTo(hx + w * .36, hy - h * .19); g.closePath(); g.fill();
    g.fillStyle = '#3a1a1a'; g.beginPath(); g.moveTo(hx - w * .32, hy - h * .2); g.lineTo(hx, hy - h * .33); g.lineTo(hx + w * .32, hy - h * .2); g.closePath(); g.fill();
    [[-.2, -.15], [.2, -.15], [-.2, -.07], [.2, -.07]].forEach(([dx, dy], i) => { g.fillStyle = i === 0 ? '#ffd870' : '#1a1418'; g.fillRect(hx + w * dx - w * .05, hy + h * dy - h * .025, w * .1, h * .045); });
    glow(g, hx - w * .2, hy - h * .15, w * .2, 'rgba(255,210,110,1)', .6); g.fillStyle = '#2a1410'; g.fillRect(hx - w * .045, hy - h * .08, w * .09, h * .08); g.strokeStyle = '#2a8a4a'; g.lineWidth = 8; g.beginPath(); g.arc(hx, hy - h * .055, w * .025, 0, 7); g.stroke();
    for (let i = 0; i < 16; i++) { g.fillStyle = ['#ff4a4a', '#4aff6a', '#ffd84a', '#4ab8ff'][i % 4]; g.beginPath(); g.arc(hx - w * .3 + i * w * .04, hy - h * .2 + Math.sin(i) * 4, 5, 0, 7); g.fill(); }
    g.fillStyle = '#f2f6fa'; g.fillRect(0, hy, w, h - hy); g.fillStyle = '#d8e2ec'; g.beginPath(); g.moveTo(hx - w * .04, hy); g.lineTo(hx + w * .04, hy); g.lineTo(hx + w * .14, h); g.lineTo(hx - w * .14, h); g.closePath(); g.fill();
    // two shadows on the path: one short, one tall
    g.fillStyle = '#0a0c14'; [[-.07, .2, .085], [.06, .26, .11]].forEach(([dx, s, hh]) => { const x = hx + w * dx, y = h * .9; g.beginPath(); g.ellipse(x, y - h * hh, w * .028, w * .03, 0, 0, 7); g.fill(); g.fillRect(x - w * .035, y - h * hh + w * .02, w * .07, h * hh * .7); g.fillRect(x - w * .03, y - h * hh * .3, w * .022, h * hh * .3); g.fillRect(x + w * .008, y - h * hh * .3, w * .022, h * hh * .3); });
    g.fillStyle = '#fff4dc'; g.textAlign = 'center'; g.font = `900 ${w * .15}px Inter, sans-serif`; g.fillText('HOME', w / 2, h * .17); g.fillText('ALONE', w / 2, h * .17 + w * .16);
    g.fillStyle = '#ffd870'; g.font = `700 ${w * .042}px Inter, sans-serif`; g.fillText('ONE KID. ONE HOUSE. A LOT OF TRAPS.', w / 2, h * .975);
    g.restore(); };
})();
