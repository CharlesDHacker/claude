// node tools/kaelshot.js "view=turn" out.png : screenshot p3d/kaelbase.html with the given query
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), THREE = path.join(ROOT, 'p3d/node_modules/three'), types = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = u.startsWith('/three/') ? path.join(THREE, u.slice(7)) : path.join(ROOT, u); fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); });
srv.listen(0, '127.0.0.1', async () => { const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (let i = 2; i < process.argv.length; i += 2) { const pg = await br.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 }); pg.on('pageerror', e => console.error('PAGE ERROR', e.message)); pg.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/art/kaelbase2d.html?${process.argv[i]}`); await pg.waitForFunction(() => window.__done, null, { timeout: 60000 }); await pg.screenshot({ path: process.argv[i + 1] }); await pg.close(); }
  await br.close(); srv.close(); });
