#!/usr/bin/env node
// 심사 로봇 조건 리허설 (docs/RUBRIC.md 하단 "심사 로봇이 할 수 있는 것과 못 하는 것").
// 로봇과 같은 제약으로 핵심 플로우 3단계를 따라가고, 통과 여부와 실패 사유를 출력한다.
//   - 누르는 것: a / button / [role=button] 만. 글자가 정확히 보이는 것만 누른다
//   - 입력 칸은 placeholder 로만 식별
//   - 화면의 인터랙티브 요소 중 DOM 순서로 앞 60개만 본다(숨겨진 요소 포함)
//   - 스크롤은 아래로만, 새 탭·select·파일 업로드·contenteditable 불가
//   - 전체 3분
//
// 사용법
//   node scripts/robot-rehearsal.mjs                   # dist/ 를 빌드(없으면)하고 vite preview 로 띄워 검사
//   node scripts/robot-rehearsal.mjs --url https://...  # 배포본 검사
//   옵션: --runs 3  --build  --out docs/demo/robot  --json out.json  --budget 180  --step-timeout 60
// 종료 코드: 0 통과 / 1 실패 / 2 실행 환경 문제(playwright 없음 등)
// playwright 는 package.json 에 없다: `npm i --no-save playwright` 후 실행한다.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LIMIT = 60; // 로봇이 보는 인터랙티브 요소 수

// 핵심 플로우 3단계 (docs/PRD.md "심사 로봇용 핵심 플로우 3단계"와 같아야 한다)
const STEPS = [
  {
    name: '1단계: `예시 프로필로 체험하기`',
    button: '예시 프로필로 체험하기',
    expect: { hash: /^#\/board/, text: ['에이전트 실행'], storage: 'profile' },
    expectLabel: '보드(#/board)로 이동하고 프로필이 저장됨',
  },
  {
    name: '2단계: `에이전트 실행`',
    button: '에이전트 실행',
    expect: { button: '준비 계획 보기' },
    failFast: { text: '새로 찾은 공고 0건', why: '에이전트 실행은 끝났지만 "새로 찾은 공고 0건". 예시 스냅샷(src/sample/)이 비었거나 불러오지 못함' },
    expectLabel: '단계 로그가 끝나고 공고 카드(`준비 계획 보기` 버튼)가 나옴',
  },
  {
    name: '3단계: 첫 공고의 `준비 계획 보기`',
    button: '준비 계획 보기',
    expect: { hash: /^#\/job\//, text: ['적합도', '할 일', '초안'] },
    expectLabel: '공고 상세(#/job/:id)에 적합도·할 일·지원동기 초안이 나옴',
  },
];
// 3단계 밖에서도 placeholder·select 규칙을 점검할 화면
const AUDIT_ROUTES = ['#/', '#/profile', '#/board'];

function parseArgs(argv) {
  const a = { runs: 1, budget: 180, stepTimeout: 60, out: '', json: '', url: '', build: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = () => argv[++i];
    if (k === '--url') a.url = v();
    else if (k === '--runs') a.runs = Math.max(1, Number(v()) || 1);
    else if (k === '--budget') a.budget = Number(v()) || 180;
    else if (k === '--step-timeout') a.stepTimeout = Number(v()) || 60;
    else if (k === '--out') a.out = v();
    else if (k === '--json') a.json = v();
    else if (k === '--build') a.build = true;
    else if (k === '-h' || k === '--help') a.help = true;
  }
  return a;
}

// ---- 브라우저 안에서 실행되는 함수들 (로봇의 눈) ----

/** DOM 순서의 인터랙티브 요소 목록. 로봇은 앞 LIMIT 개만 본다. */
function scanInPage(limit) {
  const SEL = 'a, button, [role="button"], input, textarea, select';
  const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const all = Array.from(document.querySelectorAll(SEL));
  const items = all.map((el, index) => {
    const tag = el.tagName.toLowerCase();
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const visible = r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    const clickable = tag === 'a' || tag === 'button' || el.getAttribute('role') === 'button';
    return {
      index,
      tag,
      kind: clickable ? 'click' : tag === 'select' ? 'select' : 'input',
      type: el.getAttribute('type') || '',
      text: norm(el.innerText || el.textContent),
      placeholder: el.getAttribute('placeholder') || '',
      visible,
      disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true',
      newTab: tag === 'a' && el.getAttribute('target') === '_blank',
      inRobotView: index < limit,
      top: Math.round(r.top + window.scrollY),
      w: Math.round(r.width),
      h: Math.round(r.height),
    };
  });
  // 로봇이 누를 수 없는 것: 클릭 핸들러만 붙은 div 등(cursor:pointer 로 추정), contenteditable, 파일 업로드, 캔버스
  const pointerNonButtons = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest(SEL)) continue;
    if (el.tagName === 'LABEL' || el.querySelector(SEL)) continue; // 입력을 감싼 label·컨테이너는 제외
    if (getComputedStyle(el).cursor !== 'pointer') continue;
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') continue; // 상속분 제외
    pointerNonButtons.push(`<${el.tagName.toLowerCase()} class="${el.className}"> ${norm(el.textContent).slice(0, 40)}`);
  }
  return {
    total: items.length,
    items,
    pointerNonButtons: pointerNonButtons.slice(0, 10),
    contentEditable: document.querySelectorAll('[contenteditable=""], [contenteditable="true"]').length,
    fileInputs: document.querySelectorAll('input[type="file"]').length,
    canvases: document.querySelectorAll('canvas').length,
    hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  };
}

