// 최종 테스트용(T16-2·T16-3): dist 를 Vercel처럼 보내는 작은 서버 — vercel.json 규칙을 흉내 낸다
// 실제 파일 → 주소.html(cleanUrls) → /admin/* 는 admin.html → 나머지는 404.html(404 상태)
// 사용: node scripts/qa/serve-dist.mjs [포트=4400] [폴더=dist]
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

const isFile = async (path) => {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
};

/** 주소 → [파일, 상태 코드] */
export async function resolveFile(dist, pathname) {
  if (pathname === '/') return [join(dist, 'index.html'), 200];
  const direct = join(dist, pathname);
  if (!direct.startsWith(dist)) return [join(dist, '404.html'), 404];
  if (!pathname.endsWith('.html') && (await isFile(direct))) return [direct, 200];
  if (await isFile(`${direct}.html`)) return [`${direct}.html`, 200];
  if (pathname === '/admin' || pathname.startsWith('/admin/'))
    return [join(dist, 'admin.html'), 200];
  return [join(dist, '404.html'), 404];
}

export function startServer(port = 4400, dist = resolve('dist')) {
  const server = createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    const [file, status] = await resolveFile(dist, pathname);
    res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(await readFile(file));
  });
  return new Promise((done) => server.listen(port, () => done(server)));
}

if (
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').pop())
) {
  const port = Number(process.argv[2]) || 4400;
  const dist = resolve(process.argv[3] ?? 'dist');
  await startServer(port, dist);
  console.log(`[serve-dist] http://localhost:${port} (${dist})`);
}
