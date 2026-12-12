import { useEffect, useRef, useState } from 'react';
import { getItem, updateBest } from '../lib/storage';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { drawTeam } from '../lib/drawSleigh';
import ShareScore from '../components/ShareScore';

// Endless runner (Dino style): Santa's sleigh runs by itself, you only jump.
export default function SleighRun() {
  const { t } = useT();
  const canvasRef = useRef(null), stageRef = useRef(null), g = useRef(null);
  const [phase, setPhase] = useState('idle');
  const [hud, setHud] = useState({ score: 0, gifts: 0 });
  const [best, setBest] = useState(() => getItem('best.run', 0));
  const [newBest, setNewBest] = useState(false);
  const phaseRef = useRef('idle'); phaseRef.current = phase;

  useEffect(() => {
    const canvas = canvasRef.current, stage = stageRef.current;
    g.current = { ctx: canvas.getContext('2d'), w: 400, h: 300, dpr: 1, u: 14, t: 0, dist: 0, y: 0, vy: 0, onGround: true, holding: false, obs: [], gifts: [], score: 0, got: 0, nextObs: 0, parts: [] };
    const resize = () => {
      const s = g.current; const dpr = Math.min(devicePixelRatio || 1, 2);
      s.w = stage.clientWidth; s.h = stage.clientHeight; s.dpr = dpr; s.u = Math.max(8, Math.min(22, Math.min(s.h * 0.055, s.w * 0.03)));
      canvas.width = Math.max(1, Math.round(s.w * dpr)); canvas.height = Math.max(1, Math.round(s.h * dpr));
      if (phaseRef.current !== 'playing') draw(s);
    };
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    return () => ro.disconnect();
  }, []);

  const jump = () => { const s = g.current; if (phaseRef.current !== 'playing' || !s.onGround) return; s.vy = -s.h * 1.18; s.onGround = false; s.holding = true; sfx('click'); };
  const release = () => { const s = g.current; s.holding = false; if (!s.onGround && s.vy < -s.h * 0.45) s.vy = -s.h * 0.45; };

  const start = () => {
    const s = g.current; Object.assign(s, { t: 0, dist: 0, y: 0, vy: 0, onGround: true, obs: [], gifts: [], score: 0, got: 0, nextObs: s.w * 0.9, parts: [] });
    setHud({ score: 0, gifts: 0 }); setNewBest(false); setPhase('playing');
  };

  useEffect(() => {
    const stage = stageRef.current;
    const down = (e) => { if (e.target.closest('.overlay, .controls')) return; e.preventDefault(); jump(); };
    const up = () => release();
    const kd = (e) => { if (e.repeat) return; if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); jump(); } };
    const ku = (e) => { if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) release(); };
    stage.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => { stage.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    let raf = 0, last = performance.now(), hudT = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.04, (now - last) / 1000); last = now;
      const s = g.current; const { u, h, w } = s; s.t += dt;
      const speed = Math.min(w * 1.1, w * 0.5 + s.t * (w * 0.012)); // px/s, gets faster
      s.dist += speed * dt;
      // jump physics (y is height above ground, positive up)
      if (!s.onGround) { s.vy += h * (s.holding && s.vy < 0 ? 2.6 : 4.4) * dt; s.y -= s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.onGround = true; } }
      s.nextObs -= speed * dt;
      if (s.nextObs <= 0) {
        const kind = (Math.random() * 4) | 0; const sizes = [[2.2, 2.6], [2.6, 4.0], [4.2, 1.6], [1.6, 3.0]][kind];
        const ow = sizes[0] * u, oh = sizes[1] * u;
        s.obs.push({ x: w + 30, w: ow, h: oh, kind });
        if (Math.random() < 0.6) s.gifts.push({ x: w + 30 + ow / 2 + u * (3 + Math.random() * 3), y: u * (3.4 + Math.random() * 3.2), got: false, c: (Math.random() * 3) | 0 });
        // gap is always jumpable: air time * speed * safety
        const air = (2 * s.h * 1.18) / (s.h * 4.4) + 0.2;
        s.nextObs = speed * air * (1.15 + Math.random() * 0.9) + ow;
      }
      for (const o of s.obs) o.x -= speed * dt; for (const q of s.gifts) q.x -= speed * dt;
      s.obs = s.obs.filter((o) => o.x > -o.w - 10); s.gifts = s.gifts.filter((q) => q.x > -30 && !q.got);
      const tx = w * 0.22;
      const hb = { l: tx - u * 2.6, r: tx + u * 3.4, b: s.y, t: s.y + u * 2.8 }; // y measured up from the ground
      let dead = false;
      for (const o of s.obs) { const ol = o.x - o.w / 2 + o.w * 0.12, orr = o.x + o.w / 2 - o.w * 0.12; if (hb.r > ol && hb.l < orr && hb.b < o.h * 0.88) dead = true; }
      for (const q of s.gifts) { if (!q.got && Math.abs(q.x - tx) < u * 3 && q.y > hb.b - u && q.y < hb.t + u) { q.got = true; s.got += 1; sfx('catch'); for (let i = 0; i < 8; i++) s.parts.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.8) * 200, life: 0.5 }); } }
      for (let i = s.parts.length - 1; i >= 0; i--) { const p = s.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y -= p.vy * dt; if (p.life <= 0) s.parts.splice(i, 1); }
      s.score = Math.floor(s.dist / (u * 4)) + s.got * 5;
      draw(s); hudT += dt;
      if (hudT > 0.15) { hudT = 0; setHud({ score: s.score, gifts: s.got }); }
      if (dead) { const r = updateBest('best.run', s.score); sfx('over'); setBest(r.best); setNewBest(r.isNew); setHud({ score: s.score, gifts: s.got }); setPhase('over'); }
    };
    raf = requestAnimationFrame(loop);
    const vis = () => { if (document.hidden) setPhase('idle'); };
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
  }, [phase]);

  return (
    <div className="game">
      <div className="hud"><span>{t('score')} <b>{hud.score}</b></span><span>🎁 <b>{hud.gifts}</b></span><span>{t('best')} <b>{best}</b></span></div>
      <div className="stage" ref={stageRef} style={{ cursor: 'pointer' }}>
        <canvas ref={canvasRef} aria-label={t('gRun')} />
        {phase === 'idle' && (<div className="overlay"><h3>{t('gRun')} 🛷</h3><p>{t('runHelp')}</p><button className="btn btn-primary" onClick={start}>{t('start')}</button></div>)}
        {phase === 'over' && (<div className="overlay"><h3>{t('gameOver')}</h3><p>{t('youScored', { n: hud.score })}{newBest ? t('newBest') : t('bestIs', { n: best })}</p>
          <div className="controls"><button className="btn btn-primary" onClick={start}>{t('playAgain')}</button><ShareScore gameKey="gRun" score={hud.score} best={best} /></div></div>)}
      </div>
    </div>
  );
}

