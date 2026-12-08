// Procedural realistic street world. Everything built from code.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const U = { uT: { value: 0 } };

export function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// tileable value noise
function makeNoise(seed) {
  const R = rng(seed), p = new Float32Array(65536); for (let i = 0; i < 65536; i++) p[i] = R();
  return (x, y, per) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const m = k => ((k % per) + per) % per & 255;
    const x0 = m(xi), x1 = m(xi + 1), y0 = m(yi) << 8, y1 = m(yi + 1) << 8;
    const a = p[x0 + y0], b = p[x1 + y0], c = p[x0 + y1], d = p[x1 + y1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
const N1 = makeNoise(7);
export function fbm(u, v, f, oct = 4) { let s = 0, a = .5, t = 0; for (let i = 0; i < oct; i++) { s += a * N1(u * f, v * f, f); t += a; a *= .5; f *= 2; } return s / t; }

// generate color + bump canvases; fn(u,v) -> [r,g,b,h] (0..1)
function gen(size, fn) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const b = document.createElement('canvas'); b.width = b.height = size;
  const cx = c.getContext('2d'), bx = b.getContext('2d');
  const ci = cx.createImageData(size, size), bi = bx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = fn(x / size, y / size), k = (y * size + x) * 4;
    ci.data[k] = o[0] * 255; ci.data[k + 1] = o[1] * 255; ci.data[k + 2] = o[2] * 255; ci.data[k + 3] = 255;
    const h = o[3] * 255; bi.data[k] = bi.data[k + 1] = bi.data[k + 2] = h; bi.data[k + 3] = 255;
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0);
  return { c, b, cx, bx, size };
}
// draw with wrap-around so tiles stay seamless
function wrap(size, x, y, m, f) { for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { if (x + dx < -m || x + dx > size + m || y + dy < -m || y + dy > size + m) continue; f(x + dx, y + dy); } }
function toTex(canvas, rep, color = true, aniso = 8) {
  const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  t.anisotropy = aniso; if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function crack(g, R, x, y, ang, len, w, depth = 0) {
  const pts = [[x, y]];
  for (let i = 0; i < len; i++) { ang += (R() - .5) * .9; x += Math.cos(ang) * 6; y += Math.sin(ang) * 6; pts.push([x, y]); if (depth < 2 && R() < .04) crack(g, R, x, y, ang + (R() < .5 ? 1 : -1) * (.6 + R() * .6), len * .4 | 0, w * .7, depth + 1); }
  for (const [ctx, col, ww] of g) { ctx.strokeStyle = col; ctx.lineWidth = w * ww; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); }
}

