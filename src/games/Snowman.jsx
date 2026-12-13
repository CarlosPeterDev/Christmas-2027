import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { SITE_URL, shareImage } from '../lib/share';

const C6 = ['🔴', '🔵', '🟢', '🟡', '🟣', '⚫'];
const COL = ['#d7263d', '#3a6fe0', '#1f8a5b', '#f6c85f', '#9b59d0', '#222222'];
// tab -> option rows. Each row: key, label (en/ar), icons shown on buttons.
const TABS = [
  { id: 'body', icon: '⛄', en: 'Body', ar: 'الجسم', rows: [
    { key: 'size', en: 'Size', ar: 'الحجم', icons: ['🧍', '🧸', '🐻'] },
    { key: 'tint', en: 'Snow colour', ar: 'لون الثلج', icons: ['⚪', '🔷', '🌸', '🍯', '🍃'] },
    { key: 'buttons', en: 'Buttons', ar: 'الأزرار', icons: ['⚫', '🌈', '⭐', '🚫'] },
  ] },
  { id: 'hat', icon: '🎩', en: 'Hat', ar: 'القبعة', rows: [
    { key: 'hat', en: 'Hat', ar: 'القبعة', icons: ['🚫', '🎩', '🎅', '🧢', '👑', '🥳', '🌸'] },
    { key: 'hatCol', en: 'Hat colour', ar: 'لون القبعة', icons: C6 },
    { key: 'ears', en: 'Earmuffs', ar: 'سمّاعات الأذن', icons: ['🚫', '🎧'] },
  ] },
  { id: 'face', icon: '😊', en: 'Face', ar: 'الوجه', rows: [
    { key: 'eyes', en: 'Eyes', ar: 'العيون', icons: ['⚫', '👀', '😊', '😴', '😎', '🤓'] },
    { key: 'nose', en: 'Nose', ar: 'الأنف', icons: ['🥕', '🥖', '🔘', '🚫'] },
    { key: 'mouth', en: 'Mouth', ar: 'الفم', icons: ['🙂', '😁', '😮', '😐'] },
    { key: 'cheeks', en: 'Cheeks', ar: 'الخدود', icons: ['🚫', '🌷'] },
    { key: 'brows', en: 'Eyebrows', ar: 'الحواجب', icons: ['🚫', '🤨', '😠'] },
  ] },
  { id: 'scarf', icon: '🧣', en: 'Scarf', ar: 'الوشاح', rows: [
    { key: 'scarf', en: 'Scarf', ar: 'الوشاح', icons: ['🚫', '🧣', '🎀', '🎗️'] },
    { key: 'scarfCol', en: 'Colour', ar: 'اللون', icons: C6 },
  ] },
  { id: 'arms', icon: '🙌', en: 'Arms', ar: 'الذراعان', rows: [
    { key: 'arms', en: 'Arms', ar: 'الذراعان', icons: ['🌿', '🍭', '🧤', '🚫'] },
    { key: 'hold', en: 'Holding', ar: 'يحمل', icons: ['🚫', '🎁', '⭐', '🏮', '🧹', '🎄'] },
  ] },
  { id: 'extra', icon: '✨', en: 'Extras', ar: 'إضافات', rows: [
    { key: 'pet', en: 'Friend', ar: 'صديق', icons: ['🚫', '🐧', '🦌', '🐦', '⛄'] },
    { key: 'bow', en: 'Bow tie', ar: 'ربطة عنق', icons: ['🚫', '🎀'] },
    { key: 'gifts', en: 'Gifts at feet', ar: 'هدايا عند قدميه', icons: ['🚫', '🎁', '🎁🎁'] },
  ] },
  { id: 'scene', icon: '🌙', en: 'Scene', ar: 'المشهد', rows: [
    { key: 'bg', en: 'Sky', ar: 'السماء', icons: ['🌙', '☀️', '🏘️', '🌌', '🌅', '🎄'] },
    { key: 'weather', en: 'Weather', ar: 'الطقس', icons: ['❄️', '🌨️', '✨', '🚫'] },
    { key: 'trees', en: 'Trees', ar: 'الأشجار', icons: ['🚫', '🌲', '🌲🌲'] },
  ] },
  { id: 'name', icon: '🏷️', en: 'Name', ar: 'الاسم', rows: [] },
];
const DEFAULTS = { size: 1, tint: 0, buttons: 0, hat: 1, hatCol: 5, ears: 0, eyes: 0, nose: 0, mouth: 0, cheeks: 0, brows: 0, scarf: 1, scarfCol: 0, arms: 0, hold: 0, pet: 0, bow: 0, gifts: 0, bg: 0, weather: 0, trees: 1, name: '' };
const ROWS = TABS.flatMap((t) => t.rows);

