// One Piece cast for the toy renderer (Drum Island arc). Canon outfits; clothes are prints on the pill body, accessories are 3D.
import * as THREE from 'three';
import { Toy, toon, part, hullMat, toyDeer } from './toy.js';

const SKIN = '#fcdecf';
const sphG = () => new THREE.SphereGeometry(1, 28, 20);
const SPH = sphG();
const cylG = (a, b, h, s = 28, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
const capG = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
const ring = (r, t) => new THREE.TorusGeometry(r, t, 12, 40);
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const INK = '#0b0a20';

// scalloped fur ring (fur hems, collars, cuffs): a torus with bumps
function furRing(parent, r, t, y, col = '#f6f4f0', o = {}) { const g = new THREE.Group(); g.position.y = y; parent.add(g); const m = toon(col);
  part(g, ring(r, t), m, { r: [Math.PI / 2, 0, 0], s: [1, o.zs ?? .85, 1] });
  const n = o.n ?? 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; part(g, SPH, m, { p: [Math.sin(a) * r, -t * .55, Math.cos(a) * r * (o.zs ?? .85)], s: [t * 1.05, t * 1.0, t * 1.05], hull: false }); }
  return g; }
// top hat
function topHat(parent, o) { const g = new THREE.Group(); g.position.set(0, o.y, o.z || 0); g.rotation.set(o.tilt || 0, 0, o.roll || 0); parent.add(g);
  const crown = toon(o.col, o.map ? { map: o.map, proj: 'cyl', y0: -o.h / 2, y1: o.h / 2 } : {});
  part(g, cylG(o.r * (o.flare ?? 1.06), o.r, o.h, 36), crown, { p: [0, o.h / 2 + .005, 0] });
  part(g, cylG(o.brim, o.brim, o.r * .09, 40), toon(o.brimCol || o.col), { p: [0, 0, 0] });
  if (o.band) part(g, cylG(o.r * 1.01, o.r * 1.0, o.h * .2, 36), toon(o.band), { p: [0, o.h * .14, 0], hull: false });
  return g; }
