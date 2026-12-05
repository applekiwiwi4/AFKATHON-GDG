import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createPlan } from './plan.mjs';
import { analyzePosting } from './analyze.mjs';
import { createGemini } from './gemini.mjs';
import { runAgent } from './agent.mjs';

const maxBodyBytes = 128 * 1024;

function send(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > maxBodyBytes) {
      request.resume();
      throw Object.assign(new Error('Request body is too large'), { status: 413 });
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

const strings = (value) => Array.isArray(value) && value.every((item) => typeof item === 'string' && item.trim());
const nonempty = (value) => typeof value === 'string' && Boolean(value.trim());

function validPlanRequest(body) {
  const job = body?.job;
  const profile = body?.profile;
  return nonempty(job?.id) && nonempty(job?.company) && nonempty(job?.title)
    && strings(job.requiredSkills) && strings(job.preferredSkills)
    && (profile === undefined || strings(profile?.skills));
}

export function createAppServer({ gemini = createGemini() } = {}) {
  return createServer({ requestTimeout: 15_000 }, async (request, response) => {
    const path = request.url?.split('?', 1)[0];
    if (request.method === 'GET' && path === '/healthz') return send(response, 200, { ok: true, gemini: Boolean(gemini) });
    if (request.method !== 'POST' || !['/api/plan', '/api/analyze', '/api/agent/run'].includes(path)) return send(response, 404, { error: 'Not found' });

    let body;
    try {
      body = await readJson(request);
    } catch (error) {
      return send(response, error.status ?? 400, { error: error.status === 413 ? error.message : 'Invalid JSON' });
    }
    if (path === '/api/analyze') {
      if (!nonempty(body?.text)) return send(response, 400, { error: 'Posting text is required' });
      return send(response, 200, { job: await analyzePosting(body.text.trim(), gemini) });
    }
    if (path === '/api/agent/run') {
      const profile = body?.profile;
      if (typeof profile?.role !== 'string' || typeof profile?.conditions !== 'string' || !strings(profile?.skills)
        || !strings(body.knownJobIds)) return send(response, 400, { error: 'Invalid profile or known job IDs' });
      return send(response, 200, await runAgent(profile, body.knownJobIds, gemini));
    }
    if (!validPlanRequest(body)) return send(response, 400, { error: 'Invalid job or profile' });
    return send(response, 200, await createPlan(body.profile, body.job, gemini));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8080);
  createAppServer().listen(port, '0.0.0.0', () => console.log(`JobMate API listening on port ${port}`));
}
