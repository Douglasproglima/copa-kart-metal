import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const basePath = '/copa-kart-metal/';
const port = Number(process.env['PORT'] ?? 4300);
const loopbackHost = '127.0.0.1';
const readMethods = ['GET', 'HEAD'];
const distDirectory = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

async function findFile(relativePath) {
  const filePath = normalize(join(distDirectory, relativePath));
  if (!filePath.startsWith(distDirectory)) {
    return undefined;
  }
  try {
    const info = await stat(filePath);
    if (info.isDirectory()) {
      return findFile(join(relativePath, 'index.html'));
    }
    return filePath;
  } catch {
    return undefined;
  }
}

async function send(response, status, filePath) {
  const body = await readFile(filePath);
  response.writeHead(status, { 'Content-Type': contentTypes[extname(filePath)] ?? 'application/octet-stream' });
  response.end(body);
}

const server = createServer((request, response) => {
  if (!readMethods.includes(request.method ?? '')) {
    response.writeHead(405, { Allow: readMethods.join(', '), 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Method not allowed');
    return;
  }

  const { pathname } = new URL(request.url ?? '/', 'http://localhost');

  if (pathname === basePath.slice(0, -1)) {
    response.writeHead(301, { Location: basePath });
    response.end();
    return;
  }

  const handle = async () => {
    if (pathname.startsWith(basePath)) {
      const filePath = await findFile(decodeURIComponent(pathname.slice(basePath.length)));
      if (filePath) {
        await send(response, 200, filePath);
        return;
      }
      await send(response, 404, join(distDirectory, '404.html'));
      return;
    }
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  };

  handle().catch(() => {
    response.writeHead(500);
    response.end();
  });
});

server.listen(port, loopbackHost, () => {
  console.log(`Serving ${distDirectory} at http://${loopbackHost}:${port}${basePath}`);
});