function strawHat(parent, R, o = {}) { const g = new THREE.Group(); g.position.set(0, R * (o.y ?? .62), R * (o.z ?? -.02)); g.rotation.set(o.tilt ?? -.1, 0, o.roll ?? .05); parent.add(g);
  const straw = '#e8b62e', dark = '#b57a14';
  const lines = cv(512, 256, (x, w, h) => { x.fillStyle = straw; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,95,10,.55)'; x.lineWidth = 3; for (let y = 10; y < h; y += 22) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } });
  const cr = R * .98, ch = R * .62;
  part(g, cylG(cr * .92, cr, ch, 40), toon('#ffffff', { map: lines, proj: 'cyl', y0: -ch / 2, y1: ch / 2 }), { p: [0, ch / 2, 0] });
  part(g, SPH, toon(straw), { p: [0, ch, 0], s: [cr * .92, R * .1, cr * .92], hull: false });
  part(g, cylG(cr * 1.005, cr * 1.02, ch * .32, 40), toon('#d6141c'), { p: [0, ch * .2, 0], hull: false });
  const brim = new THREE.Group(); g.add(brim);
  part(brim, cylG(R * 1.75, R * 1.75, R * .05, 56), toon(straw), { p: [0, 0, 0] });
  for (const rr of [1.25, 1.5]) part(brim, ring(R * rr, R * .008), toon(dark), { p: [0, R * .027, 0], r: [Math.PI / 2, 0, 0], hull: false, cast: false });
  return g; }
function spikes(parent, list, col, k = 1) { const m = toon(col); for (const [x, y, z, rx, rz, len, w] of list) { const c = part(parent, new THREE.ConeGeometry(w * k, len * k, 10), m, { p: [x, y, z] }); c.rotation.set(rx, 0, rz); } }

// ---------------- characters ----------------
export const CAST = {
  luffy: () => new Toy({ name: 'luffy', headR: .21, bodyR: .15, bodyH: .58, legL: .5, armL: .36, legR: .036, armR: .045, handR: .066, skin: SKIN,
    face: { skin: SKIN, scar: true, iris: '#2a1e2e', eyeSp: .34, mouthY: .5 },
    hair: { col: '#16121e', fringe: .2, nape: .3, teeth: 9, amp: .2, backTeeth: true, hi: 'rgba(120,110,160,.35)' },
    // canon Drum outfit: orange/yellow plaid parka (hood down) with white fur hem and cuffs, blue shorts with fur cuffs, sandals
    body: { base: '#f0b23a', paint(x, W, H) { x.globalAlpha = .55; x.fillStyle = '#e0781e'; for (let i = 0; i < W; i += 64) x.fillRect(i, 0, 26, H); for (let j = 0; j < H; j += 64) x.fillRect(0, j, W, 26); x.globalAlpha = 1;
      x.strokeStyle = '#2e6a3a'; x.lineWidth = 4; for (let i = 13; i < W; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 13; j < H; j += 64) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
      // zip line + toggles down the front
      x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(256, 60); x.lineTo(256, H); x.stroke(); x.fillStyle = '#f6f2ea'; for (const y of [150, 250, 350]) { x.fillRect(244, y, 24, 10); } } },
    arms: { col: '#f0b23a', cuff: '#f6f4f0' }, legs: { col: SKIN, short: .16, shortCol: '#2e4fae', cuff: '#f6f4f0', cuffY: .2, shoe: '#8a5426', foot: [.05, .03, .085] },
    build(T, k) { const { R, bR, bH } = k; furRing(T.pel, bR * 1.02, .03, .05, '#f6f4f0', { n: 16 });
      furRing(T.pel, bR * .8, .02, bH - .05, '#f6f4f0', { n: 12 });
      // spiky hair sticking out under the brim at sides/back
      spikes(T.headPiv, [[-R * .95, -R * .05, -R * .15, 0, 1.9, R * .5, R * .16], [R * .95, -R * .05, -R * .15, 0, -1.9, R * .5, R * .16], [-R * .7, -R * .2, -R * .7, -1.2, .8, R * .5, R * .17], [R * .7, -R * .2, -R * .7, -1.2, -.8, R * .5, R * .17], [0, -R * .25, -R * 1.0, -1.7, 0, R * .5, R * .17], [-R * .45, R * .05, R * .82, 1.2, .3, R * .3, R * .1], [R * .2, R * .05, R * .9, 1.3, -.2, R * .3, R * .1]], '#16121e');
      T.hat = strawHat(T.headPiv, R, { y: .5, tilt: -.14 }); } }),

  chopper: (o = {}) => new Toy({ name: 'chopper', headR: .2, bodyR: .135, bodyH: .3, legL: .15, armL: .19, legR: .034, armR: .038, handR: .05, headSink: .78, skin: '#8a4e26', handCol: '#3e2a26', shoulderY: .7,
    face: { skin: '#8a4e26', muzzle: '#d9a874', iris: '#2a1608', eyeSp: .42, eyeS: 1.5, eyeY: .08, mouthY: .46, mouthW: .8, brow: '#3a1e10', lash: true, noBrows: false },
    // red shorts on the lower body, brown fur above
    body: { base: '#8a4e26', paint(x, W, H) { x.fillStyle = '#e2392c'; x.fillRect(0, H * .6, W, H * .4); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, H * .6, W, 6); x.fillStyle = '#c4a070'; x.beginPath(); x.ellipse(256, H * .32, 70, 80, 0, 0, 7); x.fill(); } },
    arms: { col: '#8a4e26' }, legs: { col: '#8a4e26', shoe: '#3e2a26', foot: [.05, .035, .07] },
    build(T, k) { const { R } = k;
      // blue nose (the one nose in the cast), ears out to the sides
      part(T.headPiv, SPH, toon('#2f6cf0', { gloss: .9 }), { p: [0, -R * .2, R * .98], s: [R * .17, R * .13, R * .12] });
      for (const sd of [-1, 1]) { const e = part(T.headPiv, SPH, toon('#8a4e26'), { p: [sd * R * 1.02, R * .18, -R * .05], s: [R * .34, R * .12, R * .2] }); e.rotation.z = sd * -.35; }
      // antlers come out through the hat
      const ant = toon('#5a3420');
      for (const sd of [-1, 1]) { const a = new THREE.Group(); a.position.set(sd * R * .62, R * .55, -R * .1); a.rotation.z = -sd * .55; T.headPiv.add(a);
        part(a, capG(R * .07, R * .5), ant, { p: [0, R * .3, 0] }); const b = new THREE.Group(); b.position.y = R * .4; b.rotation.z = sd * 1.0; a.add(b); part(b, capG(R * .06, R * .25), ant, { p: [0, R * .17, 0] });
        const c = new THREE.Group(); c.position.y = R * .62; c.rotation.z = -sd * .5; a.add(c); part(c, capG(R * .055, R * .22), ant, { p: [0, R * .14, 0] }); }
      if (o.hat !== false) { const xm = cv(512, 256, (x, w, h) => { x.fillStyle = '#ef5b98'; x.fillRect(0, 0, w, h); x.save(); x.translate(256, 128); x.strokeStyle = '#ffffff'; x.lineWidth = 26; x.lineCap = 'butt'; x.beginPath(); x.moveTo(-40, -60); x.lineTo(40, 60); x.moveTo(40, -60); x.lineTo(-40, 60); x.stroke(); x.restore(); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 200, w, 56); });
        T.hat = topHat(T.headPiv, { y: R * .62, r: R * .78, h: R * 1.05, brim: R * 1.18, col: '#ffffff', brimCol: '#e04a88', map: xm, tilt: -.12, flare: 1.08 }); } } }),

  hiriluk: () => new Toy({ name: 'hiriluk', scale: 1.08, headR: .2, bodyR: .155, bodyH: .74, legL: .5, armL: .42, legR: .04, armR: .046, handR: .066, skin: SKIN,
    face: { skin: SKIN, iris: '#3a3a2a', eyeSp: .33, mouthY: .5, brow: '#c9a020' },
    hair: { col: '#f2d24a', fringe: .25, nape: .2, teeth: 7, amp: .14, hi: 'rgba(255,255,255,.3)', strand: 'rgba(150,100,0,.4)' },
    // black coat (the pill) open over a teal vest with two gold crosses
    body: { base: '#25212e', paint(x, W, H) { x.fillStyle = '#25a38c'; x.beginPath(); x.moveTo(170, 0); x.lineTo(342, 0); x.lineTo(320, H * .62); x.lineTo(192, H * .62); x.closePath(); x.fill();
      x.strokeStyle = '#0b0a20'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#f2c63a'; for (const cx of [222, 290]) { x.fillRect(cx - 7, 90, 14, 52); x.fillRect(cx - 20, 104, 40, 14); }
      x.fillStyle = '#3a3448'; x.fillRect(150, 0, 14, H); x.fillRect(348, 0, 14, H); } },
    arms: { col: '#25212e', cuff: '#f4f2ec' },
    legs: { col: '#f290b6', shoe: '#2f9a48', foot: [.06, .05, .1], cuff: '#f4f2ec', cuffY: .4 },
    build(T, k) { const { R, bR, bH } = k; furRing(T.pel, bR * .95, .045, bH - .07, '#f4f2ec', { n: 14 });
      // leopard spots on the pink trousers
      for (const L of T.legs) for (let i = 0; i < 6; i++) part(L.piv, SPH, toon('#a8305e'), { p: [Math.sin(i * 2.3) * .035, -.08 - i * .055, Math.cos(i * 2.3) * .035], s: [.012, .016, .012], hull: false, cast: false });
      // boots: tall green tubes
      for (const L of T.legs) part(L.piv, capG(.055, .2), toon('#2f9a48'), { p: [0, -.36, 0] });
      // wild blond hair out from under the hat, goatee
      spikes(T.headPiv, [[-R * .95, -R * .1, 0, 0, 2.2, R * .7, R * .2], [R * .95, -R * .1, 0, 0, -2.2, R * .7, R * .2], [-R * .9, R * .25, -R * .3, -.4, 1.8, R * .6, R * .18], [R * .9, R * .25, -R * .3, -.4, -1.8, R * .6, R * .18], [-R * .55, -R * .3, -R * .75, -1.3, .9, R * .6, R * .18], [R * .55, -R * .3, -R * .75, -1.3, -.9, R * .6, R * .18], [0, -R * .4, -R * .95, -1.8, 0, R * .6, R * .2]], '#f2d24a');
      part(T.headPiv, new THREE.ConeGeometry(R * .14, R * .42, 12), toon('#e8c440'), { p: [0, -R * 1.05, R * .55], r: [Math.PI + .5, 0, 0] });
      T.hat = topHat(T.headPiv, { y: R * .6, r: R * .66, h: R * 1.35, brim: R * 1.05, col: '#22202a', band: '#5a2e40', tilt: -.1, roll: .06, flare: 1.04 }); } }),

  kureha: () => new Toy({ name: 'kureha', scale: 1.02, headR: .19, bodyR: .13, bodyH: .6, legL: .55, armL: .38, legR: .033, armR: .038, handR: .058, skin: SKIN,
    face: { skin: SKIN, iris: '#3a2a4a', eyeSp: .32, mouthY: .52, brow: '#9a90a8', lash: true },
    hair: { col: '#ebe6f0', fringe: .28, nape: .5, teeth: 8, amp: .1, part: .1, hi: 'rgba(255,255,255,.5)', strand: 'rgba(120,110,150,.35)' },
    // purple jacket with orange flames over a pink crop top with white X, bare midriff, tan belt
    body: { base: '#7a3aa2', paint(x, W, H) { x.fillStyle = '#f08ab6'; x.beginPath(); x.moveTo(176, H * .02); x.lineTo(336, H * .02); x.lineTo(330, H * .48); x.lineTo(182, H * .48); x.closePath(); x.fill();
      x.strokeStyle = '#ffffff'; x.lineWidth = 16; x.beginPath(); x.moveTo(214, H * .12); x.lineTo(298, H * .4); x.moveTo(298, H * .12); x.lineTo(214, H * .4); x.stroke();
      x.fillStyle = SKIN; x.fillRect(182, H * .48, 148, H * .22); x.fillStyle = '#c9a06a'; x.fillRect(0, H * .7, W, H * .07); x.fillStyle = '#5e2a80'; x.fillRect(0, H * .77, W, H * .23);
      x.fillStyle = '#f2902a'; for (let i = 0; i < 10; i++) { const cx = i * 52 + 10; if (cx > 160 && cx < 352) continue; x.beginPath(); x.moveTo(cx - 22, H * .7); x.quadraticCurveTo(cx - 10, H * .5, cx + 4, H * .38); x.quadraticCurveTo(cx + 2, H * .52, cx + 22, H * .7); x.fill(); }
      x.strokeStyle = INK; x.lineWidth = 5; x.strokeRect(176, H * .02, 160, H * .46); } },
    arms: { col: '#7a3aa2', cuff: '#f2902a' }, legs: { col: '#5e2a80', shoe: '#f2902a', foot: [.05, .045, .09] },
    build(T, k) { const { R } = k;
      // long wavy hair as a sheet down her back
      const hm = toon('#ebe6f0'); part(T.headPiv, capG(R * .9, R * 1.6), hm, { p: [0, -R * .9, -R * .55], s: [1.05, 1, .4] });
      for (const sd of [-1, 1]) part(T.headPiv, capG(R * .3, R * 1.1), hm, { p: [sd * R * .95, -R * .6, -R * .1], s: [1, 1, .6] });
      // round dark glasses
      const gl = toon('#17131f', { gloss: .7 }); for (const sd of [-1, 1]) part(T.headPiv, cylG(R * .17, R * .17, R * .04, 24), gl, { p: [sd * R * .33, -R * .18, R * .95], r: [Math.PI / 2 - .1, 0, 0] });
      part(T.headPiv, capG(R * .02, R * .22), gl, { p: [0, -R * .14, R * 1.0], r: [0, 0, Math.PI / 2], hull: false });
      // rum bottle in the right hand
      const b = new THREE.Group(); b.position.set(0, -.02, .02); b.rotation.x = Math.PI / 2 - .3; T.arms[1].hand.add(b);
      part(b, cylG(.04, .04, .14, 16), toon('#8a3e12', { gloss: .6 }), { p: [0, .02, 0] }); part(b, cylG(.015, .03, .07, 12), toon('#6a2e0e'), { p: [0, .12, 0] });
      part(b, cylG(.041, .041, .05, 16), toon('#f4e8c8'), { p: [0, .02, 0], hull: false }); T.bottle = b; } }),

  wapol: () => new Toy({ name: 'wapol', scale: 1.15, headR: .22, bodyR: .25, bodyH: .62, legL: .38, armL: .34, legR: .045, armR: .05, handR: .075, skin: SKIN, belly: 1.15,
    face: { skin: SKIN, iris: '#2a1a22', eyeSp: .3, eyeY: .05, mouthY: .55, brow: '#2a1a22', mouthW: 1.3 },
    hair: { col: '#2a1a26', fringe: .3, nape: .25, teeth: 5, amp: .08 },
    body: { base: '#5e3e96', paint(x, W, H) { x.fillStyle = '#f2c63a'; for (const y of [120, 210, 300, 390]) { x.beginPath(); x.arc(256, y, 14, 0, 7); x.fill(); } x.fillStyle = '#e8d8b0'; x.fillRect(0, H * .82, W, H * .18); } },
    arms: { col: '#5e3e96', cuff: '#f4efe0' }, legs: { col: '#2a2236', shoe: '#1a1418' },
    build(T, k) { const { R, bR, bH } = k;
      // the tin-plate jaw
      part(T.headPiv, SPH, toon('#b9c0cc', { gloss: .8 }), { p: [0, -R * .55, R * .45], s: [R * .75, R * .42, R * .6] });
      // crown
      const cr = toon('#f2c63a', { gloss: .6 }); const g = new THREE.Group(); g.position.y = R * .85; T.headPiv.add(g); part(g, cylG(R * .55, R * .5, R * .3, 24, false), cr, { p: [0, R * .1, 0] });
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part(g, new THREE.ConeGeometry(R * .1, R * .3, 8), cr, { p: [Math.sin(a) * R * .52, R * .38, Math.cos(a) * R * .52], hull: false }); }
      // gold fur-trimmed cape behind
      const cape = part(T.pel, capG(bR * .95, bH * .9), toon('#d9b23a'), { p: [0, bH * .45, -bR * .65], s: [1.15, 1, .35] }); furRing(T.pel, bR * .9, .05, bH - .05, '#f4efe0', { n: 14 }); } }),

  soldier: () => new Toy({ name: 'soldier', headR: .19, bodyR: .17, bodyH: .6, legL: .46, armL: .36, legR: .04, armR: .046, handR: .064, skin: '#f3cdb6',
    face: { skin: '#f3cdb6', eyeSp: .32, mouthY: .5, brow: '#2a2038' },
    // steel plate on a white fur cloak; zig-zag kilt below
    body: { base: '#e9e6de', paint(x, W, H) { x.fillStyle = '#a9b4c4'; x.beginPath(); x.roundRect(176, H * .08, 160, H * .56, 18); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); x.fillStyle = '#5a6476'; for (const [a, b] of [[192, 70], [320, 70], [192, 300], [320, 300]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); }
      const zz = (y, c1, c2) => { x.fillStyle = c1; x.fillRect(0, y, W, H - y); x.fillStyle = c2; x.beginPath(); x.moveTo(0, y + 50); for (let i = 0; i <= 16; i++) x.lineTo(i * 32, y + (i % 2 ? 10 : 50)); x.lineTo(W, H); x.lineTo(0, H); x.fill(); }; zz(H * .72, '#ef8a2a', '#7a3aa2'); } },
    arms: { col: '#e9e6de' }, handCol: '#7a4a30', legs: { col: '#3a3448', shoe: '#3a2a22', cuff: '#f4f2ec', cuffY: .34 },
    build(T, k) { const { R } = k;
      // white bear hood with ears, face showing below
      const hood = toon('#f4f2ec'); part(T.headPiv, SPH, hood, { p: [0, R * .15, -R * .08], s: [R * 1.12, R * 1.0, R * 1.08], hullMat: undefined });
      for (const sd of [-1, 1]) part(T.headPiv, SPH, hood, { p: [sd * R * .7, R * .95, -R * .1], s: [R * .25, R * .22, R * .15] });
      part(T.headPiv, SPH, toon('#2a2230'), { p: [0, R * .9, R * .55], s: [R * .14, R * .1, R * .1], hull: false });
      // the hood opening: re-show the face by pulling the face ball forward
      T.head.position.z = R * .2; T.head.scale.multiplyScalar(.92);
      // spear
      const s = new THREE.Group(); s.rotation.x = Math.PI / 2; T.arms[1].hand.add(s);
      part(s, cylG(.016, .016, 1.6, 10), toon('#6a4428'), { p: [0, .25, 0] }); part(s, new THREE.ConeGeometry(.04, .16, 10), toon('#c8d0dc', { gloss: .8 }), { p: [0, 1.12, 0] }); T.spear = s; } }),

  vill1: () => new Toy({ name: 'vill1', headR: .19, bodyR: .15, bodyH: .56, legL: .46, skin: SKIN,
    face: { skin: SKIN, eyeSp: .33, mouthY: .5 }, hair: { col: '#4a2c18', fringe: .22, nape: .3, teeth: 6, amp: .1 },
    body: { base: '#3a5a8e', paint(x, W, H) { x.fillStyle = '#c8402a'; x.fillRect(0, 0, W, H * .12); x.fillStyle = '#2a3a5a'; for (const y of [140, 230, 320]) { x.beginPath(); x.arc(256, y, 9, 0, 7); x.fill(); } } },
    arms: { col: '#3a5a8e', cuff: '#e8e2d6' }, legs: { col: '#3a3a44', shoe: '#3a2a20' },
    build(T, k) { const { R } = k; const m = toon('#c8402a'); part(T.headPiv, SPH, m, { p: [0, R * .7, 0], s: [R * .9, R * .5, R * .9] }); part(T.headPiv, SPH, toon('#f4f0e8'), { p: [0, R * 1.18, 0], s: [R * .18, R * .18, R * .18] }); } }),
  vill2: () => new Toy({ name: 'vill2', headR: .19, bodyR: .14, bodyH: .54, legL: .44, skin: SKIN,
    face: { skin: SKIN, eyeSp: .33, mouthY: .5, lash: true }, hair: { col: '#d8a85a', fringe: .25, nape: .45, teeth: 6, amp: .08, hi: 'rgba(255,255,255,.3)' },
    body: { base: '#b9424a', paint(x, W, H) { x.fillStyle = '#f0e6d6'; for (let y = 40; y < H; y += 70) x.fillRect(0, y, W, 22); x.fillStyle = '#f0e6d6'; x.fillRect(0, 0, W, 30); } },
    arms: { col: '#b9424a' }, legs: { col: '#2a2a3a', shoe: '#4a2a22' },
    build(T, k) { const { R } = k; part(T.headPiv, capG(R * .7, R * 1.0), toon('#d8a85a'), { p: [0, -R * .55, -R * .5], s: [1.1, 1, .4] }); } }),
};
export { toyDeer, cv, part, toon };
