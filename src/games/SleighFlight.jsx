import { useEffect, useRef, useState } from 'react';
import { getItem, updateBest } from '../lib/storage';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';
import ShareScore from '../components/ShareScore';
import { drawTeam } from '../lib/drawSleigh';

// Tap-to-leap sleigh game: horses pull Santa's sleigh through candy-cane gates, collecting gifts.
export default function SleighFlight() {
  const { t } = useT();
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const g = useRef(null);
  const [phase, setPhase] = useState('idle'); // idle | playing | over
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => getItem('best.sleigh', 0));
  const [newBest, setNewBest] = useState(false);
  const phaseRef = useRef('idle');
  phaseRef.current = phase;

  useEffect(() => {
    const canvas = canvasRef.current, stage = stageRef.current;
    g.current = { ctx: canvas.getContext('2d'), w: 300, h: 400, dpr: 1, u: 14, y: 200, vy: 0, poles: [], gifts: [], score: 0, t: 0, dist: 0, nextPole: 0, flash: 0, parts: [] };
    const resize = () => {
      const s = g.current; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.w = stage.clientWidth; s.h = stage.clientHeight; s.dpr = dpr;
      s.u = Math.max(9, Math.min(26, Math.min(s.h * 0.045, s.w * 0.034)));
      canvas.width = Math.max(1, Math.round(s.w * dpr)); canvas.height = Math.max(1, Math.round(s.h * dpr));
      if (phaseRef.current !== 'playing') { s.y = s.h * 0.45; draw(s); }
    };
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    return () => ro.disconnect();
  }, []);

  const leap = () => {
    const s = g.current;
    if (phaseRef.current !== 'playing') return;
    s.vy = -s.h * 0.6; sfx('click');
  };

  const start = () => {
    const s = g.current;
    s.y = s.h * 0.45; s.vy = 0; s.poles = []; s.gifts = []; s.score = 0; s.t = 0; s.dist = 0; s.nextPole = s.w * 0.9; s.parts = [];
    setScore(0); setNewBest(false); setPhase('playing');
    s.vy = -s.h * 0.55;
  };

  useEffect(() => {
    const stage = stageRef.current;
    const down = (e) => {
      if (e.target.closest('.overlay')) return;
      e.preventDefault(); leap();
    };
    const key = (e) => {
      if (e.repeat) return;
      if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); if (phaseRef.current === 'playing') leap(); }
    };
    stage.addEventListener('pointerdown', down); window.addEventListener('keydown', key);
    return () => { stage.removeEventListener('pointerdown', down); window.removeEventListener('keydown', key); };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    let raf = 0, last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.04, (now - last) / 1000); last = now;
      const s = g.current; const { w, h, u } = s;
      s.t += dt;
      const speed = Math.min(w * 0.5, w * 0.3 + s.score * 2.2);
      s.dist += speed * dt;
      s.vy += h * 2.0 * dt; s.y += s.vy * dt;
      // spawn a candy-cane gate with a gift in the gap
      s.nextPole -= speed * dt;
      if (s.nextPole <= 0) {
        const gap = Math.max(u * 6.2, h * Math.max(0.27, 0.36 - s.score * 0.004));
        const cy = gap / 2 + h * 0.1 + Math.random() * (h * 0.74 - gap);
        const x0 = s.t < 0.5 ? w * 0.72 : w + 40; // first gate appears close so play starts quickly
        s.poles.push({ x: x0, cy, gap, w: Math.max(40, u * 3.2) });
        s.gifts.push({ x: x0 + Math.max(40, u * 3.2) / 2, y: cy + (Math.random() - 0.5) * gap * 0.35, c: (Math.random() * 4) | 0, got: false, bob: Math.random() * 6 });
        s.nextPole = Math.max(w * 0.62, u * 20) + Math.random() * w * 0.12;
      }
      for (const p of s.poles) p.x -= speed * dt;
      for (const q of s.gifts) q.x -= speed * dt;
      s.poles = s.poles.filter((p) => p.x > -p.w - 20); s.gifts = s.gifts.filter((q) => q.x > -40 && !q.got);
      const tx = w * 0.3;
      const hb = { l: tx - u * 5.0, r: tx + u * 5.0, t: s.y - u * 1.2, b: s.y + u * 1.5 };
      let dead = s.y - u * 2.4 < 0 || s.y + u * 1.6 > h - h * 0.07;
      for (const p of s.poles) {
        if (hb.r > p.x && hb.l < p.x + p.w && (hb.t < p.cy - p.gap / 2 || hb.b > p.cy + p.gap / 2)) dead = true;
      }
      for (const q of s.gifts) {
        if (!q.got && Math.abs(q.x - tx) < u * 5.2 && Math.abs(q.y - s.y) < u * 2.0) { q.got = true; s.score += 1; sfx('catch'); s.flash = 0.25; setScore(s.score); for (let i = 0; i < 8; i++) s.parts.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.7) * 200, life: 0.5 }); }
      }
      for (let i = s.parts.length - 1; i >= 0; i--) { const q = s.parts[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.life <= 0) s.parts.splice(i, 1); }
      s.flash = Math.max(0, s.flash - dt);
      draw(s);
      if (dead) {
        const r = updateBest('best.sleigh', s.score); sfx('over');
        setBest(r.best); setNewBest(r.isNew); setScore(s.score); setPhase('over');
      }
    };
    raf = requestAnimationFrame(loop);
    const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); setPhase('idle'); } };
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
  }, [phase]);

  return (
    <div className="game">
      <div className="hud">
        <span>{t('giftsCollected')} <b>🎁 {score}</b></span>
        <span>{t('best')} <b>{best}</b></span>
      </div>
      <div className="stage" ref={stageRef} style={{ cursor: 'pointer' }}>
        <canvas ref={canvasRef} aria-label={t('gSleigh')} />
        {phase === 'idle' && (
          <div className="overlay">
            <h3>{t('gSleigh')} 🛷</h3>
            <p>{t('sleighHelp')}</p>
            <button className="btn btn-primary" onClick={start}>{t('start')}</button>
          </div>
        )}
        {phase === 'over' && (
          <div className="overlay">
            <h3>{t('sleighLost')}</h3>
            <p>{t('giftsCollected')}: <b>{score}</b>{newBest ? t('newBest') : t('bestIs', { n: best })}</p>
            <div className="controls"><button className="btn btn-primary" onClick={start}>{t('playAgain')}</button><ShareScore gameKey="gSleigh" score={score} best={best} /></div>
          </div>
        )}
      </div>
    </div>
  );
}

