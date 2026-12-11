import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/quality';

/** Lightweight 2D snowfall. Static (no loop) with reduced motion; paused while hidden. */
export default function Snow({ density = 1, className = 'snow-bg' }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = prefersReducedMotion();
    let w = 0, h = 0, raf = 0, last = 0, flakes = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, Math.max(18, (w * h) / 16000)) * density);
      flakes = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.6,
        v: 18 + Math.random() * 40, s: Math.random() * Math.PI * 2,
      }));
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of flakes) { ctx.globalAlpha = 0.35 + f.r / 5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill(); }
      ctx.globalAlpha = 1;
    };
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      for (const f of flakes) {
        f.y += f.v * dt; f.s += dt; f.x += Math.sin(f.s) * 12 * dt;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      }
      draw();
    };
    const start = () => { if (!reduce && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const vis = () => (document.hidden ? stop() : start());
    resize(); start();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    document.addEventListener('visibilitychange', vis);
    return () => { stop(); ro.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [density]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