/** index 번째 인터랙티브 요소를 돌려준다(클릭용). */
function nthInteractive(index) {
  return document.querySelectorAll('a, button, [role="button"], input, textarea, select')[index];
}

// ---- 점검 로직 ----

const TEXT_INPUT_TYPES = new Set(['', 'text', 'search', 'email', 'url', 'tel', 'number', 'password', 'date']);

function auditScan(scan, where) {
  const issues = [];
  const warns = [];
  for (const it of scan.items) {
    if (it.kind === 'input' && it.visible && (it.tag === 'textarea' || TEXT_INPUT_TYPES.has(it.type)) && !it.placeholder) {
      issues.push(`${where}: placeholder 없는 입력 칸 <${it.tag}${it.type ? ` type=${it.type}` : ''}> (인터랙티브 #${it.index + 1}). 로봇은 placeholder 만 읽는다`);
    }
    if (it.kind === 'select' && it.visible) warns.push(`${where}: <select> (#${it.index + 1}). 로봇은 옵션을 못 고른다, 기본값으로 동작해야 함`);
    if (it.newTab && it.visible) warns.push(`${where}: 새 탭 링크 "${it.text.slice(0, 30)}" (#${it.index + 1}). 로봇은 따라가지 못한다(핵심 경로가 아니면 무방)`);
  }
  if (scan.total > LIMIT) warns.push(`${where}: 인터랙티브 요소 ${scan.total}개 > ${LIMIT}. ${LIMIT + 1}번째부터는 로봇에게 안 보인다`);
  for (const p of scan.pointerNonButtons) warns.push(`${where}: button/a 가 아닌데 클릭 가능해 보이는 요소(cursor:pointer) ${p}`);
  if (scan.contentEditable) warns.push(`${where}: contenteditable ${scan.contentEditable}개. 로봇은 입력 못 한다`);
  if (scan.fileInputs) warns.push(`${where}: 파일 업로드 입력 ${scan.fileInputs}개. 로봇은 못 쓴다`);
  if (scan.canvases) warns.push(`${where}: canvas ${scan.canvases}개. 캔버스로 그린 UI 는 로봇이 못 쓴다`);
  return { issues, warns };
}

/** 로봇 조건으로 버튼 하나를 찾는다: 클릭 가능한 요소 + 글자 일치 + 앞 60개 + 보임 + 활성. */
function findButton(scan, label) {
  const same = (t) => t === label;
  const has = (t) => t.includes(label);
  const clicks = scan.items.filter((i) => i.kind === 'click');
  const pick = (pred) => clicks.filter((i) => pred(i.text));
  let cands = pick(same);
  if (!cands.length) cands = pick(has);
  if (!cands.length) return { error: `"${label}" 글자가 있는 button/a 가 없음 (화면의 버튼: ${clicks.filter((c) => c.visible).slice(0, 12).map((c) => `"${c.text.slice(0, 20)}"`).join(', ') || '없음'})` };
  const usable = cands.filter((c) => c.visible && !c.disabled);
  if (!usable.length) return { error: `"${label}" 버튼이 숨겨져 있거나 비활성(disabled)` };
  const inView = usable.filter((c) => c.inRobotView);
  if (!inView.length) return { error: `"${label}" 버튼이 인터랙티브 요소 #${usable[0].index + 1} 로 ${LIMIT}개 밖. 로봇에게 안 보인다`, item: usable[0] };
  return { item: inView[0] };
}

