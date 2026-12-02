// One Piece recap cast in the paper-doll base style (fan-made stand-ins). Hats and weapons are 3D props added by the engine.
Object.assign(PAPER, {
  luffy: { skin: '#f4dcc4', hair: { col: '#1a141c', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' }, top: { col: '#d8302a', sleeve: 'none', v: '#f4dcc4', chest: false }, sash: '#f2c84a', knot: true, bottom: { col: '#2a5ab8' }, legLow: '#f4dcc4', cuffs: '#f2ecde', shoes: '#c8a868', hat: 'strawHat' },
  zoro: { skin: '#ecc8a4', hair: { col: '#3aa84a', style: 'buzz', jag: 10 }, face: { iris: '#1a1410', scar: 'eye' }, top: { col: '#f2f2ee', collar: '#e2e2dc' }, sash: '#2a7a3a', bottom: { col: '#1e1e26' }, shoes: '#1a1416', earrings: '#e8c050' },
  nami: { skin: '#f6dcc6', hair: { col: '#f08a2a', style: 'long', len: 1.7, fringe: .3 }, face: { iris: '#7a4a1a', lashes: true, blush: true }, top: { col: '#3a6ad8', v: '#f6dcc6' }, bottom: { col: '#2a3a7a' }, shoes: '#c8a868', build: .9 },
  sanji: { skin: '#f6dcc6', hair: { col: '#f2d24a', style: 'swept' }, face: { iris: '#2a3a6a', eyes: 'dot' }, top: { col: '#1e1e28', inner: '#3a6ad8', tie: '#1a1416' }, bottom: { col: '#1e1e28' }, shoes: '#1a1416' },
  ace: { skin: '#f0d0b0', hair: { col: '#1a141c', style: 'wild', fringe: .3 }, face: { iris: '#2a1a14', freckles: true }, top: { col: '#f0d0b0', sleeve: 'none', chest: true }, belt: '#3a2a1a', bottom: { col: '#2a2a2a' }, legLow: '#2a2018', shoes: '#2a2018', hat: 'cowboyHat' },
});
// calibration only: a stand-in matching the reference video's demon-slayer boy, to compare shapes side by side
PAPER.calib = { skin: '#f2e2cc', hair: { col: '#7a2a22', style: 'spiky' }, face: { iris: '#a8201a' }, top: { col: '#1e6a4a', pat: 'checker', pat2: '#14141a', inner: '#1a1a26' }, coat: true, bottom: { col: '#1a1a26' }, wraps: '#ececec', shoes: '#d8d4cc', earrings: '#f2f2f2' };
// the base design: the reference creator's body with plain layered clothes, to build every character from
PAPER.base = { skin: '#f2e6d6', hair: { col: '#1c1820', style: 'spiky' }, face: { iris: '#3a2a22' }, layers: [{ type: 'shirt', col: '#eceae4' }, { type: 'jacket', col: '#2a3048', open: .16 }], belt: '#e8e4dc', bottom: { col: '#22222e' }, wraps: '#ececea', shoes: '#d8d4cc' };
PAPER.baseCoat = Object.assign({}, PAPER.base, { hair: { col: '#e8e4ec', style: 'wild' }, layers: [{ type: 'shirt', col: '#eceae4' }, { type: 'jacket', col: '#22222e' }, { type: 'coat', col: '#5a7aa8', pat: 'clouds', pat2: '#eef2f8', open: .3, len: .45 }] });
PAPER.baseHaori = Object.assign({}, PAPER.base, { hair: { col: '#6a2a22', style: 'spiky' }, face: { iris: '#a8201a' }, layers: [{ type: 'jacket', col: '#1e1e2a' }, { type: 'coat', col: '#1e6a4a', pat: 'checker', pat2: '#14141a', open: .3, len: .3 }] });
// ---------- One Piece cast, one outfit per arc (key: name@arc) ----------
// Luffy, Whole Cake Island: open red cardigan (short rolled sleeves, buttons on both edges) over the bare chest and X scar, yellow sash with hanging ends,
// blue shorts with fluffy white rolled cuffs, straw sandals, straw hat, the stitched scar under his left eye
PAPER['luffy@wci'] = { build: .7, thighW: 62, shinW: 17, armS: .86, skin: '#f2cfa8', hair: { col: '#16121a', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' }, hatCord: '#e8dcc0',
  layers: [{ type: 'bare', col: '#f2cfa8', scarX: true, sleeve: 'none' }, { type: 'coat', col: '#e8e2d6', open: .36, len: .93, sleeve: 'long', puff: true, cuffCol: '#e8e2d6', band: '#8a1e2a', buttons: true, buttonCol: '#e8c050' }],
  sash: '#f2cc48', sashTail: true, bottom: { col: '#9a2026' }, legLow: '#f2cfa8', cuffs: '#ece6dc', cuffAt: .5, shoes: '#c89a58', sandals: '#5a3a24', hat: 'strawHat', hatBack: true };
// Luffy, Wano (Luffytaro): dark blue kimono with a pale pattern, worn over a white undershirt, sash, straw hat
PAPER['luffy@wano'] = { build: .7, thighW: 62, shinW: 17, armS: .86, skin: '#f4d8bc', hair: { col: '#16121a', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' },
  layers: [{ type: 'shirt', col: '#f2ece0', collar: false }, { type: 'jacket', col: '#243c78', pat: 'dots', pat2: 'rgba(220,230,255,.5)', open: .14, sleeve: 'short', cuffRoll: '#1a2c5a' }], sash: '#e8c040', knot: true, bottom: { col: '#243c78' }, legLow: '#f4d8bc', shoes: '#c89a58', sandals: '#8a5a2a', hat: 'strawHat' };
PAPER.luffyTS = PAPER['luffy@wci'];
// Katakuri: maroon spiky hair, a big cream fur scarf over the mouth, a black studded leather jacket with shoulder spikes, scars on the chest,
// tattoos on both arms, studded wristbands, belt with a buckle, dark trousers into boots
PAPER.katakuri = { skin: '#e2be98', build: 1.08, vshape: 1, muscles: true, armS: 1.25, legS: 1.1, headS: .88, hair: { col: '#a8203a', style: 'flame' }, face: { iris: '#8a1028', eyes: 'almond', brow: '#5a1020' }, scarf: '#f2e6d2',
  layers: [{ type: 'bare', col: '#e2be98', sleeve: 'none', scars: false }, { type: 'jacket', col: '#1e161c', open: .5, sleeve: 'none', collar: false, spikes: true }], tattoo: 'rgba(40,14,24,.9)',
  belt: '#2a1e18', bottom: { col: '#2e2230' }, legLow: '#16100e', shoes: '#120e0c', hands: '#e2be98' };
PAPER['katakuri@wci'] = PAPER.katakuri;
// Flampe: pink hair in buns, a frilly pink outfit
PAPER.flampe = { skin: '#f6dcc8', headS: 1.05, legH: 330, hair: { col: '#f07aa8', style: 'bun', fringe: .25 }, face: { iris: '#5a2a6a', lashes: true, blush: true }, layers: [{ type: 'shirt', col: '#fbe0ec' }, { type: 'jacket', col: '#e84a8a', open: .2, pat: 'dots', pat2: 'rgba(255,255,255,.5)' }], bottom: { col: '#e84a8a' }, shoes: '#2a1a24', build: .85 };
// the classic post-timeskip outfit (as in the creator's reference): red short-sleeved shirt open over the X scar, yellow buttons, yellow sash, blue shorts with fur cuffs
PAPER['luffy@ts'] = Object.assign({}, PAPER['luffy@wci'], { layers: [{ type: 'bare', col: '#f2cfa8', scarX: true, sleeve: 'none' }, { type: 'coat', col: '#d22a24', open: .28, len: .93, sleeve: 'short', cuffRoll: '#b8221e', band: '#b8221e', buttons: true, buttonCol: '#e8c050' }],
  sashTail: false, knot: true, bottom: { col: '#2a5ab8' }, hatBack: false });

// ---- Whole Cake wedding cast (lead-up): Sanji in his wedding black suit, Pudding in her wedding dress, Big Mom
PAPER['sanji@wci'] = { skin: '#f6e2cc', build: .82, legH: 510, hair: { col: '#f2d04a', style: 'sanji' }, face: { iris: '#2a4a8a', curlyBrow: true, goatee: '#c8a030', cig: true },
  layers: [{ type: 'bare', col: '#f6e2cc', sleeve: 'none' }, { type: 'coat', col: '#f4f8fc', open: .2, len: 1.12, sleeve: 'long', puff: 'small', cuffCol: '#f4f8fc', ruffle: '#f4f8fc', buttons: true, buttonCol: '#d8dce4', band: '#e4ecf4' }],
  cape: { col: '#d8282c', len: .35, collar: true }, rope: '#e8b830', wristbands: '#e8b830', bottom: { col: '#18181e' }, shoes: '#141418' };
PAPER.sanji = PAPER['sanji@wci'];
PAPER['pudding@wci'] = { skin: '#f8e2d0', build: .74, legH: 430, hair: { col: '#d8a060', style: 'twintail', len: 2.3, tie: '#f2a6c0' }, face: { iris: '#a8282a', lashes: true },
  layers: [{ type: 'coat', col: '#e6d8f4', open: 0, len: 1.06, sleeve: 'long', puff: 'small', cuffCol: '#e6d8f4', frill: '#f6a8c8', bow: '#fbf8f8', placket: '#f6a8c8', ruffle: '#e6d8f4' }],
  bottom: { col: '#d8c8ee' }, thighW: 70, shinW: 15, cuffAt: .8, balloon: 1.45, legLow: '#f8e2d0', shoes: '#9a4a2a', sandals: '#7a3a20' };
PAPER.pudding = PAPER['pudding@wci']; PAPER['pudding@wedding'] = PAPER['pudding@wci'];
PAPER.bigmom = { skin: '#f2c8a8', build: 2.1, headS: 1.6, legH: 380, hair: { col: '#f07ab0', style: 'flare' }, hat2d: 'bigmom', face: { iris: '#3a1a3a', nose: 'long', lips: '#c41e3a', skinC: '#f2c8a8' },
  layers: [{ type: 'coat', col: '#f48ab4', open: 0, len: .04, pat: 'bigdots', pat2: '#e0384e', neckTrim: '#f2c63a', ruffle: '#fbf6f2', sleeve: 'none' }],
  cape: { col: '#f8f6f2', lining: '#f2d24a', len: .02 }, bottom: { col: '#f48ab4' }, shoes: '#3a1424', wristbands: '#f2c63a' };
PAPER.sibA = Object.assign({}, PAPER.base, { hair: { col: '#3a6ad8', style: 'spiky' }, layers: [{ type: 'shirt', col: '#f4f0e8' }, { type: 'coat', col: '#5a2a8a', open: .3, len: .45 }] });
PAPER.sibB = Object.assign({}, PAPER.base, { hair: { col: '#e8a020', style: 'wild' }, layers: [{ type: 'shirt', col: '#2a2430' }, { type: 'jacket', col: '#c8302a', open: .2 }] });
PAPER.sibC = Object.assign({}, PAPER.base, { hair: { col: '#f2f2f2', style: 'long', len: 1.6 }, face: { iris: '#3a2a6a', lashes: true }, layers: [{ type: 'shirt', col: '#fbe6f2' }, { type: 'coat', col: '#3a9a8a', open: 0, len: .1 }], bottom: { col: '#3a9a8a' } });

// ---- wedding guests (Totland citizens): varied hair and party clothes
const GB = PAPER.base;
PAPER.guest1 = Object.assign({}, GB, { hair: { col: '#6a3a1a', style: 'long', len: 1.5 }, face: { iris: '#3a2a22', lashes: true }, layers: [{ type: 'shirt', col: '#fbeef4' }, { type: 'coat', col: '#7ac8e8', open: 0, len: .15 }], bottom: { col: '#7ac8e8' } });
PAPER.guest2 = Object.assign({}, GB, { hair: { col: '#2a2a2a', style: 'short' }, layers: [{ type: 'shirt', col: '#ffffff' }, { type: 'jacket', col: '#3a2a5a', open: .2 }], bottom: { col: '#3a2a5a' } });
PAPER.guest3 = Object.assign({}, GB, { hair: { col: '#f2d24a', style: 'bun' }, face: { iris: '#2a5a3a', lashes: true, blush: true }, layers: [{ type: 'coat', col: '#f6a8c8', open: 0, len: .1, pat: 'dots', pat2: 'rgba(255,255,255,.7)' }], bottom: { col: '#f6a8c8' } });
PAPER.guest4 = Object.assign({}, GB, { hair: { col: '#c8c8d0', style: 'buzz' }, build: 1.25, layers: [{ type: 'shirt', col: '#f4f0e8' }, { type: 'jacket', col: '#6a8a3a', open: .2 }], bottom: { col: '#2a2a2a' } });
PAPER.guest5 = Object.assign({}, GB, { hair: { col: '#8a2a5a', style: 'swept' }, layers: [{ type: 'shirt', col: '#fff4d8' }, { type: 'jacket', col: '#e8a020', open: .2 }], bottom: { col: '#4a3a2a' } });
PAPER.guest6 = Object.assign({}, GB, { hair: { col: '#3a6ad8', style: 'long', len: 1.3 }, face: { iris: '#2a3a6a', lashes: true }, layers: [{ type: 'coat', col: '#c8a8f0', open: 0, len: .1 }], bottom: { col: '#c8a8f0' } });

// ---- Dressrosa cast (OP02 God Usopp). First pass from descriptions; refine from references.
PAPER['usopp@dr'] = { skin: '#a8724c', build: .95, legH: 470, hair: { col: '#16121a', style: 'afro' }, hat2d: 'usoppHelm', face: { iris: '#2a1a12', nose: 'usopp', skinC: '#a8724c', brow: '#16121a', goatee: '#16121a' },
  layers: [{ type: 'bare', col: '#a8724c', muscles: true, sleeve: 'none' }, { type: 'coat', col: '#e8642a', open: .42, len: 1.1, sleeve: 'long', band: '#fbf6ee', pat: null }],
  studSash: '#6a4426', bandolier: '#e8dcc0', satchel: '#d8642a', bottom: { col: '#e8cc6a' }, thighW: 72, shinW: 22, cuffAt: .78, balloon: 1.5, legLow: '#8a7a3a', shoes: '#7a6a2e' };
PAPER.usopp = PAPER['usopp@dr'];
PAPER.sugar = { skin: '#f6dcc8', build: .68, headS: 1.12, legH: 300, hair: { col: '#4ac8b8', style: 'bob', fringe: .3 }, hat2d: 'sugarHood', face: { iris: '#1a2a6a', lashes: true, monocle: true },
  layers: [{ type: 'coat', col: '#efeae2', open: 0, len: .1, pat: 'dots', pat2: '#4ab8b0' }], cape: { col: '#c8283a', len: .25 }, necklace: '#f6a6c4', bottom: { col: '#fbf8f4' }, shoes: '#8a2a2a', sandals: '#6a1a1a' };
PAPER.tontatta = { skin: '#f2d6b8', build: .9, headS: 1.25, legH: 280, hair: { col: '#3a5ad8', style: 'spiky' }, face: { iris: '#2a1a12', blush: true }, tail: '#a87a4a',
  layers: [{ type: 'shirt', col: '#f2e8d8' }, { type: 'jacket', col: '#3a8a4a', open: .3 }], bottom: { col: '#6a4a2a' }, shoes: '#4a2e1e' };
PAPER.tontatta2 = Object.assign({}, PAPER.tontatta, { hair: { col: '#e87a2a', style: 'wild' }, tail: '#c89a62', layers: [{ type: 'shirt', col: '#fbeef0' }, { type: 'jacket', col: '#c83a4a', open: .3 }] });
PAPER.tontatta3 = Object.assign({}, PAPER.tontatta, { hair: { col: '#f2d24a', style: 'bun' }, face: { iris: '#2a1a12', blush: true, lashes: true }, tail: '#8a6a4a', layers: [{ type: 'coat', col: '#7a5ac8', open: 0, len: .1 }] });
PAPER.toysoldier = { skin: '#f4e0c8', build: .9, legH: 430, hair: { col: '#2a2a2a', style: 'buzz' }, hat2d: 'shako', hatCol: '#1a1a2a', face: { iris: '#1a1a1a', blush: true },
  layers: [{ type: 'jacket', col: '#c8282c', open: 0, buttons: true, buttonCol: '#e8c058' }], belt: '#f4f0e8', bottom: { col: '#2a3a7a' }, shoes: '#141414' };
PAPER.doflamingo = { skin: '#f0cca8', build: 1.05, legH: 560, hair: { col: '#e8d860', style: 'buzz' }, face: { iris: '#1a1a1a', shades: '#d8283a' }, feathers: '#f6a8c0',
  layers: [{ type: 'bare', col: '#f0cca8', muscles: true, sleeve: 'none' }, { type: 'coat', col: '#eef0ee', open: .55, len: 1.08, sleeve: 'long', buttons: true, buttonCol: '#1a1a1a', band: '#e2e6e2' }],
  belt: '#e8902a', bottom: { col: '#a82a5a', pat: 'tiger' }, thighW: 58, shinW: 18, cuffAt: .82, legLow: '#f0cca8', shoes: '#1a1424' };
PAPER.law = { skin: '#d8b088', build: .9, legH: 560, hair: { col: '#16121a', style: 'short' }, hat2d: 'lawHat', face: { iris: '#3a3020', goatee: '#16121a', earrings: '#e8c058' }, heartTattoo: true,
  layers: [{ type: 'bare', col: '#d8b088', muscles: true, sleeve: 'none' }, { type: 'coat', col: '#4a3226', open: .5, len: .12, sleeve: 'long', band: '#3a261c' }], bottom: { col: '#8aa8d0', pat: 'spots' }, shoes: '#16141a' };
PAPER['luffy@dr'] = { build: .7, thighW: 62, shinW: 17, armS: .86, skin: '#f2cfa8', hair: { col: '#16121a', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' },
  layers: [{ type: 'bare', col: '#f2cfa8', scarX: true, sleeve: 'none' }, { type: 'coat', col: '#1c2040', open: .4, len: 1.06, sleeve: 'short', pat: 'sunflower', pat2: '#f2c63a', band: '#1c2040' }],
  sash: '#f2cc48', sashTail: true, bottom: { col: '#3a62c8' }, legLow: '#f2cfa8', cuffs: '#ece6dc', cuffAt: .5, shoes: '#c89a58', sandals: '#5a3a24', hat: 'strawHat' };
// ---- Dressrosa citizens (the angry mob on the old King's Plateau): grown men in everyday work clothes, each built differently
const CZ = (o) => Object.assign({}, GB, { belt: '#5a3a22', wraps: null, shoes: '#4a3424' }, o);
PAPER.citizen1 = CZ({ skin: '#d8a880', build: 1.15, hair: { col: '#2a1a12', style: 'short' }, face: { iris: '#3a2a1a', goatee: '#2a1a12' }, layers: [{ type: 'shirt', col: '#e8e0cc', sleeve: 'short', collar: true }], bottom: { col: '#3a4a6a' } });
PAPER.citizen2 = CZ({ skin: '#8a5a3a', build: 1.3, headS: .95, hair: { col: '#141014', style: 'buzz' }, face: { iris: '#2a1a12', scar: true }, layers: [{ type: 'shirt', col: '#b8483a', sleeve: 'short' }], bottom: { col: '#5a4a3a' }, shoes: '#2a2222' });
PAPER.citizen3 = CZ({ skin: '#f0d0b0', build: .9, legH: 470, hair: { col: '#c89a4a', style: 'swept' }, face: { iris: '#3a5a7a', freckles: true }, layers: [{ type: 'shirt', col: '#f4f2ea', cuffRoll: true }, { type: 'jacket', col: '#6a5a3a', open: .5, sleeve: 'none' }], bottom: { col: '#2a2a32' } });
PAPER.citizen4 = CZ({ skin: '#c89064', build: 1.45, hair: { col: '#3a2a22', style: 'curly' }, face: { iris: '#2a1a12', goatee: '#3a2a22' }, layers: [{ type: 'bare', col: '#c89064', sleeve: 'none' }, { type: 'shirt', col: '#7a9a5a', sleeve: 'none' }], bottom: { col: '#4a5a7a' } });
PAPER.citizen5 = CZ({ skin: '#e8c0a0', build: 1.0, hair: { col: '#8a8a8a', style: 'short' }, face: { iris: '#4a3a2a', goatee: '#8a8a8a' }, layers: [{ type: 'shirt', col: '#5a7aa8', cuffRoll: true, collar: true }], bottom: { col: '#6a5a4a' }, headband: '#d8c8a0' });
PAPER.citizen6 = CZ({ skin: '#6a4028', build: 1.1, legH: 480, hair: { col: '#0e0c10', style: 'spiky' }, face: { iris: '#1a120c' }, layers: [{ type: 'shirt', col: '#f2e8d0', sleeve: 'short' }, { type: 'jacket', col: '#8a3a2a', open: .4, sleeve: 'none' }], bottom: { col: '#2a3a4a' } });
PAPER.citizen7 = CZ({ skin: '#dcb090', build: 1.2, hair: { col: '#5a2a1a', style: 'tied' }, face: { iris: '#3a2a1a', goatee: '#5a2a1a' }, layers: [{ type: 'shirt', col: '#d8b85a', sleeve: 'short' }], bottom: { col: '#3a3a3a' }, scarf: '#a83a3a' });
PAPER.citizen8 = CZ({ skin: '#b07850', build: .95, hair: { col: '#2a2220', style: 'wild' }, face: { iris: '#2a1a12' }, layers: [{ type: 'shirt', col: '#9a8aa8', cuffRoll: true }], bottom: { col: '#7a6a52' } });
// more townsfolk for living streets: women, an older couple, kids (original designs, everyday clothes)
PAPER.citizen9 = CZ({ skin: '#e8c4a4', build: .9, hair: { col: '#5a2a1a', style: 'long', len: 1.3 }, face: { iris: '#3a2a1a', lashes: true }, layers: [{ type: 'shirt', col: '#f4e8d8', sleeve: 'short' }, { type: 'coat', col: '#d86a5a', open: 0, len: .12, sleeve: 'none' }], bottom: { col: '#d86a5a' }, shoes: '#6a3a2a' });
PAPER.citizen10 = CZ({ skin: '#7a4a2e', build: .95, hair: { col: '#120e10', style: 'bun' }, face: { iris: '#1a120c', lashes: true }, layers: [{ type: 'shirt', col: '#f2d24a', sleeve: 'short' }], bottom: { col: '#3a5a8a' }, shoes: '#2a2222' });
PAPER.citizen11 = CZ({ skin: '#f0d4bc', build: 1.05, hair: { col: '#d8d8dc', style: 'bun' }, face: { iris: '#4a5a6a', lashes: true, blush: true }, layers: [{ type: 'shirt', col: '#e8e0f0' }, { type: 'coat', col: '#7a6aa8', open: .3, len: .14 }], bottom: { col: '#7a6aa8' }, scarf: '#e8b84a' });
PAPER.citizen12 = CZ({ skin: '#c89070', build: .92, hair: { col: '#8a4a2a', style: 'tied' }, face: { iris: '#2a4a2a', lashes: true, freckles: true }, layers: [{ type: 'shirt', col: '#9ad0c0', sleeve: 'short' }], bottom: { col: '#e8e0cc' } });
PAPER.kid1 = CZ({ skin: '#e8bc98', build: .85, headS: 1.05, legH: 360, hair: { col: '#3a2216', style: 'wild' }, face: { iris: '#3a2a1a', freckles: true }, layers: [{ type: 'shirt', col: '#5aa86a', sleeve: 'short' }], bottom: { col: '#c8a878' } });
PAPER.kid2 = CZ({ skin: '#9a6040', build: .82, headS: 1.05, legH: 350, hair: { col: '#120e10', style: 'tied' }, face: { iris: '#1a120c', lashes: true }, layers: [{ type: 'coat', col: '#f6a8c8', open: 0, len: .12 }], bottom: { col: '#f6a8c8' } });
