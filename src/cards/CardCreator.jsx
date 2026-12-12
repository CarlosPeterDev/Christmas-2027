import { SITE_URL } from '../lib/share';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Screen from '../components/Screen';
import { ALL_BACKGROUNDS, getBackground, photoBackground } from './backgrounds';
import { LAYOUTS, drawCard, stickerPx } from './renderCard';
import { useT } from '../lib/i18n';
import { getItem, setItem } from '../lib/storage';
import { sfx } from '../lib/sound';
import './card.css';

const COLORS = ['#ffffff', '#fff3c4', '#ffd166', '#ffb3bd', '#bff5da', '#bfe2ff', '#1b1b1b'];
const ACCENTS = ['#ffd166', '#ff6b7d', '#4cd9a0', '#6ec1ff', '#ffffff'];
const STICKERS = ['🎄', '🎅', '🤶', '🦌', '⛄', '❄️', '⭐', '🎁', '🔔', '🕯️', '🍪', '🥛', '🧦', '🛷', '🎶', '✨', '❤️', '🍬', '🍭', '🧣', '🎀', '🌟', '🕊️', '🌙'];
const FONTS = [['modern', 'fontModern'], ['elegant', 'fontElegant'], ['script', 'fontScript'], ['traditional', 'fontTraditional']];
const FRAMES = [['none', 'frNone'], ['gold', 'frGold'], ['candy', 'frCandy'], ['lights', 'frLights'], ['holly', 'frHolly'], ['snow', 'frSnow']];
const TABS = [['text', 'tabText', '✏️'], ['design', 'tabDesign', '🖼️'], ['style', 'tabStyle', '🎨'], ['extras', 'tabExtras', '✨'], ['export', 'tabExport', '💾']];
const LAYOUT_KEYS = { portrait: 'layoutPortraitS', square: 'layoutSquareS', landscape: 'layoutLandscapeS' };
const DEFAULT = { from: '', to: '', message: null, title: null, layout: 'portrait', bg: 'village', align: 'center', size: 1, color: '#ffffff', accent: '#ffd166', pos: 'center', panel: true, heading: true, font: 'modern', frame: 'none', snow: false, sparkle: false, vignette: false, dim: 0.25, stickers: [] };
const PARTICLES_BY_QUALITY = { veryLow: 2500, low: 5000, normal: 9000, high: 14000 };

function loadDraft() {
  const d = { ...DEFAULT, ...getItem('card.draft', {}) };
  if (d.bg === 'photo') d.bg = 'village'; // photos are never stored
  if (!Array.isArray(d.stickers)) d.stickers = [];
  return d;
}

