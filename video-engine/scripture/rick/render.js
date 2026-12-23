// node render.js stills mr04 12.5,30.1        -> rick/st/<ep>_<t>.jpg
// node render.js frames mr04 <from> <to> [dir] -> frames as JPEG
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), THREE = path.join(ROOT, 'p3d/node_modules/three');
const [mode, ep, a1, a2, a3] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = u.startsWith('/three/') ? path.join(THREE, u.slice(7)) : path.join(ROOT, u);
  fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=6000'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.error('ERR', e.message)); pg.on('console', m => { const t = m.text(); if (!t.includes('GPU stall')) console.log('C', t); });
  const t0 = Date.now();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/rick/index.html?ep=${ep}${process.env.NOCAP ? '&nocap=1' : ''}${process.env.NOEDGE ? '&noedge=1' : ''}${process.env.Q ? '&' + process.env.Q : ''}`);
  await pg.waitForFunction(() => window.__ready || window.__err, null, { timeout: 600000 });
  const err = await pg.evaluate(() => window.__err); if (err) { console.error('init failed', err); process.exit(1); }
  console.log('ready', (Date.now() - t0) / 1000);
  const save = async (i, f) => { const d = await pg.evaluate(i => window.renderFrame(i), i); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); };
  if (mode === 'qa') {
    const from = +a1, to = +a2, step = +(a3 || .5); const res = [];
    for (let t = from; t < to; t += step) { const r = await pg.evaluate(i => window.analyze(i), Math.round(t * 30)); res.push(r);
      const bad = r.out.filter(o => o.fl && o.fl.length).map(o => o.n + '[' + o.fl.join(',') + ']r' + o.r);
      const shown = r.out.filter(o => !o.off).map(o => o.n + ':' + o.r).join(' ');
      console.log(r.T.toFixed(2), r.shot, bad.length ? 'BAD ' + bad.join(' ') : 'ok', '|', shown); }
    fs.writeFileSync(path.join(__dirname, 'st', ep + '_qa.json'), JSON.stringify(res));
  } else if (mode === 'stills') {
    const dir = path.join(__dirname, 'st'); fs.mkdirSync(dir, { recursive: true });
    for (const t of a1.split(',').map(Number)) { const a = Date.now(); await save(Math.round(t * 30), path.join(dir, `${ep}_${t}.jpg`)); console.log('t', t, (Date.now() - a) / 1000); }
  } else {
    const dir = a3 || path.join(ROOT, 'build', ep + '_frames'); fs.mkdirSync(dir, { recursive: true });
    const from = +a1, to = +a2;
    for (let i = from; i < to; i++) { const f = path.join(dir, `f${String(i).padStart(5, '0')}.jpg`); if (fs.existsSync(f) && fs.statSync(f).size > 1000) continue; await save(i, f); if (i % 20 == 0) console.log('frame', i, (Date.now() - t0) / 1000); }
  }
  await b.close(); srv.close();
});
