import { useEffect, useRef, useState } from 'react';

/** 숫자 롤링(카운트업). 모션 줄이기 설정이거나 rAF가 없으면 바로 목표값 */
export function useCountUp(target: number, ms = 900): number {
  const [value, setValue] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof requestAnimationFrame !== 'function') {
      from.current = target;
      setValue(target);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const cur = Math.round(a + (target - a) * (1 - Math.pow(1 - t, 3)));
      from.current = cur;
      setValue(cur);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

export function Count({ value }: { value: number }) {
  return <>{useCountUp(value)}</>;
}

/** 에이전트가 실행 중인지. shortcut: 실행 패널(P1)을 고치지 않으려고 실행 버튼의 disabled를 본다. 패널이 상태를 밖으로 내보내면 그 값으로 바꾼다 */
export function useAgentBusy(): boolean {
  return useAgentStatus().busy;
}

export interface AgentStatus { busy: boolean; no: number; total: number; label: string; detail: string; result: string }

/** 실행 여부와 지금 도는 단계. shortcut: 위와 같은 이유로 실행 패널의 DOM(.jm-run__step.is-running)을 읽는다 */
export function useAgentStatus(): AgentStatus {
  const [json, setJson] = useState('{"busy":false,"no":0,"total":0,"label":"","detail":"","result":""}');
  useEffect(() => {
    if (typeof MutationObserver !== 'function') return;
    const read = () => {
      const steps = [...document.querySelectorAll('.jm-run__step')];
      const at = steps.findIndex((el) => el.classList.contains('is-running'));
      const el = steps[at];
      setJson(JSON.stringify({
        busy: !!document.querySelector('.jm-run__button:disabled'), no: at + 1, total: steps.length,
        label: el?.querySelector('.jm-run__label')?.textContent ?? '', detail: el?.querySelector('.jm-run__detail')?.textContent ?? '',
        result: document.querySelector('.jm-run__result strong')?.textContent ?? '',
      }));
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'class'] });
    return () => mo.disconnect();
  }, []);
  return JSON.parse(json) as AgentStatus;
}

const ORB_DOTS = 130;
const ORB_RGB = '112,43,64';

export type OrbMode = 'idle' | 'busy' | 'done';