export default function CardCreator({ onBack, quality }) {
  const { t, lang } = useT();
  const [s, setS] = useState(loadDraft);
  const [tab, setTab] = useState(() => { try { return window.matchMedia('(orientation: landscape) and (min-width: 640px)').matches ? 'text' : null; } catch { return null; } });
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [size, setSize] = useState({ w: 300, h: 400 });
  const [photoVer, setPhotoVer] = useState(0);
  const [sel, setSel] = useState(-1);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const token = useRef(0);
  const photoRef = useRef(null);
  const fileRef = useRef(null);
  const drag = useRef(null);
  const L = LAYOUTS[s.layout];
  const pCount = PARTICLES_BY_QUALITY[quality] || 9000;
  const set = (patch) => setS((p) => ({ ...p, ...patch }));
  const say = useCallback((m) => { setToast(m); clearTimeout(say.t); say.t = setTimeout(() => setToast(''), 2600); }, []);
  const eff = { ...s, message: s.message ?? t('cDefaultMsg'), title: s.title ?? t('cDefaultTitle') };

  useEffect(() => { const id = setTimeout(() => setItem('card.draft', s), 400); return () => clearTimeout(id); }, [s]);

  // Fit the preview into the free stage area.
  useEffect(() => {
    const el = stageRef.current;
    const measure = () => {
      const cs = getComputedStyle(el);
      const aw = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ah = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const ar = L.w / L.h; let w = aw, h = aw / ar;
      if (h > ah) { h = ah; w = ah * ar; }
      setSize({ w: Math.max(40, Math.floor(w)), h: Math.max(40, Math.floor(h)) });
    };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, [L.w, L.h]);

  const ensureFonts = async () => {
    try { await Promise.all(['Cairo', 'Amiri', 'Playfair Display', 'Great Vibes'].flatMap((f) => [`400 24px "${f}"`, `700 24px "${f}"`].map((x) => document.fonts.load(x, 'Aع')))); } catch { /* ignore */ }
  };
  const makeBg = (scale, count) => (s.bg === 'photo' && photoRef.current ? photoBackground(photoRef.current, L.w, L.h, scale, s.dim) : getBackground(s.bg === 'photo' ? 'village' : s.bg, L.w, L.h, scale, count));

  useEffect(() => {
    const my = ++token.current;
    const id = requestAnimationFrame(async () => {
      const canvas = canvasRef.current; if (!canvas) return;
      setBusy(true);
      await ensureFonts();
      const dpr = Math.min(window.devicePixelRatio || 1, 2); const scale = (size.w * dpr) / L.w;
      const bg = await makeBg(scale, Math.min(pCount, 7000));
      if (my !== token.current) return;
      canvas.width = Math.round(L.w * scale); canvas.height = Math.round(L.h * scale);
      const ctx = canvas.getContext('2d'); ctx.setTransform(scale, 0, 0, scale, 0, 0);
      setInfo(drawCard(ctx, eff, bg, L.w, L.h)); setBusy(false);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, lang, size.w, L.w, L.h, pCount, photoVer]);

  const makeBlob = async () => {
    await ensureFonts();
    const c = document.createElement('canvas'); c.width = L.w; c.height = L.h;
    const bg = await makeBg(1, pCount);
    drawCard(c.getContext('2d'), eff, bg, L.w, L.h);
    return new Promise((res) => c.toBlob(res, 'image/png'));
  };
  const fileName = `merry-christmas-2027-${s.layout}.png`;
  const download = async () => {
    const blob = await makeBlob(); if (!blob) return say(t('cImgFail'));
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); say(t('cSaved'));
  };
  const share = async () => {
    const blob = await makeBlob(); if (!blob) return say(t('cImgFail'));
    const file = new File([blob], fileName, { type: 'image/png' });
    const text = t('cShareText', { url: SITE_URL });
    if (navigator.canShare?.({ files: [file], text })) { try { await navigator.share({ files: [file], text, title: 'Merry Christmas 2027' }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
    await download(); try { await navigator.clipboard.writeText(text); } catch { /* ignore */ } say(t('cShareFallback'));
  };
  const [preview, setPreview] = useState(null);
  const openPreview = async () => { const blob = await makeBlob(); if (!blob) return say(t('cImgFail')); setPreview(URL.createObjectURL(blob)); };
  const closePreview = () => { if (preview) URL.revokeObjectURL(preview); setPreview(null); };
  const copyText = async () => {
    const text = [s.to && `${t('cTo').split(' ')[0]} ${s.to}`, eff.message, s.from && `${t('cFrom').split(' ')[0]} ${s.from}`].filter(Boolean).join('\n\n');
    try { await navigator.clipboard.writeText(text); say(t('cCopied')); }
    catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); say(t('cCopied')); } catch { say(t('cCopyFail')); } ta.remove(); }
  };

  // Photo upload: decoded and downscaled locally, never uploaded.
  const onPhoto = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    try {
      const bmp = await new Promise((res, rej) => { const url = URL.createObjectURL(f); const im = new Image(); im.onload = () => { URL.revokeObjectURL(url); res(im); }; im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad')); }; im.src = url; });
      const k = Math.min(1, 2048 / Math.max(bmp.naturalWidth, bmp.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.naturalWidth * k)); c.height = Math.max(1, Math.round(bmp.naturalHeight * k));
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      photoRef.current = c; setPhotoVer((v) => v + 1); set({ bg: 'photo' });
    } catch { say(t('cPhotoErr')); }
  };

  // Stickers
  const addSticker = (e) => { sfx('click'); setS((p) => ({ ...p, stickers: [...p.stickers, { e, x: 0.5 + (Math.random() - 0.5) * 0.3, y: 0.5 + (Math.random() - 0.5) * 0.3, s: 1 }].slice(-30) })); setSel(s.stickers.length >= 30 ? 29 : s.stickers.length); };
  const hit = (px, py) => {
    const min = Math.min(L.w, L.h), k = size.w / L.w;
    for (let i = s.stickers.length - 1; i >= 0; i--) { const st = s.stickers[i]; const r = stickerPx(min, st.s) * k * 0.6; if (Math.hypot(px - st.x * size.w, py - st.y * size.h) <= r) return i; }
    return -1;
  };
  const ptr = (type) => (e) => {
    const r = e.currentTarget.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top;
    if (type === 'down') { const i = hit(px, py); setSel(i); if (i >= 0) { drag.current = { i, dx: px - s.stickers[i].x * size.w, dy: py - s.stickers[i].y * size.h }; e.currentTarget.setPointerCapture?.(e.pointerId); } }
    else if (type === 'move' && drag.current) {
      const { i, dx, dy } = drag.current; const x = Math.min(1, Math.max(0, (px - dx) / size.w)), y = Math.min(1, Math.max(0, (py - dy) / size.h));
      setS((p) => ({ ...p, stickers: p.stickers.map((st, j) => (j === i ? { ...st, x, y } : st)) }));
    } else if (type === 'up') drag.current = null;
  };
  const selSticker = s.stickers[sel];
  const delSel = () => { setS((p) => ({ ...p, stickers: p.stickers.filter((_, j) => j !== sel) })); setSel(-1); };

  const [thumbs, setThumbs] = useState({});
  useEffect(() => {
    let dead = false;
    (async () => { for (const b of ALL_BACKGROUNDS) { if (dead) return; const c = await getBackground(b.id, 270, 360, 0.5, 1500); if (!dead) setThumbs((x) => ({ ...x, [b.id]: c.toDataURL('image/jpeg', 0.7) })); await new Promise((r) => setTimeout(r, 0)); } })();
    return () => { dead = true; };
  }, []);

  const chars = useMemo(() => Array.from(eff.message).length, [eff.message]);
  const seg = (list, val, onPick, label) => <div className="seg" role="group" aria-label={label}>{list.map(([k, l]) => <button key={k} aria-pressed={val === k} onClick={() => onPick(k)}>{l}</button>)}</div>;
  const min = Math.min(L.w, L.h);

  return (
    <Screen title={t('cardTitle')} onBack={onBack} backLabel={t('home')} sound>
      <div className="card-layout">
        <div className="card-stage" ref={stageRef}>
          <div className="card-wrap" style={{ width: size.w, height: size.h }} onPointerDown={ptr('down')} onPointerMove={ptr('move')} onPointerUp={ptr('up')} onPointerCancel={ptr('up')}>
            <canvas ref={canvasRef} style={{ width: size.w, height: size.h }} role="img" aria-label={t('cardTitle')} />
            {selSticker && <div className="sticker-ring" aria-hidden="true" style={{ left: selSticker.x * size.w, top: selSticker.y * size.h, width: stickerPx(min, selSticker.s) * (size.w / L.w) * 1.2, height: stickerPx(min, selSticker.s) * (size.w / L.w) * 1.2 }} />}
          </div>
          {busy && <div className="busy" aria-hidden="true"><div className="spinner" style={{ margin: 0 }} /></div>}
        </div>
        <div className="card-side">
          <div className="layout-row">{seg(Object.keys(LAYOUTS).map((k) => [k, t(LAYOUT_KEYS[k])]), s.layout, (k) => set({ layout: k }), 'Layout')}</div>
          <nav className="tab-bar" role="tablist">
            {TABS.map(([id, key, ic]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => { sfx('click'); setTab(tab === id ? null : id); }}><span aria-hidden="true">{ic}</span><small>{t(key)}</small></button>)}
          </nav>
          {tab && (
            <div className="sheet" role="tabpanel">
              {tab === 'text' && (<>
                <div className="row two">
                  <div className="field"><label htmlFor="to">{t('cTo')}</label><input id="to" className="input" dir="auto" value={s.to} onChange={(e) => set({ to: e.target.value })} placeholder={t('cName')} /></div>
                  <div className="field"><label htmlFor="from">{t('cFrom')}</label><input id="from" className="input" dir="auto" value={s.from} onChange={(e) => set({ from: e.target.value })} placeholder={t('cName')} /></div>
                </div>
                <div className="field"><label htmlFor="ttl">{t('cTitleField')}</label><input id="ttl" className="input" dir="auto" maxLength={60} value={eff.title} onChange={(e) => set({ title: e.target.value })} />
                  <label className="row" style={{ gap: '.4rem' }}><input type="checkbox" checked={s.heading} onChange={(e) => set({ heading: e.target.checked })} /> {t('cTitleShow')}</label></div>
                <div className="field"><label htmlFor="msg">{t('cMessage')}</label>
                  <textarea id="msg" className="input" dir="auto" value={eff.message} onChange={(e) => set({ message: e.target.value })} placeholder={t('cMessagePh')} />
                  <span className="note">{t('cChars', { n: chars })}{info?.shrunk ? t('cShrunk', { n: Math.round(info.fontSize) }) : ''}</span>
                  {info?.tooSmall && <span className="note warn">{t('cTooSmall')}</span>}</div>
              </>)}
              {tab === 'design' && (<>
                <div className="field"><span className="lbl">{t('cBackground', { n: ALL_BACKGROUNDS.length })}</span>
                  <div className="bg-grid">
                    <button className={`bg-item upload${s.bg === 'photo' ? ' on' : ''}`} aria-pressed={s.bg === 'photo'} onClick={() => (photoRef.current ? set({ bg: 'photo' }) : fileRef.current?.click())}>
                      <b>📷</b><span>{photoRef.current ? t('cYourPhoto') : t('cUpload')}</span>
                    </button>
                    {ALL_BACKGROUNDS.map((b) => (
                      <button key={b.id} className="bg-item" aria-pressed={s.bg === b.id} onClick={() => set({ bg: b.id })} aria-label={b.name}>
                        {thumbs[b.id] ? <img src={thumbs[b.id]} alt="" /> : null}<span>{b.kind === 'particle' ? '✨ ' : ''}{b.name}</span>
                      </button>
                    ))}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
                  <span className="note">{t('cParticleNote')}</span>
                </div>
                {s.bg === 'photo' && (<div className="field"><label htmlFor="dim">{t('cPhotoDim')}</label><input id="dim" type="range" min="0" max="0.7" step="0.05" value={s.dim} onChange={(e) => set({ dim: +e.target.value })} />
                  <div className="row"><button className="btn btn-sm" onClick={() => fileRef.current?.click()}>{t('cUpload')}</button><button className="btn btn-sm" onClick={() => { photoRef.current = null; set({ bg: 'village' }); }}>{t('cPhotoRemove')}</button></div></div>)}
              </>)}
              {tab === 'style' && (<>
                <div className="field"><span className="lbl">{t('cFont')}</span>
                  <div className="font-grid">{FONTS.map(([k, key]) => <button key={k} className={`font-opt f-${k}`} aria-pressed={s.font === k} onClick={() => set({ font: k })}><span>{lang === 'ar' ? 'عيد ميلاد' : 'Merry'}</span><small>{t(key)}</small></button>)}</div></div>
                <div className="field"><span className="lbl">{t('cAlign')}</span>{seg([['left', t('cLeft')], ['center', t('cCenter')], ['right', t('cRight')]], s.align, (k) => set({ align: k }), t('cAlign'))}</div>
                <div className="field"><span className="lbl">{t('cPos')}</span>{seg([['top', t('cTop')], ['center', t('cMiddle')], ['bottom', t('cBottom')]], s.pos, (k) => set({ pos: k }), t('cPos'))}</div>
                <div className="field"><label htmlFor="sz">{t('cSize', { n: Math.round(s.size * 100) })}</label><input id="sz" type="range" min="0.5" max="1.8" step="0.05" value={s.size} onChange={(e) => set({ size: +e.target.value })} /></div>
                <div className="field"><span className="lbl">{t('cTextColor')}</span><div className="swatches">{COLORS.map((c) => <button key={c} className="swatch" style={{ background: c }} aria-pressed={s.color === c} aria-label={c} onClick={() => set({ color: c })} />)}<input type="color" aria-label={t('cCustom')} value={s.color} onChange={(e) => set({ color: e.target.value })} /></div></div>
                <div className="field"><span className="lbl">{t('cAccent')}</span><div className="swatches">{ACCENTS.map((c) => <button key={c} className="swatch" style={{ background: c }} aria-pressed={s.accent === c} aria-label={c} onClick={() => set({ accent: c })} />)}<input type="color" aria-label={t('cCustom')} value={s.accent} onChange={(e) => set({ accent: e.target.value })} /></div></div>
                <label className="row" style={{ gap: '.4rem' }}><input type="checkbox" checked={s.panel} onChange={(e) => set({ panel: e.target.checked })} /> {t('cPanel')}</label>
              </>)}
              {tab === 'extras' && (<>
                <div className="field"><span className="lbl">{t('cFrames')}</span>{seg(FRAMES.map(([k, key]) => [k, t(key)]), s.frame, (k) => set({ frame: k }), t('cFrames'))}</div>
                <div className="field"><span className="lbl">{t('cOverlays')}</span>
                  <div className="row">
                    {[['snow', 'cSnow'], ['sparkle', 'cSparkle'], ['vignette', 'cVignette']].map(([k, key]) => <button key={k} className="chip-btn" aria-pressed={!!s[k]} onClick={() => set({ [k]: !s[k] })}>{t(key)}</button>)}
                  </div></div>
                <div className="field"><span className="lbl">{t('cStickers')}</span>
                  <div className="sticker-grid">{STICKERS.map((e) => <button key={e} onClick={() => addSticker(e)} aria-label={e}>{e}</button>)}</div>
                  {selSticker && (<><label htmlFor="ssz" className="note">{t('cStickerSize')}</label><input id="ssz" type="range" min="0.4" max="3" step="0.1" value={selSticker.s} onChange={(e) => setS((p) => ({ ...p, stickers: p.stickers.map((st, j) => (j === sel ? { ...st, s: +e.target.value } : st)) }))} /></>)}
                  <div className="row">{selSticker && <button className="btn btn-sm" onClick={delSel}>{t('cStickerDelete')}</button>}{s.stickers.length > 0 && <button className="btn btn-sm" onClick={() => { set({ stickers: [] }); setSel(-1); }}>{t('cStickerClear')}</button>}</div></div>
              </>)}
              {tab === 'export' && (<>
                <div className="row"><button className="btn btn-primary" onClick={openPreview}>{t('cPreviewBtn')}</button></div>
                <div className="row"><button className="btn" onClick={download}>{t('cDownload')}</button><button className="btn btn-green" onClick={share}>{t('cShare')}</button><button className="btn" onClick={copyText}>{t('cCopy')}</button></div>
                <div className="row"><button className="btn btn-sm" onClick={() => { if (window.confirm(t('cResetConfirm'))) { photoRef.current = null; setS({ ...DEFAULT }); setSel(-1); } }}>{t('cReset')}</button></div>
                <span className="note">{t('cExportInfo', { w: L.w, h: L.h })}</span>
              </>)}
            </div>
          )}
        </div>
      </div>
      {preview && (
        <div className="modal fixed" role="dialog" aria-modal="true" aria-label={t('cPreviewTitle')} onClick={(e) => e.target === e.currentTarget && closePreview()}>
          <div className="modal-card">
            <h3>{t('cPreviewTitle')}</h3>
            <img src={preview} alt={t('cPreviewTitle')} style={{ width: '100%', maxHeight: '58dvh', objectFit: 'contain', borderRadius: 12 }} />
            <div className="row" style={{ marginTop: '.8rem' }}><button className="btn btn-primary" onClick={download}>{t('cDownload')}</button><button className="btn btn-green" onClick={share}>{t('cShare')}</button><button className="btn" onClick={closePreview}>{t('close')}</button></div>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Screen>
  );
}
