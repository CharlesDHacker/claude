// "Drawn" look for the 3D world: the camera moves through real 3D, but every frame reads as a painted anime background.
//  - ink linework from depth + normal discontinuities, with a hand-drawn wobble, lighter with distance
//  - a Kuwahara brush filter that flattens shading into paint strokes
//  - pigment grade (lifted, warm shadows, richer mid colours) and paper grain
// Character and serpent cards are masked out so their faces stay crisp (they're already drawn).
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

export function makeDrawn(R, W, H) {
  const w = W, h = H;   // full-res depth/normals keep the ink lines smooth
  const nrmRT = new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h), type: THREE.HalfFloatType });
  const maskRT = new THREE.WebGLRenderTarget(w, h);
  const nrmMat = new THREE.MeshNormalMaterial();
  const maskFS = 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < .06) discard; gl_FragColor = vec4(1.0); }';
  const maskMats = new Map(); const maskOf = tx => maskMats.get(tx) || (maskMats.set(tx, new THREE.ShaderMaterial({ uniforms: { map: { value: tx } }, vertexShader: VS, fragmentShader: maskFS, side: THREE.DoubleSide })), maskMats.get(tx));

  const pass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tNrm: { value: nrmRT.texture }, tDepth: { value: nrmRT.depthTexture }, tMask: { value: maskRT.texture },
      res: { value: new THREE.Vector2(W, H) }, near: { value: .05 }, far: { value: 600 }, seed: { value: 0 }, amt: { value: 1 }, ink: { value: new THREE.Color(0x24160f) } },
    vertexShader: VS,
    fragmentShader: `
      uniform sampler2D tDiffuse, tNrm, tDepth, tMask; uniform vec2 res; uniform float near, far, seed, amt; uniform vec3 ink; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float lin(float d){ float z = d * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
      vec3 nrm(vec2 uv){ return texture2D(tNrm, uv).xyz * 2. - 1.; }
      // 4-sector Kuwahara, radius 6 px sampled every 2 px: flat brush patches with kept edges
      vec3 kuwa(vec2 uv, vec2 px){
        vec3 m[4]; vec3 s[4]; for (int k = 0; k < 4; k++) { m[k] = vec3(0); s[k] = vec3(0); }
        for (int j = 0; j <= 3; j++) for (int i = 0; i <= 3; i++) {
          vec2 o = vec2(float(i), float(j)) * 2.7 * px;
          vec3 c0 = texture2D(tDiffuse, uv + vec2(-o.x, -o.y)).rgb; m[0] += c0; s[0] += c0 * c0;
          vec3 c1 = texture2D(tDiffuse, uv + vec2( o.x, -o.y)).rgb; m[1] += c1; s[1] += c1 * c1;
          vec3 c2 = texture2D(tDiffuse, uv + vec2(-o.x,  o.y)).rgb; m[2] += c2; s[2] += c2 * c2;
          vec3 c3 = texture2D(tDiffuse, uv + vec2( o.x,  o.y)).rgb; m[3] += c3; s[3] += c3 * c3; }
        vec3 best = m[0] / 16.; float bv = 1e9;
        for (int k = 0; k < 4; k++) { vec3 mu = m[k] / 16.; vec3 v = abs(s[k] / 16. - mu * mu); float vv = v.r + v.g + v.b; if (vv < bv) { bv = vv; best = mu; } }
        return best; }
      void main(){
        vec2 px = 1. / res; vec3 src = texture2D(tDiffuse, vUv).rgb; float mask = texture2D(tMask, vUv).r;
        vec3 col = mix(kuwa(vUv, px), src, mask);
        // pigment grade: lift and warm the shadows, a little more colour in the mids
        float L = dot(col, vec3(.299, .587, .114));
        col = mix(col, col * vec3(1.04, .98, .9) + vec3(.035, .02, .03), (1. - smoothstep(.0, .35, L)) * .8);
        col = mix(vec3(L), col, 1.15);
        // soft cel banding: light falls in painted steps rather than smooth CG gradients
        float Lq = (floor(L * 5. + .5) / 5.); col *= mix(1., clamp(Lq / max(L, .02), .6, 1.6), .38);
        // linework: sample around a wobbled point (hand-drawn line), threshold depth/normal jumps
        vec2 q = vUv * vec2(9., 16.) * 5. + seed * 17.3;
        vec2 wob = (vec2(vnoise(q), vnoise(q + 31.7)) - .5) * px * 3.0;
        vec2 uv = vUv + wob, d = px * 2.3;
        float dc = lin(texture2D(tDepth, uv).r);
        float dl = lin(texture2D(tDepth, uv - vec2(d.x, 0)).r), dr = lin(texture2D(tDepth, uv + vec2(d.x, 0)).r);
        float du = lin(texture2D(tDepth, uv - vec2(0, d.y)).r), dd = lin(texture2D(tDepth, uv + vec2(0, d.y)).r);
        float de = (abs(dl - dr) + abs(du - dd)) / max(dc, .5);
        vec3 nc = nrm(uv); float ne = length(nrm(uv - vec2(d.x, 0)) - nrm(uv + vec2(d.x, 0))) + length(nrm(uv - vec2(0, d.y)) - nrm(uv + vec2(0, d.y)));
        float line = max(smoothstep(.04, .12, de), smoothstep(.4, .85, ne) * step(dc, 150.));
        // pressure: the stroke breaks up a little along its length, and fades into the distance
        line *= .75 + .25 * vnoise(vUv * vec2(60., 107.) + seed);
        line *= mix(1., .35, smoothstep(14., 90., dc)) * (1. - mask) * amt;
        col = mix(col, ink * (.3 + .35 * col), line * .95);
        // paper grain over everything (characters included, lightly)
        float g = vnoise(vUv * res * .5) * .6 + vnoise(vUv * res * .12) * .4;
        col *= 1. + (g - .5) * mix(.09, .045, mask);
        gl_FragColor = vec4(mix(src, col, amt), 1.);
      }` });

  // ShaderPass clones its uniforms and drops render-target textures, so bind them afterwards
  pass.uniforms.tNrm.value = nrmRT.texture; pass.uniforms.tDepth.value = nrmRT.depthTexture; pass.uniforms.tMask.value = maskRT.texture;
  // depth + normals of the solid world, then a mask of the drawn cards
  function prepass(scene, cam, cardMeshes, seed) {
    pass.uniforms.near.value = cam.near; pass.uniforms.far.value = cam.far; pass.uniforms.seed.value = seed;
    const bg = scene.background, fog = scene.fog, hidden = [];
    scene.traverse(o => { if (!o.visible || !(o.isMesh || o.isPoints || o.isSprite || o.isLine)) return; const m = o.material;
      if (o.isPoints || o.isSprite || o.isLine || (m && (m.transparent || m.side === THREE.BackSide || m.depthWrite === false))) { o.visible = false; hidden.push(o); } });
    scene.background = null; scene.fog = null; scene.overrideMaterial = nrmMat;
    R.setRenderTarget(nrmRT); R.setClearColor(0x8080ff, 1); R.clear(); R.render(scene, cam);
    scene.overrideMaterial = null; hidden.forEach(o => o.visible = true);
    const shown = []; scene.traverse(o => { if (o.visible && (o.isMesh || o.isPoints || o.isSprite || o.isLine)) { o.visible = false; shown.push(o); } });
    const live = cardMeshes.filter(m => shown.includes(m)); const mats = live.map(m => m.material);
    live.forEach(m => { m.visible = true; m.material = maskOf(m.material.map); });
    R.setRenderTarget(maskRT); R.setClearColor(0x000000, 1); R.clear(); R.render(scene, cam);
    live.forEach((m, i) => m.material = mats[i]); shown.forEach(o => o.visible = true);
    scene.background = bg; scene.fog = fog; R.setRenderTarget(null); R.setClearColor(0x000000, 1); }
  return { pass, prepass };
}
