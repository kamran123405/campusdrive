import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/config.js', ['config.js', 'text/javascript; charset=utf-8']]
]);
const root = new URL('./', import.meta.url);
const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'GET' && path === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      roll_no: process.env.ROLL_NO || 'UNSET',
      problem: 3,
      commit: process.env.VERCEL_GIT_COMMIT_SHA || process.env.RENDER_GIT_COMMIT || process.env.COMMIT_SHA || 'local'
    }));
    return;
  }
  const asset = assets.get(path);
  if (req.method !== 'GET' || !asset) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
    return;
  }
  try {
    const data = await readFile(fileURLToPath(new URL(asset[0], root)));
    res.writeHead(200, { 'Content-Type': asset[1] });
    res.end(data);
  } catch {
    res.writeHead(500);
    res.end('Unable to load page');
  }
});
server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => {
  console.log('CampusDrive demo listening on port ' + (process.env.PORT || 3000));
});
