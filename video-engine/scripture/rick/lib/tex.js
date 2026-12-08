// Procedural textures + shared material helpers. Everything is generated in code and cached per worker.
import * as THREE from 'three';

export const U = { uT: { value: 0 }, uCloud: { value: 0 } };
export function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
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
export const N1 = makeNoise(7);
export function fbm(u, v, f, oct = 4) { let s = 0, a = .5, t = 0; for (let i = 0; i < oct; i++) { s += a * N1(u * f, v * f, f); t += a; a *= .5; f *= 2; } return s / t; }
// non-tiling smooth noise for object-space use
export function sn(x, y) { return N1(x, y, 256); }

export function gen(size, fn, h = size) {
  const c = document.createElement('canvas'); c.width = size; c.height = h;
  const b = document.createElement('canvas'); b.width = size; b.height = h;
  const cx = c.getContext('2d'), bx = b.getContext('2d');
  const ci = cx.createImageData(size, h), bi = bx.createImageData(size, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < size; x++) {
    const o = fn(x / size, y / h, x, y), k = (y * size + x) * 4;
    ci.data[k] = o[0] * 255; ci.data[k + 1] = o[1] * 255; ci.data[k + 2] = o[2] * 255; ci.data[k + 3] = o.length > 4 ? o[4] * 255 : 255;
    const hh = o[3] * 255; bi.data[k] = bi.data[k + 1] = bi.data[k + 2] = hh; bi.data[k + 3] = 255;
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0);
  return { c, b, cx, bx, size, h };
}
export function wrap(size, x, y, m, f) { for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { if (x + dx < -m || x + dx > size + m || y + dy < -m || y + dy > size + m) continue; f(x + dx, y + dy); } }
export function toTex(canvas, rep = [1, 1], color = true, aniso = 8) {
  const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  t.anisotropy = aniso; if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function crack(g, R, x, y, ang, len, w, depth = 0, step = 6) {
  const pts = [[x, y]];
  for (let i = 0; i < len; i++) { ang += (R() - .5) * .9; x += Math.cos(ang) * step; y += Math.sin(ang) * step; pts.push([x, y]); if (depth < 2 && R() < .04) crack(g, R, x, y, ang + (R() < .5 ? 1 : -1) * (.6 + R() * .6), len * .4 | 0, w * .7, depth + 1, step); }
  for (const [ctx, col, ww] of g) { ctx.strokeStyle = col; ctx.lineWidth = w * ww; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); }
}
const hexRGB = h => { const c = new THREE.Color(h); c.convertLinearToSRGB(); return [c.r, c.g, c.b]; };

// ---------------- shader injection: cloud shadows (outdoor), wind sway ----------------
const CLOUD_GLSL = `
uniform float uT; uniform float uCloud; varying vec3 vWP;
float cn(vec2 p){ return sin(p.x*0.31+1.7)*sin(p.y*0.27+0.4)+0.5*sin(p.x*0.71-p.y*0.53+2.1)+0.25*sin(p.x*1.37+p.y*1.11+0.3); }
float cloudF(vec3 w){ vec2 p=(w.xz+vec2(-uT*0.55,uT*0.12))*0.55; return mix(1.0, mix(0.45,1.0,smoothstep(-0.15,0.45,cn(p))), uCloud); }
`;
export function cloudJS(x, z, t) { if (!U.uCloud.value) return 1; const px = (x - t * .55) * .55, pz = (z + t * .12) * .55; const n = Math.sin(px * .31 + 1.7) * Math.sin(pz * .27 + .4) + .5 * Math.sin(px * .71 - pz * .53 + 2.1) + .25 * Math.sin(px * 1.37 + pz * 1.11 + .3); const s = Math.min(1, Math.max(0, (n + .15) / .6)); return 1 + (.45 + .55 * s * s * (3 - 2 * s) - 1) * U.uCloud.value; }
export function live(mat, opt = {}) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U.uT; sh.uniforms.uCloud = U.uCloud;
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
export const std = (o, opt) => live(new THREE.MeshStandardMaterial(o), opt);

// ---------------- texture library (cached) ----------------
const CACHE = {};
export const once = (k, f) => CACHE[k] || (CACHE[k] = f());

