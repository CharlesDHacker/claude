const { chromium } = require('playwright'); const fs = require('fs'); const S = '/home/user/claude/video-engine/scripture';
const ref = 'data:image/png;base64,' + fs.readFileSync(process.argv[3] || (__dirname + '/f_31.6.png')).toString('base64');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1024 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.setContent(`<canvas id=c width=1440 height=1024></canvas><img id=r src="${ref}" style="display:none"><script>${fs.readFileSync(S + '/art/creatorman.js', 'utf8')}</script><script>
  window.go = () => { const g = c.getContext('2d');
    g.drawImage(r, 0, 0);   // creator frame (576 wide)
    const bg = g.createLinearGradient(0, 0, 0, 1024); bg.addColorStop(0, '#3a2a6a'); bg.addColorStop(.6, '#c86a8a'); bg.addColorStop(1, '#f2a070'); g.fillStyle = bg; g.fillRect(576, 0, 864, 1024);
    g.save(); g.translate(576 + 200, 760); creatorMan(g, { R: 64, look: 'iceSuit', t: 1 }); g.restore();
    g.save(); g.translate(576 + 620, 760); creatorMan(g, { R: 64, look: 'iceSuit', t: 1, expr: 'stern', arms: { L: [150, 30], R: [40, 70] } }); g.restore(); }</script>`);
  await p.waitForFunction(() => document.getElementById('r').complete); await p.evaluate(() => go()); await p.screenshot({ path: process.argv[2] }); await b.close(); })();
