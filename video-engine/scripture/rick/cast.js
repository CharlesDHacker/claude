// Original character designs for the movie recaps (no likenesses: generic stick-figure cast with varied hair/outfits).
import { lin } from './lib/char.js';
const H = (style, col, o = {}) => ({ style, col: lin(col), vol: o.vol ?? 1, ...o });

export const LOOKS = {
  ollie: { name: 'Ollie', hair: H('side', '#4a2e1c', { vol: .7 }), top: { type: 'solid', base: lin('#efece6') }, jacket: { col: lin('#7c1626'), openTop: .055, openBot: .028, buttons: lin('#e0ad48'), lapel: true, pockets: true }, tie: { type: 'bow', col: lin('#141012') }, pants: { col: lin('#16161a'), h: .12 }, shoes: lin('#121212'), hat: { type: 'pillbox', col: lin('#7c1626'), bandCss: '#d9a640', h: .4, r: .6, y: .64, tilt: -.16 } },
  kernel: { name: 'Kernel', kind: 'kernel', scale: .74, headR: .31, bodyR: .2, bodyLen: .54, bodyShape: 'bucket', top: { type: 'bucket', base: lin('#d22a24'), line: lin('#fbf5ec'), p: .07, collar: false }, shoes: lin('#c42420'), tearCss: 'rgba(255,196,48,', sheen: .12 },
  // story cast
  alex: { name: 'Alex', hair: H('messy', '#3b2414'), top: { type: 'solid', base: lin('#2d3b58'), hoodie: true, string: lin('#eeeeee'), collar: false }, pants: { col: lin('#2e3f5c'), h: .1 }, shoes: lin('#d8d4cc') },
  clear: { name: 'Clear', hair: H('long', '#2a1712', { back: .55, vol: .9 }), top: { type: 'solid', base: lin('#1f1c1e'), collar: false }, jacket: { col: lin('#6b6a3c'), openTop: .07, openBot: .05, lapel: false, pockets: true }, pants: { col: lin('#2b3550'), h: .1 }, shoes: lin('#2a2420'), blush: true },
  carter: { name: 'Carter', hair: H('buzz', '#c9a25a', { vol: .5 }), top: { type: 'solid', base: lin('#f1efe9'), collar: false }, jacket: { col: lin('#9c1e24'), openTop: .08, openBot: .06, lapel: false, buttons: lin('#f1efe9'), pockets: true }, pants: { col: lin('#34343a'), h: .1 }, shoes: lin('#f0f0f0') },
  terry: { name: 'Terry', hair: H('ponytail', '#d9b36a', { tieCss: '#3b78c7' }), top: { type: 'knit', base: lin('#9cc3e6'), collar: false }, skirt: { col: lin('#3b4f7a'), len: .2, flare: .07 }, shoes: lin('#f2f2f2'), blush: true },
  tod: { name: 'Tod', hair: H('curly', '#5a3820', { vol: 1.1 }), top: { type: 'stripes', base: lin('#3f7a4a'), line: lin('#e8e2c4'), p: .07, dir: 'h' }, pants: { col: lin('#4a4034'), h: .1 }, shoes: lin('#3a2a1c') },
  billy: { name: 'Billy', hair: H('spiky', '#b5532a'), top: { type: 'solid', base: lin('#6b7a3a'), hoodie: true, string: lin('#e8e2c8'), collar: false }, hat: { type: 'cap', col: lin('#2a5a8a') }, pants: { col: lin('#5a5a4a'), h: .1 }, shoes: lin('#2a2a2a') },
  lewton: { name: 'Ms. Lewton', hair: H('bun', '#6a5848'), glasses: { css: '#6a2a2a' }, top: { type: 'solid', base: lin('#efe6d4') }, jacket: { col: lin('#7a2a3a'), knit: true, openTop: .07, openBot: .04, buttons: lin('#e8dcc0') }, skirt: { col: lin('#2c2a32'), len: .26, flare: .05 }, shoes: lin('#3a1a1a') },
  bludworth: { name: 'Bludworth', scale: 1.07, hair: H('slick', '#5d5d62', { vol: .5 }), browW: 1.25, top: { type: 'solid', base: lin('#d9d6cf') }, tie: { type: 'tie', col: lin('#2a0c10') }, jacket: { col: lin('#121216'), openTop: .06, openBot: .02, lapel: true, buttons: lin('#2a2a2a') }, pants: { col: lin('#101014'), h: .12 }, shoes: lin('#0a0a0a') },
  // extras
  attendant: { name: 'Attendant', hair: H('bun', '#2a1a12'), top: { type: 'solid', base: lin('#f4f1ea') }, tie: { type: 'tie', col: lin('#c8202c') }, jacket: { col: lin('#1d2a4a'), openTop: .06, openBot: .03, buttons: lin('#d9b45a'), lapel: true }, skirt: { col: lin('#1d2a4a'), len: .22, flare: .04 }, shoes: lin('#101010') },
  officer: { name: 'Officer', hair: H('short', '#2a1a12'), top: { type: 'solid', base: lin('#2a3a5a'), buttons: true, pocket: true }, pants: { col: lin('#1a2238'), h: .12 }, shoes: lin('#0a0a0a'), hat: { type: 'cap', col: lin('#1a2238') } },
  pass1: { name: 'P1', hair: H('short', '#1a1a1a'), top: { type: 'plaid', base: lin('#3a6a9a'), dark: lin('#1a2a44'), line: lin('#d8d0b0') }, pants: { col: lin('#3a3a3a'), h: .1 }, shoes: lin('#222') },
  pass2: { name: 'P2', hair: H('bob', '#8a4a22'), top: { type: 'solid', base: lin('#c45a7a') }, shoes: lin('#222'), pants: { col: lin('#2a2a3a'), h: .1 } },
  pass3: { name: 'P3', hair: H('balding', '#8a8a8a'), top: { type: 'solid', base: lin('#d9cfb8'), buttons: true }, tie: { type: 'tie', col: lin('#2a4a7a') }, pants: { col: lin('#4a4a52'), h: .12 }, shoes: lin('#222') },
  pass4: { name: 'P4', hair: H('long', '#d8c08a', { back: .4 }), top: { type: 'stripes', base: lin('#f0f0f0'), line: lin('#1e4a8a'), p: .045, dir: 'h' }, pants: { col: lin('#3a4a6a'), h: .1 }, shoes: lin('#ddd') },
  student1: { name: 'S1', hair: H('messy', '#1a1410'), top: { type: 'solid', base: lin('#7a3a8a'), hoodie: true, collar: false }, pants: { col: lin('#2a2a3a'), h: .1 }, shoes: lin('#eee') },
  student2: { name: 'S2', hair: H('ponytail', '#3a2214'), top: { type: 'solid', base: lin('#e0b030'), collar: false }, pants: { col: lin('#3a4a6a'), h: .1 }, shoes: lin('#eee') },
};
