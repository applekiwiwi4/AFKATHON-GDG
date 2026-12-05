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
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (typeof MutationObserver !== 'function') return;
    const read = () => setBusy(!!document.querySelector('.jm-run__button:disabled'));
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] });
    return () => mo.disconnect();
  }, []);
  return busy;
}

const ORB_DOTS = 130;
const ORB_RGB = '112,43,64';

/** 에이전트 상태 오브: 점으로 만든 구. 대기 중에는 천천히 돌며 숨 쉬고, 실행 중에는 빨리 돌며 위아래로 훑는 띠가 밝아진다 */
export function AgentOrb({ busy, size = 76 }: { busy: boolean; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const busyRef = useRef(busy);
  busyRef.current = busy;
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
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, rot = 0.6, speed = 0.45, t = 0, last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const b = busyRef.current;
      speed += ((b ? (reduce ? 1.2 : 2.4) : reduce ? 0.3 : 0.45) - speed) * Math.min(1, dt * 4);
      rot += speed * dt;
      const R = size * 0.34 * (b || reduce ? 1 : 1 + 0.05 * Math.sin(t * 1.6));
      const band = Math.sin(t * (reduce ? 1.3 : 2.6));
      const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(0.38), st = Math.sin(0.38);
      g.clearRect(0, 0, size, size);
      for (const p of pts) {
        const x = p.x * cr + p.z * sr;
        const z0 = p.z * cr - p.x * sr;
        const y = p.y * ct - z0 * st;
        const z = p.y * st + z0 * ct;
        const k = 3.2 / (3.2 - z);
        const glow = b ? 0.3 + 0.7 * Math.exp(-((p.y - band) ** 2) / 0.07) : 0.85;
        g.globalAlpha = (0.22 + 0.78 * (z + 1) / 2) * glow;
        g.fillStyle = `rgb(${ORB_RGB})`;
        g.beginPath();
        g.arc(size / 2 + x * R * k * 0.78, size / 2 + y * R * k * 0.78, (b && glow > 0.7 ? 1.7 : 1.15) * Math.pow(k * 0.78, 1.5), 0, Math.PI * 2);
        g.fill();
      }
      // 오브는 에이전트 상태 표시라 모션 줄이기 설정에서도 멈추지 않고 느리게만 돈다
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);
  return <canvas ref={ref} className="jm-orb" style={{ width: size, height: size }} aria-hidden="true" />;
}
