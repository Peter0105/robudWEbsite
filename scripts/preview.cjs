'use strict';
// Local-only static preview. No deployment, account access, or form submission.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../public');
const rawPort = process.argv.find(arg => arg.startsWith('--port='))?.slice(7) || process.env.PORT || '8000';
const port = Number(rawPort);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT 또는 --port에는 1~65535의 포트 번호를 입력하세요.');
  process.exit(1);
}
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.xml':'application/xml; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.ico':'image/x-icon', '.svg':'image/svg+xml' };
const server = http.createServer((request, response) => {
  if (!['GET','HEAD'].includes(request.method)) {
    response.writeHead(405, {'Allow':'GET, HEAD'}); return response.end();
  }
  let url, pathname;
  try { url = new URL(request.url, 'http://127.0.0.1'); pathname = decodeURIComponent(url.pathname); }
  catch (_) { response.writeHead(400); return response.end('Bad request'); }
  if (pathname.includes('\0') || pathname.split('/').some(part => part.startsWith('.') || part.startsWith('_'))) {
    response.writeHead(404); return response.end('Not found');
  }
  let filename = path.resolve(root, '.' + pathname);
  if (filename !== root && !filename.startsWith(root + path.sep)) {
    response.writeHead(403); return response.end('Forbidden');
  }
  try {
    if (fs.statSync(filename).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308, {Location: url.pathname + '/' + url.search}); return response.end();
      }
      filename = path.join(filename, 'index.html');
    }
  } catch (_) { /* handled by the not-found branch */ }
  let status = 200;
  if (!fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
    status = 404;
    filename = path.join(root, pathname.startsWith('/en/') ? 'en/404.html' : '404.html');
  }
  const stat = fs.statSync(filename);
  const headers = { 'Content-Type': types[path.extname(filename)] || 'application/octet-stream', 'Content-Length':stat.size, 'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-store', 'Referrer-Policy':'strict-origin-when-cross-origin' };
  if (/^\/(?:en\/)?studio(?:\/|$)/.test(pathname) || status === 404) headers['X-Robots-Tag']='noindex, follow';
  response.writeHead(status, headers);
  if (request.method === 'HEAD') return response.end();
  fs.createReadStream(filename).on('error', () => response.destroy()).pipe(response);
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `포트 ${port}가 사용 중입니다. npm run preview -- --port=8001 로 실행하세요.` : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`ROBUD v3.4 로컬 미리보기: http://localhost:${port}\n운영 사이트에는 반영되지 않습니다. 종료: Ctrl+C`);
});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => server.close());