async function waitFor(page, check, timeoutMs, everyMs = 250) {
  const t0 = Date.now();
  let last;
  while (Date.now() - t0 < timeoutMs) {
    last = await check();
    if (last.ok || last.stop) return last;
    await page.waitForTimeout(everyMs);
  }
  return last ?? { ok: false, why: '시간 초과' };
}

async function checkExpect(page, expect, failFast) {
  if (failFast) {
    const body = await page.evaluate(() => document.body.innerText);
    if (body.includes(failFast.text)) return { ok: false, stop: true, why: failFast.why };
  }
  const hash = await page.evaluate(() => window.location.hash);
  if (expect.hash && !expect.hash.test(hash)) return { ok: false, why: `주소가 ${hash || '(해시 없음)'} (기대 ${expect.hash})` };
  if (expect.text) {
    const body = await page.evaluate(() => document.body.innerText);
    const miss = expect.text.filter((t) => !body.includes(t));
    if (miss.length) return { ok: false, why: `화면에 글자 없음: ${miss.join(', ')}` };
  }
  if (expect.storage === 'profile') {
    const has = await page.evaluate(() => {
      try {
        const raw = localStorage.getItem('jobmate:v1');
        return !!(raw && JSON.parse(raw).profile);
      } catch {
        return false;
      }
    });
    if (!has) return { ok: false, why: 'localStorage jobmate:v1 에 profile 이 없음' };
  }
  if (expect.button) {
    const scan = await page.evaluate(scanInPage, LIMIT);
    const f = findButton(scan, expect.button);
    if (f.error) return { ok: false, why: f.error };
  }
  return { ok: true };
}