const GC = ['#e63950', '#2aa774', '#4f7cff'];
function draw(s) {
  const { ctx, w, h, dpr, u } = s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const night = Math.floor(s.score / 150) % 2 === 0;
  const sky = ctx.createLinearGradient(0, 0, 0, h); if (night) { sky.addColorStop(0, '#0a1740'); sky.addColorStop(1, '#2b4a94'); } else { sky.addColorStop(0, '#6ec1ff'); sky.addColorStop(1, '#dff1ff'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  if (night) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((((i * 131.7) - s.dist * 0.03) % w + w) % w, (i * 47.3) % (h * 0.55), 1 + (i % 3) * 0.5, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.16, u * 1.6, 0, 6.3); ctx.fill(); }
  ctx.fillStyle = night ? '#3d5ea3' : '#a9c8ee'; ctx.beginPath(); ctx.moveTo(0, h);
  const gy = h * 0.8; for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, gy - u * 2 + Math.sin((x + s.dist * 0.15) / (w * 0.12)) * u * 1.4); ctx.lineTo(w, h); ctx.fill();
  ctx.fillStyle = '#f2f7ff'; ctx.fillRect(0, gy, w, h - gy);
  ctx.fillStyle = 'rgba(120,150,200,.35)'; for (let i = 0; i < 14; i++) { const x = (((i * 97) - s.dist) % w + w) % w; ctx.fillRect(x, gy + u * (0.4 + (i % 3) * 0.6), u * 1.4, 3); }
  for (const o of s.obs) obstacle(ctx, o, gy, u);
  for (const q of s.gifts) { if (q.got) continue; ctx.save(); ctx.translate(q.x, gy - q.y + Math.sin(s.t * 4 + q.x * 0.02) * u * 0.2); const sz = u * 1.5, r = sz / 2; ctx.fillStyle = GC[q.c]; ctx.fillRect(-r, -r * 0.7, sz, sz * 0.85); ctx.fillStyle = '#ffd166'; ctx.fillRect(-sz * 0.07, -r * 0.7, sz * 0.14, sz * 0.85); ctx.restore(); }
  for (const p of s.parts) { ctx.globalAlpha = Math.max(0, p.life * 2); ctx.fillStyle = '#ffd166'; ctx.fillRect(p.x, gy - p.y, 4, 4); } ctx.globalAlpha = 1;
  // team: feet touch the ground at y = 0
  const tilt = s.onGround ? 0 : Math.max(-0.2, Math.min(0.2, s.vy / (h * 5)));
  drawTeam(ctx, w * 0.22, gy - u * 1.55 - s.y, u, s.t * (s.onGround ? 2 : 0.4), tilt);
}
function obstacle(ctx, o, gy, u) {
  ctx.save(); ctx.translate(o.x, gy);
  if (o.kind === 0) { // snowman
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#b9cdee'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -o.h * 0.28, o.h * 0.3, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -o.h * 0.75, o.h * 0.22, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(0, -o.h * 0.75); ctx.lineTo(o.h * 0.3, -o.h * 0.72); ctx.lineTo(0, -o.h * 0.7); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillRect(-o.h * 0.18, -o.h * 1.02, o.h * 0.36, o.h * 0.1);
  } else if (o.kind === 1) { // tree
    ctx.fillStyle = '#4a2f1b'; ctx.fillRect(-o.w * 0.08, -o.h * 0.15, o.w * 0.16, o.h * 0.15);
    for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? '#177a50' : '#0f5c3b'; ctx.beginPath(); ctx.moveTo(0, -o.h * (0.5 + k * 0.25)); ctx.lineTo(o.w * (0.5 - k * 0.1), -o.h * (0.1 + k * 0.25)); ctx.lineTo(-o.w * (0.5 - k * 0.1), -o.h * (0.1 + k * 0.25)); ctx.fill(); }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -o.h * 1.0, o.w * 0.1, 0, 6.3); ctx.fill();
  } else if (o.kind === 2) { // ice spikes
    ctx.fillStyle = '#9fd8ff'; for (let k = 0; k < 3; k++) { const x = (k - 1) * o.w * 0.33; ctx.beginPath(); ctx.moveTo(x - o.w * 0.17, 0); ctx.lineTo(x, -o.h * (1 - Math.abs(k - 1) * 0.25)); ctx.lineTo(x + o.w * 0.17, 0); ctx.fill(); }
  } else { // chimney with smoke-free brick block
    ctx.fillStyle = '#a1472f'; ctx.fillRect(-o.w / 2, -o.h, o.w, o.h); ctx.fillStyle = '#6e2c1b'; ctx.fillRect(-o.w * 0.6, -o.h, o.w * 1.2, o.h * 0.14); ctx.fillStyle = '#fff'; ctx.fillRect(-o.w * 0.6, -o.h * 1.1, o.w * 1.2, o.h * 0.1);
  }
  ctx.restore();
}
