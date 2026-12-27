/* Rebuilds the website with the texts and photographs sent from the dashboard.
   node build/run.js <the live website folder> <content folder> <where to put the result> */
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process'), crypto = require('crypto');
const [LIVE, CONTENT, OUT] = process.argv.slice(2).map(p => path.resolve(p)), T = path.resolve(process.env.WORK || '/tmp/website-build'), PORT = +(process.env.PORT || 8090);
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === '.git' ? [] : e.isDirectory() ? files(path.join(d, e.name)) : [path.join(d, e.name)]), read = f => fs.readFileSync(f, 'utf8'), hash = f => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8), rel = (b, f) => path.relative(b, f).split(path.sep).join('/');
(async () => {
  /* 1. a working copy without the version marks */
  fs.rmSync(T, { recursive: true, force: true }); fs.cpSync(LIVE, T, { recursive: true, filter: f => !/[\\/]\.git([\\/]|$)/.test(f) && f !== path.join(LIVE, 'admin') });
  for (const f of files(T).filter(f => f.endsWith('.html'))) fs.writeFileSync(f, read(f).replace(/((?:src|href)="(?:js|css|data)\/[^"?]+\.(?:js|css))\?v=[0-9a-f]{8}"/g, '$1"').replace(/\n<base href="\/" data-home>/, ''));
  /* 2. the new texts and pictures */
  const has = f => fs.existsSync(path.join(CONTENT, f)), put = (f, t) => fs.writeFileSync(path.join(T, 'data', f), t); for (const f of ['projects.js', 'services.js']) if (has(f)) put(f, read(path.join(CONTENT, f)));
  for (const [f, tail, mark] of [['site.js', 'site-tail.js', '\n/* Company details from the dashboard */'], ['record.js', 'record-tail.js', '\n/* only link to projects that are on the website */']]) if (has(tail)) { const now = read(path.join(T, 'data', f)), i = now.indexOf(mark); put(f, (i < 0 ? now : now.slice(0, i)) + read(path.join(CONTENT, tail))); }
  if (has('pictures')) for (const f of fs.readdirSync(path.join(CONTENT, 'pictures'))) if (/^[a-z0-9-]+\.webp$/.test(f)) fs.copyFileSync(path.join(CONTENT, 'pictures', f), path.join(T, 'assets/img', f));
  /* 3. build every page in a real browser */
  const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.mp4': 'video/mp4' };
  const server = http.createServer((q, s) => { let f = path.join(T, decodeURIComponent(new URL(q.url, 'http://x').pathname)); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); s.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); s.end(fs.readFileSync(f)); } catch { s.writeHead(404); s.end(); } }); await new Promise(r => server.listen(PORT, r));
  try { await new Promise((ok, bad) => { const c = require('child_process').spawn(process.execPath, [path.join(__dirname, 'pages.js')], { env: { ...process.env, SITE: T, PORT: String(PORT) }, stdio: 'inherit' }); c.on('exit', n => n ? bad(new Error('The pages could not be built.')) : ok()); }); } finally { server.close(); server.closeAllConnections?.(); }
  /* 4. addresses that no longer exist lead somewhere useful */
  for (const f of files(LIVE).filter(f => /^(projects|services)\/[^/]+\/index\.html$/.test(rel(LIVE, f)))) { const r = rel(LIVE, f), n = path.join(T, r); if (fs.existsSync(n)) continue; const to = r.split('/')[0] + '/'; fs.mkdirSync(path.dirname(n), { recursive: true }); fs.writeFileSync(n, `<!DOCTYPE html>\n<html lang="en-IN">\n<head>\n<meta charset="utf-8">\n<base href="../../">\n<title>Moved | Rishiraj Enterprises</title>\n<meta name="robots" content="noindex, follow">\n<meta http-equiv="refresh" content="0; url=/${to}">\n</head>\n<body><p><a href="${to}">See all ${to.slice(0, -1)}</a></p></body>\n</html>\n`); }
  /* 5. finishing: sharing pictures that exist, version marks, honest dates in the sitemap */
  const pages = files(T).filter(f => f.endsWith('.html')); for (const f of pages) {
    let s = read(f).replace(/(<meta property="og:image" content="https:\/\/rishiraj\.co\.in\/)(assets\/share\/[^"]+)"/, (m, a, p) => fs.existsSync(path.join(T, p)) ? m : `${a}assets/img/share.jpg"`);
    if (rel(T, f) === 'index.html') s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/" data-home>'); fs.writeFileSync(f, s.replace(/((?:src|href)=")((?:js|css|data)\/[^"?]+\.(?:js|css))"/g, (m, a, p) => `${a}${p}?v=${hash(path.join(T, p))}"`));
  }
  const plain = s => s.replace(/\?v=[0-9a-f]{8}/g, ''), old = Object.fromEntries([...read(path.join(LIVE, 'sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)/g)].map(m => [m[1], m[2]])), today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format();
  fs.writeFileSync(path.join(T, 'sitemap.xml'), read(path.join(T, 'sitemap.xml')).replace(/<loc>(https:\/\/rishiraj\.co\.in\/([^<]*))<\/loc><lastmod>[^<]+/g, (m, u, p) => { const a = path.join(LIVE, p, 'index.html'), b = path.join(T, p, 'index.html'); return `<loc>${u}</loc><lastmod>${old[u] && fs.existsSync(a) && plain(read(a)) === plain(read(b)) ? old[u] : today}`; }));
  /* 6. nothing half-built ever leaves here */
  const n = files(T).filter(f => f.endsWith('index.html')).length, home = read(path.join(T, 'index.html')); if (n < 50 || home.length < 20000 || !home.includes('data-home') || !fs.existsSync(path.join(T, 'CNAME'))) throw new Error('The result looks incomplete, so it was not used.');
  if (!process.env.NO_CHECK) execFileSync(process.execPath, [path.join(__dirname, 'check.js'), T], { stdio: 'inherit' });
  if (OUT !== T) { fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync(T, OUT, { recursive: true }); } console.log(n, 'pages ready');
})().catch(e => { console.error('STOPPED:', e.message); process.exit(1); });
