// Motion test for the traced admiral SVG (docs/design/admiral_sheet.svg): animates the part groups about their pivots
// and swaps poses with squash and stretch. node tools/svg_motion_test.js <frames dir> [fps]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2], FPS = +(process.argv[3] || 30), DUR = 6.4;
fs.mkdirSync(OUT, { recursive: true });
const svg = fs.readFileSync(path.join(ROOT, 'docs/design/admiral_sheet.svg'), 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<html><body style="margin:0;background:#262633;overflow:hidden">${svg}</body></html>`);
  await p.evaluate(() => { const s = document.querySelector('svg'); s.setAttribute('width', 1080); s.setAttribute('height', 1920); s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    for (const id of ['notes', 'labels', 'palette']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    document.querySelectorAll('text.title, line').forEach(e => e.style.display = 'none'); });
  await p.waitForTimeout(300);
  for (let f = 0; f < Math.round(DUR * FPS); f++) {
    const t = f / FPS;
    await p.evaluate(t => {
      const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
      const S = Math.sin, P = Math.PI;
      // timeline: standing -> arms raised -> fists up -> standing
      const cuts = [[0, 'standing', 663], [1.6, 'arms_raised', 985], [3.3, 'fists_up', 1300], [5.2, 'standing', 663]];
      let k = 0; while (k < cuts.length - 1 && t >= cuts[k + 1][0]) k++;
      const [t0, pose, cx] = cuts[k], lt = t - t0;
      ['standing', 'arms_raised', 'fists_up'].forEach(id => { document.getElementById(id).style.display = id === pose ? '' : 'none'; });
      const svg = document.querySelector('svg'), sc = 2.45, vw = 1080 / sc, vh = 1920 / sc;
      svg.setAttribute('viewBox', `${cx - vw / 2} ${828 - vh * .8} ${vw} ${vh}`);
      const g = id => document.getElementById(pose + '_' + id);
      const set = (id, tf) => { const e = g(id); if (e) e.style.transform = tf; };
      // pose swap: squash on landing, stretch overshoot, settle (anchored at the feet)
      const sw = k > 0 ? lt : 9, sq = sw < .3 ? Math.exp(-sw * 9) * Math.cos(sw * 32) : 0;
      const breathe = S(t * 2.4) * .012;
      const root = document.getElementById(pose);
      const fx = cx, fy = 805;
      root.style.transformBox = 'view-box'; root.style.transformOrigin = `${fx}px ${fy}px`;
      let bob = 0, lean = 0;
      if (pose === 'fists_up') { bob = Math.abs(S(lt * 7)) * -5; lean = S(lt * 3.5) * 1.5; }
      root.style.transform = `translateY(${bob}px) rotate(${lean}deg) scale(${1 + sq * .1}, ${1 - sq * .12 + breathe})`;
      // reset parts
      ['head', 'torso', 'right_arm', 'left_arm', 'right_leg', 'left_leg', 'cape_back', 'cape_front'].forEach(id => set(id, ''));
      // cape follows the body with a slight lag
      const capeSw = S(t * 2.1 - .6) * 1.6 + sq * -4;
      set('cape_back', `rotate(${capeSw}deg)`); set('cape_front', `rotate(${capeSw * .8}deg)`);
      if (pose === 'standing') {
        set('head', `rotate(${S(t * 1.6) * 4 + (k === 3 ? ss(5.4, 5.8, t) * -7 : 0)}deg) translateY(${breathe * -60}px)`);
        const swing = S(t * 2.4) * 3;
        set('right_arm', `rotate(${swing + (k === 3 ? ss(5.5, 5.8, t) * 22 * (1 - ss(6.0, 6.3, t)) : 0)}deg)`);
        set('left_arm', `rotate(${-swing - ss(.5, .8, t) * 28 * (1 - ss(1.1, 1.4, t))}deg)`);  // a quick wave before the swap
      } else if (pose === 'arms_raised') {
        const pump = Math.max(0, S(lt * 9)) * 9;
        set('left_arm', `rotate(${-pump}deg)`); set("right_arm", `rotate(${Math.max(0, S(lt * 9 + P)) * 8}deg)`);
        set('head', `rotate(${S(lt * 4.5) * 5}deg)`);
        set('torso', `rotate(${S(lt * 4.5) * 1.2}deg)`);
      } else {
        const jab = Math.max(0, S(lt * 10)) ** 3;
        set('left_arm', `rotate(${-jab * 16}deg) translate(${-jab * 6}px, ${jab * 2}px)`);
        set('right_arm', `rotate(${S(lt * 7) * 5}deg)`);
        set('head', `rotate(${-3 + S(lt * 7) * 2.5}deg)`);
        set('right_leg', `rotate(${S(lt * 7) * 2}deg)`); set('left_leg', `rotate(${-S(lt * 7) * 2}deg)`);
      }
    }, t);
    await p.screenshot({ path: path.join(OUT, `f${String(f).padStart(4, '0')}.png`) });
    if (f % 30 == 0) console.log('frame', f);
  }
  await b.close();
})();
