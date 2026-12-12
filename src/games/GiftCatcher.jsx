import { useCallback, useEffect, useRef, useState } from 'react';
import { getItem, updateBest } from '../lib/storage';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';

const COLORS = [['#e63950', '#ffd166'], ['#2aa774', '#fff3c4'], ['#4f7cff', '#ffe08a'], ['#b05cff', '#ffe08a'], ['#ff9f1c', '#ffffff']];

export default function GiftCatcher() {
  const { t } = useT();
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const g = useRef(null); // mutable game state (no re-render per frame)
  const [phase, setPhase] = useState('idle'); // idle | playing | paused | over
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1 });
  const [best, setBest] = useState(() => getItem('best.catcher', 0));
  const [newBest, setNewBest] = useState(false);
  const phaseRef = useRef('idle');
  phaseRef.current = phase;

  const reset = useCallback(() => {
    const s = g.current;
    s.items = []; s.score = 0; s.lives = 3; s.streak = 0; s.spawn = 0.5; s.t = 0; s.parts = []; s.n = 0; s.sinceCoal = 9; s.nextLife = 20;
    s.bx = s.w / 2; s.tx = s.w / 2;
    setHud({ score: 0, lives: 3, level: 1 });
  }, []);

  // Canvas sizing
  useEffect(() => {
    const canvas = canvasRef.current, stage = stageRef.current;
    const ctx = canvas.getContext('2d');
    g.current = { ctx, w: 300, h: 400, items: [], parts: [], score: 0, lives: 3, combo: 0, spawn: 0.4, t: 0, bx: 150, tx: 150, keys: {}, dpr: 1 };
    const resize = () => {
      const s = g.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.w = stage.clientWidth; s.h = stage.clientHeight; s.dpr = dpr;
      canvas.width = Math.max(1, Math.round(s.w * dpr)); canvas.height = Math.max(1, Math.round(s.h * dpr));
      s.bx = Math.min(Math.max(s.bx, 0), s.w); s.tx = s.bx;
      draw(s);
    };
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    return () => ro.disconnect();
  }, []);

  // Input
  useEffect(() => {
    const stage = stageRef.current;
    const move = (e) => { const r = stage.getBoundingClientRect(); g.current.tx = e.clientX - r.left; };
    const down = (e) => { if (e.target.closest('.overlay')) return; move(e); stage.setPointerCapture?.(e.pointerId); };
    const kd = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { g.current.keys[k] = true; e.preventDefault(); }
      if (k === 'p' || k === 'escape') { if (phaseRef.current === 'playing') setPhase('paused'); else if (phaseRef.current === 'paused') setPhase('playing'); }
    };
    const ku = (e) => { g.current.keys[e.key.toLowerCase()] = false; };
    stage.addEventListener('pointermove', move); stage.addEventListener('pointerdown', down);
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => { stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerdown', down); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, []);

  // Game loop — only runs while playing and the tab is visible.
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    let raf = 0, last = performance.now(), hudT = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const s = g.current;
      s.t += dt;
      const level = Math.min(14, 1 + Math.floor(s.score / 12));
      // keyboard
      const kx = (s.keys.arrowright || s.keys.d ? 1 : 0) - (s.keys.arrowleft || s.keys.a ? 1 : 0);
      if (kx) s.tx = s.bx + kx * 900;
      s.tx = Math.min(Math.max(s.tx, 0), s.w);
      s.bx += (s.tx - s.bx) * Math.min(1, dt * 16);
      const bw = Math.min(110, Math.max(70, s.w * 0.2)), bh = bw * 0.55, by = s.h - bh - 8;
      // spawn
      s.spawn -= dt;
      if (s.spawn <= 0) {
        // Gentle start: no coal in the first 6 drops, then a slowly growing chance; never two coals in a row.
        s.n += 1; s.sinceCoal += 1;
        const pCoal = s.n <= 6 ? 0 : Math.min(0.28, 0.05 + level * 0.02);
        const coal = s.sinceCoal >= 3 && Math.random() < pCoal;
        if (coal) s.sinceCoal = 0;
        const star = !coal && Math.random() < 0.07;
        const size = Math.min(54, Math.max(34, s.w * 0.085));
        const speed = (105 + level * 17 + Math.random() * 55) * Math.min(1.4, Math.max(0.75, s.h / 560));
        s.items.push({ x: size + Math.random() * (s.w - size * 2), y: -size, v: speed, type: coal ? 'coal' : star ? 'star' : 'gift', size, rot: Math.random() * 6, c: COLORS[(Math.random() * COLORS.length) | 0] });
        s.spawn = Math.max(0.34, 1.0 - level * 0.055) * (0.75 + Math.random() * 0.5);
      }
      let changed = false;
      for (let i = s.items.length - 1; i >= 0; i--) {
        const it = s.items[i];
        it.y += it.v * dt; it.rot += dt * 2;
        const caught = it.y + it.size / 2 >= by && it.y - it.size / 2 <= by + bh * 0.6 && Math.abs(it.x - s.bx) < bw / 2 + it.size * 0.25;
        if (caught) {
          s.items.splice(i, 1); changed = true;
          if (it.type === 'coal') { s.lives -= 1; sfx('coal'); burst(s, it.x, by, '#555'); }
          else {
            s.score += it.type === 'star' ? 3 : 1; sfx(it.type === 'star' ? 'star' : 'catch'); burst(s, it.x, by, it.type === 'star' ? '#ffd166' : it.c[0]);
            if (s.score >= s.nextLife) { s.nextLife += 20; if (s.lives < 3) s.lives += 1; }
          }
        } else if (it.y - it.size > s.h) {
          s.items.splice(i, 1);
        }
      }
      for (let i = s.parts.length - 1; i >= 0; i--) { const p = s.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; if (p.life <= 0) s.parts.splice(i, 1); }
      draw(s);
      hudT += dt;
      if (changed || hudT > 0.5) { hudT = 0; setHud({ score: s.score, lives: s.lives, level }); }
      if (s.lives <= 0) {
        const r = updateBest('best.catcher', s.score);
        sfx('over'); setBest(r.best); setNewBest(r.isNew); setHud({ score: s.score, lives: 0, level });
        setPhase('over');
      }
    };
    raf = requestAnimationFrame(loop);
    const vis = () => { if (document.hidden) setPhase('paused'); };
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
  }, [phase]);

  const start = () => { reset(); setNewBest(false); setPhase('playing'); };
  const pauseToggle = () => setPhase((p) => (p === 'playing' ? 'paused' : p === 'paused' ? 'playing' : p));

  return (
    <div className="game">
      <div className="hud" aria-live="off">
        <span>{t('score')} <b>{hud.score}</b></span>
        <span>{t('lives')} <b>{'❤️'.repeat(Math.max(0, hud.lives)) || '—'}</b></span>
        <span>{t('level')} <b>{hud.level}</b></span>
        <span>{t('best')} <b>{best}</b></span>
      </div>
      <div className="stage" ref={stageRef}>
        <canvas ref={canvasRef} aria-label="Gift catcher play field" />
        {phase === 'idle' && (
          <div className="overlay">
            <h3>{t('catchTitle')}</h3>
            <p>{t('catchHelp')}</p>
            <button className="btn btn-primary" onClick={start}>{t('start')}</button>
          </div>
        )}
        {phase === 'paused' && (
          <div className="overlay"><h3>{t('paused')}</h3><div className="controls"><button className="btn btn-primary" onClick={pauseToggle}>{t('resume')}</button><button className="btn" onClick={start}>{t('restart')}</button></div></div>
        )}
        {phase === 'over' && (
          <div className="overlay">
            <h3>{t('gameOver')}</h3>
            <p>{t('youScored', { n: hud.score })}{newBest ? t('newBest') : t('bestIs', { n: best })}</p>
            <button className="btn btn-primary" onClick={start}>{t('playAgain')}</button>
          </div>
        )}
      </div>
      <div className="controls">
        <button className="btn btn-sm" onClick={pauseToggle} disabled={phase !== 'playing' && phase !== 'paused'}>{phase === 'paused' ? t('resume') : t('pause')}</button>
        <button className="btn btn-sm" onClick={start}>{t('restart')}</button>
      </div>
    </div>
  );
}