// ---------- cloud shadows + wind, shared GLSL ----------
const CLOUD_GLSL = `
uniform float uT; varying vec3 vWP;
float cn(vec2 p){ return sin(p.x*0.31+1.7)*sin(p.y*0.27+0.4)+0.5*sin(p.x*0.71-p.y*0.53+2.1)+0.25*sin(p.x*1.37+p.y*1.11+0.3); }
float cloudF(vec3 w){ vec2 p=(w.xz+vec2(-uT*0.55,uT*0.12))*0.55; return mix(0.42,1.0,smoothstep(-0.15,0.45,cn(p))); }
`;
export function cloudJS(x, z, t) { const px = (x - t * .55) * .55, pz = (z + t * .12) * .55; const n = Math.sin(px * .31 + 1.7) * Math.sin(pz * .27 + .4) + .5 * Math.sin(px * .71 - pz * .53 + 2.1) + .25 * Math.sin(px * 1.37 + pz * 1.11 + .3); const s = Math.min(1, Math.max(0, (n + .15) / .6)); return .42 + .58 * s * s * (3 - 2 * s); }
function live(mat, opt = {}) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U.uT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vWP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
${opt.sway ? `{ vec3 ip=vec3(0.0);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float h=max(position.y,0.0); float s=sin(uT*1.9+ip.x*1.1+ip.z*0.7)+0.5*sin(uT*3.1+ip.x*2.3);
transformed.x+=s*${opt.sway.toFixed(3)}*h*h; transformed.z+=0.4*s*${opt.sway.toFixed(3)}*h*h; }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 wp=vec4(transformed,1.0);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
vWP=(modelMatrix*wp).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + CLOUD_GLSL)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ float cf=cloudF(vWP); reflectedLight.directDiffuse*=cf; reflectedLight.directSpecular*=cf; }');
  };
  mat.customProgramCacheKey = () => 'live' + (opt.sway || 0);
  return mat;
}

export function buildWorld(renderer) {
  const scene = new THREE.Scene();
  const R = rng(11);

  // ---------- sky + sun ----------
  const sunDir = new THREE.Vector3(-0.55, 0.72, 0.42).normalize();
  const mkSky = () => { const s = new Sky(); s.scale.setScalar(4500); const u = s.material.uniforms; u.turbidity.value = 3.2; u.rayleigh.value = 1.1; u.mieCoefficient.value = .0035; u.mieDirectionalG.value = .82; u.sunPosition.value.copy(sunDir); return s; };
  const sky = mkSky(); scene.add(sky);
  const envScene = new THREE.Scene(); envScene.add(mkSky());
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0.02).texture;

  const sun = new THREE.DirectionalLight(0xfff0da, 3.1);
  sun.position.copy(sunDir).multiplyScalar(20).add(new THREE.Vector3(0, 0, -2)); sun.target.position.set(0, 0, -2);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 50;
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sc.layers.enable(2);
  sun.layers.enable(1); scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xbfd6ff, 0x6b5f4a, 0.55); hemi.layers.enable(1); scene.add(hemi);
  scene.fog = new THREE.Fog(0xc8d6e6, 25, 140);

  // ---------- asphalt ----------
  const AS = 2048;
  const asp = gen(AS, (u, v) => {
    const n = fbm(u, v, 5, 4), m = fbm(u + .3, v + .7, 24, 3), g = Math.random();
    let c = .25 + .07 * (n - .5) + .05 * (m - .5) + .07 * (g - .5);
    return [c * 1.02, c, c * .97, .5 + .25 * (g - .5) + .2 * (m - .5)];
  });
  for (let i = 0; i < 60000; i++) { // aggregate stones
    const x = R() * AS, y = R() * AS, r = .6 + R() * R() * 3.2, l = R(); const shade = l < .55 ? 20 + R() * 40 : 110 + R() * 90;
    wrap(AS, x, y, 5, (a, b) => { asp.cx.fillStyle = `rgb(${shade},${shade * .98},${shade * .95})`; asp.cx.beginPath(); asp.cx.ellipse(a, b, r, r * (.6 + R() * .4), R() * 3, 0, 7); asp.cx.fill(); asp.bx.fillStyle = l < .55 ? '#555' : '#d8d8d8'; asp.bx.beginPath(); asp.bx.arc(a, b, r, 0, 7); asp.bx.fill(); });
  }
  for (let i = 0; i < 7; i++) { const x = R() * AS, y = R() * AS; const a = R() * 6.28; wrap(AS, x, y, 600, (p, q) => crack([[asp.cx, 'rgba(14,13,12,.9)', 1], [asp.bx, '#000', 1.4]], rng(i * 31 + 5), p, q, a, 60 + R() * 70, 2.2 + R() * 1.5)); }
  for (let i = 0; i < 5; i++) { const x = R() * AS, y = R() * AS, r = 60 + R() * 160; const gr = asp.cx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(10,10,12,.22)'); gr.addColorStop(1, 'rgba(10,10,12,0)'); asp.cx.fillStyle = gr; asp.cx.fillRect(x - r, y - r, r * 2, r * 2); }
  const roadMat = live(new THREE.MeshStandardMaterial({ map: toTex(asp.c, [15, 2]), bumpMap: toTex(asp.b, [15, 2], false), bumpScale: 2.2, roughness: .93, metalness: 0, envMapIntensity: .6 }));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 8), roadMat); road.rotation.x = -Math.PI / 2; road.position.set(0, -.15, 3); road.receiveShadow = true; scene.add(road);

  // worn white edge line
  const LP = gen(1024, (u, v) => { const w = fbm(u, v, 12, 4), s = Math.random(); const a = (w > .38 && s > .12) ? .92 : 0; return [a, a, a, 0]; });
  const lineMat = live(new THREE.MeshStandardMaterial({ color: 0xf2efe6, alphaMap: toTex(LP.c, [20, 1], false), transparent: true, roughness: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const line = new THREE.Mesh(new THREE.PlaneGeometry(60, .13), lineMat); line.rotation.x = -Math.PI / 2; line.position.set(0, -.148, -.62); line.receiveShadow = true; scene.add(line);

  // ---------- concrete (sidewalk + curb) ----------
  const CS = 2048;
  const con = gen(CS, (u, v) => {
    const n = fbm(u, v, 4, 4), m = fbm(u + .5, v, 32, 3), g = Math.random();
    let c = .69 + .06 * (n - .5) + .04 * (m - .5) + .035 * (g - .5);
    return [c * 1.0, c * .975, c * .93, .55 + .2 * (g - .5) + .2 * (m - .5)];
  });
  for (let i = 0; i < 26000; i++) { const x = R() * CS, y = R() * CS, d = R() < .5; con.cx.fillStyle = d ? `rgba(80,75,68,${.3 + R() * .4})` : `rgba(235,232,225,${.3 + R() * .4})`; con.cx.fillRect(x, y, 1 + R() * 2, 1 + R() * 2); }
  for (let i = 0; i < 6; i++) { const x = R() * CS, y = R() * CS, r = 80 + R() * 220; const gr = con.cx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(90,80,60,${.08 + R() * .1})`); gr.addColorStop(1, 'rgba(90,80,60,0)'); con.cx.fillStyle = gr; con.cx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (const p of [0, CS / 2]) for (const [ctx, col, w] of [[con.cx, 'rgba(60,56,50,.85)', 5], [con.bx, '#000', 9]]) { ctx.fillStyle = col; ctx.fillRect(p - w / 2, 0, w, CS); ctx.fillRect(0, p - w / 2, CS, w); }
  wrap(CS, CS * .7, CS * .3, 400, (p, q) => crack([[con.cx, 'rgba(40,38,34,.8)', 1], [con.bx, '#111', 1.4]], rng(77), p, q, 2.2, 50, 1.6));
  const conMat = live(new THREE.MeshStandardMaterial({ map: toTex(con.c, [20, 1]), bumpMap: toTex(con.b, [20, 1], false), bumpScale: 1.6, roughness: .9, envMapIntensity: .6 }));
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(60, 3), conMat); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0, -1.5 - .5); walk.receiveShadow = true; scene.add(walk);
  // remap sidewalk uv: 3m deep = one tile of 3m
  const curbMat = live(new THREE.MeshStandardMaterial({ map: toTex(con.c, [30, .2]), bumpMap: toTex(con.b, [30, .2], false), bumpScale: 1.2, roughness: .88, color: 0xf4f1ea, envMapIntensity: .6 }));
  const curb = new THREE.Mesh(new RoundedBoxGeometry(60, .2, .2, 3, .03), curbMat); curb.position.set(0, -.09, -.4); curb.castShadow = curb.receiveShadow = true; scene.add(curb);

  // ---------- lawn + grass ----------
  const gl = gen(1024, (u, v) => { const n = fbm(u, v, 8, 4), g = Math.random(); const c = .8 + .3 * (n - .5) + .2 * (g - .5); return [.18 * c, .33 * c, .10 * c, .5]; });
  const lawnMat = live(new THREE.MeshStandardMaterial({ map: toTex(gl.c, [30, 10]), roughness: 1 }));
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), lawnMat); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, .02, -3.5 - 15); lawn.receiveShadow = true; scene.add(lawn);
  const bladeG = (() => { const g = new THREE.BufferGeometry(), seg = 4, pos = [], idx = []; for (let i = 0; i <= seg; i++) { const t = i / seg, w = .5 * (1 - t) ** .9 * .022, bend = t * t * .25; pos.push(-w, t, bend, w, t, bend); } for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const bladeMat = live(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), { sway: .045 });
  const NB = 70000, grass = new THREE.InstancedMesh(bladeG, bladeMat, NB); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  for (let i = 0; i < NB; i++) {
    const x = (R() - .5) * 18, z = -3.15 - R() * R() * 14; const h = .07 + R() * .1;
    e.set((R() - .5) * .5, R() * 6.28, (R() - .5) * .5); q.setFromEuler(e); M.compose(new THREE.Vector3(x, .02, z), q, new THREE.Vector3(1, h, 1)); grass.setMatrixAt(i, M);
    col.setHSL(.24 + R() * .07, .45 + R() * .25, .16 + R() * .16); grass.setColorAt(i, col);
  }
  grass.receiveShadow = true; scene.add(grass);

  // ---------- picket fence ----------
  const woodC = gen(512, (u, v) => { const g = fbm(u * 6, v * .3, 8, 3), s = Math.random(); const c = .91 + .05 * (g - .5) + .03 * (s - .5); return [c, c * .985, c * .95, .5 + .4 * (g - .5)]; });
  const woodMat = live(new THREE.MeshStandardMaterial({ map: toTex(woodC.c, [8, 1]), bumpMap: toTex(woodC.b, [8, 1], false), bumpScale: 1.2, roughness: .68, envMapIntensity: .7 }));
  const ps = new THREE.Shape(); const pw = .085, ph = 1.0; ps.moveTo(-pw / 2, 0); ps.lineTo(pw / 2, 0); ps.lineTo(pw / 2, ph - .06); ps.lineTo(0, ph); ps.lineTo(-pw / 2, ph - .06); ps.closePath();
  const picketG = new THREE.ExtrudeGeometry(ps, { depth: .02, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 });
  const NP = 100, pickets = new THREE.InstancedMesh(picketG, woodMat, NP);
  for (let i = 0; i < NP; i++) { e.set((R() - .5) * .02, (R() - .5) * .03, (R() - .5) * .025); q.setFromEuler(e); M.compose(new THREE.Vector3(-7.5 + i * .15, .0, -3.06), q, new THREE.Vector3(1, .97 + R() * .05, 1)); pickets.setMatrixAt(i, M); }
  pickets.castShadow = pickets.receiveShadow = true; scene.add(pickets);
  for (const y of [.25, .75]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(16, .08, .035), woodMat); rail.position.set(0, y, -3.1); rail.castShadow = rail.receiveShadow = true; scene.add(rail); }
  for (let x = -7.2; x < 8; x += 2.4) { const post = new THREE.Mesh(new RoundedBoxGeometry(.1, 1.12, .1, 2, .01), woodMat); post.position.set(x, .56, -3.13); post.castShadow = post.receiveShadow = true; scene.add(post); }

  // ---------- house ----------
  const SD = 1024;
  const sid = gen(SD, (u, v) => { const b = (v * 11) % 1; const g = fbm(u * 3, v, 6, 3); let c = .78 + .05 * (g - .5) + .02 * (Math.random() - .5); const sh = b > .9 ? .72 : 1; c *= sh * (.94 + .06 * b); return [c * .82, c * .9, c * .84, b]; });
  const sidMat = live(new THREE.MeshStandardMaterial({ map: toTex(sid.c, [8, 1.6]), bumpMap: toTex(sid.b, [8, 1.6], false), bumpScale: 3, roughness: .8 }));
  const house = new THREE.Group(); scene.add(house); house.position.set(0, 0, -16);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(18, 3.4, 8), sidMat); wall.position.y = 1.7 + .3; wall.castShadow = wall.receiveShadow = true; house.add(wall);
  const found = new THREE.Mesh(new THREE.BoxGeometry(18.1, .32, 8.1), conMat); found.position.y = .16; house.add(found);
  const shC = gen(512, (u, v) => { const row = Math.floor(v * 14), tab = Math.floor(u * 10 + (row % 2) * .5); const r2 = rng(row * 97 + tab)(); const b = (v * 14) % 1; let c = .2 + .07 * r2 + .03 * Math.random(); if (b > .85) c *= .55; if (((u * 10 + (row % 2) * .5) % 1) < .03) c *= .5; return [c, c * .97, c * .95, b]; });
  const roofMat = live(new THREE.MeshStandardMaterial({ map: toTex(shC.c, [9, 3]), bumpMap: toTex(shC.b, [9, 3], false), bumpScale: 3, roughness: .9 }));
  const rs = new THREE.Shape(); rs.moveTo(-4.5, 0); rs.lineTo(4.5, 0); rs.lineTo(0, 2.4); rs.closePath();
  const roofG = new THREE.ExtrudeGeometry(rs, { depth: 19, bevelEnabled: false }); const roof = new THREE.Mesh(roofG, roofMat); roof.rotation.y = Math.PI / 2; roof.position.set(-9.5, 3.7, 0); roof.castShadow = true; house.add(roof);
  const trimMat = live(new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: .6 }));
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(19, .22, .08), trimMat); fascia.position.set(0, 3.7, 4.5); house.add(fascia);
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x223040, roughness: .06, metalness: .9, envMapIntensity: 1.3 });
  const mkWin = (x, y, w, h) => { const g = new THREE.Group(); g.position.set(x, y, 4.02); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat); g.add(gl);
    const fr = (ww, hh, px, py) => { const m = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, .08), trimMat); m.position.set(px, py, .03); m.castShadow = true; g.add(m); };
    fr(w + .2, .1, 0, h / 2 + .05); fr(w + .3, .12, 0, -h / 2 - .06); fr(.1, h, -w / 2 - .05, 0); fr(.1, h, w / 2 + .05, 0); fr(.05, h, 0, 0); fr(w, .05, 0, 0);
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(w * .3, h * .9), live(new THREE.MeshStandardMaterial({ color: 0xe9e1cf, roughness: 1 }))); curtain.position.set(-w * .32, 0, -.06); g.add(curtain);
    house.add(g); };
  mkWin(-4.6, 2.1, 1.4, 1.3); mkWin(-1.8, 2.1, 1.4, 1.3); mkWin(3.8, 2.1, 1.4, 1.3); mkWin(6.4, 2.1, 1.4, 1.3);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, .08), live(new THREE.MeshStandardMaterial({ color: 0x7a2e26, roughness: .45 }))); door.position.set(1.0, 1.37, 4.03); house.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: .25 })); knob.position.set(1.38, 1.3, 4.1); house.add(knob);
  // second house far right/left for depth
  const h2 = house.clone(); h2.position.set(-21, 0, -18); scene.add(h2);
  const h3 = house.clone(); h3.position.set(21, 0, -17); h3.rotation.y = -.05; scene.add(h3);

  // ---------- tree ----------
  const bark = gen(512, (u, v) => { const g = fbm(u * 8, v * .8, 8, 4); const c = .22 + .2 * g + .05 * Math.random(); return [c * 1.05, c * .85, c * .66, g]; });
  const barkMat = live(new THREE.MeshStandardMaterial({ map: toTex(bark.c, [2, 3]), bumpMap: toTex(bark.b, [2, 3], false), bumpScale: 4, roughness: .95 }));
  const leafC = document.createElement('canvas'); leafC.width = leafC.height = 512; const lx = leafC.getContext('2d');
  for (let i = 0; i < 170; i++) { const r = Math.hypot(R() - .5, R() - .5); const x = 256 + (R() - .5) * 400, y = 256 + (R() - .5) * 400; if (Math.hypot(x - 256, y - 256) > 210) continue; lx.save(); lx.translate(x, y); lx.rotate(R() * 6.28); const L = 20 + R() * 18; const hu = 95 + R() * 25, li = 24 + R() * 22;
    lx.fillStyle = `hsl(${hu},${45 + R() * 20}%,${li}%)`; lx.beginPath(); lx.ellipse(0, 0, L, L * .45, 0, 0, 7); lx.fill(); lx.strokeStyle = `hsla(${hu},40%,${li + 14}%,.6)`; lx.lineWidth = 1.2; lx.beginPath(); lx.moveTo(-L, 0); lx.lineTo(L, 0); lx.stroke(); lx.restore(); }
  const leafMat = live(new THREE.MeshStandardMaterial({ map: toTex(leafC, [1, 1]), alphaTest: .5, side: THREE.DoubleSide, roughness: .75 }), { sway: 0 });
  const mkTree = (x, z, s) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); scene.add(t);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13, .22, 3.2, 20, 6), barkMat); trunk.position.y = 1.6; trunk.castShadow = true; t.add(trunk);
    const Rt = rng(x * 100 | 0);
    for (let b = 0; b < 6; b++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(.04, .09, 1.6, 10), barkMat); const a = b / 6 * 6.28 + Rt(); br.position.set(Math.cos(a) * .45, 2.6 + Rt() * .6, Math.sin(a) * .45); br.rotation.set(Math.sin(a) * .8, 0, -Math.cos(a) * .8); br.castShadow = true; t.add(br); }
    const foliage = new THREE.Group(); foliage.position.y = 3.5; t.add(foliage);
    const qg = new THREE.PlaneGeometry(.9, .9);
    const NL = 1400, leaves = new THREE.InstancedMesh(qg, leafMat, NL);
    for (let i = 0; i < NL; i++) { const cl = Math.floor(Rt() * 7); const ca = cl / 7 * 6.28; const cc = new THREE.Vector3(Math.cos(ca) * 1.1, (cl % 3) * .5 - .2, Math.sin(ca) * 1.1);
      const d = new THREE.Vector3(Rt() - .5, Rt() - .5, Rt() - .5).normalize().multiplyScalar(Math.cbrt(Rt()) * 1.15); e.set(Rt() * 6, Rt() * 6, Rt() * 6); q.setFromEuler(e);
      M.compose(cc.add(d), q, new THREE.Vector3(1, 1, 1).multiplyScalar(.8 + Rt() * .5)); leaves.setMatrixAt(i, M); col.setHSL(0, 0, .75 + Rt() * .35); leaves.setColorAt(i, col); }
    leaves.castShadow = true; leaves.receiveShadow = true; foliage.add(leaves); t.userData.fol = foliage; return t;
  };
  const trees = [mkTree(-3.4, -6.2, 1.25), mkTree(4.8, -9.5, 1.1), mkTree(-9, -12, 1.4)];

  // ---------- mailbox ----------
  const mb = new THREE.Group(); mb.position.set(1.75, 0, -2.75); mb.rotation.y = -.08; scene.add(mb);
  const post = new THREE.Mesh(new RoundedBoxGeometry(.09, 1.05, .09, 2, .01), live(new THREE.MeshStandardMaterial({ map: toTex(bark.c, [1, 2]), color: 0xa08a70, roughness: .9 }))); post.position.y = .52; post.castShadow = true; mb.add(post);
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x2f4a3a, metalness: .6, roughness: .38, envMapIntensity: 1 });
  const bx = new THREE.Mesh(new THREE.BoxGeometry(.22, .14, .46), boxMat); bx.position.y = 1.1; bx.castShadow = true; mb.add(bx);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .46, 24, 1, false, 0, Math.PI), boxMat); top.rotation.set(Math.PI / 2, Math.PI / 2, 0); top.rotation.set(0, 0, 0); top.rotation.x = Math.PI / 2; top.rotation.z = Math.PI / 2; top.position.y = 1.17; top.castShadow = true; mb.add(top);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(.015, .16, .05), new THREE.MeshStandardMaterial({ color: 0xc0302a, roughness: .4, metalness: .3 })); flag.position.set(.12, 1.2, -.12); mb.add(flag);

  // ---------- clouds ----------
  const cloudC = document.createElement('canvas'); cloudC.width = 512; cloudC.height = 256; const cx = cloudC.getContext('2d');
  for (let i = 0; i < 70; i++) { const x = 70 + R() * 370, y = 100 + R() * 90 - Math.sin((x - 60) / 380 * Math.PI) * 50, r = 25 + R() * 45; const g = cx.createRadialGradient(x, y - r * .3, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(240,244,250,.6)'); g.addColorStop(1, 'rgba(220,228,240,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }
  const cg = cx.createLinearGradient(0, 120, 0, 240); cg.addColorStop(0, 'rgba(150,165,190,0)'); cg.addColorStop(1, 'rgba(150,165,190,.35)'); cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = cg; cx.fillRect(0, 0, 512, 256);
  const cloudTex = new THREE.CanvasTexture(cloudC); cloudTex.colorSpace = THREE.SRGBColorSpace;
  const clouds = [];
  for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, depthWrite: false, opacity: .9 })); const a = -1.2 + i * .3 + R() * .2; sp.userData.base = new THREE.Vector3(Math.sin(a) * 380, 45 + R() * 70, -Math.cos(a) * 380); sp.scale.set(180 + R() * 120, 70 + R() * 40, 1); scene.add(sp); clouds.push(sp); }

  return {
    scene, sun, sunDir, trees, clouds,
    update(t) {
      U.uT.value = t;
      trees.forEach((tr, i) => { tr.userData.fol.rotation.z = Math.sin(t * 1.3 + i) * .015; tr.userData.fol.rotation.x = Math.sin(t * .9 + i * 2) * .012; });
      clouds.forEach(c => c.position.copy(c.userData.base).add(new THREE.Vector3(t * 1.6, 0, 0)));
    }
  };
}

