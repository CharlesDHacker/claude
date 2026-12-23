// node cutout/film.js talk outdir [fps] [workers] [first] [last+1] : renders every frame of a page that offers window.frame(t) and window.DUR
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
(async () => { const [pg, out, fps = 30, n = 4, from = 0, to = 1e9] = process.argv.slice(2), R = path.join(__dirname, '..'); fs.mkdirSync(out, { recursive: true });
  const s = http.createServer((q, r) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': q.url.includes('.js') ? 'text/javascript' : 'text/html' }); r.end(b || ''); })).listen(0);
  const b = await chromium.launch(), t0 = Date.now(); let next = +from, N = next + 1;
  await Promise.all(Array.from({ length: +n }, async () => { const p = await b.newPage(); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); }); await p.goto(`http://localhost:${s.address().port}/cutout/${pg}.html`); await p.waitForFunction('document.title=="ok"'); N = Math.min(+to, Math.round(await p.evaluate('DUR') * fps));
    while (next < N) { const i = next++, d = await p.evaluate(t => { frame(t); return v.toDataURL('image/jpeg', .95); }, i / fps); fs.writeFileSync(path.join(out, String(i).padStart(5, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); if (i % 60 == 0) console.log(i, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }));
  console.log('done', N, ((Date.now() - t0) / 1000).toFixed(0) + 's'); await b.close(); s.close(); })();