function burst(s, x, y, color) {
  for (let i = 0; i < 10; i++) s.parts.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 260, life: 0.5 + Math.random() * 0.3, color });
}

function draw(s) {
  const { ctx, w, h, dpr } = s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0f1d4d'); sky.addColorStop(1, '#1a2f6e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc((i * 97.3) % w, (i * 53.7) % h, 1.4, 0, 6.3); ctx.fill(); }
  ctx.fillStyle = '#eaf3ff'; ctx.fillRect(0, h - 8, w, 8);
  for (const it of s.items) {
    ctx.save(); ctx.translate(it.x, it.y);
    if (it.type === 'gift') drawGift(ctx, it.size, it.c, Math.sin(it.rot) * 0.18);
    else if (it.type === 'star') drawStar(ctx, it.size * 0.55, it.rot);
    else drawCoal(ctx, it.size * 0.5, it.rot);
    ctx.restore();
  }
  const bw = Math.min(110, Math.max(70, w * 0.2)), bh = bw * 0.55, by = h - bh - 8;
  ctx.save(); ctx.translate(s.bx, by);
  const bg = ctx.createLinearGradient(0, 0, 0, bh);
  bg.addColorStop(0, '#c68642'); bg.addColorStop(1, '#8a5524');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(-bw / 2, 0); ctx.lineTo(bw / 2, 0); ctx.lineTo(bw * 0.4, bh); ctx.lineTo(-bw * 0.4, bh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * bw * 0.2, 2); ctx.lineTo(i * bw * 0.16, bh - 2); ctx.stroke(); }
  ctx.fillStyle = '#d7263d'; ctx.fillRect(-bw / 2 - 2, -5, bw + 4, 9);
  ctx.restore();
  for (const p of s.parts) { ctx.globalAlpha = Math.max(0, p.life * 2); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 4, 4); }
  ctx.globalAlpha = 1;
}

function drawGift(ctx, size, [c1, c2], tilt) {
  ctx.rotate(tilt);
  const r = size / 2;
  ctx.fillStyle = c1; ctx.fillRect(-r, -r * 0.7, size, size * 0.85);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-r, -r * 0.7, size, size * 0.18);
  ctx.fillStyle = c2; ctx.fillRect(-size * 0.07, -r * 0.7, size * 0.14, size * 0.85);
  ctx.fillRect(-r, -r * 0.05, size, size * 0.12);
  ctx.beginPath(); ctx.ellipse(-size * 0.14, -r * 0.82, size * 0.15, size * 0.1, -0.5, 0, 6.3); ctx.ellipse(size * 0.14, -r * 0.82, size * 0.15, size * 0.1, 0.5, 0, 6.3); ctx.fill();
}
function drawStar(ctx, r, rot) {
  ctx.rotate(rot * 0.5); ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
}
function drawCoal(ctx, r, rot) {
  ctx.rotate(rot * 0.3);
  const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r * 1.2);
  gr.addColorStop(0, '#6b6b72'); gr.addColorStop(1, '#16161a');
  ctx.fillStyle = gr; ctx.beginPath();
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; const rr = r * (0.8 + ((i * 37) % 5) * 0.08); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-r * 0.3, -r * 0.35, r * 0.25, r * 0.1);
}
