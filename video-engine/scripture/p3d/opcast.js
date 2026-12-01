// Anime-explainer cast (One Piece recaps), drawn in the reference creator's chibi 3D style. Fan-made stand-ins, built from simple shapes.
import { CHIBI } from './chibi3d.js';
Object.assign(CHIBI, {
  luffy: { skin: '#f6d2b0', hair: { col: '#16121a', style: 'spiky' }, face: { iris: '#2a1a14', scar: 'stitch' }, top: { type: 'vest', col: '#d8302a' }, sash: '#f2c84a', scarX: false, bottom: { type: 'shorts', col: '#2a5ab8', cuffCol: '#f2ecde' }, hat: 'strawHat' },
  ace: { skin: '#f0c8a0', hair: { col: '#16121a', style: 'long', len: .5 }, face: { iris: '#2a1a14', freckles: true }, top: { type: 'bare' }, belt: '#3a2a1a', bottom: { type: 'shorts', col: '#2a2a2a', cuff: false }, shoes: '#2a2018', hat: 'cowboyHat' },
  zoro: { skin: '#e8b88e', hair: { col: '#3aa84a', style: 'buzz' }, face: { iris: '#1a1410', scar: 'eye' }, top: { type: 'shirt', col: '#f2f2ee', sleeve: 'short', collar: '#f2f2ee' }, sash: '#2a7a3a', bottom: { type: 'pants', col: '#1e1e26' }, shoes: '#1a1416' },
  nami: { skin: '#f8d6b8', hair: { col: '#f08a2a', style: 'long', len: .9 }, face: { iris: '#6a3a1a', lashes: true, blush: true }, top: { type: 'shirt', col: '#3a6ad8', collar: '#3a6ad8' }, bottom: { type: 'pants', col: '#2a3a7a' }, shoes: '#c8a868', build: .9 },
  sanji: { skin: '#f6d6b8', hair: { col: '#f2d24a', style: 'swept', side: 1 }, face: { iris: '#2a3a6a' }, top: { type: 'shirt', col: '#1e1e28', sleeve: 'long', collar: '#3a6ad8', tie: '#1a1416' }, bottom: { type: 'pants', col: '#1e1e28' }, shoes: '#1a1416' },
});
