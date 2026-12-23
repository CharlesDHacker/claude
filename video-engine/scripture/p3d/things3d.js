// Per-shot set dressing: o.things = [[name, [x, y, z], ry, scale, opts], ...]. Each thing is built once and cached, then shown only in the shots that list it.
// The things here are drawn like the sets: toon materials, ink outlines, canvas-painted textures.
import * as THREE from 'three';
import { M, mesh, ctex } from './sets3d.js';
import { woodGrain, planks } from './drawtex.js';

const ink = '#2a1a14';
// a hand-painted book spread: the mushroom on the left page, its warning on the right (opts.page: 'mushroom' | 'poison')
function skull(x, cx, cy, s, col = '#f2ece0', line = ink) { x.save(); x.translate(cx, cy); x.scale(s, s); x.lineWidth = 6 / s * s; x.strokeStyle = line; x.lineJoin = 'round';
  // crossbones behind
  x.lineCap = 'round'; [[-1, 1], [1, 1]].forEach(([a]) => { x.save(); x.rotate(a * .78); x.fillStyle = col; x.beginPath(); x.roundRect(-110, -14, 220, 28, 14); x.fill(); x.stroke();
    [-1, 1].forEach(e => { x.beginPath(); x.arc(e * 112, -14, 18, 0, 7); x.arc(e * 112, 14, 18, 0, 7); x.fill(); x.stroke(); }); x.restore(); });
  x.fillStyle = col; x.beginPath(); x.arc(0, -26, 62, Math.PI * .85, Math.PI * .15); x.lineTo(34, 40); x.lineTo(-34, 40); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = line; [-1, 1].forEach(e => { x.beginPath(); x.ellipse(e * 24, -24, 17, 20, 0, 0, 7); x.fill(); }); x.beginPath(); x.moveTo(0, -2); x.lineTo(-8, 12); x.lineTo(8, 12); x.closePath(); x.fill();
  x.lineWidth = 4; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(k * 12, 26); x.lineTo(k * 12, 40); x.stroke(); } x.restore(); }
function mushroom(x, cx, cy, s) { x.save(); x.translate(cx, cy); x.scale(s, s); x.lineWidth = 6; x.strokeStyle = ink; x.lineJoin = 'round';
  x.fillStyle = '#efe4cc'; x.beginPath(); x.moveTo(-26, 0); x.quadraticCurveTo(-36, 90, -40, 130); x.quadraticCurveTo(0, 146, 40, 130); x.quadraticCurveTo(36, 90, 26, 0); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#6a3a8a'; x.beginPath(); x.moveTo(-120, 10); x.quadraticCurveTo(-110, -110, 0, -116); x.quadraticCurveTo(110, -110, 120, 10); x.quadraticCurveTo(0, 34, -120, 10); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#e8d8f0'; [[-60, -50, 16], [10, -80, 13], [62, -36, 15], [-18, -20, 11], [86, -6, 9], [-94, -10, 9]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); });
  x.strokeStyle = '#3a2440'; x.lineWidth = 4; for (let k = -4; k <= 4; k++) { x.beginPath(); x.moveTo(k * 22, 18); x.lineTo(k * 6, 4); x.stroke(); } x.restore(); }
function lines(x, x0, y0, w, n, gap = 34, seed = 1) { x.strokeStyle = 'rgba(60,40,30,.55)'; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < n; i++) { let px = x0; const L = w * (.55 + ((i * 37 + seed * 11) % 40) / 100);
    while (px < x0 + L) { const wl = 20 + ((px * 7 + i * 13) % 50); x.beginPath(); x.moveTo(px, y0 + i * gap); x.lineTo(Math.min(px + wl, x0 + L), y0 + i * gap); x.stroke(); px += wl + 14; } } }