export default function Snowman() {
  const { t, lang } = useT();
  const [st, setSt] = useState({ ...DEFAULTS });
  const [tab, setTab] = useState('body');
  const [toast, setToast] = useState('');
  const ref = useRef(null), wrap = useRef(null);

  const render = useCallback(() => {
    const c = ref.current, w = wrap.current; if (!c || !w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = w.clientWidth, H = w.clientHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawSnowman(ctx, W, H, st);
  }, [st]);
  useEffect(() => { render(); const ro = new ResizeObserver(render); ro.observe(wrap.current); return () => ro.disconnect(); }, [render]);

  const pick = (key, i) => { sfx('click'); setSt((s) => ({ ...s, [key]: i })); };
  const random = () => { sfx('match'); setSt((s) => ({ ...Object.fromEntries(ROWS.map((r) => [r.key, (Math.random() * r.icons.length) | 0])), name: s.name })); };
  const save = () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; drawSnowman(c.getContext('2d'), 1080, 1350, st);
    c.toBlob((b) => { const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = 'my-snowman.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); setToast(t('smSaved')); setTimeout(() => setToast(''), 2200); }, 'image/png');
  };
  const share = () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; drawSnowman(c.getContext('2d'), 1080, 1350, st);
    c.toBlob(async (b) => { const r = await shareImage(b, `${t('smShareText', { url: SITE_URL })}\n— ${t('madeBy')}`, 'my-snowman.png'); if (r === 'copied') { setToast(t('shareCopied')); setTimeout(() => setToast(''), 2400); } }, 'image/png');
  };
  const cur = TABS.find((x) => x.id === tab);
  return (
    <div className="game">
      <div className="stage" ref={wrap}><canvas ref={ref} aria-label={t('gSnowman')} /></div>
      <div className="tab-row" role="tablist">
        {TABS.map((x) => <button key={x.id} role="tab" aria-selected={tab === x.id} className={`tab${tab === x.id ? ' on' : ''}`} onClick={() => setTab(x.id)}>{x.icon} {x[lang] || x.en}</button>)}
      </div>
      <div className="sm-opts">
        {cur.rows.map((r) => (
          <div key={r.key} className="sm-row"><span className="note">{r[lang] || r.en}</span>
            <div className="chips" style={{ gap: '.4rem' }}>{r.icons.map((ic, i) => <button key={i} className={`opt-chip${st[r.key] === i ? ' on' : ''}`} aria-label={`${r.en} ${i + 1}`} aria-pressed={st[r.key] === i} onClick={() => pick(r.key, i)}>{ic}</button>)}</div>
          </div>
        ))}
        {tab === 'name' && <input className="input" dir="auto" maxLength={20} value={st.name} onChange={(e) => setSt({ ...st, name: e.target.value })} placeholder={lang === 'ar' ? 'اسم رجل الثلج (اختياري)' : 'Snowman’s name (optional)'} />}
      </div>
      <div className="controls"><button className="btn btn-sm" onClick={random}>{t('smRandom')}</button><button className="btn btn-sm btn-primary" onClick={save}>{t('smSave')}</button><button className="btn btn-sm btn-green" onClick={share}>{t('shareBtn')}</button></div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

const TINTS = [['#ffffff', '#bcd3ee'], ['#eaf6ff', '#8fc4f0'], ['#fff0f6', '#f0b7cf'], ['#fff8e0', '#e8cc8a'], ['#f0fff4', '#a8dfb8']];
function ball(ctx, x, y, r, [a, b]) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill();
}
function tree(ctx, x, y, s) {
  ctx.fillStyle = '#4a2f1b'; ctx.fillRect(x - s * 0.05, y - s * 0.1, s * 0.1, s * 0.12);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? '#177a50' : '#0f5c3b'; ctx.beginPath(); ctx.moveTo(x, y - s * (0.55 + k * 0.28)); ctx.lineTo(x + s * (0.34 - k * 0.07), y - s * (0.1 + k * 0.28)); ctx.lineTo(x - s * (0.34 - k * 0.07), y - s * (0.1 + k * 0.28)); ctx.fill(); }
}
function giftBox(ctx, x, y, s, c) { ctx.fillStyle = c; ctx.fillRect(x - s / 2, y - s, s, s); ctx.fillStyle = '#ffd166'; ctx.fillRect(x - s * 0.07, y - s, s * 0.14, s); ctx.fillRect(x - s / 2, y - s * 0.55, s, s * 0.12); }
function star5(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.fill(); }

export function drawSnowman(ctx, W, H, st) {
  const u = Math.min(W / 8, H / 10);
  const bgs = [['#0a1740', '#2b4a94'], ['#6ec1ff', '#dff1ff'], ['#26335f', '#e9a56a'], ['#04112b', '#0f5a52'], ['#3b1d5c', '#ff9a5a'], ['#0b2a1c', '#1f6b44']];
  const [b0, b1] = bgs[st.bg];
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, b0); sky.addColorStop(1, b1); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if ([0, 3, 4].includes(st.bg)) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 50; i++) { ctx.beginPath(); ctx.arc((i * 97.3) % W, (i * 53.1) % (H * 0.55), 1 + (i % 3) * 0.6, 0, 6.3); ctx.fill(); } }
  if (st.bg === 0) { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.14, u * 0.8, 0, 6.3); ctx.fill(); }
  if (st.bg === 1) { ctx.fillStyle = '#ffe36a'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.14, u * 0.9, 0, 6.3); ctx.fill(); }
  if (st.bg === 4) { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.62, u * 1.6, 0, 6.3); ctx.fill(); }
  if (st.bg === 2) { for (let i = 0; i < 4; i++) { const hx = W * (0.1 + i * 0.25), hy = H * 0.7; ctx.fillStyle = '#5a3a22'; ctx.fillRect(hx, hy - u * 1.1, u * 1.3, u * 1.1); ctx.fillStyle = '#b63a3a'; ctx.beginPath(); ctx.moveTo(hx - u * 0.15, hy - u * 1.1); ctx.lineTo(hx + u * 0.65, hy - u * 1.8); ctx.lineTo(hx + u * 1.45, hy - u * 1.1); ctx.fill(); ctx.fillStyle = '#ffd166'; ctx.fillRect(hx + u * 0.4, hy - u * 0.8, u * 0.4, u * 0.4); } }
  if (st.bg === 3) { const g = ctx.createLinearGradient(0, H * 0.1, 0, H * 0.5); g.addColorStop(0, 'rgba(80,255,170,0)'); g.addColorStop(0.5, 'rgba(80,255,170,.4)'); g.addColorStop(1, 'rgba(80,255,170,0)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.1, W, H * 0.4); }
  if (st.bg === 5) { for (let i = 0; i < 6; i++) tree(ctx, W * (0.08 + i * 0.17), H * 0.78, u * 2.2); }
  ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.93, W * 0.7, H * 0.2, 0, 0, 6.3); ctx.fill();
  if (st.trees) for (const [fx, sc] of st.trees === 1 ? [[0.12, 1.7]] : [[0.12, 1.7], [0.9, 1.4]]) tree(ctx, W * fx, H * 0.86, u * sc * 1.6);

  const sz = [0.86, 1, 1.18][st.size];
  const cx = W / 2, by = H * 0.8, r1 = u * 1.9 * sz, r2 = u * 1.45 * sz, r3 = u * 1.05 * sz;
  const y1 = by - r1 * 0.25, y2 = y1 - r1 - r2 * 0.55, y3 = y2 - r2 - r3 * 0.5;
  const tint = TINTS[st.tint];
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(cx, by + r1 * 0.75, r1 * 1.1, r1 * 0.25, 0, 0, 6.3); ctx.fill();
  // arms
  if (st.arms !== 3) for (const sgn of [-1, 1]) {
    const ex = cx + sgn * (r2 + u * 1.5), ey = y2 - u * 0.9;
    ctx.lineCap = 'round'; ctx.lineWidth = u * 0.16; ctx.strokeStyle = st.arms === 1 ? '#fff' : st.arms === 2 ? '#3a6fe0' : '#6b4423';
    ctx.beginPath(); ctx.moveTo(cx + sgn * r2 * 0.9, y2); ctx.lineTo(ex, ey); ctx.stroke();
    if (st.arms === 1) { ctx.strokeStyle = '#d7263d'; ctx.setLineDash([u * 0.18, u * 0.18]); ctx.stroke(); ctx.setLineDash([]); }
    else if (st.arms === 0) { ctx.beginPath(); ctx.moveTo(cx + sgn * (r2 + u * 0.9), y2 - u * 0.55); ctx.lineTo(cx + sgn * (r2 + u * 1.3), y2 - u * 0.1); ctx.stroke(); }
    else { ctx.fillStyle = '#3a6fe0'; ctx.beginPath(); ctx.arc(ex, ey, u * 0.3, 0, 6.3); ctx.fill(); }
  }
  // held item (right hand)
  if (st.hold && st.arms !== 3) {
    const hx = cx + r2 + u * 1.5, hy = y2 - u * 0.9;
    if (st.hold === 1) giftBox(ctx, hx, hy + u * 0.5, u * 0.8, '#d7263d');
    else if (st.hold === 2) star5(ctx, hx, hy - u * 0.4, u * 0.55, '#ffd166');
    else if (st.hold === 3) { ctx.fillStyle = '#ffb02e'; ctx.fillRect(hx - u * 0.25, hy, u * 0.5, u * 0.7); ctx.fillStyle = 'rgba(255,200,80,.35)'; ctx.beginPath(); ctx.arc(hx, hy + u * 0.35, u * 0.8, 0, 6.3); ctx.fill(); }
    else if (st.hold === 4) { ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = u * 0.12; ctx.beginPath(); ctx.moveTo(hx, hy + u * 1.4); ctx.lineTo(hx, hy - u * 0.8); ctx.stroke(); ctx.fillStyle = '#d6b04a'; ctx.fillRect(hx - u * 0.35, hy - u * 1.1, u * 0.7, u * 0.4); }
    else tree(ctx, hx, hy + u * 0.9, u * 1.3);
  }
  ball(ctx, cx, y1, r1, tint); ball(ctx, cx, y2, r2, tint); ball(ctx, cx, y3, r3, tint);
  // buttons
  if (st.buttons !== 3) for (let i = 0; i < 3; i++) {
    const by2 = y2 - r2 * 0.35 + i * r2 * 0.4; ctx.fillStyle = st.buttons === 0 ? '#1b1b1b' : st.buttons === 1 ? ['#e8283f', '#ffd166', '#3ec97b'][i] : '#ffd166';
    if (st.buttons === 2) star5(ctx, cx, by2, u * 0.2, '#ffd166'); else { ctx.beginPath(); ctx.arc(cx, by2, u * 0.13, 0, 6.3); ctx.fill(); }
  }
  // face
  const ey = y3 - r3 * 0.2, ex = r3 * 0.38;
  for (const sgn of [-1, 1]) {
    const x = cx + sgn * ex;
    if (st.eyes === 0) { ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(x, ey, u * 0.12, 0, 6.3); ctx.fill(); }
    else if (st.eyes === 1) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = u * 0.05; ctx.beginPath(); ctx.arc(x, ey, u * 0.2, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(x, ey, u * 0.09, 0, 6.3); ctx.fill(); }
    else if (st.eyes === 2) { ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = u * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, ey + u * 0.05, u * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else if (st.eyes === 3) { ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = u * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, ey - u * 0.05, u * 0.16, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
    else if (st.eyes === 4) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(x, ey, u * 0.26, u * 0.18, 0, 0, 6.3); ctx.fill(); }
    else { ctx.strokeStyle = '#222'; ctx.lineWidth = u * 0.05; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(x, ey, u * 0.26, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(x, ey, u * 0.08, 0, 6.3); ctx.fill(); }
  }
  if (st.eyes === 4) { ctx.strokeStyle = '#111'; ctx.lineWidth = u * 0.06; ctx.beginPath(); ctx.moveTo(cx - ex, ey); ctx.lineTo(cx + ex, ey); ctx.stroke(); }
  if (st.eyes === 5) { ctx.beginPath(); ctx.moveTo(cx - ex + u * 0.26, ey); ctx.lineTo(cx + ex - u * 0.26, ey); ctx.stroke(); }
  if (st.brows) { ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = u * 0.06; ctx.lineCap = 'round'; for (const sgn of [-1, 1]) { ctx.beginPath(); const x = cx + sgn * ex; if (st.brows === 1) { ctx.moveTo(x - u * 0.2, ey - u * 0.35); ctx.lineTo(x + u * 0.2, ey - u * 0.42 - sgn * u * 0.03); } else { ctx.moveTo(x - sgn * u * 0.2, ey - u * 0.4); ctx.lineTo(x + sgn * u * 0.2, ey - u * 0.28); } ctx.stroke(); } }
  if (st.cheeks) { ctx.fillStyle = 'rgba(255,120,140,.5)'; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sgn * r3 * 0.6, y3 + r3 * 0.2, u * 0.17, 0, 6.3); ctx.fill(); } }
  if (st.nose === 0 || st.nose === 1) { const L = st.nose === 0 ? 0.9 : 1.5; ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(cx - u * 0.1, y3 + r3 * 0.05); ctx.lineTo(cx + u * L, y3 + r3 * 0.2); ctx.lineTo(cx - u * 0.1, y3 + r3 * 0.3); ctx.fill(); }
  else if (st.nose === 2) { ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx, y3 + r3 * 0.15, u * 0.13, 0, 6.3); ctx.fill(); }
  const my = y3 + r3 * 0.52;
  ctx.fillStyle = '#1b1b1b'; ctx.strokeStyle = '#1b1b1b'; ctx.lineCap = 'round';
  if (st.mouth === 0) { for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(cx + i * u * 0.2, my + (2 - Math.abs(i)) * -u * 0.05 + Math.abs(i) * u * 0.03, u * 0.05, 0, 6.3); ctx.fill(); } }
  else if (st.mouth === 1) { ctx.beginPath(); ctx.arc(cx, my - u * 0.1, u * 0.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = u * 0.07; ctx.stroke(); }
  else if (st.mouth === 2) { ctx.beginPath(); ctx.ellipse(cx, my + u * 0.05, u * 0.14, u * 0.2, 0, 0, 6.3); ctx.fill(); }
  else { ctx.lineWidth = u * 0.07; ctx.beginPath(); ctx.moveTo(cx - u * 0.25, my); ctx.lineTo(cx + u * 0.25, my); ctx.stroke(); }
  // earmuffs / scarf / bow
  if (st.ears) { ctx.strokeStyle = '#444'; ctx.lineWidth = u * 0.1; ctx.beginPath(); ctx.arc(cx, y3, r3 * 1.03, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); ctx.fillStyle = COL[(st.hatCol + 1) % 6]; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sgn * r3 * 1.0, y3 - r3 * 0.05, u * 0.4, 0, 6.3); ctx.fill(); } }
  if (st.scarf) {
    ctx.fillStyle = COL[st.scarfCol]; const sy = y3 + r3 * 0.85;
    ctx.beginPath(); ctx.ellipse(cx, sy, r3 * 1.05, u * 0.3, 0, 0, 6.3); ctx.fill();
    if (st.scarf === 1) { ctx.fillRect(cx + r3 * 0.3, sy, u * 0.4, u * 1.4); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(cx + r3 * 0.3, sy + u * 0.5, u * 0.4, u * 0.12); ctx.fillRect(cx + r3 * 0.3, sy + u * 0.9, u * 0.4, u * 0.12); }
    else if (st.scarf === 2) { ctx.beginPath(); ctx.ellipse(cx - u * 0.35, sy + u * 0.1, u * 0.4, u * 0.25, -0.4, 0, 6.3); ctx.ellipse(cx + u * 0.35, sy + u * 0.1, u * 0.4, u * 0.25, 0.4, 0, 6.3); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(cx, sy); ctx.lineTo(cx - u * 0.4, sy + u * 1.2); ctx.lineTo(cx + u * 0.4, sy + u * 1.2); ctx.fill(); }
  }
  if (st.bow) { const by3 = y2 - r2 * 0.75; ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(cx, by3); ctx.lineTo(cx - u * 0.5, by3 - u * 0.28); ctx.lineTo(cx - u * 0.5, by3 + u * 0.28); ctx.closePath(); ctx.moveTo(cx, by3); ctx.lineTo(cx + u * 0.5, by3 - u * 0.28); ctx.lineTo(cx + u * 0.5, by3 + u * 0.28); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(cx, by3, u * 0.14, 0, 6.3); ctx.fill(); }
  // hat
  const hy = y3 - r3 * 0.85, hc = COL[st.hatCol];
  if (st.hat === 1) { ctx.fillStyle = hc; ctx.fillRect(cx - r3 * 1.2, hy - u * 0.1, r3 * 2.4, u * 0.22); ctx.fillRect(cx - r3 * 0.7, hy - u * 1.3, r3 * 1.4, u * 1.3); ctx.fillStyle = '#d7263d'; if (st.hatCol === 0) ctx.fillStyle = '#ffd166'; ctx.fillRect(cx - r3 * 0.7, hy - u * 0.35, r3 * 1.4, u * 0.2); }
  if (st.hat === 2) { ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(cx - r3 * 0.95, hy + u * 0.1); ctx.quadraticCurveTo(cx - r3 * 0.2, hy - u * 1.7, cx + r3 * 1.15, hy - u * 0.6); ctx.lineTo(cx + r3 * 0.95, hy + u * 0.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - r3 * 1.0, hy - u * 0.05, r3 * 2.0, u * 0.3); ctx.beginPath(); ctx.arc(cx + r3 * 1.15, hy - u * 0.6, u * 0.25, 0, 6.3); ctx.fill(); }
  if (st.hat === 3) { ctx.fillStyle = hc; ctx.beginPath(); ctx.arc(cx, hy + u * 0.1, r3 * 0.95, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - r3 * 0.98, hy, r3 * 1.96, u * 0.25); ctx.beginPath(); ctx.arc(cx, hy - r3 * 0.95, u * 0.22, 0, 6.3); ctx.fill(); }
  if (st.hat === 4) { ctx.fillStyle = hc === '#222222' ? '#ffd166' : hc; ctx.beginPath(); ctx.moveTo(cx - r3 * 0.8, hy + u * 0.15); ctx.lineTo(cx - r3 * 0.9, hy - u * 0.8); ctx.lineTo(cx - r3 * 0.4, hy - u * 0.35); ctx.lineTo(cx, hy - u * 1.0); ctx.lineTo(cx + r3 * 0.4, hy - u * 0.35); ctx.lineTo(cx + r3 * 0.9, hy - u * 0.8); ctx.lineTo(cx + r3 * 0.8, hy + u * 0.15); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, hy - u * 0.2, u * 0.12, 0, 6.3); ctx.fill(); }
  if (st.hat === 5) { ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(cx - r3 * 0.7, hy + u * 0.1); ctx.lineTo(cx, hy - u * 1.6); ctx.lineTo(cx + r3 * 0.7, hy + u * 0.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + (i % 2 ? 1 : -1) * r3 * 0.2, hy - u * (0.2 + i * 0.3), u * 0.07, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(cx, hy - u * 1.6, u * 0.2, 0, 6.3); ctx.fill(); }
  if (st.hat === 6) { ctx.fillStyle = '#2e8b57'; ctx.beginPath(); ctx.ellipse(cx, hy + u * 0.05, r3 * 0.95, u * 0.2, 0, 0, 6.3); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.fillStyle = [hc, '#fff', '#ffd166'][i % 3]; ctx.beginPath(); ctx.arc(cx - r3 * 0.6 + i * r3 * 0.3, hy - u * 0.1, u * 0.2, 0, 6.3); ctx.fill(); } }
  // friends and gifts at feet
  if (st.pet) { const px = cx - r1 * 1.8, py = by + r1 * 0.55, p = u * 0.9; ctx.font = `${p * 1.6}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(['', '🐧', '🦌', '🐦', '⛄'][st.pet], px, st.pet === 3 ? y3 - r3 * 1.6 : py); }
  if (st.gifts) { giftBox(ctx, cx + r1 * 1.3, by + r1 * 0.75, u * 0.9, '#3a6fe0'); if (st.gifts === 2) giftBox(ctx, cx + r1 * 1.9, by + r1 * 0.8, u * 0.7, '#d7263d'); }
  // weather
  if (st.weather === 0 || st.weather === 1) { const n = st.weather ? 140 : 70; ctx.fillStyle = 'rgba(255,255,255,.88)'; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i * 131.7) % W, (i * 71.3) % H, 1.2 + (i % 4) * (st.weather ? 0.9 : 0.6), 0, 6.3); ctx.fill(); } }
  if (st.weather === 2) for (let i = 0; i < 24; i++) star5(ctx, (i * 173.3) % W, (i * 89.1) % (H * 0.8), u * (0.1 + (i % 3) * 0.06), '#ffe9a6');
  // name banner
  if (st.name && st.name.trim()) {
    const txt = st.name.trim(); const fs = u * 0.7; ctx.font = `700 ${fs}px Cairo, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'inherit';
    const w = Math.min(W * 0.9, ctx.measureText(txt).width + u * 1.2);
    ctx.fillStyle = 'rgba(5,9,28,.7)'; const x = W / 2 - w / 2, y = H * 0.045, h = fs * 1.7; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, h / 2) : ctx.rect(x, y, w, h); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.fillText(txt, W / 2, y + h / 2, w - u * 0.5);
  }
}