/** 에이전트 상태 오브: 점으로 만든 구. 대기: 천천히 돌며 숨 쉰다. 실행: 단계마다 다른 움직임(2 검색 파동, 3 걸러진 점 흐려짐, 4 안으로 모이는 입자, 5 점 잇기)과 위성 3개. 완료: 튀어 오르며 파동·불꽃이 퍼지고 체크 표시가 그려진다 */
export function AgentOrb({ mode, step = 0, size = 76 }: { mode: OrbMode; step?: number; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ mode, step });
  live.current = { mode, step };
  useEffect(() => {
    const cv = ref.current;
    let ctx: CanvasRenderingContext2D | null = null;
    try { ctx = cv?.getContext('2d') ?? null; } catch { ctx = null; }
    if (!cv || !ctx) return;
    const g = ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = cv.height = size * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pts = Array.from({ length: ORB_DOTS }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / ORB_DOTS;
      const r = Math.sqrt(1 - y * y);
      const a = i * Math.PI * (3 - Math.sqrt(5));
      return { x: Math.cos(a) * r, y, z: Math.sin(a) * r };
    });
    // 모션 줄이기 설정: 상태 표시는 유지하되 느리게, 튀는 동작·불꽃·파동은 뺀다
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = size / 2, col = `rgb(${ORB_RGB})`, TAU = Math.PI * 2;
    const dot = (x: number, y: number, r: number, alpha: number) => {
      g.globalAlpha = Math.max(0, Math.min(1, alpha));
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    };
    const ring = (r: number, alpha: number) => {
      g.globalAlpha = Math.max(0, alpha);
      g.beginPath();
      g.arc(c, c, r, 0, TAU);
      g.stroke();
    };
    let raf = 0, rot = 0.6, speed = 0.45, t = 0, last = performance.now(), prev = live.current.mode, doneAt = -1e9;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const { mode: m, step: st } = live.current;
      const b = m === 'busy';
      if (prev === 'busy' && m === 'done') doneAt = t;
      prev = m;
      const since = t - doneAt;
      speed += ((b ? (reduce ? 1.2 : 2.4) : reduce ? 0.3 : 0.45) - speed) * Math.min(1, dt * 4);
      rot += speed * dt;
      const pop = !reduce && since < 1.2 ? 0.3 * Math.exp(-since * 4) * Math.cos(since * 14) : 0;
      const R = size * 0.27 * (1 + pop + (b || reduce ? 0 : 0.05 * Math.sin(t * 1.6)) + (b && st === 1 && !reduce ? 0.04 * Math.sin(t * 9) : 0));
      const band = Math.sin(t * (reduce ? 1.3 : 2.6));
      const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(0.38), sn = Math.sin(0.38);
      g.clearRect(0, 0, size, size);
      g.fillStyle = g.strokeStyle = col;
      g.lineWidth = 1.2;
      if (b && st === 2) for (let k = 0; k < 3; k++) { const ph = (t * (reduce ? 0.25 : 0.6) + k / 3) % 1; ring(R * (1.05 + ph * 0.7), (1 - ph) * 0.5); }
      if (!reduce && since < 1.4) for (let k = 0; k < 2; k++) { const ph = since / 1.4 - k * 0.18; if (ph > 0 && ph < 1) ring(R * (1 + ph * 0.8), (1 - ph) * 0.6); }
      const front: [number, number][] = [];
      pts.forEach((p, i) => {
        const x = p.x * cr + p.z * sr;
        const z0 = p.z * cr - p.x * sr;
        const y = p.y * ct - z0 * sn;
        const z = p.y * sn + z0 * ct;
        const k = (3.2 / (3.2 - z)) * 0.78;
        let glow = b ? 0.3 + 0.7 * Math.exp(-((p.y - band) ** 2) / 0.07) : m === 'done' ? 1 : 0.85;
        if (b && st === 3 && i % 3 === 0) glow *= 0.3 + 0.2 * Math.sin(t * 3 + i);
        const px = c + x * R * k, py = c + y * R * k;
        dot(px, py, (b && glow > 0.7 ? 1.7 : 1.15) * (size / 76) ** 0.5 * Math.pow(k, 1.5), (0.22 + 0.78 * (z + 1) / 2) * glow);
        if (b && st === 5 && z > 0.25) front.push([px, py]);
      });
      g.lineWidth = 0.7;
      front.forEach(([x1, y1], i) => {
        const [x2, y2] = front[(i + 5) % front.length];
        if (Math.hypot(x2 - x1, y2 - y1) > R * 0.9) return;
        g.globalAlpha = 0.2 + 0.25 * Math.sin(t * (reduce ? 2 : 4) + i);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      });
      if (b && st === 4) for (let k = 0; k < 12; k++) { const ph = (t * (reduce ? 0.3 : 0.8) + k / 12) % 1, a = k * 2.399, d = R * (1.75 - ph * 0.8); dot(c + Math.cos(a) * d, c + Math.sin(a) * d, 1.8, ph * 0.9); }
      if (b) for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) {
        const a = t * (reduce ? 1 : 2.2) + k * 2.094 - j * 0.09;
        dot(c + Math.cos(a) * R * 1.55, c + Math.sin(a) * R * 0.5 + Math.cos(a) * R * 0.25, 2.6 - j * 0.35, (Math.sin(a) > 0 ? 0.9 : 0.35) * (1 - j / 6));
      }
      if (!reduce && since < 1.1) for (let k = 0; k < 22; k++) { const a = (k / 22) * TAU + (k % 3) * 0.2, d = R * (1 + (0.7 + ((k * 37) % 10) / 20) * since * 1.3); dot(c + Math.cos(a) * d, c + Math.sin(a) * d, 2, 1 - since / 1.1); }
      if (m === 'done') {
        const p = Math.min(1, since / 0.5) * 2, u = R * 2.2;
        g.fillStyle = '#fff';
        dot(c, c, R * 0.62, 0.9);
        g.globalAlpha = 1;
        g.lineWidth = size * 0.04;
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(c - 0.2 * u, c + 0.01 * u);
        g.lineTo(c - 0.2 * u + 0.14 * u * Math.min(1, p), c + 0.01 * u + 0.14 * u * Math.min(1, p));
        if (p > 1) g.lineTo(c - 0.06 * u + 0.28 * u * (p - 1), c + 0.15 * u - 0.3 * u * (p - 1));
        g.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);
  return <canvas ref={ref} className="jm-orb" style={{ width: size, height: size }} aria-hidden="true" />;
}