const pageTex = {}; function bookTex(kind) { if (pageTex[kind]) return pageTex[kind]; return (pageTex[kind] = ctex(1024, 680, (x, w, h) => {
  const pg = x.createLinearGradient(0, 0, w, 0); pg.addColorStop(0, '#d8c49a'); pg.addColorStop(.08, '#f4e8cc'); pg.addColorStop(.46, '#efe0c0'); pg.addColorStop(.5, '#c8b08a'); pg.addColorStop(.54, '#efe0c0'); pg.addColorStop(.92, '#f4e8cc'); pg.addColorStop(1, '#d8c49a');
  x.fillStyle = pg; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,80,40,.08)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 211) % w, (i * 97) % h, 8 + i % 20, 0, 7); x.fill(); }
  x.fillStyle = '#3a2418'; x.font = '900 46px Georgia, serif'; x.textAlign = 'center'; x.fillText('MUSHROOMS', w * .25, 78); x.fillText(kind === 'poison' ? 'WARNING' : 'REMEDIES', w * .75, 78);
  mushroom(x, w * .25, h * .5, 1.25); lines(x, 60, h * .8, w * .4, 3, 34, 2);
  if (kind === 'poison') { skull(x, w * .75, h * .44, 1.25, '#f2ece0'); x.fillStyle = '#c81e1e'; x.font = '900 70px Georgia, serif'; x.fillText('POISON', w * .75, h * .8); lines(x, w * .55, h * .88, w * .4, 1, 30, 5); x.strokeStyle = '#c81e1e'; x.lineWidth = 10; x.strokeRect(w * .54, h * .14, w * .42, h * .72); }
  else { skull(x, w * .62, h * .3, .55); lines(x, w * .55, h * .5, w * .4, 6, 36, 7); } }, null)); }
// an open book: two page planes in a shallow V over a leather cover
function book(g, o) { const cov = M(o.cover || 0x6a2a24), tex = bookTex(o.page || 'mushroom'), W = 1.0, H = .66, a = o.open ?? .16;
  [-1, 1].forEach(s => { const hg = new THREE.Group(); hg.rotation.z = s * a; g.add(hg);
    mesh(hg, new THREE.BoxGeometry(W / 2 + .03, .025, H + .05), cov, s * W / 4, -.03, 0, { ink: 1.02 });
    const geo = new THREE.PlaneGeometry(W / 2, H), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, s < 0 ? uv.getX(i) * .5 : .5 + uv.getX(i) * .5);
    mesh(hg, geo, new THREE.MeshBasicMaterial({ map: tex }), s * W / 4, 0, 0, { rx: -Math.PI / 2, cast: false });
    mesh(hg, new THREE.BoxGeometry(.03, .03, H), M(0xe8d8b4), s * W / 2, -.012, 0, { cast: false });
    if (o.grip) mesh(hg, new THREE.SphereGeometry(.06, 12, 10), M(new THREE.Color(o.grip).getHex()), s * (W / 2 - .01), .03, H * .3, { s: [1, .8, 1.2], ink: 1.08 }); }); }
// the sickbed: wooden frame, high headboard, mattress, pillow, a patched quilt thrown over the lap (o.quilt false leaves it bare)
const quiltTex = () => ctex(512, 512, (x, w, h) => { const c = ['#8a3a4a', '#b8885a', '#5a6a8a', '#c8a070', '#7a4a6a', '#6a8a6a']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = c[(i * 3 + j * 2) % 6]; x.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); }
  x.strokeStyle = 'rgba(250,240,220,.8)'; x.setLineDash([10, 8]); x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } }, [2, 1]);
function bed(g, o) { const wd = M(0xffffff, { map: woodGrain('#6a3e22', [1, 1], 801) }), L = o.len || 2.6, D = o.depth || 1.25, top = o.top || .62;
  mesh(g, new THREE.BoxGeometry(L, .22, D), wd, 0, top - .32, 0, { ink: true });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => mesh(g, new THREE.BoxGeometry(.12, top - .3, .12), wd, a * (L / 2 - .06), (top - .3) / 2, b * (D / 2 - .06), { ink: true }));
  mesh(g, new THREE.BoxGeometry(.14, 1.75, D + .1), wd, -L / 2 - .02, .88, 0, { ink: true }); [-1, 1].forEach(b => mesh(g, new THREE.CylinderGeometry(.08, .08, 1.95, 10), wd, -L / 2 - .02, .97, b * (D / 2 + .02), { ink: true }));
  mesh(g, new THREE.BoxGeometry(.12, top + .1, D + .1), wd, L / 2 + .02, (top + .1) / 2, 0, { ink: true });
  mesh(g, new THREE.BoxGeometry(L - .1, .2, D - .06), M(0xf0e8da), 0, top - .1, 0, { ink: 1.01 });
  mesh(g, new THREE.SphereGeometry(.5, 16, 10), M(0xf8f4ec), -L / 2 + .42, top + .16, 0, { s: [.55, .35, 1.0], ink: 1.04 });
  if (o.quilt !== false) { const q = o.quiltFrom ?? -.75; const len = L / 2 - q; mesh(g, new THREE.BoxGeometry(len, .2, D + .14), M(0xffffff, { map: quiltTex() }), q + len / 2, top + .08, 0, { ink: 1.015 });
    // the lump of the knees under the quilt, and the hem falling over the front
    mesh(g, new THREE.SphereGeometry(.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffffff, { map: quiltTex() }), q + .55, top + .15, 0, { s: [.9, .55, 1.15], ink: 1.03 });
    mesh(g, new THREE.BoxGeometry(len, .36, .05), M(0xffffff, { map: quiltTex() }), q + len / 2, top - .1, D / 2 + .08, { ink: 1.02 }); } }
