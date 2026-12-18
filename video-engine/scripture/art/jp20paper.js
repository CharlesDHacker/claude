// JP20 in the paper-doll style: the people of the Tale of the Bamboo Cutter (10th century). Original designs for this channel.
// bambooCutter: a small old man, grey topknot, white chin beard, a straw-brown work kimono with a rope belt, straw sandals
// oldWife: a small old woman, grey bun, an indigo kimono with a cream apron
// moonPrincess: very long glossy black hair, layered court robes (pink under lilac with flowers), a red skirt; serene
// princeA..princeE: five suitors in court caps, each in his own colour (plum, sea green, sky blue, rust, gold)
// emperor: a tall black court cap, a black robe with gold, a white under-robe
// archer: palace guards in red-brown armour with helmets
// moonEnvoy: moon people in shining white robes with pale-blue sashes and silver hair
(function () { const B = PAPER.base, P0 = (o) => Object.assign({}, B, { belt: null, wraps: null }, o);
  PAPER.bambooCutter = P0({ skin: '#e8c09c', build: .92, legH: 400, hair: { col: '#cfcdd2', style: 'bun' }, face: { iris: '#2a1810', beard: '#ecebef', brow: '#cfcdd2', browW: 1.4 },
    layers: [{ type: 'shirt', col: '#e8dcc0', collar: true }, { type: 'coat', col: '#a8834e', open: .2, len: .1, pat: 'checker', pat2: 'rgba(80,50,20,.18)' }], bottom: { col: '#8a6a40' }, sash: '#5a3a1e', shoes: '#c8a870' });
  PAPER.oldWife = P0({ skin: '#ecc8a8', build: .9, legH: 390, hair: { col: '#d8d6dc', style: 'bun' }, face: { iris: '#2a1810', lashes: true },
    layers: [{ type: 'shirt', col: '#f2ecde', collar: true }, { type: 'coat', col: '#3a4a7a', open: .2, len: .08, pat: 'dots', pat2: 'rgba(220,230,255,.3)' }], bottom: { col: '#2a3a5a' }, sash: '#e8dcc0', shoes: '#c8a870' });
  PAPER.moonPrincess = P0({ skin: '#fbeee6', build: .92, headS: 1.04, legH: 440, hair: { col: '#0e0a14', style: 'long', len: 4.6, fringe: .06 }, face: { iris: '#3a2030', lashes: true, lips: '#d8506a' },
    layers: [{ type: 'shirt', col: '#f6c6d8', collar: true }, { type: 'coat', col: '#b89ae0', open: .35, len: .02, pat: 'flowers', pat2: 'rgba(255,240,250,.7)' }], bottom: { col: '#d8303e' }, balloon: 1.15, shoes: '#fbf6ee' });
  [['A', '#6a2a6a'], ['B', '#2a7a6a'], ['C', '#3a7ac8'], ['D', '#a8482a'], ['E', '#c89a2a']].forEach(([k, col], i) => {
    PAPER['prince' + k] = P0({ skin: ['#f0c8a4', '#f6d6bc', '#e8c0a0', '#f0ccaa', '#e8bc98'][i], build: [1.0, .95, 1.08, 1.02, .98][i], legH: 460, hair: { col: '#16121a', style: 'short' }, hat2d: 'eboshi',
      face: { iris: '#2a1810', goatee: i % 2 ? '#16121a' : undefined }, layers: [{ type: 'shirt', col: '#f2ecde', collar: true }, { type: 'coat', col, open: .3, len: .06, pat: ['dots', 'flowers', 'clouds', 'stripes', 'checker'][i], pat2: 'rgba(255,240,220,.3)' }],
      bottom: { col: ['#4a2a4a', '#1e4a40', '#24305a', '#5a2a1a', '#6a4a1a'][i] }, balloon: 1.15, sash: '#f2ecde', shoes: '#16121a' }); });
  PAPER.emperor = P0({ skin: '#f2d2b6', build: 1.08, legH: 470, hair: { col: '#16121a', style: 'short' }, hat2d: 'eboshi', face: { iris: '#2a1810', goatee: '#16121a', brow: '#16121a' },
    layers: [{ type: 'shirt', col: '#fbf8f2', collar: true }, { type: 'coat', col: '#1a1620', open: .3, len: .02, pat: 'clouds', pat2: 'rgba(232,184,74,.55)' }], bottom: { col: '#fbf8f2' }, balloon: 1.2, sash: '#e8b84a', shoes: '#16121a' });
  PAPER.archer = P0({ skin: '#e8b88e', build: 1.05, legH: 460, hair: { col: '#16121a', style: 'short' }, hat2d: 'helmet', face: { iris: '#2a1810', brow: '#16121a' },
    layers: [{ type: 'shirt', col: '#2a2a34', collar: true }, { type: 'coat', col: '#8a3a2a', open: 0, len: .1, pat: 'checker', pat2: 'rgba(232,184,74,.35)' }], bottom: { col: '#2a2a34' }, sash: '#e8b84a', wraps: '#d8d0bc', shoes: '#3a2a22' });
  PAPER.moonEnvoy = P0({ skin: '#f6f0f8', build: .95, legH: 450, hair: { col: '#dcdce8', style: 'long', len: 3.6 }, face: { iris: '#6a8ac8', lashes: true },
    layers: [{ type: 'shirt', col: '#ffffff', collar: true }, { type: 'coat', col: '#eef2ff', open: .3, len: .02, pat: 'clouds', pat2: 'rgba(150,180,255,.45)' }], bottom: { col: '#f6f8ff' }, balloon: 1.2, sash: '#9ab8f0', shoes: '#f6f8ff' });
})();
