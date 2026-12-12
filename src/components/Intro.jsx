import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/quality';
import { useT } from '../lib/i18n';
import { drawTeam } from '../lib/drawSleigh';

const DURATION = 11; // seconds, then the enter button stays

function rngf(seed) { let a = seed; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

// A short animated scene: night sky, sleigh flying over a snowy village, fireworks, then the title.
export default function Intro({ onDone }) {
  const { t } = useT();
  const ref = useRef(null);
  const still = prefersReducedMotion();

  useEffect(() => {
    const timer = setTimeout(onDone, (still ? 3 : 9) * 1000);
    return () => clearTimeout(timer);
  }, [onDone, still]);

  useEffect(() => {
    const canvas = ref.current; const ctx = canvas.getContext('2d');
    const r = rngf(7); const stars = Array.from({ length: 140 }, () => ({ x: r(), y: r() * 0.7, s: r() * 1.6 + 0.4, p: r() * 6 }));
    const flakes = Array.from({ length: 110 }, () => ({ x: r(), y: r(), v: 0.04 + r() * 0.1, s: 1 + r() * 2.6, p: r() * 6 }));
    const houses = Array.from({ length: 7 }, (_, i) => ({ x: 0.05 + i * 0.15 + r() * 0.04, s: 0.05 + r() * 0.04, c: ['#8a4b2a', '#6f3f66', '#2c6a8f', '#a1673d'][i % 4], lit: r() > 0.25 }));
    const trees = Array.from({ length: 9 }, (_, i) => ({ x: i / 8 + (r() - 0.5) * 0.06, s: 0.08 + r() * 0.07 }));
    let sparks = []; let fired = new Set(); let W = 0, H = 0, dpr = 1;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
    size(); const ro = new ResizeObserver(size); ro.observe(canvas);
    const burst = (x, y, hue) => { for (let i = 0; i < 70; i++) { const a = r() * 6.283, v = 60 + r() * 180; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.1 + r() * 0.6, h: hue + r() * 40 }); } };
    const shows = [[3.6, 0.28, 0.3, 45], [4.5, 0.72, 0.25, 350], [5.3, 0.5, 0.2, 200], [6.4, 0.22, 0.33, 120], [7.0, 0.78, 0.3, 290]];
    let t0 = performance.now(), last = t0, raf = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const tt = still ? DURATION : (now - t0) / 1000; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#050b26'); sky.addColorStop(0.6, '#1b2f72'); sky.addColorStop(1, '#4d6db4'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      stars.forEach((s) => { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(tt * 1.5 + s.p)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.s, 0, 6.283); ctx.fill(); }); ctx.globalAlpha = 1;
      // moon rises
      const mu = Math.min(1, tt / 3); const mx = W * 0.8, my = H * (0.3 - 0.12 * mu);
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, W * 0.3); g.addColorStop(0, 'rgba(255,245,200,.35)'); g.addColorStop(1, 'rgba(255,245,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(mx, my, Math.min(W, H) * 0.055, 0, 6.283); ctx.fill();
      // village scrolls slowly
      const sc = (tt * 0.012) % 1;
      const hy = H * 0.8; const s0 = Math.min(W, H);
      ctx.fillStyle = '#c9d8f2'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, hy - s0 * 0.03); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, hy - s0 * 0.03 + Math.sin(x / W * 5 + 1) * s0 * 0.025); ctx.lineTo(W, H); ctx.fill();
      houses.forEach((h) => { const x = ((h.x - sc + 1) % 1) * W, sz = h.s * Math.max(W, H * 0.7), y = hy + s0 * 0.02; ctx.fillStyle = h.c; ctx.fillRect(x - sz / 2, y - sz * 0.6, sz, sz * 0.6); ctx.fillStyle = '#f3f7ff'; ctx.beginPath(); ctx.moveTo(x - sz * 0.62, y - sz * 0.58); ctx.lineTo(x, y - sz * 1.05); ctx.lineTo(x + sz * 0.62, y - sz * 0.58); ctx.fill(); if (h.lit) { ctx.fillStyle = `rgba(255,205,100,${0.75 + 0.25 * Math.sin(tt * 3 + x)})`; ctx.fillRect(x - sz * 0.3, y - sz * 0.42, sz * 0.2, sz * 0.2); ctx.fillRect(x + sz * 0.1, y - sz * 0.42, sz * 0.2, sz * 0.2); } });
      trees.forEach((tr) => { const x = ((tr.x - sc * 1.5 + 2) % 1) * W, sz = tr.s * s0 * 1.4, y = hy + s0 * 0.06; ctx.fillStyle = '#0f5c3b'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x, y - sz * (0.5 + k * 0.28)); ctx.lineTo(x + sz * (0.32 - k * 0.07), y - sz * k * 0.28); ctx.lineTo(x - sz * (0.32 - k * 0.07), y - sz * k * 0.28); ctx.fill(); } });
      ctx.fillStyle = '#f4f8ff'; ctx.fillRect(0, hy + s0 * 0.1, W, H);
      // sleigh crosses the sky (t = 0.4 .. 3.8)
      const su = (tt - 0.4) / 3.4;
      if (su > 0 && su < 1) {
        const x = -W * 0.2 + su * W * 1.4, y = H * 0.3 - Math.sin(su * Math.PI) * H * 0.12 + Math.sin(su * 9) * H * 0.012;
        for (let i = 0; i < 6; i++) { const q = r(); ctx.fillStyle = `rgba(255,${200 + (q * 55) | 0},120,${0.5 - i * 0.07})`; ctx.beginPath(); ctx.arc(x - W * 0.08 - i * 14 - q * 8, y + (q - 0.5) * 20, 3 - i * 0.3, 0, 6.283); ctx.fill(); }
        drawTeam(ctx, x, y, Math.max(7, Math.min(W, H) * 0.024), tt * 1.2, Math.cos(su * Math.PI) * -0.12);
      }
      // fireworks
      if (!still) shows.forEach(([ts, fx, fy, hue], i) => { if (tt >= ts && !fired.has(i)) { fired.add(i); burst(fx * W, fy * H, hue); } });
      else if (!fired.size) { burst(W * 0.3, H * 0.28, 45); fired.add(0); }
      sparks = sparks.filter((p) => p.life > 0);
      ctx.globalCompositeOperation = 'lighter';
      sparks.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.vx *= 0.985; ctx.globalAlpha = Math.max(0, Math.min(1, p.life)); ctx.fillStyle = `hsl(${p.h},100%,65%)`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 6.283); ctx.fill(); });
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      // snow
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      flakes.forEach((f) => { f.y += f.v * dt; if (f.y > 1.02) f.y = -0.02; const x = (f.x + Math.sin(tt + f.p) * 0.015) * W; ctx.beginPath(); ctx.arc(x, f.y * H, f.s, 0, 6.283); ctx.fill(); });
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [still]);

  const d = (s) => (still ? { animation: 'none' } : { animationDelay: `${s}s` });
  return (
    <div className="intro" role="dialog" aria-label="Merry Christmas 2027">
      <canvas ref={ref} className="intro-canvas" aria-hidden="true" />
      <button className="btn intro-skip" onClick={onDone}>{t('skipIntro')}</button>
      <h1 className="intro-title">
        <span className="merry intro-in" style={d(3.2)}>{t('introMerry')}</span>
        <span className="xmas layered intro-in" style={d(4.2)}>{t('introXmas')}</span>
        <span className="year intro-in" style={d(5.4)}>{t('introYear')}</span>
      </h1>
    </div>
  );
}
