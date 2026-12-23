const { chromium } = require('playwright'); const fs = require('fs'); const S = '/home/user/claude/video-engine/scripture';
const ref = 'data:image/png;base64,' + fs.readFileSync(__dirname + '/f_31.6.png').toString('base64');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2304, height: 1024 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.setContent(`<canvas id=c width=2304 height=1024></canvas><img id=r src="${ref}" style="display:none"><script>${fs.readFileSync(S + '/art/creatorshapes.js', 'utf8')}</script><script>
  window.go = () => { const g = c.getContext('2d'); g.drawImage(r, 0, 0); g.drawImage(r, 576, 0); g.drawImage(r, 1152, 0);
    g.save(); g.translate(576 + 300, 746); creatorFig(g, { R: 80 }); g.restore();
    g.save(); g.translate(1152 + 300, 746); creatorFig(g, { R: 80, alpha: .5 }); g.restore(); const bg = g.createLinearGradient(0, 0, 0, 1024); bg.addColorStop(0, '#3a2a6a'); bg.addColorStop(.6, '#c86a8a'); bg.addColorStop(1, '#f2a070'); g.fillStyle = bg; g.fillRect(1728, 0, 576, 1024); g.save(); g.translate(1728 + 290, 746); creatorFig(g, { R: 80, dress: 'iceSuit' }); g.restore(); }</script>`);
  await p.waitForFunction(() => document.getElementById('r').complete); await p.evaluate(() => go()); await p.screenshot({ path: process.argv[2] }); await b.close(); })();
