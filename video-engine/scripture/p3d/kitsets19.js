// JP19 sets: the sun goddess hides in the Heavenly Rock Cave. Built to docs/04-scenery-playbook.md (colour key, landmark,
// overhead, foot props, air), with a mood per set: heaven glows gold, the storm is violet and lit by lightning, the dark world
// is cold navy with watching eyes, the cave party is bonfire orange under a black sky, and the cave opening floods it all with sun.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, rocks, roof, ctex, grass } from './sets3d.js';
import { ground, stones, woodGrain, foliage } from './drawtex.js';
import { torii, shimenawa, lanternString, lightPool, nobori, lattice } from './kit.js';
import { shinden, maple, emaRack, hiwadaTex } from './kit18.js';

const glowSprite = (col, a = 1) => ctex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, w, h); }, null);
function sprite(par, tex, p, s, o = {}) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: o.fog ?? false, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: o.op ?? 1 }));
  m.position.set(...p); m.scale.set(s, o.sy || s, 1); par.add(m); return m; }
// the sun disc: a white-gold core, a soft halo, a slow ring of rays
const sunTex = () => ctex(512, 512, (x, w, h) => { const c = w / 2; x.save(); x.translate(c, c); for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.fillStyle = i % 2 ? 'rgba(255,214,120,.22)' : 'rgba(255,236,170,.16)'; x.beginPath(); x.moveTo(0, -60); x.lineTo(18, -250); x.lineTo(-18, -250); x.fill(); } x.restore();
  const g = x.createRadialGradient(c, c, 20, c, c, 150); g.addColorStop(0, '#fffdf0'); g.addColorStop(.55, '#ffe9a0'); g.addColorStop(.62, 'rgba(255,200,90,.6)'); g.addColorStop(1, 'rgba(255,180,80,0)'); x.fillStyle = g; x.beginPath(); x.arc(c, c, 150, 0, 7); x.fill();
  x.strokeStyle = 'rgba(200,120,40,.55)'; x.lineWidth = 5; x.beginPath(); x.arc(c, c, 92, 0, 7); x.stroke(); }, null);
// rice paddies: flat water squares with rows of green shoots, edged by grassy bunds
const paddyTex = (dead) => ctex(512, 512, (x, w, h) => { x.fillStyle = dead ? '#4a4038' : '#8cc6d8'; x.fillRect(0, 0, w, h); const r = rnd(dead ? 91 : 90);
  for (let i = 0; i < 40; i++) { x.fillStyle = dead ? 'rgba(30,26,24,.25)' : 'rgba(255,255,255,.18)'; x.fillRect(r() * w, r() * h, 60 + r() * 120, 3); }
  for (let row = 0; row < 16; row++) for (let k = 0; k < 16; k++) { const px = 16 + k * 31 + (row % 2) * 6, py = 16 + row * 31; x.strokeStyle = dead ? '#6a5a40' : '#4a9a3a'; x.lineWidth = 3;
    if (dead) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10, py + 6); x.stroke(); } else { x.beginPath(); x.moveTo(px, py + 8); x.lineTo(px - 4, py - 8); x.moveTo(px, py + 8); x.lineTo(px + 5, py - 7); x.stroke(); } }
  x.strokeStyle = dead ? '#3a3026' : '#6aa04a'; x.lineWidth = 16; x.strokeRect(0, 0, w, h); x.strokeStyle = 'rgba(30,24,20,.6)'; x.lineWidth = 3; x.strokeRect(8, 8, w - 16, h - 16); }, [1, 1]);
function paddies(par, x0, z0, nx, nz, size, dead, smashed) { const mat = M(0xffffff, { map: paddyTex(dead) }), r = rnd(77);
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const m = mesh(par, new THREE.PlaneGeometry(size * .96, size * .96), mat, x0 + i * size, .02 + (i + k) % 2 * .01, z0 + k * size, { rx: -Math.PI / 2, cast: false });
    if (smashed && r() < .55) { m.rotation.z = (r() - .5) * .5; m.position.y += r() * .05; } } }
