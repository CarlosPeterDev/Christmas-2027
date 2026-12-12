import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';

const OPTIONS = {
  hat: { icons: ['🚫', '🎩', '🎅', '🧢', '👑'], key: 'smHat' },
  scarf: { icons: ['🚫', '🔴', '🟢', '🔵', '🟡'], key: 'smScarf' },
  nose: { icons: ['🥕', '🔘', '🚫'], key: 'smNose' },
  eyes: { icons: ['⚫', '👀', '😊'], key: 'smEyes' },
  arms: { icons: ['🌿', '🍭', '🚫'], key: 'smArms' },
  bg: { icons: ['🌙', '☀️', '🏘️', '🌌'], key: 'smBg' },
};
const SCARF = [null, '#d7263d', '#1f8a5b', '#3a6fe0', '#f6c85f'];

export default function Snowman() {
  const { t } = useT();
  const [st, setSt] = useState({ hat: 1, scarf: 1, nose: 0, eyes: 0, arms: 0, bg: 0 });
  const [cat, setCat] = useState('hat');
  const [toast, setToast] = useState('');
  const ref = useRef(null), wrap = useRef(null);

  const render = useCallback(() => {
    const c = ref.current, w = wrap.current; if (!c || !w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = w.clientWidth, H = w.clientHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawSnowman(ctx, W, H, st);
  }, [st]);
  useEffect(() => { render(); const ro = new ResizeObserver(render); ro.observe(wrap.current); return () => ro.disconnect(); }, [render]);

  const pickOpt = (i) => { sfx('click'); setSt((s) => ({ ...s, [cat]: i })); };
  const random = () => { sfx('match'); setSt(Object.fromEntries(Object.entries(OPTIONS).map(([k, v]) => [k, (Math.random() * v.icons.length) | 0]))); };
  const save = () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; drawSnowman(c.getContext('2d'), 1080, 1350, st);
    c.toBlob((b) => { const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = 'my-snowman.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); setToast(t('smSaved')); setTimeout(() => setToast(''), 2200); }, 'image/png');
  };
  return (
    <div className="game">
      <div className="stage" ref={wrap}><canvas ref={ref} aria-label={t('gSnowman')} /></div>
      <div className="tab-row" role="tablist">
        {Object.entries(OPTIONS).map(([k, v]) => <button key={k} role="tab" aria-selected={cat === k} className={`tab${cat === k ? ' on' : ''}`} onClick={() => setCat(k)}>{t(v.key)}</button>)}
      </div>
      <div className="chips" style={{ gap: '.5rem' }}>
        {OPTIONS[cat].icons.map((ic, i) => <button key={i} className={`opt-chip${st[cat] === i ? ' on' : ''}`} aria-label={`${t(OPTIONS[cat].key)} ${i + 1}`} aria-pressed={st[cat] === i} onClick={() => pickOpt(i)}>{ic}</button>)}
      </div>
      <div className="controls"><button className="btn btn-sm" onClick={random}>{t('smRandom')}</button><button className="btn btn-sm btn-primary" onClick={save}>{t('smSave')}</button></div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function ball(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bcd3ee');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill();
}

export function drawSnowman(ctx, W, H, st) {
  const u = Math.min(W / 8, H / 10);
  const bgs = [['#0a1740', '#2b4a94'], ['#6ec1ff', '#dff1ff'], ['#26335f', '#e9a56a'], ['#04112b', '#0f5a52']];
  const [b0, b1] = bgs[st.bg];
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, b0); sky.addColorStop(1, b1); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if (st.bg === 0 || st.bg === 3) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 50; i++) { ctx.beginPath(); ctx.arc((i * 97.3) % W, (i * 53.1) % (H * 0.6), 1 + (i % 3), 0, 6.3); ctx.fill(); } }
  if (st.bg === 0) { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.14, u * 0.8, 0, 6.3); ctx.fill(); }
  if (st.bg === 1) { ctx.fillStyle = '#ffe36a'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.14, u * 0.9, 0, 6.3); ctx.fill(); }
  if (st.bg === 2) { for (let i = 0; i < 4; i++) { const hx = W * (0.1 + i * 0.25), hy = H * 0.7; ctx.fillStyle = '#5a3a22'; ctx.fillRect(hx, hy - u * 1.1, u * 1.3, u * 1.1); ctx.fillStyle = '#b63a3a'; ctx.beginPath(); ctx.moveTo(hx - u * 0.15, hy - u * 1.1); ctx.lineTo(hx + u * 0.65, hy - u * 1.8); ctx.lineTo(hx + u * 1.45, hy - u * 1.1); ctx.fill(); ctx.fillStyle = '#ffd166'; ctx.fillRect(hx + u * 0.4, hy - u * 0.8, u * 0.4, u * 0.4); } }
  if (st.bg === 3) { const g = ctx.createLinearGradient(0, H * 0.1, 0, H * 0.5); g.addColorStop(0, 'rgba(80,255,170,0)'); g.addColorStop(0.5, 'rgba(80,255,170,.4)'); g.addColorStop(1, 'rgba(80,255,170,0)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.1, W, H * 0.4); }
  ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.93, W * 0.7, H * 0.2, 0, 0, 6.3); ctx.fill();
  const cx = W / 2, by = H * 0.78, r1 = u * 1.9, r2 = u * 1.45, r3 = u * 1.05;
  const y1 = by - r1 * 0.25, y2 = y1 - r1 - r2 * 0.55, y3 = y2 - r2 - r3 * 0.5;
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(cx, by + r1 * 0.75, r1 * 1.1, r1 * 0.25, 0, 0, 6.3); ctx.fill();
  // arms
  if (st.arms !== 2) for (const sgn of [-1, 1]) {
    ctx.lineCap = 'round'; ctx.strokeStyle = st.arms === 1 ? '#fff' : '#6b4423'; ctx.lineWidth = u * 0.16;
    ctx.beginPath(); ctx.moveTo(cx + sgn * r2 * 0.9, y2); ctx.lineTo(cx + sgn * (r2 + u * 1.5), y2 - u * 0.9); ctx.stroke();
    if (st.arms === 1) { ctx.strokeStyle = '#d7263d'; ctx.setLineDash([u * 0.18, u * 0.18]); ctx.stroke(); ctx.setLineDash([]); }
    else { ctx.beginPath(); ctx.moveTo(cx + sgn * (r2 + u * 0.9), y2 - u * 0.55); ctx.lineTo(cx + sgn * (r2 + u * 1.3), y2 - u * 0.1); ctx.stroke(); }
  }
  ball(ctx, cx, y1, r1); ball(ctx, cx, y2, r2); ball(ctx, cx, y3, r3);
  ctx.fillStyle = '#1b1b1b'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, y2 - r2 * 0.35 + i * r2 * 0.4, u * 0.13, 0, 6.3); ctx.fill(); }
  // eyes
  const ey = y3 - r3 * 0.2, ex = r3 * 0.38;
  for (const sgn of [-1, 1]) {
    if (st.eyes === 0) { ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(cx + sgn * ex, ey, u * 0.12, 0, 6.3); ctx.fill(); }
    else if (st.eyes === 1) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = u * 0.05; ctx.beginPath(); ctx.arc(cx + sgn * ex, ey, u * 0.2, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(cx + sgn * ex, ey, u * 0.09, 0, 6.3); ctx.fill(); }
    else { ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = u * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx + sgn * ex, ey + u * 0.05, u * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  }
  // nose + smile
  if (st.nose === 0) { ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(cx - u * 0.1, y3 + r3 * 0.05); ctx.lineTo(cx + u * 0.9, y3 + r3 * 0.2); ctx.lineTo(cx - u * 0.1, y3 + r3 * 0.3); ctx.fill(); }
  else if (st.nose === 1) { ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx, y3 + r3 * 0.15, u * 0.13, 0, 6.3); ctx.fill(); }
  ctx.fillStyle = '#1b1b1b'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(cx + i * u * 0.2, y3 + r3 * 0.5 + Math.abs(i) * -u * 0.0 + (2 - Math.abs(i)) * u * 0.05 * -1 + Math.abs(i) * u * 0.03, u * 0.05, 0, 6.3); ctx.fill(); }
  // scarf
  if (SCARF[st.scarf]) {
    ctx.fillStyle = SCARF[st.scarf]; const sy = y3 + r3 * 0.85;
    ctx.beginPath(); ctx.ellipse(cx, sy, r3 * 1.05, u * 0.3, 0, 0, 6.3); ctx.fill();
    ctx.fillRect(cx + r3 * 0.3, sy, u * 0.4, u * 1.4); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(cx + r3 * 0.3, sy + u * 0.5, u * 0.4, u * 0.12); ctx.fillRect(cx + r3 * 0.3, sy + u * 0.9, u * 0.4, u * 0.12);
  }
  // hat
  const hy = y3 - r3 * 0.85;
  if (st.hat === 1) { ctx.fillStyle = '#1b1b1b'; ctx.fillRect(cx - r3 * 1.2, hy - u * 0.1, r3 * 2.4, u * 0.22); ctx.fillRect(cx - r3 * 0.7, hy - u * 1.3, r3 * 1.4, u * 1.3); ctx.fillStyle = '#d7263d'; ctx.fillRect(cx - r3 * 0.7, hy - u * 0.35, r3 * 1.4, u * 0.2); }
  if (st.hat === 2) { ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(cx - r3 * 0.95, hy + u * 0.1); ctx.quadraticCurveTo(cx - r3 * 0.2, hy - u * 1.7, cx + r3 * 1.15, hy - u * 0.6); ctx.lineTo(cx + r3 * 0.95, hy + u * 0.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - r3 * 1.0, hy - u * 0.05, r3 * 2.0, u * 0.3); ctx.beginPath(); ctx.arc(cx + r3 * 1.15, hy - u * 0.6, u * 0.25, 0, 6.3); ctx.fill(); }
  if (st.hat === 3) { ctx.fillStyle = '#3a6fe0'; ctx.beginPath(); ctx.arc(cx, hy + u * 0.1, r3 * 0.95, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - r3 * 0.98, hy, r3 * 1.96, u * 0.25); ctx.beginPath(); ctx.arc(cx, hy - r3 * 0.95, u * 0.22, 0, 6.3); ctx.fill(); }
  if (st.hat === 4) { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(cx - r3 * 0.8, hy + u * 0.15); ctx.lineTo(cx - r3 * 0.9, hy - u * 0.8); ctx.lineTo(cx - r3 * 0.4, hy - u * 0.35); ctx.lineTo(cx, hy - u * 1.0); ctx.lineTo(cx + r3 * 0.4, hy - u * 0.35); ctx.lineTo(cx + r3 * 0.9, hy - u * 0.8); ctx.lineTo(cx + r3 * 0.8, hy + u * 0.15); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.arc(cx, hy - u * 0.2, u * 0.12, 0, 6.3); ctx.fill(); }
}
