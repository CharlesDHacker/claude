// Usage: node p3d/render3d.js build/X.timed.json out.mp4 [--audio mix.wav] [--frames t1,t2] [--workers 4] [--fps 30]
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), THREE = path.join(__dirname, 'node_modules/three'), args = process.argv.slice(2), ep = args[0], out = args[1];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, audio = opt('--audio', null), dbg = opt('--frames', null), workers = +opt('--workers', 4), FPS = +opt('--fps', 30);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = u.startsWith('/three/') ? path.join(THREE, u.slice(7)) : path.join(ROOT, u);
  fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const E = JSON.parse(fs.readFileSync(ep, 'utf8')), url = `http://127.0.0.1:${srv.address().port}/p3d/player3d.html`;
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async () => { const pg = await br.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 }); pg.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
    pg.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); }); await pg.goto(url); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 }); await pg.evaluate(e => window.__load(e), E); await pg.evaluate(() => document.fonts.ready); return pg; };
  try {
    if (dbg) { const pg = await open(), el = await pg.$('#w'); for (const s of dbg.split(',')) { await pg.evaluate(t => window.__frame(t), +s); await el.screenshot({ path: `${out}_${(+s).toFixed(2).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 88 }); } return; }
    const n = Math.round(E.total * FPS), rd = opt('--dir', null), dir = rd ? (fs.mkdirSync(rd, { recursive: true }), rd) : fs.mkdtempSync(path.join(os.tmpdir(), 'r3d-')), t0 = Date.now(); let done = 0;
    const has = (i) => { try { return fs.statSync(path.join(dir, `f_${String(i).padStart(5, '0')}.jpg`)).size > 1000; } catch (e) { return false; } };
    // resumable: frames already in --dir are skipped; a failed screenshot reopens the page and retries (up to 5 times per frame)
    await Promise.all([...Array(workers).keys()].map(async w => { let pg = await open(), el = await pg.$('#w'); const a = Math.floor(n * w / workers), b = Math.floor(n * (w + 1) / workers);
      for (let i = a; i < b; i++) { if (has(i)) { ++done; continue; }
        for (let k = 0; ; k++) { try { await pg.evaluate(t => window.__frame(t), i / FPS); await el.screenshot({ path: path.join(dir, `f_${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 }); break; }
          catch (e) { if (k >= 4) throw e; console.error(`retry frame ${i}: ${e.message.split('\n')[0]}`); try { await pg.close(); } catch (e2) {} pg = await open(); el = await pg.$('#w'); } }
        if (++done % 150 === 0) console.log(`frame ${done}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`); } }));
    const a2 = ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f_%05d.jpg')]; if (audio) a2.push('-i', audio); a2.push('-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p'); if (audio) a2.push('-c:a', 'aac', '-b:a', '192k', '-shortest'); a2.push(out);
    execFileSync('ffmpeg', a2); fs.rmSync(dir, { recursive: true, force: true }); console.log(`done ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  } finally { await br.close(); srv.close(); } });