// a ship's cannon on a wooden carriage, barrel raised (o.elev radians)
function cannon(g, o) { const iron = M(o.col || 0x2a2a34), wd = M(0xffffff, { map: planks('#7a4a28', 3, [1, 1], 802) }); mesh(g, new THREE.BoxGeometry(1.1, .32, .7), wd, 0, .36, 0, { ink: true });
  [[-.38, -.38], [-.38, .38], [.38, -.38], [.38, .38]].forEach(([a, b]) => mesh(g, new THREE.CylinderGeometry(.2, .2, .1, 14), wd, a, .2, b, { rx: Math.PI / 2, ink: true }));
  const br = new THREE.Group(); br.position.set(0, .66, 0); br.rotation.z = o.elev ?? .5; g.add(br); mesh(br, new THREE.CylinderGeometry(.17, .24, 1.5, 16), iron, .25, 0, 0, { rz: -Math.PI / 2, ink: true });
  mesh(br, new THREE.TorusGeometry(.18, .045, 8, 16), iron, 1.0, 0, 0, { ry: Math.PI / 2 }); mesh(br, new THREE.SphereGeometry(.2, 12, 10), iron, -.5, 0, 0); mesh(br, new THREE.CircleGeometry(.13, 16), new THREE.MeshBasicMaterial({ color: 0x050505 }), 1.01, 0, 0, { ry: Math.PI / 2 }); }
// a mushroom in the hand or on a table
function shroom(g, o) { mesh(g, new THREE.CylinderGeometry(.05, .07, .2, 10), M(0xefe4cc), 0, .1, 0, { ink: true }); mesh(g, new THREE.SphereGeometry(.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x6a3a8a), 0, .19, 0, { s: [1, .75, 1], ink: 1.05 }); }
// a round bedside table with a candle and a water jug
function bedside(g, o) { const wd = M(0xffffff, { map: woodGrain('#5a3218', [1, 1], 803) }); mesh(g, new THREE.CylinderGeometry(.34, .34, .06, 20), wd, 0, .74, 0, { ink: true }); mesh(g, new THREE.CylinderGeometry(.05, .08, .72, 10), wd, 0, .36, 0, { ink: true });
  mesh(g, new THREE.CylinderGeometry(.04, .04, .2, 10), M(0xf4ecd8), -.12, .87, 0); mesh(g, new THREE.SphereGeometry(.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd070 }), -.12, 1.0, 0);
  mesh(g, new THREE.CylinderGeometry(.07, .09, .22, 12), M(0x8aa0b8), .12, .88, .02, { ink: true }); }
export const THINGS = { book, bed, cannon, shroom, bedside };
const cache = new Map();
export function placeThings(scene, list, all) { all.forEach(g => g.visible = false); (list || []).forEach((t, i) => { const [name, p = [0, 0, 0], ry = 0, s = 1, opts = {}] = t, key = JSON.stringify([name, opts]) + '#' + i + '#' + scene.uuid;
    let g = cache.get(key); if (!g) { g = new THREE.Group(); THINGS[name](g, opts); cache.set(key, g); all.add(g); scene.add(g); }
    g.position.set(p[0], p[1], p[2]); g.rotation.set(opts.rx || 0, ry, opts.rz || 0); g.scale.setScalar(s); g.visible = true; }); }
