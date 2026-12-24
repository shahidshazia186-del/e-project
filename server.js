// Run with: node server.js
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = __dirname;
const countFile = path.join(root, '.visitors.json');
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.ico': 'image/x-icon'
};
let count = 0;
try { count = Math.max(0, Number(JSON.parse(fs.readFileSync(countFile, 'utf8')).count) || 0); }
catch { /* First visit. */ }
function saveCount() {
  fs.writeFileSync(countFile + '.tmp', JSON.stringify({ count }));
  fs.renameSync(countFile + '.tmp', countFile);
}
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end('Bad request'); return; }
  if (pathname === '/api/visitors' && req.method === 'GET') {
    if (!/(?:^|;\s*)alberto_visitor=[a-f0-9-]{36}(?:;|$)/.test(req.headers.cookie || '')) {
      count++;
      try { saveCount(); } catch { count--; res.writeHead(500).end('Counter unavailable'); return; }
      const secure = req.socket.encrypted ? '; Secure' : '';
      res.setHeader('Set-Cookie', `alberto_visitor=${crypto.randomUUID()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`);
    }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ count })); return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  const segments = pathname.split('/').filter(Boolean);
  if (segments.some(part => part.startsWith('.')) || segments.includes('server.js') ||
      segments.includes('package.json') || segments.includes('package-lock.json')) {
    res.writeHead(403).end(); return;
  }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  const type = types[path.extname(file).toLowerCase()];
  if (!type) { res.writeHead(404).end('Not found'); return; }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(file).pipe(res);
  });
});
const port = Number(process.env.PORT || 3000);
server.listen(port, process.env.HOST || '127.0.0.1', () => console.log(`Alberto Clock is running at http://localhost:${port}`));
