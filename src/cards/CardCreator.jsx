import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Screen from '../components/Screen';
import { ALL_BACKGROUNDS, getBackground } from './backgrounds';
import { LAYOUTS, drawCard } from './renderCard';
import { useFullscreen } from '../lib/fullscreen';
import { getItem, setItem } from '../lib/storage';
import './card.css';

const COLORS = ['#ffffff', '#fff3c4', '#ffd166', '#ffb3bd', '#bff5da', '#bfe2ff', '#1b1b1b'];
const ACCENTS = ['#ffd166', '#ff6b7d', '#4cd9a0', '#6ec1ff', '#ffffff'];
const DEFAULT = { from: '', to: '', message: 'Merry Christmas! 🎄\nWishing you joy, peace and warm moments this season.\nكل عام وأنتم بخير، وعيد ميلاد مجيد!', layout: 'portrait', bg: 'village', align: 'center', size: 1, color: '#ffffff', accent: '#ffd166', pos: 'center', panel: true, heading: true };

const PARTICLES_BY_QUALITY = { veryLow: 2500, low: 5000, normal: 9000, high: 14000 };

export default function CardCreator({ onBack, quality }) {
  const [s, setS] = useState(() => ({ ...DEFAULT, ...getItem('card.draft', {}) }));
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [size, setSize] = useState({ w: 300, h: 400 });
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const token = useRef(0);
  const fs = useFullscreen(stageRef);
  const L = LAYOUTS[s.layout];
  const pCount = PARTICLES_BY_QUALITY[quality] || 9000;
  const set = (patch) => setS((p) => ({ ...p, ...patch }));
  const say = useCallback((m) => { setToast(m); clearTimeout(say.t); say.t = setTimeout(() => setToast(''), 2600); }, []);

  // Save draft locally (debounced). Never leaves the device.
  useEffect(() => { const t = setTimeout(() => setItem('card.draft', s), 400); return () => clearTimeout(t); }, [s]);

  // Fit the preview into the available stage, preserving the aspect ratio.
  useEffect(() => {
    const el = stageRef.current;
    const measure = () => {
      const cs = getComputedStyle(el);
      const aw = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ah = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const ar = L.w / L.h;
      let w = aw, h = aw / ar;
      if (h > ah) { h = ah; w = ah * ar; }
      setSize({ w: Math.max(40, Math.floor(w)), h: Math.max(40, Math.floor(h)) });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [L.w, L.h, fs.active]);

  // Render the preview.
  useEffect(() => {
    const my = ++token.current;
    const id = requestAnimationFrame(async () => {
      const canvas = canvasRef.current; if (!canvas) return;
      setBusy(true);
      try { await document.fonts.load('400 24px "Noto Sans Arabic Local"', 'ع'); await document.fonts.load('700 24px "Noto Sans Arabic Local"', 'ع'); } catch { /* ignore */ }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = (size.w * dpr) / L.w;
      const bg = await getBackground(s.bg, L.w, L.h, scale, Math.min(pCount, 7000));
      if (my !== token.current) return;
      canvas.width = Math.round(L.w * scale); canvas.height = Math.round(L.h * scale);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const r = drawCard(ctx, s, bg, L.w, L.h);
      setInfo(r); setBusy(false);
    });
    return () => cancelAnimationFrame(id);
  }, [s, size.w, L.w, L.h, pCount]);

  const makeBlob = async () => {
    try { await document.fonts.load('400 24px "Noto Sans Arabic Local"', 'ع'); await document.fonts.load('700 24px "Noto Sans Arabic Local"', 'ع'); } catch { /* ignore */ }
    const c = document.createElement('canvas'); c.width = L.w; c.height = L.h;
    const bg = await getBackground(s.bg, L.w, L.h, 1, pCount);
    drawCard(c.getContext('2d'), s, bg, L.w, L.h);
    return new Promise((res) => c.toBlob(res, 'image/png'));
  };
  const fileName = `merry-christmas-2027-${s.layout}.png`;

  const download = async () => {
    const blob = await makeBlob(); if (!blob) return say('Could not create the image.');
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); say('Card saved as PNG ✅');
  };
  const share = async () => {
    const blob = await makeBlob(); if (!blob) return say('Could not create the image.');
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Merry Christmas 2027' }); return; } catch (e) { if (e?.name === 'AbortError') return; }
    }
    await download(); say('Sharing files isn’t supported here — downloaded instead.');
  };
  const copyText = async () => {
    const text = [s.to && `To: ${s.to}`, s.message, s.from && `From: ${s.from}`].filter(Boolean).join('\n\n');
    try { await navigator.clipboard.writeText(text); say('Greeting copied 📋'); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); say('Greeting copied 📋'); } catch { say('Copy is not available in this browser.'); } ta.remove();
    }
  };

  // Thumbnails (small, lazy, one at a time).
  const [thumbs, setThumbs] = useState({});
  useEffect(() => {
    let dead = false;
    (async () => {
      for (const b of ALL_BACKGROUNDS) {
        if (dead) return;
        const c = await getBackground(b.id, 270, 360, 0.5, 1500);
        if (!dead) setThumbs((t) => ({ ...t, [b.id]: c.toDataURL('image/jpeg', 0.7) }));
        await new Promise((r) => setTimeout(r, 0));
      }
    })();
    return () => { dead = true; };
  }, []);

  const chars = useMemo(() => Array.from(s.message).length, [s.message]);

  return (
    <Screen title="Christmas Card Creator" onBack={onBack} backLabel="Home" fullscreen={false}>
      <div className="card-layout">
        <div className={`card-stage${fs.active ? ' pseudo-fs' : ''}`} ref={stageRef}>
          <div className="fs-tools"><button className="btn btn-sm btn-icon" onClick={fs.toggle} aria-label={fs.active ? 'Exit fullscreen preview' : 'Fullscreen preview'} title="Fullscreen preview">{fs.active ? '⤡' : '⛶'}</button></div>
          <canvas ref={canvasRef} style={{ width: size.w, height: size.h }} role="img" aria-label="Live preview of your Christmas card" />
          {busy && <div className="busy" aria-hidden="true"><div className="spinner" style={{ margin: 0 }} /></div>}
        </div>
        <div className="card-panel">
          <div className="row two">
            <div className="field"><label htmlFor="to">To (optional)</label><input id="to" className="input" dir="auto" value={s.to} onChange={(e) => set({ to: e.target.value })} placeholder="Name" /></div>
            <div className="field"><label htmlFor="from">From (optional)</label><input id="from" className="input" dir="auto" value={s.from} onChange={(e) => set({ from: e.target.value })} placeholder="Name" /></div>
          </div>
          <div className="field">
            <label htmlFor="msg">Message</label>
            <textarea id="msg" className="input" dir="auto" value={s.message} onChange={(e) => set({ message: e.target.value })} placeholder="Write your greeting — English, العربية, emojis…" />
            <span className="note">{chars} characters · nothing is ever cut off{info?.shrunk ? ` — text shrunk to fit (${Math.round(info.fontSize)}px)` : ''}</span>
            {info?.tooSmall && <span className="note warn">Very long message: the text is tiny. Consider a larger layout (landscape is widest) or a shorter message.</span>}
          </div>
          <div className="field"><span className="lbl">Layout</span>
            <div className="seg" role="group" aria-label="Card layout">{Object.entries(LAYOUTS).map(([k, v]) => <button key={k} aria-pressed={s.layout === k} onClick={() => set({ layout: k })}>{v.label}</button>)}</div>
          </div>
          <div className="field"><span className="lbl">Background ({ALL_BACKGROUNDS.length})</span>
            <div className="bg-grid">
              {ALL_BACKGROUNDS.map((b) => (
                <button key={b.id} className="bg-item" aria-pressed={s.bg === b.id} onClick={() => set({ bg: b.id })} aria-label={b.name}>
                  {thumbs[b.id] ? <img src={thumbs[b.id]} alt="" /> : null}<span>{b.kind === 'particle' ? '✨ ' : ''}{b.name}</span>
                </button>
              ))}
            </div>
            <span className="note">✨ Particle designs are generated by the Hand Particles engine.</span>
          </div>
          <div className="field"><span className="lbl">Text alignment &amp; position</span>
            <div className="row">
              <div className="seg" role="group" aria-label="Text alignment">{[['left', '⬅ Left'], ['center', 'Center'], ['right', 'Right ➡']].map(([k, l]) => <button key={k} aria-pressed={s.align === k} onClick={() => set({ align: k })}>{l}</button>)}</div>
              <div className="seg" role="group" aria-label="Text position">{[['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom']].map(([k, l]) => <button key={k} aria-pressed={s.pos === k} onClick={() => set({ pos: k })}>{l}</button>)}</div>
            </div>
          </div>
          <div className="field"><label htmlFor="sz">Text size ({Math.round(s.size * 100)}%)</label><input id="sz" type="range" min="0.5" max="1.8" step="0.05" value={s.size} onChange={(e) => set({ size: +e.target.value })} /></div>
          <div className="field"><span className="lbl">Text color</span>
            <div className="swatches">{COLORS.map((c) => <button key={c} className="swatch" style={{ background: c }} aria-pressed={s.color === c} aria-label={`Text color ${c}`} onClick={() => set({ color: c })} />)}<input type="color" aria-label="Custom text color" value={s.color} onChange={(e) => set({ color: e.target.value })} /></div>
          </div>
          <div className="field"><span className="lbl">Accent color (names &amp; title)</span>
            <div className="swatches">{ACCENTS.map((c) => <button key={c} className="swatch" style={{ background: c }} aria-pressed={s.accent === c} aria-label={`Accent color ${c}`} onClick={() => set({ accent: c })} />)}<input type="color" aria-label="Custom accent color" value={s.accent} onChange={(e) => set({ accent: e.target.value })} /></div>
          </div>
          <div className="row">
            <label className="row" style={{ gap: '.4rem' }}><input type="checkbox" checked={s.panel} onChange={(e) => set({ panel: e.target.checked })} /> Text panel</label>
            <label className="row" style={{ gap: '.4rem' }}><input type="checkbox" checked={s.heading} onChange={(e) => set({ heading: e.target.checked })} /> “Merry Christmas 2027” title</label>
          </div>
          <div className="row">
            <button className="btn btn-primary" onClick={download}>⬇ Download PNG</button>
            <button className="btn btn-green" onClick={share}>📤 Share</button>
            <button className="btn" onClick={copyText}>📋 Copy text</button>
          </div>
          <div className="row"><button className="btn btn-sm" onClick={() => { if (window.confirm('Reset the card to the example?')) setS({ ...DEFAULT }); }}>↺ Reset card</button><span className="note">Export size: {L.w}×{L.h}px. Your draft is saved only on this device.</span></div>
        </div>
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </Screen>
  );
}
