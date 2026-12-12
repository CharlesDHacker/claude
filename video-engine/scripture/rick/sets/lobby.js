// Movie theater lobby at night: carpet, wood + velvet walls, concession stand, poster lightboxes, lobby seats.
import * as THREE from 'three';
import { T, rng } from '../lib/tex.js';
import { V, C, mat, mesh, box, rbox, cyl, sph, group, plane, interior, bulb, glow, glass, textTex, room, theaterSeat, lightbox, rod, tube } from '../lib/kit.js';
import { lin } from '../lib/char.js';

function poster(title, sub, draw) {
  return textTex(512, 760, (x, w, h) => {
    draw(x, w, h);
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 14;
    x.font = '900 64px Nunito'; x.fillText(title, w / 2, h - 130); x.font = '800 26px Nunito'; x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(sub, w / 2, h - 86);
    x.font = '700 18px Nunito'; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillText('NOW SHOWING', w / 2, h - 40);
  });
}
export function lobbyPosters() {
  const flight = poster('FLIGHT 180', 'DEATH KEEPS A LIST', (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a0d1c'); g.addColorStop(.6, '#3a1410'); g.addColorStop(1, '#0b0606'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = x.createRadialGradient(w / 2, 330, 10, w / 2, 330, 260); r.addColorStop(0, 'rgba(255,190,80,.95)'); r.addColorStop(.35, 'rgba(255,90,30,.6)'); r.addColorStop(1, 'rgba(255,60,20,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h);
    // plane silhouette
    x.save(); x.translate(w / 2, 300); x.rotate(-.18); x.fillStyle = '#07080c';
    x.beginPath(); x.ellipse(0, 0, 190, 22, 0, 0, 7); x.fill();
    x.beginPath(); x.moveTo(-30, 0); x.lineTo(40, -120); x.lineTo(70, -118); x.lineTo(40, 0); x.fill(); x.beginPath(); x.moveTo(-30, 0); x.lineTo(40, 120); x.lineTo(70, 118); x.lineTo(40, 0); x.fill();
    x.beginPath(); x.moveTo(-170, 0); x.lineTo(-200, -70); x.lineTo(-180, -70); x.lineTo(-140, -5); x.fill(); x.restore();
    // crack of light through it
    x.strokeStyle = 'rgba(255,230,160,.95)'; x.lineWidth = 4; x.beginPath(); x.moveTo(250, 230); x.lineTo(240, 280); x.lineTo(262, 310); x.lineTo(248, 360); x.lineTo(266, 400); x.stroke();
  });
  const cows = poster('SPACE COWS', 'THEY CAME FOR THE GRASS', (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1a3a'); g.addColorStop(1, '#2a0b3a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,255,${Math.random()})`; x.fillRect(Math.random() * w, Math.random() * h * .7, 2, 2); }
    x.fillStyle = '#e8e8e8'; x.beginPath(); x.ellipse(w / 2, 330, 120, 80, 0, 0, 7); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.ellipse(w / 2 - 40, 310, 40, 30, .3, 0, 7); x.fill(); x.beginPath(); x.ellipse(w / 2 + 50, 360, 30, 22, -.2, 0, 7); x.fill();
    x.strokeStyle = '#9ad'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, 300, 170, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
  });
  const lib = poster('SHUSH', 'THE LIBRARY NEVER CLOSES', (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b2616'); g.addColorStop(1, '#0c0a06'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { x.fillStyle = `hsl(${(i * 37 + j * 71) % 360},45%,${25 + (i * j) % 20}%)`; x.fillRect(40 + i * 48, 60 + j * 34, 40, 30); }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4e0a0'; x.beginPath(); x.arc(w / 2, 330, 60, 0, 7); x.fill();
  });
  return { flight, cows, lib };
}

