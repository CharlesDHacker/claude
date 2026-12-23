// node art2d/shoot.js out.png "yaw=0&expr=neutral" ...  -> one PNG per query
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const [out, ...qs] = process.argv.slice(2); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  for (let i = 0; i < qs.length; i++) { await p.goto('file://' + path.resolve(__dirname, 'sheet.html') + '?' + qs[i]); await p.waitForFunction('window.DONE === true', null, { timeout: 15000 });
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(out.replace('%d', i), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
