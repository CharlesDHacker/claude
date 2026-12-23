// node tools/frame.mjs "px,py,pz" "tx,ty,tz" fov  "name:x,y,z" ...  -> screen px of each point (1080x1920)
import * as THREE from '../../p3d/node_modules/three/build/three.module.js';
const [p, t, fov, ...pts] = process.argv.slice(2);
const cam = new THREE.PerspectiveCamera(+fov, 1080 / 1920, .05, 900); cam.position.set(...p.split(',').map(Number)); cam.lookAt(new THREE.Vector3(...t.split(',').map(Number))); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
const f = 960 / Math.tan(+fov * Math.PI / 360);
for (const s of pts) { const [n, v] = s.split(':'); const w = new THREE.Vector3(...v.split(',').map(Number)); const d = w.distanceTo(cam.position); const q = w.clone().project(cam);
  console.log(n.padEnd(8), 'x', Math.round((q.x + 1) * 540), 'y', Math.round((1 - q.y) * 960), q.z > 1 ? 'BEHIND' : '', 'headR', Math.round(.26 * f / d)); }
