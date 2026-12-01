import ask from '../api/ask.mjs';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { constants as zlibConstants, createBrotliCompress, createGzip } from 'node:zlib';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const distRoot = resolve(projectRoot, 'dist');
const notFoundFile = resolve(distRoot, '404.html');
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || '0.0.0.0';

const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

function safeFile(pathname) {
  const decoded = decodeURIComponent(pathname);
  const absolute = resolve(distRoot, `.${decoded}`);
  if (absolute !== distRoot && !absolute.startsWith(`${distRoot}${sep}`)) return null;
  return absolute;
}

function findFile(pathname) {
  const direct = safeFile(pathname);
  if (!direct) return null;
  const candidates = [direct];
  if (pathname === '/') candidates.unshift(resolve(distRoot, 'index.html'));
  else if (!extname(pathname)) {
    candidates.push(`${direct}.html`, resolve(direct, 'index.html'));
  }
  return candidates.find((file) => existsSync(file) && statSync(file).isFile()) || null;
}

function sendFile(req, res, file, statusCode) {
  const contentType = types[extname(file).toLowerCase()] || 'application/octet-stream';
  const compressible = /^(text\/|application\/(javascript|json|xml)|image\/svg\+xml)/i.test(contentType);
  const acceptEncoding = req.headers['accept-encoding'] || '';
  const encoding = compressible && /\bbr\b/.test(acceptEncoding)
    ? 'br'
    : compressible && /\bgzip\b/.test(acceptEncoding)
      ? 'gzip'
      : null;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache');
  if (compressible) res.setHeader('Vary', 'Accept-Encoding');
  if (encoding) res.setHeader('Content-Encoding', encoding);
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file);
  stream.on('error', () => {
    if (!res.headersSent) res.statusCode = 500;
    res.end('Unable to read build output.');
  });
  if (encoding === 'br') {
    stream.pipe(createBrotliCompress({ params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } })).pipe(res);
  } else if (encoding === 'gzip') {
    stream.pipe(createGzip({ level: 6 })).pipe(res);
  } else {
    stream.pipe(res);
  }
}

const server = createServer(async (req, res) => {
  if(new URL(req.url||'/', 'http://localhost').pathname==='/api/ask'){
    let size=0;const parts=[];try{for await(const chunk of req){size+=chunk.length;if(size>4096){res.writeHead(413).end();return;}parts.push(chunk);}req.body=Buffer.concat(parts).toString('utf8');res.status=(n)=>{res.statusCode=n;return res;};res.json=(data)=>res.end(JSON.stringify(data));await ask(req,res);}catch{if(!res.headersSent)res.writeHead(500).end();}return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed.');
    return;
  }
  let pathname;
  try {
    pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
  } catch {
    pathname = '/';
  }
  let file;
  try {
    file = findFile(pathname);
  } catch {
    file = null;
  }
  if (file) return sendFile(req, res, file, 200);
  if (existsSync(notFoundFile)) return sendFile(req, res, notFoundFile, 404);
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not on the board.');
});

server.listen(port, host, () => {
  console.log(`Production preview serving ${distRoot} at http://${host}:${port}`);
});
