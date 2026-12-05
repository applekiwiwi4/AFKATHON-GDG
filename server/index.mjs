// JobMate API 서버 (Cloud Run). 의존성 없음: Dockerfile이 server/만 복사한다.
// S1: GET /healthz, POST /api/plan(규칙 기반). Gemini 경로는 P3 S2 작업에서 추가한다.
import { createServer } from 'node:http';
import { rulePlan } from './plan.mjs';

const MAX_BODY = 200_000;

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('payload too large'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch {
        reject(Object.assign(new Error('invalid json'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

const isJob = (j) => j && typeof j === 'object' && typeof j.id === 'string' && typeof j.company === 'string' && typeof j.title === 'string';

export async function handle(req, res) {
  const url = new URL(req.url ?? '/', 'http://x');
  try {
    if (req.method === 'GET' && url.pathname === '/healthz') return send(res, 200, { ok: true, gemini: !!process.env.GEMINI_API_KEY });
    if (req.method === 'POST' && url.pathname === '/api/plan') {
      const { profile, job } = await readJson(req);
      if (!isJob(job)) return send(res, 400, { error: 'job(id, company, title) 필요' });
      return send(res, 200, rulePlan(profile, job));
    }
    return send(res, 404, { error: 'not found' });
  } catch (e) {
    return send(res, e.status ?? 500, { error: e.message ?? 'server error' });
  }
}

export function start(port = Number(process.env.PORT) || 8080) {
  const server = createServer(handle);
  server.listen(port, () => console.log(`jobmate-api listening on :${port}`));
  return server;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) start();