export function buildLobby(renderer) {
  const { scene, sun, sunDir, hemi } = interior(renderer, { bg: 0x0a0708, keyDir: [-.35, .9, .35], key: 1.5, keyCol: 0xffe2c0, hemi: .55, sky: 0xffd8b0, ground: 0x3a1a18, shadowR: 6, soft: 5 });
  scene.environmentIntensity = .45;
  const carpet = mat({ tex: T.carpet('#4a1018', '#b8903e'), rep: [7, 6], rough: .95, bump: .6 });
  const paper = mat({ tex: T.wallpaper('#5a161e', '#6e2129'), rep: [6, 2], rough: .85, bump: .3 });
  const wood = mat({ tex: T.planks('#4a2414', 6), rep: [3, 1], rough: .45, bump: .5, env: .6 });
  const woodV = mat({ tex: T.wood('#3d1d10'), rep: [2, 1], rough: .4, env: .7 });
  const brass = mat({ color: 0xc9a04a, rough: .28, metal: 1 });
  const dark = mat({ color: 0x1a1214, rough: .6 });
  const ceil = mat({ tex: T.plaster('#2a2224'), rep: [4, 4], rough: .9 });
  const R = room(scene, { w: 14, d: 11, h: 4.4, floor: carpet, wall: paper, ceil, skip: ['s'], skirt: woodV, crown: woodV, wainscot: { h: 1.15, m: wood, rail: brass } });
  // ceiling coffers + recessed lights
  for (let x = -5; x <= 5; x += 2.5) for (let z = -4; z <= 3; z += 2.5) { glow(scene, .26, .26, 0xffe0b0, 2.2, x, 4.38, z, { rx: Math.PI / 2 }); }
  for (let x = -6; x <= 6; x += 2) box(scene, .12, .14, 11, woodV, x, 4.33, 0, { cast: false });

  // ---- concession stand (back wall) ----
  const cs = group(scene, 1.6, 0, -4.1);
  const granite = mat({ tex: T.stone('#2b2526'), rep: [3, 1], rough: .25, env: 1 });
  rbox(cs, 4.6, .9, .75, .03, woodV, 0, .45, 0);
  rbox(cs, 4.8, .06, .9, .02, granite, 0, .93, .02);
  // glass candy case in the front
  const caseG = group(cs, 0, 0, .39);
  glow(caseG, 4.2, .5, 0xfff1d6, .5, 0, .55, -.02);
  const candyCols = [0xd33a2c, 0xf2c230, 0x2f6fd0, 0x3aa55a, 0x8a3ab9, 0xf07b2a, 0xffffff];
  const R2 = rng(4);
  for (let i = 0; i < 26; i++) { const cm = mat({ color: candyCols[i % candyCols.length], rough: .45, emissive: candyCols[i % candyCols.length], ei: .12 }); rbox(caseG, .13, .2 + R2() * .05, .05, .01, cm, -2 + i * .16, .45, .02); }
  const front = glass(caseG, 4.3, .55, 0, .56, .06);
  box(caseG, 4.4, .04, .05, brass, 0, .29, .06); box(caseG, 4.4, .04, .05, brass, 0, .84, .06);
  // back bar: popcorn machine, soda fountain, cups
  const bb = group(scene, 1.6, 0, -5.2);
  rbox(bb, 4.6, 1.0, .55, .02, woodV, 0, .5, 0); rbox(bb, 4.7, .05, .6, .01, granite, 0, 1.02, 0);
  // popcorn machine
  const pm = group(bb, -1.2, 1.05, 0);
  box(pm, .8, .12, .55, mat({ color: 0xb3241c, rough: .35, metal: .2 }), 0, .06, 0);
  box(pm, .8, .1, .55, mat({ color: 0xb3241c, rough: .35, metal: .2 }), 0, .92, 0);
  rbox(pm, .82, .18, .57, .03, mat({ color: 0xf2c230, rough: .35, metal: .4 }), 0, 1.06, 0);
  for (const [a, b] of [[-.39, -.26], [.39, -.26], [-.39, .26], [.39, .26]]) box(pm, .025, .76, .025, mat({ color: 0xb3241c, rough: .35 }), a, .5, b);
  glow(pm, .74, .74, 0xffe08a, .55, 0, .5, -.25);
  const pcM = mat({ color: 0xfff2cc, rough: .8, emissive: 0xffd070, ei: .25 });
  const pc = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.022, 0), pcM, 900); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 900; i++) { const x = (R2() - .5) * .72, z = (R2() - .5) * .48; const hgt = .12 + .2 * Math.exp(-(x * x + z * z) * 6) + R2() * .04; e.set(R2() * 6, R2() * 6, R2() * 6); q.setFromEuler(e); m4.compose(V(x, .12 + R2() * hgt, z), q, V(1 + R2() * .5, 1 + R2() * .5, 1 + R2() * .5)); pc.setMatrixAt(i, m4); }
  pm.add(pc); pc.castShadow = false;
  const kettle = cyl(pm, .12, .1, .12, mat({ color: 0xc8c8c8, metal: 1, rough: .25 }), 0, .7, 0);
  const pmG1 = glass(pm, .76, .78, 0, .5, .27), pmG2 = glass(pm, .5, .78, -.39, .5, 0, { ry: Math.PI / 2 }), pmG3 = glass(pm, .5, .78, .39, .5, 0, { ry: Math.PI / 2 });
  bulb(pm, 0, .82, 0, 0xffd27a, 2.2, 3.5, .03, 3);
  // soda fountain
  const sf = group(bb, .6, 1.05, 0);
  rbox(sf, 1.1, .7, .45, .03, mat({ color: 0x23262b, rough: .3, metal: .6 }), 0, .35, 0);
  const sodaTex = textTex(512, 256, (x, w, h) => { const cols = ['#d32f2f', '#1e88e5', '#43a047', '#fb8c00']; cols.forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / 4 + 6, 10, w / 4 - 12, h - 20); x.fillStyle = '#fff'; x.font = '900 34px Nunito'; x.textAlign = 'center'; x.fillText(['COLA', 'BLUE', 'LIME', 'ORNG'][i], i * w / 4 + w / 8, h / 2 + 12); }); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1, .5), new THREE.MeshStandardMaterial({ map: sodaTex, emissive: 0xffffff, emissiveMap: sodaTex, emissiveIntensity: .8 })); sp.position.set(0, .45, .23); sf.add(sp);
  for (let i = 0; i < 4; i++) cyl(sf, .015, .015, .08, brass, -.38 + i * .25, .16, .24);
  // cup stacks
  for (let i = 0; i < 4; i++) cyl(bb, .045, .035, .35, mat({ color: i % 2 ? 0xd33a2c : 0xffffff, rough: .6 }), 1.55 + i * .13, 1.22, .1, { seg: 16 });
  // menu boards
  const menu = (t1, items, col) => textTex(768, 432, (x, w, h) => { x.fillStyle = '#120c0a'; x.fillRect(0, 0, w, h); x.strokeStyle = col; x.lineWidth = 8; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = col; x.font = '900 70px Nunito'; x.textAlign = 'center'; x.fillText(t1, w / 2, 100); x.font = '800 38px Nunito'; x.fillStyle = '#f3e7cf'; items.forEach((s, i) => { x.textAlign = 'left'; x.fillText(s[0], 60, 180 + i * 64); x.textAlign = 'right'; x.fillText(s[1], w - 60, 180 + i * 64); }); });
  [['POPCORN', [['SMALL', '4.50'], ['MEDIUM', '6.00'], ['LARGE', '7.50'], ['BUTTER', 'FREE']], '#ffcf3a'], ['DRINKS', [['SMALL', '3.50'], ['MEDIUM', '4.50'], ['LARGE', '5.50'], ['REFILL', '1.00']], '#4fc3f7'], ['CANDY', [['CHOCO', '3.00'], ['GUMMIES', '3.00'], ['MINTS', '2.50'], ['NACHOS', '5.00']], '#ff6e6e']].forEach(([t, it, col], i) => {
    const tx = menu(t, it, col); const g = group(scene, .2 + i * 1.45, 2.9, -5.42); rbox(g, 1.38, .82, .06, .01, dark, 0, 0, 0); const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .74), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .9 })); mm.position.z = .035; g.add(mm); });
  // ---- poster wall (left) with marquee bulbs ----
  const P = lobbyPosters();
  const posters = [];
  [[P.lib, -3.2], [P.cows, -.4], [P.flight, 2.4]].forEach(([tx, z], i) => { const lb = lightbox(scene, 1.2, 1.78, -6.9, 2.05, z, Math.PI / 2, tx, brass, .9); posters.push(lb);
    for (let k = 0; k < 14; k++) { const a = k / 14; const pz = z - .8 + 1.6 * ((k % 7) / 6), py = k < 7 ? 3.1 : 1.0; glow(scene, .05, .05, 0xffe7b0, 3.5, -6.86, py, pz, { ry: Math.PI / 2 }); } });
  // free-standing poster frame near the hosts (the one Kernel must not touch)
  const stand = group(scene, -2.6, 0, -2.4, .35);
  rbox(stand, 1.0, 1.5, .07, .02, brass, 0, 1.25, 0); const sm = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.34), new THREE.MeshStandardMaterial({ map: P.flight, emissive: 0xffffff, emissiveMap: P.flight, emissiveIntensity: .65, roughness: .3 })); sm.position.set(0, 1.25, .04); stand.add(sm);
  rod(stand, V(-.35, 0, -.25), V(0, .55, 0), .015, brass); rod(stand, V(.35, 0, -.25), V(0, .55, 0), .015, brass); cyl(stand, .3, .32, .03, brass, 0, .015, -.05);
  bulb(scene, -2.6, 2.6, -1.6, 0xffd9a8, 1.2, 4, .001, 0);
  // ---- lobby seats (row of 3) ----
  const fab = mat({ tex: T.fabric('#7a1420'), rep: [2, 2], rough: .9, bump: .4 });
  const seats = group(scene, 2.9, 0, -1.6, -Math.PI / 2 + .25);
  for (let i = 0; i < 3; i++) theaterSeat(seats, (i - 1) * .58, 0, 0, fab, dark, brass);
  // ---- stanchions + rope ----
  const ropeM = mat({ color: 0x8a1020, rough: .7, tex: T.fabric('#8a1020'), rep: [8, 1] });
  const posts = [[1.75, 1.55], [2.75, 1.15], [3.75, .75]];
  for (const [x, z] of posts) { cyl(scene, .035, .035, .95, brass, x, .48, z); sph(scene, .055, brass, x, .98, z); cyl(scene, .17, .19, .04, brass, x, .02, z); }
  for (let i = 0; i < posts.length - 1; i++) { const [a, b] = [posts[i], posts[i + 1]]; const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(V(a[0] + (b[0] - a[0]) * u, .9 - .22 * Math.sin(Math.PI * u), a[1] + (b[1] - a[1]) * u)); } tube(scene, pts, .022, ropeM); }
  // wall sconces
  for (const [x, z, ry] of [[-6.9, -4.6, Math.PI / 2], [-6.9, .95, Math.PI / 2], [-6.9, 3.9, Math.PI / 2], [6.9, -2, -Math.PI / 2], [6.9, 2, -Math.PI / 2]]) {
    const g = group(scene, x, 2.6, z, ry); cyl(g, .09, .14, .22, mat({ color: 0xffe9c8, emissive: 0xffc88a, ei: 1.4 }), 0, 0, .14, { cast: false }); box(g, .05, .3, .05, brass, 0, -.15, .05);
    bulb(scene, x + Math.sin(ry) * .2, 2.7, z + Math.cos(ry) * .2, 0xffb874, 2.2, 5, .001, 0);
  }
  // auditorium doors (right wall) with exit sign
  for (const z of [-2, 2]) { const g = group(scene, 6.88, 0, z, -Math.PI / 2); rbox(g, 1.6, 2.4, .1, .02, woodV, 0, 1.2, 0); box(g, .02, 2.3, .12, dark, 0, 1.2, 0); for (const s of [-1, 1]) box(g, .05, .4, .05, brass, s * .12, 1.1, .08);
    const ex = textTex(256, 96, (x, w, h) => { x.fillStyle = '#300'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff3b30'; x.font = '900 64px Nunito'; x.textAlign = 'center'; x.fillText('EXIT', w / 2, 72); }); glow(g, .5, .19, 0xffffff, 1.2, 0, 2.65, .06, { map: ex }); }
  // practical lights
  bulb(scene, 1.6, 3.6, -3.4, 0xffd2a0, 3.5, 7, .001, 0);
  bulb(scene, -3.5, 3.6, 0, 0xffc890, 2.5, 7, .001, 0);
  bulb(scene, 3.5, 3.6, 1.5, 0xffc890, 2.5, 7, .001, 0);
  bulb(scene, 0, 2.4, 3.5, 0xffe0c0, 1.6, 8, .001, 0);
  const noDepth = [front, pmG1, pmG2, pmG3];
  return {
    scene, sun, sunDir, noDepth, bloom: .45, bloomThr: 1.1, exposure: 1.05, aperture: .0008,
    grade: { vig: .38, lift: [.012, .006, .004] },
    charLight: () => ({ dir: V(-.45, .75, .5).normalize(), amb: [.36, .28, .26], sun: [.9, .72, .55], rim: [.25, .12, .06], cloud: 1 }),
    anchors: { stand: V(-2.6, 0, -2.4), seats: V(2.9, 0, -1.6), counter: V(1.6, 0, -3.6) },
  };
}