// galvanised bucket with wire handle + wooden grip
export function buildBucket() {
  const g = new THREE.Group();
  const prof = [[0, .004], [.112, .004], [.118, .0], [.122, .012], [.126, .07], [.131, .08], [.127, .09], [.134, .19], [.139, .2], [.135, .21], [.143, .29], [.152, .296], [.153, .304], [.146, .308], [.141, .3]].map(([r, y]) => new THREE.Vector2(r, y));
  const spC = document.createElement('canvas'); spC.width = spC.height = 256; const sx = spC.getContext('2d'); const R = rng(3);
  sx.fillStyle = '#9a9a9a'; sx.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { const v = 110 + R() * 110 | 0; sx.fillStyle = `rgb(${v},${v},${v})`; sx.beginPath(); const x = R() * 256, y = R() * 256, r = 6 + R() * 18; sx.moveTo(x + r, y); for (let k = 1; k < 7; k++) sx.lineTo(x + Math.cos(k * 1.05) * r * (.6 + R() * .5), y + Math.sin(k * 1.05) * r * (.6 + R() * .5)); sx.fill(); }
  const rough = new THREE.CanvasTexture(spC); rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(3, 1);
  const metal = new THREE.MeshStandardMaterial({ color: 0x737b83, metalness: .95, roughness: .34, roughnessMap: rough, side: THREE.DoubleSide, envMapIntensity: .5 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), metal); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(.118, 48), metal); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .006; g.add(bottom);
  const ear = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: .9, roughness: .4 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .01, 16), ear); e.rotation.z = Math.PI / 2; e.position.set(s * .146, .27, 0); g.add(e); }
  const handle = new THREE.Group(); handle.position.set(0, .27, 0); g.add(handle);
  const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * .15, Math.sin(a) * .17, 0)); }
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .0035, 8), new THREE.MeshStandardMaterial({ color: 0x4a4e52, metalness: .8, roughness: .35 })); wire.castShadow = true; handle.add(wire);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .09, 20), new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: .5 })); grip.rotation.z = Math.PI / 2; grip.position.y = .17; grip.castShadow = true; handle.add(grip);
  g.traverse(o => { if (o.isMesh) { o.layers.enable(1); } });
  g.userData.handle = handle;
  return g;
}