// the cloud sea below heaven: a ring of big puffy sprites under the plateau edge
function cloudSea(scene, top, belly, y = -1.5, seed = 1) { const L = []; const r = rnd(seed); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, R = 40 + r() * 40; L.push([Math.cos(a) * R, y + r() * 3, Math.sin(a) * R - 20, 34 + r() * 26]); } clouds(scene, L, top, belly); }
// sakaki tree with the mirror and the jewels hung in it (the gods' bait)
function sakaki(par, x, z, s = 1, withMirror = true) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g);
  const bark = M(0xffffff, { map: woodGrain('#5a3a26', [1, 2], 191) }); mesh(g, new THREE.CylinderGeometry(.16, .26, 3.2, 8), bark, 0, 1.6, 0, { ink: true });
  [[-.7, 2.6, .5, .3], [.7, 2.9, -.5, -.3], [0, 3.4, 0, 0]].forEach(([bx, by, rz]) => mesh(g, new THREE.CylinderGeometry(.06, .1, 1.4, 6), bark, bx * .6, by - .4, 0, { rz: rz * 1.6, ink: true }));
  const lf = M(0xffffff, { map: foliage('#2f6a3a', 192) }); [[0, 3.6, 0, 1.3], [-.9, 3.0, .2, 1.0], [.9, 3.2, -.1, 1.0], [-.4, 2.4, .5, .8], [.5, 2.5, .4, .8]].forEach(([fx, fy, fz, fs]) => mesh(g, new THREE.IcosahedronGeometry(fs, 1), lf, fx, fy, fz, { s: [1, .7, 1], ink: true }));
  if (!withMirror) return { g };
  const mir = new THREE.Group(); mir.position.set(.15, 1.75, 1.3); mir.rotation.y = .7; g.add(mir);
  mesh(mir, new THREE.CylinderGeometry(.58, .58, .07, 32), M(0xb08a3a, { emissive: 0x3a2808 }), 0, 0, 0, { rx: Math.PI / 2, ink: true });
  const face = mesh(mir, new THREE.CircleGeometry(.48, 32), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), 0, 0, .04); const gl = sprite(mir, glowSprite('rgba(255,240,190,1)'), [0, 0, .1], 1.6, { add: true, op: .5 });
  const jw = ['#2ab08a', '#e8402e', '#3a6ad8', '#f2c84a', '#9a4ad8']; for (let i = 0; i < 9; i++) { const a = -1.3 + i * .32; mesh(g, new THREE.SphereGeometry(.09, 10, 8), M(new THREE.Color(jw[i % 5]).getHex(), { emissive: new THREE.Color(jw[i % 5]).multiplyScalar(.25).getHex() }), Math.sin(a) * .9, 2.95 - Math.cos(a) * .35, .7, { s: [1, 1.4, .8] }); }
  return { g, glint(t) { gl.material.opacity = .35 + .25 * Math.max(0, Math.sin(t * 2.3)); face.material.color.setHSL(.12, .9, .82 + .12 * Math.max(0, Math.sin(t * 2.3 + 1))); } };
}
// a bonfire: log stack + flickering flame sprites + a pool of warm light
const flameTex = () => ctex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(.35, 'rgba(255,170,50,1)'); g.addColorStop(.75, 'rgba(230,70,30,.8)'); g.addColorStop(1, 'rgba(200,40,20,0)'); x.fillStyle = g;
  x.beginPath(); x.moveTo(w * .5, 0); x.bezierCurveTo(w * .9, h * .4, w, h * .8, w * .5, h); x.bezierCurveTo(0, h * .8, w * .1, h * .4, w * .5, 0); x.fill(); }, null);
function bonfire(par, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); const lg = M(0xffffff, { map: woodGrain('#4a2e1e', [1, 1], 193) });
  for (let i = 0; i < 5; i++) mesh(g, new THREE.CylinderGeometry(.07, .08, 1.1, 6), lg, 0, .3, 0, { rz: .9, ry: i * 1.25, ink: true });
  const ft = flameTex(), fl = [0, 1, 2].map(i => sprite(g, ft, [(i - 1) * .14, .75, 0], .7, { sy: 1.4, add: true }));
  const glow = sprite(g, glowSprite('rgba(255,150,60,1)'), [0, .8, 0], 4, { add: true, op: .45 }); lightPool(g, 0, 0, 2.4, 'rgba(255,150,70,1)', .5);
  const pl = new THREE.PointLight(0xff9a50, 6, 9, 1.6); pl.position.set(0, 1.2, 0); g.add(pl);
  return t => { fl.forEach((f, i) => { const k = Math.sin(t * (11 + i * 3) + i) * .5 + .5; f.scale.set(.6 + .2 * k, 1.2 + .5 * k, 1); f.position.x = (i - 1) * .14 + Math.sin(t * 7 + i) * .04; }); glow.material.opacity = .38 + .1 * Math.sin(t * 13); pl.intensity = 5 + 1.6 * Math.sin(t * 17) + Math.sin(t * 7.3); }; }
