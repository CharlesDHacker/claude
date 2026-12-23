// AV series sets ("Zib's Time Tours"): no ties to Japan.
// shipDeck: the inside of Zib's ship: a dark navy observation deck with a gridded metal floor, cyan light strips, ribbed walls,
//   a huge window onto Earth and the stars, and round hologram pedestals glowing cyan (holograms stand on them at y = .32).
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, particles, ctex, glowTex } from './sets3d.js';

const spr = (par, tex, s, op = 1, add = true, sy) => { const m = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: tex, opacity: op }, add ? { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false } : { transparent: true, depthWrite: false, fog: false }))); m.scale.set(s, sy || s, 1); par.add(m); return m; };
const gridTex = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#1a2236'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a3a5a'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); }
  x.fillStyle = 'rgba(90,240,255,.25)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * w / 4 + 8, j * h / 4 + 8, 4, 0, 7); x.fill(); } }, [10, 10]);
const earthTex = () => ctex(1024, 1024, (x, w, h) => { const c = w / 2, R = w * .46; const g = x.createRadialGradient(c - R * .3, c - R * .3, R * .1, c, c, R); g.addColorStop(0, '#5ab0ff'); g.addColorStop(1, '#1a4aa8'); x.fillStyle = g; x.beginPath(); x.arc(c, c, R, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(c, c, R, 0, 7); x.clip(); x.fillStyle = '#4aa85a'; [[.35, .35, .18, .12], [.62, .42, .14, .2], [.45, .7, .2, .1], [.75, .72, .08, .12], [.22, .6, .08, .14]].forEach(([a, b, rx, ry]) => { x.beginPath(); x.ellipse(a * w, b * h, rx * w, ry * h, a * 3, 0, 7); x.fill(); });
  x.fillStyle = 'rgba(255,255,255,.75)'; [[.3, .25, .2, .03], [.6, .55, .22, .025], [.4, .85, .18, .03]].forEach(([a, b, rx, ry]) => { x.beginPath(); x.ellipse(a * w, b * h, rx * w, ry * h, -.2, 0, 7); x.fill(); });
  const sh = x.createLinearGradient(c - R, 0, c + R, 0); sh.addColorStop(0, 'rgba(0,0,20,0)'); sh.addColorStop(.6, 'rgba(0,0,20,.1)'); sh.addColorStop(1, 'rgba(0,0,20,.7)'); x.fillStyle = sh; x.fillRect(0, 0, w, h); x.restore();
  x.strokeStyle = 'rgba(140,210,255,.8)'; x.lineWidth = 10; x.beginPath(); x.arc(c, c, R + 4, 0, 7); x.stroke(); }, null);
const starsTex = () => ctex(1024, 512, (x, w, h) => { x.fillStyle = '#04060e'; x.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .8 + .2})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 1.8, 0, 7); x.fill(); } }, null);
function shipDeckSet() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0a1020, 12, 40); scene.background = new THREE.Color(0x060a16);
  lights(scene, { sky: 0x8ab8ff, ground: 0x0a1020, hemi: 1.0, sunCol: 0xb8e0ff, sun: 1.4, sunP: [-3, 8, 6], box: 14, fill: [0x3ae0ff, .7, [0, 2, 4]] });
  mesh(scene, new THREE.PlaneGeometry(40, 40), M(0xffffff, { map: gridTex() }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  const wall = M(0x2a3550), rib = M(0x3a4a6a), strip = new THREE.MeshBasicMaterial({ color: 0x5af0ff });
  // the back wall with a huge window onto space and Earth
  mesh(scene, new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: starsTex() }), 0, 3.6, -6.2, { cast: false });
  const earth = mesh(scene, new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: earthTex(), transparent: true }), 2.2, 3.8, -6.1, { cast: false });
  spr(scene, glowTex('rgba(90,170,255,1)'), 7, .35).position.set(2.2, 3.8, -6.0);
  [[-7.5, 3.5, 3, 7], [7.5, 3.5, 3, 7]].forEach(([x, y, w, h]) => mesh(scene, new THREE.BoxGeometry(w, h, .4), wall, x, y, -6, { ink: true }));
  mesh(scene, new THREE.BoxGeometry(16, .8, .5), wall, 0, 7.2, -6, { ink: true }); mesh(scene, new THREE.BoxGeometry(16, .6, .5), wall, 0, .3, -6, { ink: true });
  for (let i = -3; i <= 3; i++) mesh(scene, new THREE.BoxGeometry(.25, 7, .25), rib, i * 2.2, 3.5, -5.8, { ink: true });
  [-1, 1].forEach(sd => { mesh(scene, new THREE.BoxGeometry(.4, 7, 14), wall, sd * 6, 3.5, 0, { ink: true }); for (let k = 0; k < 6; k++) mesh(scene, new THREE.BoxGeometry(.06, .06, 12), strip, sd * 5.78, 1 + k * .9, 0); });
  // hologram pedestals: low glowing discs
  const PED = [[-3.6, -2.6], [-1.8, -3.4], [0, -2.0], [1.8, -3.4], [3.6, -2.6], [-2.6, .4], [2.6, .4]];
  const peds = PED.map(([x, z]) => { mesh(scene, new THREE.CylinderGeometry(.55, .65, .3, 24), M(0x3a4a6a), x, .15, z, { ink: true }); const top = mesh(scene, new THREE.CylinderGeometry(.5, .5, .02, 24), new THREE.MeshBasicMaterial({ color: 0x5af0ff }), x, .31, z, { cast: false });
    const beam = spr(scene, glowTex('rgba(90,240,255,1)'), 1.3, .3, true, 3.2); beam.position.set(x, 1.5, z); return [top, beam]; });
  const motes = particles(scene, 80, [-5, 5, .2, 5, -5, 3], 0x9af4ff, .05, 3001, { hover: true, add: true, twinkle: true });
  scene.userData.occ = occReset();
  return { scene, tint: 0xd8f0ff, rim: 'rgba(90,240,255,.7)', rimDir: 1, update(T) { motes(T); earth.rotation.z = T * .01; peds.forEach(([t, b], i) => { b.material.opacity = .22 + .1 * Math.sin(T * 3 + i); }); } };
}
export const SETSAV = { shipDeck: shipDeckSet };