async function runOnce(browser, baseUrl, opts, runNo) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'ko-KR' });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${String(e.message).slice(0, 300)}`));
  page.on('requestfailed', (r) => failedRequests.push(`${r.method()} ${r.url()} (${r.failure()?.errorText})`));
  page.on('response', (r) => { if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.request().method()} ${r.url()}`); });
  let popups = 0;
  ctx.on('page', (p) => { if (p !== page) popups++; });

  const t0 = Date.now();
  const elapsed = () => (Date.now() - t0) / 1000;
  const result = { run: runNo, steps: [], issues: [], warns: [], consoleErrors, failedRequests, pass: false };
  const seenWarn = new Set();
  const addAudit = (scan, where) => {
    const a = auditScan(scan, where);
    for (const i of a.issues) if (!seenWarn.has(i)) { seenWarn.add(i); result.issues.push(i); }
    for (const w of a.warns) if (!seenWarn.has(w)) { seenWarn.add(w); result.warns.push(w); }
  };
  const shot = async (name) => {
    if (!opts.out) return;
    await page.screenshot({ path: join(opts.out, `run${runNo}-${name}.png`), fullPage: true }).catch(() => {});
  };

  try {
    try {
      await page.goto(baseUrl, { waitUntil: 'load', timeout: 30000 });
    } catch (e) {
      result.steps.push({ name: '접속', ok: false, why: `URL 을 열지 못함: ${String(e.message).split('\n')[0]}`, sec: elapsed() });
      return result;
    }
    await page.waitForTimeout(300);
    let stepOk = true;
    for (let s = 0; s < STEPS.length && stepOk; s++) {
      const step = STEPS[s];
      const st = { name: step.name, ok: false, sec: 0 };
      const ts = Date.now();
      const scan = await page.evaluate(scanInPage, LIMIT);
      addAudit(scan, `${s + 1}단계 화면`);
      const f = findButton(scan, step.button);
      if (f.item) st.position = `인터랙티브 #${f.item.index + 1}/${scan.total}`;
      if (f.error) {
        st.why = f.error;
      } else {
        const scrollY = await page.evaluate(() => window.scrollY);
        if (f.item.top < scrollY) st.note = '버튼이 현재 스크롤 위치보다 위에 있음(로봇은 위로 스크롤 못 함)';
        const handle = await page.evaluateHandle(nthInteractive, f.item.index);
        try {
          await handle.asElement().click({ timeout: 5000 }); // 실제 클릭: 다른 요소에 가려져 있으면 실패한다
          const waited = await waitFor(page, () => checkExpect(page, step.expect, step.failFast), opts.stepTimeout * 1000);
          st.ok = waited.ok;
          if (!waited.ok) st.why = `버튼은 눌렀지만 기대 결과가 안 나옴${waited.stop ? '' : `(${opts.stepTimeout}초 대기)`}: ${waited.why}. 기대: ${step.expectLabel}`;
        } catch (e) {
          st.why = `클릭 실패: ${String(e.message).split('\n')[0]}`;
        }
      }
      st.sec = (Date.now() - ts) / 1000;
      result.steps.push(st);
      await shot(`step${s + 1}`);
      stepOk = st.ok;
    }
    result.totalSec = elapsed();
    if (stepOk) {
      const scan = await page.evaluate(scanInPage, LIMIT);
      addAudit(scan, '공고 상세 화면');
    }
    if (popups) result.warns.push(`핵심 경로에서 새 탭/팝업이 ${popups}번 열림. 로봇은 따라가지 못한다`);

    // 3단계 밖 화면 점검(placeholder, select, 60개 제한) + 모바일 375px
    for (const route of AUDIT_ROUTES) {
      await page.goto(baseUrl.replace(/#.*$/, '') + route, { waitUntil: 'load' }).catch(() => {});
      await page.waitForTimeout(300);
      addAudit(await page.evaluate(scanInPage, LIMIT), `${route} 화면`);
    }
    result.mobile = [];
    await page.setViewportSize({ width: 375, height: 667 });
    const jobHash = await page.evaluate(() => {
      try {
        const d = JSON.parse(localStorage.getItem('jobmate:v1') || '{}');
        const jobs = Array.isArray(d.jobs) ? d.jobs : Object.values(d.jobs || {});
        return jobs[0]?.id ? `#/job/${encodeURIComponent(jobs[0].id)}` : '';
      } catch {
        return '';
      }
    });
    for (const route of [...AUDIT_ROUTES, jobHash].filter(Boolean)) {
      await page.goto(baseUrl.replace(/#.*$/, '') + route, { waitUntil: 'load' }).catch(() => {});
      await page.waitForTimeout(300);
      const scan = await page.evaluate(scanInPage, LIMIT);
      const small = scan.items.filter((i) => i.kind === 'click' && i.visible && i.tag === 'button' && i.h < 44).length;
      result.mobile.push({ route, hScroll: scan.hScroll, scrollWidth: scan.scrollWidth, smallButtons: small });
      if (scan.hScroll) result.issues.push(`모바일 375px ${route}: 가로 스크롤 발생(scrollWidth ${scan.scrollWidth} > ${scan.clientWidth})`);
      if (opts.out) await page.screenshot({ path: join(opts.out, `run${runNo}-mobile-${route.replace(/[^a-z0-9]+/gi, '_') || 'home'}.png`), fullPage: true }).catch(() => {});
    }
  } finally {
    await ctx.close();
  }
  const stepsOk = result.steps.length === STEPS.length && result.steps.every((s) => s.ok);
  if (stepsOk && result.totalSec > opts.budget) result.issues.push(`3단계에 ${result.totalSec.toFixed(1)}초 걸림 > 제한 ${opts.budget}초`);
  if (consoleErrors.length) result.issues.push(`콘솔 에러 ${consoleErrors.length}건 (A2: 에러 없이 동작해야 10점)`);
  result.flowPass = stepsOk && result.totalSec <= opts.budget;
  result.pass = result.flowPass && result.issues.length === 0;
  return result;
}

// ---- 로컬 서버 ----

async function startPreview(build) {
  const viteBin = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!existsSync(viteBin)) throw new Error('node_modules 가 없음. 먼저 `npm install`');
  if (build || !existsSync(join(ROOT, 'dist', 'index.html'))) {
    console.log('· 빌드 중 (npm run build)...');
    const r = spawnSync('npm run build', { cwd: ROOT, shell: true, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`빌드 실패:\n${(r.stdout || '').slice(-1500)}${(r.stderr || '').slice(-1500)}`);
  }
  const port = 4300 + Math.floor(Math.random() * 500);
  const child = spawn(process.execPath, [viteBin, 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  const url = `http://127.0.0.1:${port}/`;
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return { url, stop: () => child.kill() };
    } catch { /* 아직 안 뜸 */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  child.kill();
  throw new Error('vite preview 가 15초 안에 뜨지 않음');
}

function printRun(r) {
  console.log(`\n── 실행 ${r.run} ──`);
  for (const s of r.steps) {
    console.log(`${s.ok ? '✅' : '❌'} ${s.name}  ${s.sec.toFixed(1)}s${s.position ? `  [${s.position}]` : ''}`);
    if (s.why) console.log(`   사유: ${s.why}`);
    if (s.note) console.log(`   참고: ${s.note}`);
  }
  for (let i = r.steps.length; i < STEPS.length; i++) console.log(`⏭  ${STEPS[i].name}  (앞 단계 실패로 실행 안 함)`);
  if (r.totalSec != null) console.log(`소요: ${r.totalSec.toFixed(1)}s`);
  if (r.issues.length) { console.log('문제:'); r.issues.forEach((i) => console.log(`  ✖ ${i}`)); }
  if (r.warns.length) { console.log('주의:'); r.warns.forEach((w) => console.log(`  ⚠ ${w}`)); }
  if (r.consoleErrors.length) { console.log('콘솔 에러:'); [...new Set(r.consoleErrors)].slice(0, 8).forEach((e) => console.log(`  · ${e}`)); }
  if (r.failedRequests.length) { console.log('실패한 요청:'); [...new Set(r.failedRequests)].slice(0, 8).forEach((e) => console.log(`  · ${e}`)); }
  if (r.mobile?.length) console.log(`모바일 375px: ${r.mobile.map((m) => `${m.route} ${m.hScroll ? '가로 스크롤 ✖' : 'OK'}${m.smallButtons ? `(44px 미만 버튼 ${m.smallButtons})` : ''}`).join(' · ')}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('node scripts/robot-rehearsal.mjs [--url URL] [--runs N] [--build] [--out DIR] [--json FILE] [--budget 180] [--step-timeout 60]');
    return 0;
  }
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    console.error('playwright 가 없음. `npm i --no-save playwright && npx playwright install chromium` 후 다시 실행');
    return 2;
  }
  if (opts.out) { opts.out = resolve(ROOT, opts.out); mkdirSync(opts.out, { recursive: true }); }

  let server;
  let baseUrl = opts.url;
  try {
    if (!baseUrl) { server = await startPreview(opts.build); baseUrl = server.url; }
  } catch (e) {
    console.error(`❌ 로컬 서버 준비 실패: ${e.message}`);
    return 2;
  }
  console.log(`심사 로봇 리허설: ${baseUrl}  (실행 ${opts.runs}회, 제한 ${opts.budget}초, button/a 만 누름, 앞 ${LIMIT}개만 봄)`);

  const browser = await chromium.launch();
  const runs = [];
  try {
    for (let i = 1; i <= opts.runs; i++) {
      const r = await runOnce(browser, baseUrl, opts, i); // 실행마다 새 컨텍스트(빈 localStorage = 심사 로봇의 첫 방문)
      runs.push(r);
      printRun(r);
    }
  } finally {
    await browser.close();
    server?.stop();
  }

  const flowPass = runs.every((r) => r.flowPass);
  const pass = runs.every((r) => r.pass);
  const firstFail = runs.flatMap((r) => r.steps).find((s) => !s.ok);
  console.log('\n══ 결과 ══');
  console.log(`3단계 완주: ${runs.filter((r) => r.flowPass).length}/${runs.length}회${firstFail ? `  (첫 실패: ${firstFail.name}: ${firstFail.why})` : ''}`);
  console.log(pass ? '✅ 통과: 3단계 완주, 문제 0건' : flowPass ? '⚠️ 3단계는 완주했지만 문제가 있음(위 "문제" 참고)' : '❌ 실패: 3단계를 완주하지 못함');
  if (opts.json) writeFileSync(resolve(ROOT, opts.json), JSON.stringify({ url: baseUrl, at: new Date().toISOString(), pass, flowPass, runs }, null, 2));
  return pass ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => { console.error(e); process.exit(2); });
