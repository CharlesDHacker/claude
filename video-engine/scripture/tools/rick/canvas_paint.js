// The surgeon's parts painted with real HTML5 Canvas 2D in headless Chromium (user passed on a rendering brief: smooth bezier
// paths, multi-stop gradient fills, soft blurred shadows clipped inside shapes, a THICK outer silhouette stroke with THIN inner
// lines, layered eyes). Proportions stay those of tools/rick/kael.py (the user rejected a short body), limbs stay flat strips
// drawn by the rig (the user rejected 3D-looking limbs). Output: the same PNG + json part files tools/rick/scene.py reads.
//   node tools/rick/canvas_paint.js OUT_DIR
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });

const PAINT = () => {
  const R = 360, OUTW = .04, INW = .014, INK = '#1a1830';
  const parts = {};
  function mk(name, x0, x1, y0, y1) {
    const c = new OffscreenCanvas(Math.round((x1 - x0) * R), Math.round((y1 - y0) * R)), g = c.getContext('2d');
    g.setTransform(R, 0, 0, R, -x0 * R, -y0 * R); g.lineJoin = 'round'; g.lineCap = 'round'; parts[name] = { c, x0, y0 }; return g;
  }
  function smooth(pts, closed = true) {          // Catmull-Rom through the points, as bezierCurveTo segments
    const p = new Path2D(), n = pts.length, P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    p.moveTo(...pts[0]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    if (closed) p.closePath(); return p;
  }
  const ell = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; };
  const rad = (g, x, y, r, st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const lin = (g, a, b, c, d, st) => { const q = g.createLinearGradient(a, b, c, d); st.forEach(([o, col]) => q.addColorStop(o, col)); return q; };
  const fill = (g, p, style) => { g.fillStyle = style; g.fill(p); };
  const outline = (g, p, w = OUTW, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(p); };
  function inside(g, clip, fn) { g.save(); g.clip(clip); fn(); g.restore(); }
  function soft(g, p, col, blur) { g.save(); g.filter = `blur(${blur * R}px)`; g.fillStyle = col; g.fill(p); g.restore(); }   // a soft shadow or light
  function line(g, pts, w, col = INK, closed = false) { g.strokeStyle = col; g.lineWidth = w; g.stroke(smooth(pts, closed)); }
  function taper(g, pts, w0, w1, col = INK) {     // a brush stroke, thick to thin, as a filled shape
    const n = 40, s = smooth(pts, false); const L = [], Rr = [];
    // sample the path by re-evaluating Catmull-Rom points
    const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let k = 0; k <= n; k++) {
      const u = k / n * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), t = u - i;
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), f = j => .5 * ((2 * b[j]) + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t * t * t);
      L.push([f(0), f(1)]);
    }
    const C = L.slice(), Lf = [];                    // offset both sides from the untouched centre line
    for (let k = 0; k <= n; k++) {
      const a = C[Math.max(0, k - 1)], b = C[Math.min(n, k + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, w = (w0 + (w1 - w0) * k / n) / 2;
      Rr.push([C[k][0] + ty / tl * w, C[k][1] - tx / tl * w]); Lf.push([C[k][0] - ty / tl * w, C[k][1] + tx / tl * w]);
    }
    const p = new Path2D(); p.moveTo(...Lf[0]); Lf.forEach(q => p.lineTo(...q)); Rr.reverse().forEach(q => p.lineTo(...q)); p.closePath(); fill(g, p, col);
    g.fillStyle = col; g.beginPath(); g.arc(...C[n], w1 / 2, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(...pts[0], w0 / 2, 0, 7); g.fill();
  }
  const mirror = pts => pts.map(([x, y]) => [-x, y]);

  // ---------- head: hair behind, a man's face (long, jaw narrowing), shade under the hat brim and the jaw, earrings, goatee
  { const g = mk('head', -1.4, 1.4, -1.3, 1.4);
    const hair = smooth([[-1.02, -.8], [1.02, -.8], [1.06, .05], [1.0, .42], [.86, .62], [.5, .5], [-.5, .5], [-.86, .62], [-1.0, .42], [-1.06, .05]]);
    fill(g, hair, lin(g, 0, -.8, 0, .6, [[0, '#2c2a4c'], [1, '#17162c']])); outline(g, hair);
    const R_ = [[0, -.98], [.6, -.9], [.86, -.55], [.92, -.05], [.86, .4], [.66, .78], [.36, 1.0], [0, 1.07]];
    const face = smooth([...R_, ...mirror(R_.slice(1, -1)).reverse()]);
    fill(g, face, rad(g, -.32, -.3, 1.7, [[0, '#f7d6b4'], [.45, '#ecbf98'], [.85, '#d69e7a'], [1, '#c48a68']]));
    inside(g, face, () => {
      soft(g, ell(0, -.62, 1.15, .34), 'rgba(96,52,52,.62)', .09);                     // the hat brim's shadow across the forehead
      soft(g, ell(.55, .62, .5, .55), 'rgba(150,82,70,.32)', .12);                      // the jaw turning away from the light
      soft(g, ell(-.45, -.1, .35, .3), 'rgba(255,240,225,.35)', .1);                    // cheek light
      for (const sx of [-1, 1]) {                                                       // his tired eyes: two lines under each
        const ex = sx * .38; line(g, [[ex - sx * .17, .25], [ex, .28], [ex + sx * .17, .22]], .009, 'rgba(70,52,80,.75)');
        line(g, [[ex - sx * .1, .32], [ex + sx * .02, .335], [ex + sx * .13, .3]], .007, 'rgba(70,52,80,.5)');
        soft(g, ell(ex, .27, .17, .05), 'rgba(110,70,100,.22)', .03);
      }
      line(g, [[.03, .3], [.07, .43], [-.01, .45]], .012, 'rgba(120,70,60,.8)');      // nose
      soft(g, ell(.06, .4, .05, .05), 'rgba(140,80,70,.3)', .02);
    });
    outline(g, face);
    for (const sx of [-1, 1]) for (const dy of [.2, .38]) {
      const r = new Path2D(); r.ellipse(sx * .93, dy, .07, .08, 0, 0, 7); g.strokeStyle = INK; g.lineWidth = .05; g.stroke(r);
      g.strokeStyle = lin(g, sx * .93 - .07, dy - .08, sx * .93 + .07, dy + .08, [[0, '#ffe9a0'], [.5, '#e0b040'], [1, '#9a6a18']]); g.lineWidth = .026; g.stroke(r);
    }
    const gt = smooth([[-.1, .97], [.12, .97], [.08, 1.15], [.02, 1.24], [-.05, 1.16]]); fill(g, gt, lin(g, 0, .97, 0, 1.24, [[0, '#2c2a4c'], [1, '#15142a']])); outline(g, gt, .022);
  }
  // ---------- faces: layered eyes (sclera clipped, iris, pupil, glint, a heavy shaded lid, lid line, bag lines), brows, mouth
  const FACES = { cool: { lid: .55, mouth: 'flat' }, smug: { lid: .5, mouth: 'smirk' }, talk: { lid: .6, mouth: 'open' }, grin: { lid: .45, mouth: 'grin' },
                  blink: { lid: 0, mouth: 'flat' }, focus: { lid: .75, mouth: 'flat', brow: .08 } };
  for (const [nm, f] of Object.entries(FACES)) {
    const g = mk('face_' + nm, -1.4, 1.4, -1.3, 1.4);
    for (const sx of [-1, 1]) {
      const cx = sx * .38, cy = .1, drop = (1 - f.lid) * .065;
      if (f.lid <= 0) { taper(g, [[cx - sx * .23, cy + .03], [cx, cy + .06], [cx + sx * .25, cy + .02]], .035, .02); }
      else {
        const scl = smooth([[cx - sx * .23, cy + .025], [cx - sx * .06, cy - .055], [cx + sx * .19, cy - .05], [cx + sx * .26, cy + .015], [cx + sx * .06, cy + .075]]);
        fill(g, scl, lin(g, 0, cy - .06, 0, cy + .08, [[0, '#c9ccd8'], [.5, '#eef0f5'], [1, '#d8dbe6']]));
        inside(g, scl, () => {
          fill(g, ell(cx + sx * .02, cy + .01, .09, .09), rad(g, cx + sx * .02, cy + .03, .09, [[0, '#a8b2c8'], [.6, '#6c7490'], [1, '#353a52']]));
          fill(g, ell(cx + sx * .02, cy + .015, .044, .046), '#141222');
          fill(g, ell(cx - .025, cy - .012, .018, .018), 'rgba(255,255,255,.95)');
          const lidp = new Path2D(); lidp.moveTo(cx - sx * .4, cy - .3); lidp.lineTo(cx + sx * .4, cy - .3); lidp.lineTo(cx + sx * .4, cy - .045 + drop); lidp.lineTo(cx - sx * .4, cy - .025 + drop); lidp.closePath();
          fill(g, lidp, lin(g, 0, cy - .12, 0, cy + drop, [[0, '#ecbf98'], [1, '#c98f70']]));                      // the heavy lid, shaded
          soft(g, ell(cx, cy - .01 + drop, .28, .035), 'rgba(60,30,40,.45)', .02);                                 // its shadow on the eye
        });
        taper(g, [[cx - sx * .25, cy + .02 + drop * .6], [cx - sx * .03, cy - .04 + drop], [cx + sx * .28, cy - .025 + drop * .8]], .02, .028);   // lid line
        line(g, [[cx - sx * .12, cy + .078], [cx + sx * .13, cy + .068]], .008);
      }
      taper(g, [[cx - sx * .17, -.11 + (f.brow || .04)], [cx + sx * .04, -.15], [cx + sx * .24, -.17]], .07, .03);   // straight brow, low at the middle
    }
    const m = f.mouth;
    if (m === 'flat') taper(g, [[-.17, .665], [.02, .672], [.19, .655]], .035, .025);
    if (m === 'smirk') taper(g, [[-.15, .66], [.04, .69], [.2, .65], [.31, .56]], .03, .05);                // thick tapered smirk, one corner up
    if (m === 'open' || m === 'grin') {
      const mo = m === 'open' ? smooth([[-.14, .64], [0, .63], [.18, .61], [.12, .74], [0, .77], [-.11, .72]]) : smooth([[-.22, .62], [0, .65], [.28, .55], [.2, .72], [0, .79], [-.17, .72]]);
      fill(g, mo, rad(g, 0, .7, .25, [[0, '#7a2a3c'], [1, '#3a1424']]));
      inside(g, mo, () => { fill(g, smooth([[-.25, .6], [.3, .52], [.3, .62], [-.25, .67]]), '#f6f2ea'); fill(g, ell(.02, .8, .14, .07), '#c4485a'); });
      outline(g, mo, .022);
    }
  }
  // ---------- hat: shaded dome, spots, a soft shadow above the brim, the fur puffs with ONE outer outline and thin inner creases
  { const g = mk('hat', -1.75, 1.75, -2.3, -.05);
    const dome = smooth([[-1.3, -.42], [-1.43, -.95], [-1.3, -1.45], [-.86, -1.85], [-.2, -2.02], [.46, -2.0], [1.02, -1.76], [1.37, -1.3], [1.43, -.85], [1.3, -.42]]);
    fill(g, dome, rad(g, -.45, -1.65, 2.2, [[0, '#ffffff'], [.4, '#f3f2f7'], [.8, '#d6d3e3'], [1, '#bdb8d0']]));
    inside(g, dome, () => {
      const spots = [[-.42, -1.8, .2, .11], [.24, -1.82, .2, .1], [-.82, -1.42, .23, .16], [-.2, -1.44, .26, .17], [.44, -1.42, .25, .16], [-1.06, -1.0, .21, .16], [-.48, -1.0, .27, .17], [.12, -1.0, .27, .17], [.74, -1.0, .24, .17]];
      spots.forEach(([x, y, rx, ry], k) => {
        const pts = []; for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; pts.push([x + Math.cos(t) * rx * (1 + .14 * Math.sin(3 * t + k * 1.7)), y + Math.sin(t) * ry * (1 + .12 * Math.cos(2 * t + k))]); }
        const sp = smooth(pts); fill(g, sp, rad(g, x - rx * .3, y - ry * .4, rx * 1.3, [[0, '#3c3048'], [1, '#120e1a']]));
        line(g, [[x - rx * .5, y - ry * .55], [x + rx * .2, y - ry * .75]], .012, 'rgba(160,150,190,.5)');
      });
      soft(g, ell(0, -.42, 1.5, .22), 'rgba(70,60,100,.45)', .07);                        // shade where the dome meets the fur
      soft(g, ell(.9, -1.2, .5, .8), 'rgba(90,80,130,.25)', .14);
    });
    outline(g, dome);
    const puffs = []; const n = 12;
    for (let i = 0; i < n; i++) { const u = i / (n - 1); puffs.push([-1.33 + u * 2.66, -.56 + .16 * Math.sin(u * Math.PI), .175 + .02 * Math.sin(i * 2.3)]); }
    puffs.forEach(([x, y, r]) => { const p = ell(x, y, r, r * 1.18, .35); g.strokeStyle = INK; g.lineWidth = OUTW * 2; g.stroke(p); });    // pass 1: the one outer outline
    puffs.forEach(([x, y, r]) => fill(g, ell(x, y, r, r * 1.18, .35), rad(g, x - r * .35, y - r * .45, r * 1.5, [[0, '#ffffff'], [.55, '#efeef5'], [1, '#c2bed4']])));
    puffs.forEach(([x, y, r], i) => { if (i < n - 1) line(g, [[x + r * .55, y - r * .8], [x + r * .9, y], [x + r * .55, y + r * .85]], INW, 'rgba(40,36,70,.75)'); });    // inner creases
  }
  // ---------- body: torso, turtleneck, emblem, open coat with deep folds inside, lapels, trim; and the coat's back panel
  { const g = mk('body', -1.6, 1.6, .5, 4.75);
    const torso = smooth([[-.98, 1.12], [-.7, .86], [0, .8], [.7, .86], [.98, 1.12], [1.0, 2.2], [.92, 3.02], [0, 3.06], [-.92, 3.02], [-1.0, 2.2]]);
    fill(g, torso, lin(g, -.5, .9, .5, 3.0, [[0, '#ffd34a'], [.6, '#efb21e'], [1, '#c98a10']]));
    inside(g, torso, () => {
      fill(g, new Path2D('M -3 0 L 3 0 L 3 1.22 L -3 1.26 Z'), lin(g, 0, .8, 0, 1.26, [[0, '#2a2840'], [1, '#14121f']]));
      soft(g, ell(0, 1.12, .55, .16), 'rgba(0,0,0,.55)', .05);                         // shadow under the chin
      fill(g, new Path2D('M -3 2.62 L 3 2.6 L 3 9 L -3 9 Z'), lin(g, 0, 2.6, 0, 3.1, [[0, '#24223a'], [1, '#0f0e1a']]));
      const lx = .02, ly = 1.85; g.strokeStyle = '#1a1622'; g.lineWidth = .05;
      for (const a of [0.55, 2.59, 3.69, 5.73]) { g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + Math.cos(a) * .4, ly + Math.sin(a) * .4); g.stroke(); fill(g, ell(lx + Math.cos(a) * .43, ly + Math.sin(a) * .43, .05, .05), '#1a1622'); }
      fill(g, ell(lx, ly, .25, .25), '#1a1622'); fill(g, ell(lx, ly, .21, .21), '#f2bc28'); fill(g, ell(lx, ly, .185, .185), '#1a1622'); fill(g, ell(lx, ly, .16, .16), '#f2bc28');
      for (const sx of [-1, 1]) fill(g, ell(lx + sx * .06, ly - .045, .022, .032), '#1a1622');
      taper(g, [[lx - .09, ly + .03], [lx, ly + .09], [lx + .09, ly + .03]], .03, .03, '#1a1622');
    });
    outline(g, torso);
    for (const sx of [-1, 1]) {
      const P = [[.42, .9], [1.0, .98], [1.16, 1.3], [1.2, 2.6], [1.26, 4.55], [.54, 4.58], [.46, 2.8], [.4, 1.6]].map(([x, y]) => [sx * x, y]);
      const pan = smooth(P);
      fill(g, pan, lin(g, sx * 1.2, 1.0, sx * .4, 4.5, [[0, '#2b3f9e'], [.35, '#3a54c0'], [.7, '#2a3c98'], [1, '#1a2464']]));
      inside(g, pan, () => {
        soft(g, smooth([[sx * .4, 1.0], [sx * .62, 1.2], [sx * .66, 4.5], [sx * .42, 4.6]]), 'rgba(8,10,40,.6)', .07);     // deep fold inside the open coat
        soft(g, smooth([[sx * 1.02, 2.2], [sx * 1.1, 2.4], [sx * 1.12, 4.4], [sx * 1.0, 4.4]]), 'rgba(10,12,50,.45)', .06);
        soft(g, ell(sx * .95, 1.25, .2, .25), 'rgba(160,180,255,.3)', .08);
        line(g, [[sx * .95, 2.3], [sx * 1.0, 3.4], [sx * 1.06, 4.5]], INW, 'rgba(14,18,60,.8)');
      });
      outline(g, pan);
      line(g, [[sx * .45, 1.0], [sx * .44, 2.6], [sx * .55, 4.54]], .026, '#8fa4f0');
      const lap = smooth([[sx * .36, .7], [sx * .78, .8], [sx * .96, 1.12], [sx * .66, 1.06], [sx * .5, 1.5], [sx * .4, 1.04]]);
      fill(g, lap, lin(g, sx * .4, .7, sx * .9, 1.3, [[0, '#4a62cc'], [1, '#26388c']])); outline(g, lap, .03); line(g, [[sx * .38, .74], [sx * .78, .83]], .022, '#8fa4f0');
    }
  }
  { const g = mk('tails', -1.6, 1.6, 2.0, 4.75);
    const back = smooth([[-1.1, 2.3], [1.1, 2.3], [1.2, 4.55], [-1.2, 4.55]]);
    fill(g, back, lin(g, 0, 2.3, 0, 4.55, [[0, '#0e1234'], [1, '#1c2560']])); outline(g, back);
  }
  // ---------- hands: wrist at the origin, fingers pointing down; one outer outline round palm and fingers, thin inner creases
  { const g = mk('hand_open', -.62, .62, -.14, 1.14);
    const shapes = [ell(0, .3, .25, .24)], fingers = [[-.17, -.16], [-.06, -.05], [.06, .05], [.17, .16]];
    fingers.forEach(([fx, a], k) => { const L = .4 - Math.abs(k - 1.5) * .05, p = new Path2D(); p.moveTo(fx, .34); p.lineTo(fx + Math.sin(a) * L, .34 + Math.cos(a) * L); shapes.push({ stroke: p }); });
    const th = new Path2D(); th.moveTo(.2, .2); th.lineTo(.4, .42); shapes.push({ stroke: th });
    const draw = (pass) => shapes.forEach(s => { if (s.stroke) { g.lineWidth = .105 + (pass ? 0 : OUTW * 2); g.strokeStyle = pass ? lin(g, 0, 0, 0, .8, [[0, '#f3cba6'], [1, '#d29a76']]) : INK; g.stroke(s.stroke); } else { if (pass) fill(g, s, rad(g, -.08, .2, .35, [[0, '#f8d8b8'], [1, '#d39a76']])); else { g.strokeStyle = INK; g.lineWidth = OUTW * 2; g.stroke(s); } } });
    draw(0); draw(1);
    for (const fx of [-.11, 0, .11]) line(g, [[fx, .5], [fx, .58]], .01, 'rgba(90,50,50,.6)');
    g.strokeStyle = INK; g.lineWidth = .012; g.stroke(ell(0, .3, .07, .07)); line(g, [[-.03, .32], [0, .345], [.03, .32]], .01);
  }
  { const g = mk('hand_fist', -.5, .5, -.14, .72);
    g.strokeStyle = INK; g.lineWidth = OUTW * 2; g.stroke(ell(0, .3, .27, .25)); g.stroke(ell(.12, .2, .16, .09, -.5));
    fill(g, ell(0, .3, .27, .25), rad(g, -.08, .2, .38, [[0, '#f8d8b8'], [1, '#cf9572']]));
    for (const fx of [-.13, -.02, .09]) line(g, [[fx, .37], [fx + .02, .5]], .014, 'rgba(90,50,50,.7)');
    fill(g, ell(.12, .2, .16, .09, -.5), rad(g, .08, .17, .2, [[0, '#f8d8b8'], [1, '#d6a07c']])); line(g, [[.0, .24], [.22, .14]], .01, 'rgba(90,50,50,.6)');
  }
  return Promise.all(Object.entries(parts).map(async ([k, { c, x0, y0 }]) => {
    const b = await c.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await b.arrayBuffer()); let s = '';
    for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
    return [k, btoa(s), { R, x0, y0, w: c.width, h: c.height }];
  }));
};

(async () => {
  const br = await chromium.launch(); const pg = await br.newPage();
  const res = await pg.evaluate(PAINT);
  for (const [k, b64, meta] of res) { fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(b64, 'base64')); fs.writeFileSync(path.join(OUT, k + '.json'), JSON.stringify(meta)); }
  await br.close();
  // the rig and colours are those of the Kael build (long legs, flat limbs), with a heavier limb line to match the outer silhouettes
  const rig = JSON.parse(fs.readFileSync(path.join(path.dirname(OUT), 'kael', 'rig.json'))); rig.LINE = .036; rig.painted = 1;
  fs.writeFileSync(path.join(OUT, 'rig.json'), JSON.stringify(rig)); fs.copyFileSync(path.join(path.dirname(OUT), 'kael', 'colors.json'), path.join(OUT, 'colors.json'));
  console.log('painted', OUT, res.length, 'parts');
})();