const GIFT_COLORS = [['#e63950', '#ffd166'], ['#2aa774', '#fff3c4'], ['#4f7cff', '#ffe08a'], ['#b05cff', '#ffe08a']];

function draw(s) {
  const { ctx, w, h, dpr, u } = s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0a1740'); sky.addColorStop(1, '#2b4a94');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  for (let i = 0; i < 40; i++) { const x = (((i * 131.7) - s.dist * (0.04 + (i % 3) * 0.02)) % w + w) % w; ctx.beginPath(); ctx.arc(x, (i * 47.3) % (h * 0.7), 1 + (i % 3) * 0.5, 0, 6.3); ctx.fill(); }
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.16, u * 2, 0, 6.3); ctx.fill();
  // distant hills (parallax)
  ctx.fillStyle = '#3d5ea3'; ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, h * 0.86 + Math.sin((x + s.dist * 0.25) / (w * 0.2)) * h * 0.03); ctx.lineTo(w, h); ctx.fill();
  // poles
  for (const p of s.poles) { candyPole(ctx, p.x, 0, p.w, p.cy - p.gap / 2, true); candyPole(ctx, p.x, p.cy + p.gap / 2, p.w, h - (p.cy + p.gap / 2), false); }
  // snowy ground
  ctx.fillStyle = '#eef5ff'; ctx.fillRect(0, h - h * 0.07, w, h * 0.07);
  // gifts
  for (const q of s.gifts) { if (q.got) continue; ctx.save(); ctx.translate(q.x, q.y + Math.sin(s.t * 4 + q.bob) * u * 0.25); gift(ctx, u * 1.5, GIFT_COLORS[q.c]); ctx.restore(); }
  for (const q of s.parts) { ctx.globalAlpha = Math.max(0, q.life * 2); ctx.fillStyle = '#ffd166'; ctx.fillRect(q.x, q.y, 4, 4); }
  ctx.globalAlpha = 1;
  drawTeam(ctx, w * 0.3, s.y, u, s.t, Math.max(-0.35, Math.min(0.6, s.vy / (h * 3))));
}

function candyPole(ctx, x, y, w, hgt, top) {
  if (hgt <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, hgt); ctx.clip();
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, hgt);
  ctx.fillStyle = '#d7263d'; const sw = w * 0.9;
  for (let k = -2; k < hgt / sw + 3; k++) { ctx.beginPath(); ctx.moveTo(x, y + k * sw); ctx.lineTo(x + w, y + k * sw - sw * 0.5); ctx.lineTo(x + w, y + k * sw + sw * 0.1); ctx.lineTo(x, y + k * sw + sw * 0.6); ctx.fill(); }
  const sh = ctx.createLinearGradient(x, 0, x + w, 0); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(0.35, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(0,0,0,.3)');
  ctx.fillStyle = sh; ctx.fillRect(x, y, w, hgt); ctx.restore();
  ctx.fillStyle = '#1f8a5b'; const capH = Math.min(hgt, w * 0.5);
  ctx.fillRect(x - w * 0.12, top ? y + hgt - capH : y, w * 1.24, capH);
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x - w * 0.12, top ? y + hgt - capH : y + capH - 4, w * 1.24, 4);
}

function gift(ctx, size, [c1, c2]) {
  const r = size / 2;
  ctx.fillStyle = c1; ctx.fillRect(-r, -r * 0.7, size, size * 0.85);
  ctx.fillStyle = c2; ctx.fillRect(-size * 0.07, -r * 0.7, size * 0.14, size * 0.85); ctx.fillRect(-r, -r * 0.05, size, size * 0.12);
  ctx.beginPath(); ctx.ellipse(-size * 0.14, -r * 0.82, size * 0.15, size * 0.1, -0.5, 0, 6.3); ctx.ellipse(size * 0.14, -r * 0.82, size * 0.15, size * 0.1, 0.5, 0, 6.3); ctx.fill();
}

