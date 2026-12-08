// Painted backdrops (OP03): a wide hand-painted image hung behind the action, a shadow-catching floor, drifting snow,
// optional god rays and a colour key per variant. The camera pans across the painting for vertical framing.
import * as THREE from 'three';
import { godRays } from './sets3d.js';
const loads = window.__texLoads = window.__texLoads || [];
const TEX = {};
function tex(name) { if (TEX[name]) return TEX[name]; const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  loads.push(new Promise(res => { const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; res(); }; im.onerror = () => res(); im.src = `/p3d/bg/${name}.png`; }));
  return (TEX[name] = t); }
function snow(scene, n, col, size, seed = 1) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), B = []; for (let i = 0; i < n; i++) B.push([-9 + 18 * r(), 9 * r(), -4 + 9 * r(), r() * 10, .4 + r() * .6]);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const m = new THREE.PointsMaterial({ color: col, size, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .9 }); const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  return t => { for (let i = 0; i < n; i++) { const [x0, y0, z0, ph, sp] = B[i]; let y = y0 - t * sp * .9; y = ((y % 9) + 9) % 9; P[i * 3] = x0 + Math.sin(t * .8 + ph) * .35 + t * .12; P[i * 3 + 1] = y; P[i * 3 + 2] = z0; } g.attributes.position.needsUpdate = true; };
}
function painted(name, o = {}) {
  return () => { const scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg || 0x101820);
    const H = 18, Wd = H * 1280 / 720, Z = o.z ?? -10;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Wd, H), new THREE.MeshBasicMaterial({ map: tex(name), color: o.col || 0xffffff, toneMapped: false, fog: false }));
    m.position.set(o.x || 0, (o.y ?? 2.0), Z); scene.add(m);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1));
    const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(o.sunX ?? 4, 9, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sun.shadow.radius = 4; scene.add(sun);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ opacity: o.shadow ?? .3, color: o.shadowCol || 0x1a1030 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
    const upd = []; if (o.snow !== false) upd.push(snow(scene, o.n || 420, o.snowCol || 0xffffff, o.size || .06, 7));
    if (o.snow2) upd.push(snow(scene, 160, o.snow2, .12, 19));
    if (o.rays) godRays(scene, [7, 9, -6], [-1, 0, 2], 6, o.rayCol || 0xfff0c8, o.rays, 31);
    return { scene, tint: o.tint || 0xffffff, rim: o.rim || 'rgba(255,240,220,.75)', rimDir: o.rimDir ?? 1, noDrawn: true, update(T) { upd.forEach(f => f(T)); } }; };
}
export const PAINTSETS = {
  dforest: painted('forest', { tint: 0xfff4ea, rim: 'rgba(255,236,200,.8)', rays: .07 }),
  dcliff: painted('forest', { col: 0x8a96c8, tint: 0xc8d0f0, rim: 'rgba(200,215,255,.6)', n: 900, size: .07, x: -6 }),
  dvillage: painted('village', { tint: 0xffe8d8, rim: 'rgba(255,200,150,.8)', rimDir: -1 }),
  dnight: painted('village', { col: 0x5a64a0, tint: 0xa8b0e0, rim: 'rgba(170,190,255,.6)', bg: 0x080c18 }),
  dpink: painted('village', { col: 0xff98c4, tint: 0xffe0ec, rim: 'rgba(255,190,220,.85)', snowCol: 0xffa8cc, snow2: 0xff6aa8, n: 1100, size: .085 }),
  dhut: painted('hut', { tint: 0xffdcb8, rim: 'rgba(255,190,120,.8)', snow: false, rimDir: -1 }),
};
