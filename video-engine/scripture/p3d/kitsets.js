// Sets assembled from the scenery kit, following docs/04-scenery-playbook.md.
import * as THREE from 'three';
import { M, mesh, rnd, occReset, lights, skyDome, godRays, particles, mist, clouds, pine, sakuraTree, bushes, stoneLantern, grass, rocks } from './sets3d.js';
import { ground, stones } from './drawtex.js';
import { street, torii, pagoda, nobori, crate, barrel, sack, rubble, lightPool, shimenawa } from './kit.js';

export const KITSETS = {
  // festival street at dusk: machiya both sides in one-point perspective, bunting and lantern strings overhead,
  // nobori banners, crates and barrels at the doors, light pools, a torii and a pagoda as the landmark at the far end
  town() { occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf8a890, 55, 160);
    skyDome(scene, [[0, '#3a4a8a'], [.4, '#8a6aa8'], [.66, '#f0907a'], [.84, '#fcc890'], [1, '#fde0b4']], { p: [0, 14, -90], s: 70, col: 'rgba(255,214,160,1)', disc: 4, discCol: 0xfff0c8 });
    lights(scene, { sky: 0xffd8c0, ground: 0x5a4a7a, hemi: 1.35, sunCol: 0xffb47a, sun: 2.3, sunP: [-18, 16, -40], box: 30, fill: [0xffd0b0, .9, [6, 10, 30]] });
    mesh(scene, new THREE.PlaneGeometry(200, 200), M(0xffffff, { map: ground('#e0b884', { pebbles: 380, scribbles: 30, patches: 16 }, [20, 20], 81) }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
    mesh(scene, new THREE.PlaneGeometry(5.6, 80), M(0xffffff, { map: stones('#d8b694', 3, [1, 9], 82) }), 0, .015, -28, { rx: -Math.PI / 2, cast: false });
    const up = street(scene, { width: 6, n: 7, z0: 8, seed: 3 });
    torii(scene, 0, -36, 1.25); pagoda(scene, 0, -62, 1.7); shimenawa(scene, [-1.75, 4.1, -36], [1.75, 4.1, -36], { droop: .3 });
    const fl = [[-2.4, 5, '#c83a2e', 1], [2.5, 1, '#2a4a8a', 2], [-2.5, -7, '#2a6a3a', 3], [2.4, -12, '#c83a2e', 4], [-2.4, -19, '#d89a2a', 5]].map(([x, z, c, sd]) => nobori(scene, x, z, { col: c, seed: sd, ry: x < 0 ? .3 : -.3 }));
    [[-2.7, 3.2], [2.8, -3.5], [-2.8, -10], [2.7, -16]].forEach(([x, z], i) => { crate(scene, x, z, .55, i); crate(scene, x + (x < 0 ? .1 : -.1), z + .55, .42, i + 1); barrel(scene, x, z - .7, .6); sack(scene, x + (x < 0 ? .45 : -.45), z + .2); });
    rubble(scene, -1.2, 2.5, 6, 4, .5); rubble(scene, 1.6, -5, 6, 5, .5);
    [[-2.9, 6], [2.9, -2], [-2.9, -14]].forEach(([x, z]) => { stoneLantern(scene, x, z, .8, true); lightPool(scene, x * .8, z, 1.4); });
    [[-8, -42, 1.6, 31], [8, -46, 1.5, 32], [-12, -50, 1.8, 33], [11, -54, 1.6, 34]].forEach(([x, z, s, sd]) => pine(scene, x, z, s, sd)); sakuraTree(scene, -5.4, -38, 1.1, 35); sakuraTree(scene, 5.6, -39, 1.0, 36);
    for (let i = 0; i < 9; i++) mesh(scene, new THREE.ConeGeometry(14 + (i % 3) * 6, 16 + (i % 2) * 9, 7), M(i % 2 ? 0x6a5a9a : 0x7a68a6), -60 + i * 15, 5, -100 - (i % 3) * 10, { cast: false });
    clouds(scene, [[-46, 62, -170, 44], [30, 78, -190, 52], [78, 52, -150, 36], [-96, 70, -150, 40], [8, 96, -200, 40]], '#ffe4cc', '#e89aa8');
    godRays(scene, [-18, 16, -40], [4, -2, 6], 10, 0xffd2a0, .08, 83);
    const pet = particles(scene, 300, [-6, 6, 0, 7, -30, 10], 0xffffff, .14, 84, { fall: .5, dx: .5, wind: .2 });
    const ms = mist(scene, [[-6, 1.2, -40, 9], [6, 1.6, -48, 10]], 'rgba(255,226,206,1)', .16);
    scene.userData.occ = occReset();
    return { scene, tint: 0xfff0e6, rim: 'rgba(255,190,140,.55)', rimDir: -1, update(t) { up(t); fl.forEach(f => f(t)); pet(t); ms(t); } };
  },
};
