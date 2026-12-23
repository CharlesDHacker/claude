// Comic-ink 3D stage: every mesh gets black EdgesGeometry outlines (fat screen-space lines), lit materials get a
// hard two-tone cel terminator, and the set's lights are re-balanced to a warm key against cool indigo shadows.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

let patched = false;
// hard cel terminator for every MeshStandard/Physical material (two tones + a thin soft edge)
export function celShading() {
  if (patched) return; patched = true;
  const C = THREE.ShaderChunk;
  const re = /float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);\s*vec3 irradiance = dotNL \* directLight\.color;/;
  if (!re.test(C.lights_physical_pars_fragment)) { console.warn('cel patch: chunk changed'); return; }
  C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace(re,
    'float dnl = dot( geometryNormal, directLight.direction ); float dotNL = smoothstep( .0, .07, dnl ) * .82 + smoothstep( .45, .6, dnl ) * .18;\n\tvec3 irradiance = dotNL * directLight.color;');
  // hemisphere fill: flatten to two bands too
  const h = 'float hemiDiffuseWeight = 0.5 * dotNL + 0.5;';
  if (C.lights_pars_begin.includes(h)) C.lights_pars_begin = C.lights_pars_begin.replace(h, 'float hemiDiffuseWeight = smoothstep( -.15, .25, dotNL ) * .7 + .15;');
}

const edgeCache = new Map();
function edgesFor(geo, ang) {
  const key = geo.uuid + ':' + ang; if (edgeCache.has(key)) return edgeCache.get(key);
  const eg = new THREE.EdgesGeometry(geo, ang); const lg = new LineSegmentsGeometry().fromEdgesGeometry(eg); eg.dispose();
  edgeCache.set(key, lg); return lg;
}
// add ink outlines to every mesh of the scene (skips glass/fx/sky/huge ground planes)
export function inkify(scene, o = {}) {
  const lm = new LineMaterial({ color: o.col ?? 0x140c0a, linewidth: o.lw ?? 4.5, worldUnits: false, fog: true, transparent: false });
  lm.resolution.set(1080, 1920);
  const far = new LineMaterial({ color: o.col ?? 0x140c0a, linewidth: (o.lw ?? 4.5) * .6, worldUnits: false, fog: true });
  far.resolution.set(1080, 1920);
  const list = [];
  scene.updateMatrixWorld(true);
  scene.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.userData.noInk || !m.geometry || !m.geometry.attributes.position) return;
    const mt = [].concat(m.material)[0]; if (!mt || mt.transparent && mt.opacity < .95 || mt.blending === THREE.AdditiveBlending || mt.colorWrite === false || mt.isShaderMaterial && !mt.isRawShaderMaterial && mt.type === 'ShaderMaterial') return;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    const s = new THREE.Vector3(); m.getWorldScale(s); const rad = m.geometry.boundingSphere.radius * Math.max(s.x, s.y, s.z);
    if (rad > (o.maxR ?? 60)) return;
    if (m.geometry.attributes.position.count > (o.maxV ?? 40000)) return;
    list.push([m, rad]);
  });
  for (const [m, rad] of list) {
    const ang = m.userData.inkAng ?? (o.ang ?? 38);
    const L = new LineSegments2(edgesFor(m.geometry, ang), rad > 12 ? far : lm); L.userData.noInk = true; L.frustumCulled = true; L.raycast = () => {};
    L.computeLineDistances && L.computeLineDistances(); m.add(L);
  }
  return { mats: [lm, far], n: list.length };
}
// warm key + cool indigo fill. set = object returned by a set builder ({scene, sun, hemi?})
export function warmCool(set, o = {}) {
  const sc = set.scene;
  sc.traverse(l => {
    if (l.isDirectionalLight && l.castShadow) { l.color.set(o.key ?? 0xffc890); l.intensity *= o.keyK ?? 1.15; }
    if (l.isHemisphereLight) { l.color.set(o.sky ?? 0x6a72c8); l.groundColor.set(o.ground ?? 0x2a2040); l.intensity *= o.fillK ?? 1.1; }
    if (l.isAmbientLight) { l.color.set(o.amb ?? 0x4a4a90); }
  });
  if (!sc.getObjectByName('indigoFill')) { const f = new THREE.DirectionalLight(o.fill ?? 0x5a62d0, o.fillI ?? .55); f.name = 'indigoFill'; const d = set.sunDir ? set.sunDir.clone() : new THREE.Vector3(.5, .8, .3); f.position.set(-d.x * 20, Math.max(4, d.y * 12), -d.z * 20); sc.add(f); }
}