export const T = {
  asphalt: () => once('asphalt', () => {
    const AS = 2048, R = rng(11);
    const a = gen(AS, (u, v) => { const n = fbm(u, v, 5, 4), m = fbm(u + .3, v + .7, 24, 3), g = Math.random(); let c = .25 + .07 * (n - .5) + .05 * (m - .5) + .07 * (g - .5); return [c * 1.02, c, c * .97, .5 + .25 * (g - .5) + .2 * (m - .5)]; });
    for (let i = 0; i < 60000; i++) { const x = R() * AS, y = R() * AS, r = .6 + R() * R() * 3.2, l = R(); const s = l < .55 ? 20 + R() * 40 : 110 + R() * 90;
      wrap(AS, x, y, 5, (p, q) => { a.cx.fillStyle = `rgb(${s},${s * .98},${s * .95})`; a.cx.beginPath(); a.cx.ellipse(p, q, r, r * (.6 + R() * .4), R() * 3, 0, 7); a.cx.fill(); a.bx.fillStyle = l < .55 ? '#555' : '#d8d8d8'; a.bx.beginPath(); a.bx.arc(p, q, r, 0, 7); a.bx.fill(); }); }
    for (let i = 0; i < 7; i++) { const x = R() * AS, y = R() * AS, an = R() * 6.28; wrap(AS, x, y, 600, (p, q) => crack([[a.cx, 'rgba(14,13,12,.9)', 1], [a.bx, '#000', 1.4]], rng(i * 31 + 5), p, q, an, 60 + R() * 70, 2.2 + R() * 1.5)); }
    for (let i = 0; i < 5; i++) { const x = R() * AS, y = R() * AS, r = 60 + R() * 160; const gr = a.cx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(10,10,12,.22)'); gr.addColorStop(1, 'rgba(10,10,12,0)'); a.cx.fillStyle = gr; a.cx.fillRect(x - r, y - r, r * 2, r * 2); }
    return a; }),
  concrete: () => once('concrete', () => {
    const CS = 2048, R = rng(12);
    const c = gen(CS, (u, v) => { const n = fbm(u, v, 4, 4), m = fbm(u + .5, v, 32, 3), g = Math.random(); let k = .69 + .06 * (n - .5) + .04 * (m - .5) + .035 * (g - .5); return [k, k * .975, k * .93, .55 + .2 * (g - .5) + .2 * (m - .5)]; });
    for (let i = 0; i < 26000; i++) { const x = R() * CS, y = R() * CS, d = R() < .5; c.cx.fillStyle = d ? `rgba(80,75,68,${.3 + R() * .4})` : `rgba(235,232,225,${.3 + R() * .4})`; c.cx.fillRect(x, y, 1 + R() * 2, 1 + R() * 2); }
    for (let i = 0; i < 6; i++) { const x = R() * CS, y = R() * CS, r = 80 + R() * 220; const gr = c.cx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(90,80,60,${.08 + R() * .1})`); gr.addColorStop(1, 'rgba(90,80,60,0)'); c.cx.fillStyle = gr; c.cx.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (const p of [0, CS / 2]) for (const [ctx, col, w] of [[c.cx, 'rgba(60,56,50,.85)', 5], [c.bx, '#000', 9]]) { ctx.fillStyle = col; ctx.fillRect(p - w / 2, 0, w, CS); ctx.fillRect(0, p - w / 2, CS, w); }
    wrap(CS, CS * .7, CS * .3, 400, (p, q) => crack([[c.cx, 'rgba(40,38,34,.8)', 1], [c.bx, '#111', 1.4]], rng(77), p, q, 2.2, 50, 1.6));
    return c; }),
  plainConcrete: () => once('plainConcrete', () => gen(1024, (u, v) => { const n = fbm(u, v, 4, 4), m = fbm(u, v, 40, 2), g = Math.random(); const k = .66 + .07 * (n - .5) + .05 * (m - .5) + .03 * (g - .5); return [k, k * .98, k * .95, .5 + .3 * (m - .5)]; })),
  wood: (col = '#8a5a34', key = 'w') => once('wood' + col + key, () => { const [r, g, b] = hexRGB(col); return gen(1024, (u, v) => { const ring = fbm(u * 1.5, v * 12, 4, 4); const gr = Math.sin((u * 40 + ring * 9) * 6.28) * .5 + .5; const k = .82 + .22 * gr * .5 + .1 * (fbm(u, v, 30, 2) - .5) + .03 * (Math.random() - .5); return [r * k, g * k, b * k, gr * .6 + .2]; }); }),
  planks: (col = '#9a6a40', n = 8, key = 'p') => once('planks' + col + n + key, () => { const [r, g, b] = hexRGB(col); return gen(1024, (u, v, x, y) => { const row = Math.floor(v * n), f = (v * n) % 1; const off = rng(row * 7 + 1)(); const uu = (u + off) % 1; const seam = Math.floor(uu * 2); const tint = .85 + .25 * rng(row * 13 + seam)(); const ring = fbm(uu * 2 + row, f * .4, 4, 3); const gr = Math.sin((uu * 30 + ring * 8) * 6.28) * .5 + .5; let k = tint * (.86 + .14 * gr) + .03 * (Math.random() - .5); if (f < .03 || f > .97) k *= .45; if (((uu * 2) % 1) < .004) k *= .5; return [r * k, g * k, b * k, f < .03 || f > .97 ? 0 : .6 + .3 * gr]; }); }),
  tiles: (col = '#e8e6e0', grout = '#9a968e', n = 8, key = 't') => once('tiles' + col + grout + n + key, () => { const [r, g, b] = hexRGB(col), [gr, gg, gb] = hexRGB(grout); return gen(1024, (u, v) => { const fx = (u * n) % 1, fy = (v * n) % 1, ix = Math.floor(u * n), iy = Math.floor(v * n); const e = Math.min(fx, 1 - fx, fy, 1 - fy); const t = .93 + .1 * rng(ix * 31 + iy * 17)() + .03 * (fbm(u, v, 16, 2) - .5); if (e < .035) return [gr, gg, gb, 0]; const bev = Math.min(1, e / .08); return [r * t, g * t, b * t, .5 + .5 * bev]; }); }),
  carpet: (col = '#6a1a22', col2 = '#c9a04a', key = 'c') => once('carpet' + col + col2 + key, () => { const [r, g, b] = hexRGB(col), [r2, g2, b2] = hexRGB(col2); return gen(1024, (u, v) => { const pu = (u * 8) % 1, pv = (v * 8) % 1; const d = Math.abs(pu - .5) + Math.abs(pv - .5); const m = (d > .38 && d < .44) || (Math.hypot(pu - .5, pv - .5) < .07) ? 1 : 0; const n = .88 + .2 * Math.random() + .08 * (fbm(u, v, 40, 2) - .5); return m ? [r2 * n, g2 * n, b2 * n, .4 + .4 * Math.random()] : [r * n, g * n, b * n, .3 + .5 * Math.random()]; }); }),
  wallpaper: (col = '#d9cbb0', col2 = '#b9a888', key = 'wp') => once('wallpaper' + col + col2 + key, () => { const [r, g, b] = hexRGB(col), [r2, g2, b2] = hexRGB(col2); return gen(1024, (u, v) => { const s = (u * 16) % 1; const f = Math.sin(v * 6.28 * 8 + Math.sin(u * 6.28 * 16) * 1.2); const m = s < .08 || (s > .5 && s < .54) ? .6 : (f > .85 ? .4 : 0); const n = .97 + .05 * (fbm(u, v, 20, 2) - .5) + .015 * Math.random(); return [mixN(r, r2, m) * n, mixN(g, g2, m) * n, mixN(b, b2, m) * n, .5]; }); }),
  plaster: (col = '#e8e2d4', key = 'pl') => once('plaster' + col + key, () => { const [r, g, b] = hexRGB(col); return gen(1024, (u, v) => { const n = fbm(u, v, 6, 5), m = fbm(u, v, 40, 2); const k = .95 + .06 * (n - .5) + .03 * (m - .5) + .012 * (Math.random() - .5); return [r * k, g * k, b * k, .5 + .5 * (m - .5)]; }); }),
  siding: (col = '#a9b8a6', rows = 11, key = 's') => once('siding' + col + rows + key, () => { const [r, g, b] = hexRGB(col); return gen(1024, (u, v) => { const bb = (v * rows) % 1; const gg = fbm(u * 3, v, 6, 3); let k = .95 + .05 * (gg - .5) + .02 * (Math.random() - .5); const sh = bb > .9 ? .72 : 1; k *= sh * (.94 + .06 * bb); return [r * k, g * k, b * k, bb]; }); }),
  brick: (col = '#8a3e2c', mortar = '#b8ae9e', key = 'b') => once('brick' + col + mortar + key, () => { const [r, g, b] = hexRGB(col), [mr, mg, mb] = hexRGB(mortar); return gen(1024, (u, v) => { const rows = 16, row = Math.floor(v * rows), fy = (v * rows) % 1; const uu = u * 8 + (row % 2) * .5, fx = uu % 1, ix = Math.floor(uu); if (fy < .1 || fx < .05) return [mr, mg, mb, 0]; const t = .78 + .35 * rng(row * 53 + ix)() + .08 * (fbm(u, v, 30, 2) - .5) + .04 * (Math.random() - .5); return [r * t, g * t, b * t, .6 + .3 * fbm(u, v, 60, 2)]; }); }),
  stone: (col = '#b8b2a6', key = 'st') => once('stone' + col + key, () => { const [r, g, b] = hexRGB(col); return gen(1024, (u, v) => { const rows = 6, row = Math.floor(v * rows), fy = (v * rows) % 1; const uu = u * 3 + (row % 2) * .5, fx = uu % 1, ix = Math.floor(uu); const e = Math.min(fx, 1 - fx, fy, 1 - fy) * 2; const t = .85 + .2 * rng(row * 11 + ix)() + .1 * (fbm(u, v, 12, 3) - .5); if (e < .03) return [r * .5, g * .5, b * .5, 0]; return [r * t, g * t, b * t, Math.min(1, e * 6) * .7 + .2 * fbm(u, v, 30, 2)]; }); }),
  fabric: (col = '#3a4a6a', key = 'f') => once('fabric' + col + key, () => { const [r, g, b] = hexRGB(col); return gen(512, (u, v, x, y) => { const w = ((x + y) % 4 < 2 ? 1 : .9) * (.94 + .08 * Math.random()) * (.95 + .1 * fbm(u, v, 10, 2)); return [r * w, g * w, b * w, w]; }); }),
  leather: (col = '#3a2418', key = 'l') => once('leather' + col + key, () => { const [r, g, b] = hexRGB(col); return gen(512, (u, v) => { const n = fbm(u, v, 40, 3); const k = .85 + .25 * n; return [r * k, g * k, b * k, n]; }); }),
  grassGround: () => once('grassGround', () => gen(1024, (u, v) => { const n = fbm(u, v, 8, 4), g = Math.random(); const c = .8 + .3 * (n - .5) + .2 * (g - .5); return [.18 * c, .33 * c, .10 * c, .5]; })),
  dirt: () => once('dirt', () => gen(1024, (u, v) => { const n = fbm(u, v, 6, 5), g = Math.random(); const c = .55 + .25 * (n - .5) + .1 * (g - .5); return [c * .62, c * .5, c * .36, n]; })),
  gravel: () => once('gravel', () => { const a = gen(1024, (u, v) => { const n = fbm(u, v, 8, 3); const c = .4 + .1 * n; return [c * .9, c * .86, c * .8, .3]; }); const R = rng(5); for (let i = 0; i < 9000; i++) { const x = R() * 1024, y = R() * 1024, rr = 2 + R() * 5, s = 70 + R() * 120; wrap(1024, x, y, 8, (p, q) => { a.cx.fillStyle = `rgb(${s},${s * .96},${s * .9})`; a.cx.beginPath(); a.cx.ellipse(p, q, rr, rr * (.6 + R() * .4), R() * 3, 0, 7); a.cx.fill(); a.bx.fillStyle = `rgb(${150 + R() * 100 | 0},0,0)`; a.bx.fillStyle = '#ccc'; a.bx.beginPath(); a.bx.arc(p, q, rr * .9, 0, 7); a.bx.fill(); }); } return a; }),
  bark: () => once('bark', () => gen(512, (u, v) => { const g = fbm(u * 8, v * .8, 8, 4); const c = .22 + .2 * g + .05 * Math.random(); return [c * 1.05, c * .85, c * .66, g]; })),
  metalSpangle: () => once('spangle', () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const R = rng(3); x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { const v = 110 + R() * 110 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); const px = R() * 256, py = R() * 256, r = 6 + R() * 18; x.moveTo(px + r, py); for (let k = 1; k < 7; k++) x.lineTo(px + Math.cos(k * 1.05) * r * (.6 + R() * .5), py + Math.sin(k * 1.05) * r * (.6 + R() * .5)); x.fill(); } return { c }; }),
  grime: () => once('grime', () => gen(512, (u, v) => { const n = fbm(u, v, 3, 5); const k = .75 + .25 * n; return [k, k, k, n]; })),
};
const mixN = (a, b, t) => a + (b - a) * t;

// leaves canvas (alpha) for foliage cards
export const leafCanvas = (hue = 95, seed = 4) => once('leaf' + hue + seed, () => {
  const R = rng(seed), c = document.createElement('canvas'); c.width = c.height = 512; const lx = c.getContext('2d');
  for (let i = 0; i < 170; i++) { const x = 256 + (R() - .5) * 400, y = 256 + (R() - .5) * 400; if (Math.hypot(x - 256, y - 256) > 210) continue; lx.save(); lx.translate(x, y); lx.rotate(R() * 6.28); const L = 20 + R() * 18; const hu = hue + R() * 25, li = 24 + R() * 22;
    lx.fillStyle = `hsl(${hu},${45 + R() * 20}%,${li}%)`; lx.beginPath(); lx.ellipse(0, 0, L, L * .45, 0, 0, 7); lx.fill(); lx.strokeStyle = `hsla(${hu},40%,${li + 14}%,.6)`; lx.lineWidth = 1.2; lx.beginPath(); lx.moveTo(-L, 0); lx.lineTo(L, 0); lx.stroke(); lx.restore(); }
  return c; });

// text/sign canvas
export function signCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
