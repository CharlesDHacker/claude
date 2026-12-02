// MR01 in the paper-doll style: Ollie the cinema usher (host) and original paper-doll versions of The Maze Runner's people.
// Plain work clothes in earth tones, each person with a distinct silhouette, hair and colour; nobody drawn after an actor.
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: '#3a2a1e', wraps: null, shoes: '#4a3424' }, o);
  // Ollie: a tall, lanky teen usher. Burgundy jacket with gold trim over a white shirt, black trousers, pillbox cap, permanently unimpressed
  PAPER.ollieP = P0({ skin: '#f0c8a4', build: .84, headS: 1.0, legH: 520, hair: { col: '#5a3a22', style: 'swept', fringe: .3 }, hat2d: 'usher', face: { iris: '#3a2416', freckles: true },
    layers: [{ type: 'shirt', col: '#f6f2ea', collar: true }, { type: 'jacket', col: '#a8222a', open: .32, pat: null }], bottom: { col: '#1e1c24' }, belt: '#e8b84a', shoes: '#141218', scarf: null });
  // the Gladers
  PAPER.thomasP = P0({ worn: 0.8, skin: '#eec6a0', build: .98, legH: 480, hair: { col: '#4a2e1c', style: 'swept', fringe: .35 }, face: { iris: '#4a2e18' },
    layers: [{ type: 'shirt', col: '#6a7884', collar: false, cuffRoll: '#56626e' }], bottom: { col: '#7a6a4e' }, shoes: '#4a3424', satchel: '#5a4030' });
  PAPER.teresaP = P0({ worn: 0.45, skin: '#f4d6c0', build: .86, legH: 470, hair: { col: '#2a1a14', style: 'tied' }, face: { iris: '#3a5a7a', lashes: true },
    layers: [{ type: 'shirt', col: '#e8e4dc', sleeve: 'short' }, { type: 'jacket', col: '#3a4a5e', open: .6 }], bottom: { col: '#3a3a40' }, shoes: '#2a2228' });
  PAPER.gallyP = P0({ worn: 1, skin: '#e8bc98', build: 1.32, legH: 470, hair: { col: '#2a2018', style: 'buzz' }, face: { iris: '#3a2a1a', scar: false },
    layers: [{ type: 'shirt', col: '#5a5a36', sleeve: 'short' }, { type: 'vest', col: '#3a3a28', open: .5, sleeve: 'none' }], bottom: { col: '#4a3e30' }, shoes: '#2a2018' });
  PAPER.chuckP = P0({ worn: 0.9, skin: '#f2c8a6', build: .95, headS: 1.08, legH: 340, hair: { col: '#6a3a1e', style: 'curly' }, face: { iris: '#3a2a1a', freckles: true, blush: true },
    layers: [{ type: 'shirt', col: '#d8783a', sleeve: 'short' }], bottom: { col: '#5a4a38' }, shoes: '#3a2a20' });
  PAPER.albyP = P0({ worn: 1, skin: '#6a442e', build: 1.18, legH: 490, hair: { col: '#1a1210', style: 'buzz' }, face: { iris: '#2a1810' },
    layers: [{ type: 'shirt', col: '#7a2e2a', collar: false }], bottom: { col: '#3e3a30' }, shoes: '#2a2018' });
  PAPER.minhoP = P0({ worn: 1, skin: '#eac49c', build: 1.08, legH: 490, hair: { col: '#141016', style: 'spiky' }, face: { iris: '#2a1810' },
    layers: [{ type: 'shirt', col: '#2e6a62', sleeve: 'none' }], bottom: { col: '#2e2e34' }, shoes: '#d8d4cc', satchel: '#1e1e22', wristbands: '#1e1e22' });
  PAPER.benP = P0({ worn: 1, skin: '#f2d0b0', build: .96, legH: 480, hair: { col: '#d8b868', style: 'short' }, face: { iris: '#4a6a3a' },
    layers: [{ type: 'shirt', col: '#a8644a', sleeve: 'short' }], bottom: { col: '#4a4a3e' }, shoes: '#d8d4cc', satchel: '#3a2a22' });
  PAPER.glader1P = P0({ worn: 1, skin: '#d8a880', build: 1.1, legH: 470, hair: { col: '#3a2418', style: 'short' }, face: { iris: '#2a1810', goatee: '#3a2418' }, layers: [{ type: 'shirt', col: '#8a7a5a', cuffRoll: true }], bottom: { col: '#3a3a30' } });
  PAPER.glader2P = P0({ worn: 1, skin: '#8a5a3a', build: .94, legH: 480, hair: { col: '#141010', style: 'afro' }, face: { iris: '#2a1810' }, layers: [{ type: 'shirt', col: '#4a5a3a', sleeve: 'short' }], bottom: { col: '#5a4a3a' } });
  PAPER.glader3P = P0({ worn: 1, skin: '#f2d0b4', build: .9, legH: 470, hair: { col: '#a84a24', style: 'spiky' }, face: { iris: '#3a5a3a', freckles: true }, layers: [{ type: 'shirt', col: '#6a4a5a' }], bottom: { col: '#3a3a42' } });
  PAPER.glader4P = P0({ worn: 1, skin: '#eec09a', build: 1.22, legH: 490, hair: { col: '#2a2220', style: 'short' }, face: { iris: '#2a1810', goatee: '#2a2220' }, layers: [{ type: 'shirt', col: '#3a5a7a', sleeve: 'short' }, { type: 'vest', col: '#5a4a32', open: .6, sleeve: 'none' }], bottom: { col: '#6a5a40' } });
  PAPER.glader5P = P0({ worn: 1, skin: '#e2b48c', build: .88, legH: 460, hair: { col: '#5a3a24', style: 'bob' }, face: { iris: '#3a2a1a' }, layers: [{ type: 'shirt', col: '#9a8a6a', cuffRoll: true }], bottom: { col: '#2e3a3e' }, headband: '#c8a050' });
  PAPER.glader6P = P0({ worn: 1, skin: '#5a3a26', build: 1.28, legH: 480, hair: { col: '#0e0a0a', style: 'buzz' }, face: { iris: '#2a1810' }, layers: [{ type: 'shirt', col: '#5a3e2e', sleeve: 'none' }], bottom: { col: '#3e4a3a' }, wristbands: '#3a2a1e' });
  // the scientist on the recording: auburn bun, white lab coat over a grey shirt
  PAPER.scientistP = P0({ skin: '#f2d6c2', build: .88, legH: 470, hair: { col: '#8a4a2e', style: 'bun' }, face: { iris: '#4a6a7a', lashes: true },
    layers: [{ type: 'shirt', col: '#5a6068', collar: true }, { type: 'coat', col: '#f4f6f8', open: .45, len: .3 }], bottom: { col: '#4a5058' }, belt: null, shoes: '#2a2a2e' });
  // the rescuers: dark tactical jackets and helmets
  PAPER.soldierP = P0({ skin: '#e0b490', build: 1.22, legH: 490, hair: { col: '#2a2420', style: 'buzz' }, hat2d: 'helmet', face: { iris: '#2a1810' },
    layers: [{ type: 'shirt', col: '#2a2e32' }, { type: 'vest', col: '#3a4046', open: 0, sleeve: 'none' }], bottom: { col: '#2a2e32' }, belt: '#1a1c1e', shoes: '#141618' });
})();
