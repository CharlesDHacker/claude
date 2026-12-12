// JP18 in the paper-doll style: Mio (host), Watanabe no Tsuna, the woman on the bridge, Ibaraki-doji, the "aunt", a shrine maiden.
// Original designs for this channel (Mio is the channel's own host; the rest are figures from Heian-period folklore).
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  PAPER.mioP = P0({ skin: '#f8e0c8', build: .82, headS: 1.12, legH: 360, hair: { col: '#141016', style: 'short', fringe: .18 }, hat2d: 'odango',
    face: { iris: '#2a1a14', lashes: true, blush: true }, layers: [{ type: 'coat', col: '#d8283a', open: 0, len: .02, pat: 'flowers', pat2: 'rgba(255,240,245,.9)' }],
    bottom: { col: '#d8283a' }, sash: '#2a8a6a', shoes: '#f4efe6' });
  PAPER.tsunaP = P0({ skin: '#e8b88e', build: 1.12, legH: 480, hair: { col: '#16121a', style: 'short', fringe: .2 }, hat2d: 'eboshi', face: { iris: '#2a1810' },
    layers: [{ type: 'shirt', col: '#f2ecde', collar: true }, { type: 'coat', col: '#24305a', open: .35, len: .12, pat: 'checker', pat2: 'rgba(240,236,220,.18)' }],
    bottom: { col: '#4a5468' }, balloon: 1.18, sash: '#f2ecde', wraps: '#e8e0cc', shoes: '#c8a870', sandals: '#8a6a3a', hip: 'sheathed' });
  PAPER.ladyP = P0({ skin: '#fbeee6', build: .9, hair: { col: '#0e0a12', style: 'long', len: 3.6, fringe: .02 }, face: { iris: '#2a1414', lashes: true },
    layers: [{ type: 'shirt', col: '#f4f0f6', collar: true }, { type: 'coat', col: '#7a3a8a', open: .35, len: .04, pat: 'flowers', pat2: 'rgba(230,200,240,.55)' }],
    bottom: { col: '#c8302e' }, shoes: '#c8a870' });
  PAPER.ibarakiP = P0({ skin: '#c4443c', build: 1.5, headS: 1.04, legH: 500, hair: { col: '#e8e4ec', style: 'wild' }, hat2d: 'oniHorns', hornCol: '#f0e6cc', face: { iris: '#ffd23f', scar: true },
    muscles: true, layers: [{ type: 'bare', col: '#c4443c', sleeve: 'none' }, { type: 'vest', col: '#2a1e30', open: .5, sleeve: 'none', pat: 'clouds', pat2: 'rgba(200,170,230,.3)' }],
    bottom: { col: '#d8962e', pat: 'tiger', pat2: 'rgba(30,20,20,.85)' }, sash: '#1a1214', wraps: '#2a1e1e', shoes: '#3a2a22' });
  PAPER.auntP = P0({ skin: '#e8c8aa', build: .92, legH: 400, hair: { col: '#e2ded8', style: 'bun' }, face: { iris: '#2a1810', lashes: true },
    layers: [{ type: 'shirt', col: '#e8dcc8', collar: true }, { type: 'coat', col: '#6a5446', open: .25, len: .1, pat: 'dots', pat2: 'rgba(240,220,190,.3)' }], bottom: { col: '#4a3a32' }, sash: '#8a6a4a', shoes: '#c8a870' });
  PAPER.mikoP = P0({ skin: '#f4d6ba', build: .88, hair: { col: '#141016', style: 'tied' }, face: { iris: '#2a1810', lashes: true },
    layers: [{ type: 'shirt', col: '#fbf8f2', collar: true }], bottom: { col: '#c8302e' }, balloon: 1.15, shoes: '#fbf8f2' });
})();