const rockTex = (base, seed) => ctex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rnd(seed);
  for (let i = 0; i < 70; i++) { x.fillStyle = r() < .5 ? 'rgba(40,30,30,.16)' : 'rgba(255,240,220,.12)'; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 60, 12 + r() * 40, r() * 3, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(30,20,20,.55)'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { let px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - .5) * 90; py += 20 + r() * 40; x.lineTo(px, py); } x.stroke(); } }, [1, 1]);
// the cliff with the Heavenly Rock Cave: stacked inked boulders, a dark mouth, the great round stone
function caveCliff(par, mode) { const g = new THREE.Group(); g.position.set(0, 0, -9); par.add(g); const st = M(0xffffff, { map: rockTex('#7a6e66', 194) }), r = rnd(195);
  for (let i = 0; i < 46; i++) { const a = i / 46, x = (a - .5) * 34, y = r() * 9 + Math.abs(x) * .25, sz = 1.6 + r() * 2.6; if (Math.abs(x) < 2.6 && y < 5) continue; mesh(g, new THREE.DodecahedronGeometry(sz, 0), st, x, y, -1 - r() * 3, { rx: r() * 3, ry: r() * 3, ink: true }); }
  for (let i = 0; i < 14; i++) mesh(g, new THREE.DodecahedronGeometry(2.2 + r() * 2, 0), st, (r() - .5) * 30, 10 + r() * 6, -3 - r() * 3, { ry: r() * 3, ink: true });
  const mouth = new THREE.Shape(); mouth.moveTo(-2.4, 0); mouth.lineTo(-2.4, 2.6); mouth.quadraticCurveTo(0, 5.4, 2.4, 2.6); mouth.lineTo(2.4, 0);
  mesh(g, new THREE.ShapeGeometry(mouth), new THREE.MeshBasicMaterial({ color: mode === 'open' ? 0xfff2c8 : 0x0a0608 }), 0, 0, -.2, { cast: false });
  const bx0 = mode === 'open' ? 4.8 : mode === 'day' ? 5.2 : 0;
  const R = 2.5, boulder = mesh(g, new THREE.DodecahedronGeometry(R, 1), M(0xffffff, { map: rockTex('#9a8c80', 196) }), bx0, R * .92, bx0 ? .8 : .4, { s: [1, .95, .7], ink: true }); boulder.userData.x0 = bx0;
  let crack = null; if (mode === 'crack') { crack = sprite(g, glowSprite('rgba(255,240,190,1)'), [-2.2, 2.4, .6], 4.2, { sy: 7.5, add: true, op: 1 }); sprite(g, glowSprite('rgba(255,250,220,1)'), [-2.25, 2.4, .7], 1.2, { sy: 6, add: true, op: 1 }); const lp = new THREE.PointLight(0xffe0a0, 14, 16, 1.4); lp.position.set(-2.4, 2.4, 2); g.add(lp); godRays(par, [-2.3, 3, -9], [-2, 1, 8], 7, 0xffe6a8, .1, 197); }
  if (mode === 'open') { sprite(g, glowSprite('rgba(255,244,200,1)'), [0, 2.4, .5], 10, { add: true, op: .6 }); godRays(par, [0, 3, -9.5], [0, 1, 10], 14, 0xfff0c0, .14, 198); }
  if (mode === 'open') shimenawa(g, [-3.1, 4.6, .9], [3.1, 4.6, .9], { r: .16, droop: .5 });
  return { g, boulder, crack }; }

// ===== heaven (the High Plain of Heaven). Key: gold sky, white cloud sea, green paddies, vermilion and gold hall; air: drifting gold motes.
// mode 'storm': the storm god's rampage: violet sky, rain, lightning flashes, flattened paddies, a hole in the weaving hall's roof.
function heavenSet(storm) { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(storm ? 0x2a1e44 : 0xffe2b0, storm ? 26 : 40, 160);
  skyDome(scene, storm ? [[0, '#0a0618'], [.45, '#2a1648'], [.8, '#5a3a78'], [1, '#8a6aa0']] : [[0, '#3a8ad8'], [.45, '#8ac4ec'], [.78, '#ffe0a8'], [1, '#fff0d0']], null);
  if (!storm) { const s = sprite(scene, sunTex(), [14, 30, -110], 70); s.material.fog = false; }
  lights(scene, storm ? { sky: 0x8a70c8, ground: 0x1a1030, hemi: 1.1, sunCol: 0xb8a0ff, sun: 1.4, sunP: [10, 30, -40], box: 30, fill: [0x6a4ac8, .5, [0, 4, 10]] }
                      : { sky: 0xfff0d0, ground: 0x8a9ab0, hemi: 1.3, sunCol: 0xffd890, sun: 2.5, sunP: [14, 26, -40], box: 30, fill: [0xb0d0ff, .45, [-10, 8, 20]] });
  mesh(scene, new THREE.CircleGeometry(48, 48), M(0xffffff, { map: ground(storm ? '#5a5248' : '#c8d89a', { pebbles: 500, scribbles: 30 }, [14, 14], 901) }), 0, 0, -10, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(3.4, 40), M(0xffffff, { map: stones(storm ? '#6a625a' : '#e8dcc4', 8, [1, 10], 902) }), 0, .015, -8, { rx: -Math.PI / 2, cast: false });
  paddies(scene, -15, -22, 5, 6, 2.6, false, storm); paddies(scene, 5, -22, 5, 6, 2.6, false, storm);
  const hall = shinden(scene, 0, -30, { w: 12, d: 7, s: 1.2 }); void hall;
  if (storm) { mesh(scene, new THREE.CircleGeometry(1.6, 9), new THREE.MeshBasicMaterial({ color: 0x0a0608 }), 1.4, 7.6, -25.6, { rx: -1.0, cast: false }); }
  torii(scene, 0, 4, 1.5, 0xd8442c); torii(scene, 0, -12, 1.2, 0xd8442c);
  for (let i = 0; i < 10; i++) { const r = rnd(910 + i), x = (i % 2 ? 1 : -1) * (12 + r() * 10), z = -40 + i * 5, sc = 1.2 + r() * .5; if (i % 3) pine(scene, x, z, sc, 915 + i); else sakaki(scene, x, z, sc, false); }
  lanternString(scene, [-4, 3.4, -12.4], [4, 3.4, -12.4], { n: 7, droop: .3, col: storm ? '#a88ad8' : '#f2d27a' });
  [-1, 1].forEach(sd => [0, -6].forEach((z, i) => nobori(scene, sd * 3.2, z, { col: ['#f2f2ea', '#d8342a'][i], seed: 920 + i + (sd > 0) * 2, ry: sd * -.3 })));
  cloudSea(scene, storm ? '#6a5a8a' : '#ffffff', storm ? '#2a1e44' : '#f6d8b8', -2, 930);
  clouds(scene, storm ? [[-40, 26, -90, 70], [30, 30, -100, 80], [-5, 34, -120, 90]] : [[-50, 40, -140, 50], [40, 52, -160, 60]], storm ? '#4a3a6a' : '#ffffff', storm ? '#140c24' : '#f8dcc0');
  if (!storm) godRays(scene, [14, 26, -60], [0, 0, 4], 12, 0xffe2a0, .08, 940);
  const motes = particles(scene, storm ? 900 : 220, storm ? [-14, 14, 0, 14, -16, 10] : [-10, 10, 0, 8, -20, 10], storm ? 0xd8d0ff : 0xffe08a, storm ? .5 : .1, 941, storm ? { fall: 15, dx: .2, wind: -2, op: .5 } : { fall: -.15, dx: .3, wind: .1 });
  const ms = mist(scene, [[-10, 1, -20, 12], [10, 1, -24, 12]], storm ? 'rgba(120,100,170,1)' : 'rgba(255,240,214,1)', storm ? .25 : .14);
  let bolt = null; if (storm) { bolt = new THREE.AmbientLight(0xd8d0ff, 0); scene.add(bolt); }
  scene.userData.occ = occReset();
  return { scene, tint: storm ? 0xd8d0ff : 0xfff6e6, rim: storm ? 'rgba(190,170,255,.7)' : 'rgba(255,220,150,.65)', rimDir: 1,
    update(t) { motes(t); ms(t); if (bolt) { const f = t % 3.1; bolt.intensity = f < .08 || (f > .16 && f < .22) ? 3.2 : 0; } } };
}

// ===== darkworld: the world after the sun hid. Key: navy black, cold violet haze, dead paddies; accent: rows of glowing evil eyes and will-o'-wisps.
function darkSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0c0a1c, 10, 70);
  skyDome(scene, [[0, '#020208'], [.6, '#080818'], [1, '#1a1430']], null);
  lights(scene, { sky: 0x6a6ab8, ground: 0x14102a, hemi: 1.35, sunCol: 0x8a8ad8, sun: 1.0, sunP: [6, 20, -30], box: 30, fill: [0x8a50c8, .5, [0, 3, 8]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#3a342e', { pebbles: 600, scribbles: 40 }, [20, 20], 950) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  paddies(scene, -14, -18, 4, 5, 2.8, true, true); paddies(scene, 5, -18, 4, 5, 2.8, true, true);
  for (let i = 0; i < 10; i++) { const r = rnd(951 + i); pine(scene, (i % 2 ? 1 : -1) * (8 + r() * 12), -36 + i * 4, 1.3 + r() * .5, 960 + i); }
  rocks(scene, 30, [-16, 16, -30, 4], 952, 0x4a4650);
  const bark = M(0xffffff, { map: woodGrain('#3a2e2a', [1, 2], 955) }), rr = rnd(956);
  [[-5.5, -6], [6, -9], [-9, -15], [10, -18], [-3, -24], [4, -28]].forEach(([x, z], i) => { const tg = new THREE.Group(); tg.position.set(x, 0, z); scene.add(tg); const H = 3 + rr() * 2;
    mesh(tg, new THREE.CylinderGeometry(.08, .22, H, 6), bark, 0, H / 2, 0, { rz: (rr() - .5) * .2, ink: true });
    for (let k = 0; k < 4; k++) mesh(tg, new THREE.CylinderGeometry(.03, .07, 1.4 + rr(), 5), bark, (rr() - .5) * .6, H * (.55 + k * .12), 0, { rz: (k % 2 ? 1 : -1) * (.7 + rr() * .5), ink: true }); });
  [[-9, -10], [9, -14]].forEach(([x, z], i) => { const hg = new THREE.Group(); hg.position.set(x, 0, z); hg.rotation.y = i ? -.5 : .4; scene.add(hg); const wd = M(0xffffff, { map: woodGrain('#4a3a30', [2, 1], 957 + i) });
    mesh(hg, new THREE.BoxGeometry(3, 1.8, 2.4), wd, 0, .9, 0, { ink: true }); const rf = mesh(hg, new THREE.BoxGeometry(3.6, .15, 2.0), M(0x3a3028), .2, 2.0, .3, { rz: .35, ink: true }); void rf; });
  const eyeT = ctex(128, 64, (x, w, h) => { [[38, 32], [90, 32]].forEach(([cx, cy]) => { const g = x.createRadialGradient(cx, cy, 2, cx, cy, 22); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffd23a'); g.addColorStop(1, 'rgba(255,60,30,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, 22, 13, 0, 0, 7); x.fill(); x.fillStyle = '#140808'; x.fillRect(cx - 2, cy - 9, 4, 18); }); }, null);
  const r = rnd(953), eyes = []; for (let i = 0; i < 26; i++) { const e = sprite(scene, eyeT, [(r() - .5) * 30, .6 + r() * 4, -6 - r() * 24], .9 + r() * .7, { sy: (.9 + r() * .7) * .5, add: true }); eyes.push([e, r() * 6, e.scale.y]); }
  const wisp = glowSprite('rgba(140,200,255,1)'), wisps = []; for (let i = 0; i < 9; i++) wisps.push([sprite(scene, wisp, [0, 0, 0], .9, { add: true, op: .8 }), r() * 6, (r() - .5) * 16, -4 - r() * 16]);
  const ms = mist(scene, [[-10, .8, -8, 14], [10, .8, -12, 14], [0, .5, -20, 18]], 'rgba(90,70,150,1)', .3);
  scene.userData.occ = occReset();
  return { scene, tint: 0xb8b8ff, rim: 'rgba(160,150,255,.6)', rimDir: 1, update(t) { ms(t);
    eyes.forEach(([e, ph, sy]) => { const b = ((t * .5 + ph) % 3) < .12 ? .1 : 1; e.scale.y = sy * b; e.position.x += Math.sin(t * .7 + ph) * .002; });
    wisps.forEach(([w, ph, x, z]) => w.position.set(x + Math.sin(t * .6 + ph) * 1.5, 1.4 + Math.sin(t * 1.3 + ph) * .5, z + Math.cos(t * .5 + ph))); } };
}

// ===== the Heavenly Rock Cave. mode 'closed' (the party: black sky, bonfires, sakaki tree with mirror, the upturned tub stage),
// 'crack' (the stone rolled a little: a blade of sunlight out of the gap), 'open' (the stone rolled aside, the rope across, sunlight floods out).
function caveSet(mode) { occReset(); const lit = mode === 'open' || mode === 'day', scene = new THREE.Scene(); scene.fog = new THREE.Fog(lit ? 0xffe8c0 : 0x140a10, lit ? 30 : 14, lit ? 140 : 60);
  skyDome(scene, lit ? [[0, '#3a8ad8'], [.5, '#8ac4ec'], [.82, '#ffe0a8'], [1, '#fff4d8']] : [[0, '#030208'], [.6, '#0c0a1a'], [1, '#2a1424']], null);
  lights(scene, lit ? { sky: 0xfff0d0, ground: 0x8a9ab0, hemi: 1.35, sunCol: 0xffe0a0, sun: 2.6, sunP: [0, 12, -6], box: 30, fill: [0xb0d0ff, .4, [0, 8, 20]] }
                    : { sky: 0x3a3060, ground: 0x0a0408, hemi: .7, sunCol: 0x6a6aa8, sun: .6, sunP: [8, 20, -10], box: 30, fill: [0xff8a40, .6, [0, 3, 8]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground(lit ? '#b8a888' : '#5a4a40', { pebbles: 800, scribbles: 50 }, [20, 20], 970) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const cv = caveCliff(scene, mode);
  const sk = sakaki(scene, -4.6, -4.2, 1.0, true);
  const tub = new THREE.Group(); tub.position.set(3.4, 0, -3.2); scene.add(tub); mesh(tub, new THREE.CylinderGeometry(.95, 1.1, .8, 18), M(0xffffff, { map: woodGrain('#a86a3a', [3, 1], 971) }), 0, .4, 0, { ink: true });
  [.12, .68].forEach(y => mesh(tub, new THREE.TorusGeometry(1.02 - y * .1, .04, 6, 24), M(0x3a2a1e), 0, y, 0, { rx: Math.PI / 2 }));
  const fires = (lit || mode === 'empty') ? [] : [[-6.5, 1], [6.8, .6], [-2.2, 3.4], [2.6, 3.8], [-9, -3], [9.5, -2.5]].map(([x, z]) => bonfire(scene, x, z, 1));
  [-1, 1].forEach(sd => [2, -2].forEach((z, i) => nobori(scene, sd * (7.6 + i), z, { col: ['#f2f2ea', '#d8342a'][i], seed: 980 + i + (sd > 0) * 2, ry: sd * -.4 })));
  for (let i = 0; i < 8; i++) { const r = rnd(985 + i); pine(scene, (i % 2 ? 1 : -1) * (13 + r() * 8), -16 + i * 4, 1.4 + r() * .5, 990 + i); }
  if (lit) grass(scene, 160, [-14, 14, -6, 2], 972, [0x6a9a3a, 0x7aa848, 0x5a8a34], .3); else rocks(scene, 22, [-12, 12, -6, 6], 974, 0x5a4a44);
  const sparks = particles(scene, lit ? 200 : 260, [-10, 10, 0, 7, -8, 8], lit ? 0xfff0b0 : 0xffb050, .12, 973, { fall: -.6, dx: .4, wind: .2 });
  const ms = mist(scene, [[-8, 1.2, -6, 12], [8, 1.2, -6, 12]], lit ? 'rgba(255,240,210,1)' : 'rgba(120,60,60,1)', lit ? .16 : .22);
  scene.userData.occ = occReset();
  return { scene, tint: lit ? 0xfff6e6 : 0xffd8b8, rim: lit ? 'rgba(255,230,170,.75)' : 'rgba(255,150,80,.7)', rimDir: -1,
    update(t, sh, lt) { sparks(t); ms(t); fires.forEach(f => f(t)); if (sk.glint) sk.glint(t); if (cv.crack) cv.crack.material.opacity = .75 + .2 * Math.sin(t * 9);
      const rl = sh && sh.o && sh.o.roll, b = cv.boulder; if (rl) { const u = Math.min(1, Math.max(0, (lt - rl[0]) / (rl[1] - rl[0]))), e = u * u * (3 - 2 * u), x = rl[2] + (rl[3] - rl[2]) * e; b.position.x = x; b.rotation.z = -(x - b.userData.x0) / 2.5; b.position.y = 2.5 * .92 + (u > .98 ? Math.sin((lt - rl[1]) * 30) * .03 * Math.exp(-(lt - rl[1]) * 6) : 0); } else { b.position.x = b.userData.x0; b.rotation.z = 0; } } };
}

// ===== caveInside: inside the Heavenly Rock Cave. Key: near-black rock lit only by her halo (gold) and by thin seams of daylight
// round the stone at the mouth (behind her, at -z); a straw mat where she sits.
function caveInsideSet() { occReset(); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07040a); scene.fog = new THREE.Fog(0x0a060c, 8, 30);
  lights(scene, { sky: 0x3a2a40, ground: 0x0a0408, hemi: .7, sunCol: 0xffd890, sun: .5, sunP: [0, 6, -8], box: 20, fill: [0xffc860, .9, [0, 2.5, 1]] });
  const st = M(0xffffff, { map: rockTex('#4a3e3a', 1050) }), r = rnd(1051);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, R = 7 + r() * 2; mesh(scene, new THREE.DodecahedronGeometry(2 + r() * 1.6, 0), st, Math.cos(a) * R, 1 + r() * 5, Math.sin(a) * R - 2, { ry: r() * 3, ink: true }); }
  for (let i = 0; i < 12; i++) mesh(scene, new THREE.DodecahedronGeometry(2.5, 0), st, (r() - .5) * 12, 7 + r() * 2, (r() - .5) * 12 - 2, { ink: true });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: ground('#3a3030', { pebbles: 500, scribbles: 30 }, [8, 8], 1052) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const b = mesh(scene, new THREE.DodecahedronGeometry(2.5, 1), M(0xffffff, { map: rockTex('#5a4e48', 1053) }), 0, 2.3, -7.2, { s: [1, .95, .7], ink: true });
  const seam = glowSprite('rgba(255,236,170,1)'), seams = [[-2.3, 2.6, 1.2, 5], [2.3, 2.3, 1.0, 4.5], [0, 4.6, 4, .8]].map(([x, y, w, h]) => sprite(scene, seam, [x, y, -7.6], w, { sy: h, add: true, op: .7 }));
  mesh(scene, new THREE.PlaneGeometry(2.4, 1.6), M(0xffffff, { map: woodGrain('#c8a86a', [4, 1], 1054) }), 0, .02, 0, { rx: -Math.PI / 2, cast: false });
  const hl = new THREE.PointLight(0xffd070, 9, 10, 1.5); hl.position.set(0, 2.2, .4); scene.add(hl);
  const dust = particles(scene, 120, [-4, 4, 0, 5, -6, 3], 0xffd890, .06, 1055, { fall: -.05, dx: .2, wind: .05 });
  scene.userData.occ = occReset();
  return { scene, tint: 0xffe0c0, rim: 'rgba(255,200,120,.7)', rimDir: -1, update(t) { dust(t); seams.forEach((m, i) => { m.material.opacity = .55 + .25 * Math.sin(t * (2 + i) + i); }); hl.intensity = 8 + Math.sin(t * 3) * .8; } };
}

// ===== shrine today: a shrine hall with a giant twisted rope over its front (Izumo style), the payoff. Key: clear blue, warm wood, straw gold.
function ropeShrineSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf6e2c8, 40, 150);
  skyDome(scene, [[0, '#3a84d8'], [.5, '#86c0ea'], [.82, '#f6dcb0'], [1, '#ffeccc']], { p: [-30, 22, -80], s: 60, col: 'rgba(255,226,180,1)', disc: 4, discCol: 0xfff4d8 });
  lights(scene, { sky: 0xffe8d0, ground: 0x6a6a8a, hemi: 1.3, sunCol: 0xffd0a0, sun: 2.3, sunP: [-20, 18, -10], box: 30, fill: [0xb0c8ff, .45, [10, 8, 20]] });
  mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#e2d6c0', { pebbles: 1400, scribbles: 40 }, [20, 20], 1001) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  mesh(scene, new THREE.PlaneGeometry(4, 50), M(0xffffff, { map: stones('#c8c0b0', 8, [1, 12], 1002) }), 0, .01, -4, { rx: -Math.PI / 2, cast: false });
  const hall = new THREE.Group(); hall.position.set(0, 0, -12); scene.add(hall); const wood = M(0xffffff, { map: woodGrain('#b8946a', [1, 1], 1003) });
  mesh(hall, new THREE.BoxGeometry(14, .8, 8), M(0xffffff, { map: stones('#a8a090', 2, [6, 1], 1004) }), 0, .4, 0, { ink: true });
  for (let i = 0; i < 6; i++) mesh(hall, new THREE.CylinderGeometry(.3, .32, 4.4, 12), wood, -6 + i * 2.4, 2.9, 3.6, { ink: true });
  mesh(hall, new THREE.BoxGeometry(13, 3.6, .2), M(0xffffff, { map: lattice('#a87a4a') }), 0, 2.8, 3.2); roof(hall, 16, 11, 5, M(0xffffff, { map: hiwadaTex() }), M(0x5a4030), 0, 5.2, 0);
  // the giant rope: thick twisted straw, fat in the middle, with tassels and white paper zigzags
  const ropeG = new THREE.Group(); ropeG.position.set(0, 5.1, -7.9); scene.add(ropeG); const straw = M(0xffffff, { map: woodGrain('#e2c27a', [6, 1], 1005) }), straw2 = M(0xd8b060);
  for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, x = (u - .5) * 11, th = 1 - Math.pow(Math.abs(u - .5) * 2, 2), a = u * 26 + k * 2.09; pts.push(new THREE.Vector3(x, -th * .7 + Math.sin(a) * .28 * th, Math.cos(a) * .28 * th)); }
    mesh(ropeG, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, .1 + .3 * .5, 10), k ? straw2 : straw, 0, 0, 0, { ink: true }); }
  [-2.6, 0, 2.6].forEach(x => mesh(ropeG, new THREE.ConeGeometry(.32, 1.4, 10), straw, x, -1.6, 0, { rx: Math.PI, ink: true }));
  const shide = ctex(64, 128, (x, w, h) => { x.fillStyle = '#fbfaf6'; x.beginPath(); x.moveTo(8, 0); x.lineTo(40, 0); x.lineTo(40, 30); x.lineTo(56, 30); x.lineTo(56, 64); x.lineTo(40, 64); x.lineTo(40, 98); x.lineTo(24, 98); x.lineTo(24, 64); x.lineTo(8, 64); x.closePath(); x.fill(); x.strokeStyle = '#2a2420'; x.lineWidth = 3; x.stroke(); }, null);
  [-4.2, -1.3, 1.3, 4.2].forEach(x => mesh(ropeG, new THREE.PlaneGeometry(.5, 1), new THREE.MeshBasicMaterial({ map: shide, transparent: true, alphaTest: .4, side: THREE.DoubleSide }), x, -1.0, .45));
  torii(scene, 0, 8, 1.5, 0x6a6a72); emaRack(scene, -5.4, 4, .5); emaRack(scene, 5.4, 4, -.5);
  [[-7, 2, 1.2, 1], [7, -1, 1.3, 2], [-8, -9, 1.4, 3], [8, -11, 1.3, 4]].forEach(([x, z, s, sd]) => maple(scene, x, z, s, 1010 + sd, ['#3a8a3a', '#4a9a44', '#5aaa4a', '#2f7a34']));
  for (let i = 0; i < 8; i++) { const r = rnd(1020 + i); pine(scene, (i % 2 ? 1 : -1) * (14 + r() * 6), -36 + i * 6, 1.4 + r() * .5, 1030 + i); }
  clouds(scene, [[-50, 50, -160, 50], [40, 66, -180, 60]], '#ffffff', '#c8dcf4'); godRays(scene, [-20, 18, -10], [2, -2, 4], 10, 0xffe0b0, .07, 1040);
  const motes = particles(scene, 120, [-7, 7, 0, 6, -14, 8], 0xfff0c0, .08, 1041, { fall: -.1, dx: .3, wind: .1 });
  scene.userData.occ = occReset();
  return { scene, tint: 0xfff4ea, rim: 'rgba(255,214,160,.6)', rimDir: -1, update(t) { motes(t); ropeG.rotation.z = Math.sin(t * .8) * .008; } };
}

export const SETS19 = { heaven: () => heavenSet(false), heavenStorm: () => heavenSet(true), darkWorld: darkSet, caveParty: () => caveSet('closed'),
  caveCrack: () => caveSet('crack'), caveOpen: () => caveSet('open'), caveDay: () => caveSet('day'), caveEmpty: () => caveSet('empty'), caveInside: caveInsideSet, ropeShrine: ropeShrineSet };
