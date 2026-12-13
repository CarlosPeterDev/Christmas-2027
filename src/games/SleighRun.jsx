import { useEffect, useRef, useState } from 'react';
import { getItem, updateBest } from '../lib/storage';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';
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

  const jump = () => { const s = g.current; if (phaseRef.current !== 'playing' || !s.onGround) return; s.vy = -4 * (s.u * 5.6) / AIR; s.onGround = false; sfx('click'); };
  const release = () => {}; // every press gives the same fixed jump height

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
      if (!s.onGround) { s.vy += ((8 * s.u * 5.6) / (AIR * AIR)) * dt; s.y -= s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.onGround = true; } }
      s.nextObs -= speed * dt;
      if (s.nextObs <= 0) {
        const kind = (Math.random() * 4) | 0; const sizes = [[2.2, 2.6], [2.6, 4.0], [4.2, 1.6], [1.6, 3.0]][kind];
        const ow = sizes[0] * u, oh = sizes[1] * u;
        s.obs.push({ x: w + 30, w: ow, h: oh, kind });
        if (Math.random() < 0.6) s.gifts.push({ x: w + 30 + ow / 2 + u * (3 + Math.random() * 3), y: u * (2.6 + Math.random() * 2.8), got: false, c: (Math.random() * 3) | 0 });
        // gap is always jumpable: air time * speed * safety
        const air = AIR + 0.25;
        s.nextObs = speed * air * (1.15 + Math.random() * 0.9) + ow;
      }
      for (const o of s.obs) o.x -= speed * dt; for (const q of s.gifts) q.x -= speed * dt;
      s.obs = s.obs.filter((o) => o.x > -o.w - 10); s.gifts = s.gifts.filter((q) => q.x > -30 && !q.got);
      const tx = w * 0.22;
      const hb = { l: tx - u * 2.0, r: tx + u * 1.2, b: s.y, t: s.y + u * 4.2 }; // y measured up from the ground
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

const AIR = 0.85; // seconds in the air; jump height is a fixed 5.6 units
const GC = ['#e63950', '#2aa774', '#4f7cff'];
function draw(s) {
  const { ctx, w, h, dpr, u } = s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const night = true; // the background stays the same night sky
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
  drawRunner(ctx, w * 0.22, gy - s.y, u * 1.35, s.t, s.onGround, s.vy);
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

// Santa running on foot: swinging arms and legs, bouncing hat pompom, open red backpack full of gifts.
function drawRunner(ctx, x, gy, u, t, onGround, vy) {
  const ph = t * 11, sw = onGround ? Math.sin(ph) : 0.9, bob = onGround ? Math.abs(Math.sin(ph)) * u * 0.18 : 0;
  ctx.save(); ctx.translate(x, gy - bob); ctx.rotate(onGround ? 0.05 : Math.max(-0.2, Math.min(0.25, vy / (u * 60))));
  const limb = (x0, y0, ang, len, w, col, boot) => { ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, len, w / 2); ctx.fill(); if (boot) { ctx.fillStyle = '#1b1b1f'; ctx.beginPath(); ctx.roundRect(-w * 0.55, len - w * 0.5, w * 1.7, w * 0.95, w * 0.4); ctx.fill(); } ctx.restore(); };
  const hipY = -u * 1.35;
  // back leg + back arm (darker)
  limb(0, hipY, onGround ? -sw * 0.9 : 0.9, u * 1.35, u * 0.55, '#8f1226', true);
  limb(u * 0.1, -u * 2.55, onGround ? sw * 0.9 : -1.2, u * 1.1, u * 0.42, '#8f1226', false);
  // open red backpack (behind the body)
  ctx.fillStyle = '#d7263d'; ctx.strokeStyle = '#7a0f20'; ctx.lineWidth = u * 0.1;
  ctx.beginPath(); ctx.moveTo(-u * 0.45, -u * 2.7); ctx.quadraticCurveTo(-u * 2.2, -u * 2.8, -u * 1.9, -u * 1.15); ctx.quadraticCurveTo(-u * 1.2, -u * 0.95, -u * 0.35, -u * 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-u * 1.85, -u * 1.9, u * 1.4, u * 0.14);
  // gifts poking out of the open top
  const gifts = [['#2aa774', -1.55, -3.05, 0.7, -0.25], ['#4f7cff', -0.95, -3.2, 0.75, 0.12], ['#b05cff', -0.55, -2.95, 0.55, 0.3]];
  for (const [c, gx, gy2, sz, rot] of gifts) { ctx.save(); ctx.translate(gx * u, gy2 * u + Math.sin(ph + gx) * u * 0.05); ctx.rotate(rot); ctx.fillStyle = c; ctx.fillRect(-sz * u / 2, -sz * u / 2, sz * u, sz * u); ctx.fillStyle = '#ffe08a'; ctx.fillRect(-sz * u * 0.08, -sz * u / 2, sz * u * 0.16, sz * u); ctx.restore(); }
  ctx.strokeStyle = '#7a0f20'; ctx.beginPath(); ctx.moveTo(-u * 1.95, -u * 2.65); ctx.quadraticCurveTo(-u * 1.1, -u * 2.35, -u * 0.4, -u * 2.75); ctx.stroke();
  // torso
  ctx.fillStyle = '#e63950'; ctx.beginPath(); ctx.roundRect(-u * 0.75, -u * 2.8, u * 1.5, u * 1.65, u * 0.45); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-u * 0.75, -u * 1.5, u * 1.5, u * 0.2); ctx.fillStyle = '#1b1b1f'; ctx.fillRect(-u * 0.75, -u * 1.9, u * 1.5, u * 0.3); ctx.fillStyle = '#ffd166'; ctx.fillRect(-u * 0.2, -u * 1.93, u * 0.4, u * 0.36);
  // front leg + front arm
  limb(u * 0.1, hipY, onGround ? sw * 0.9 : -0.5, u * 1.35, u * 0.6, '#d7263d', true);
  limb(0, -u * 2.55, onGround ? -sw * 0.9 : 1.2, u * 1.1, u * 0.45, '#e63950', false);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -u * 2.55, u * 0.3, 0, 6.3); ctx.fill();
  // head, beard, hat
  ctx.fillStyle = '#ffd9b3'; ctx.beginPath(); ctx.arc(u * 0.1, -u * 3.35, u * 0.6, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-u * 0.4, -u * 3.35); ctx.quadraticCurveTo(u * 0.1, -u * 2.3, u * 0.75, -u * 3.2); ctx.quadraticCurveTo(u * 0.5, -u * 3.0, u * 0.1, -u * 3.05); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(u * 0.38, -u * 3.45, u * 0.07, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(-u * 0.5, -u * 3.7); ctx.quadraticCurveTo(-u * 0.2, -u * 4.6, u * 0.55, -u * 4.15 + Math.sin(ph) * u * 0.1); ctx.lineTo(u * 0.72, -u * 3.7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-u * 0.55, -u * 3.85, u * 1.35, u * 0.28); ctx.beginPath(); ctx.arc(-u * 0.45 - Math.sin(ph) * u * 0.1, -u * 4.35 + Math.abs(Math.sin(ph)) * u * 0.15, u * 0.25, 0, 6.3); ctx.fill();
  ctx.restore();
}
