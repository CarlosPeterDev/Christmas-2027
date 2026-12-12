import { createPortal } from 'react-dom';
import { useState } from 'react';
import { useT } from '../lib/i18n';
import { useDocFullscreen } from '../lib/docFullscreen';
import { useSfx } from '../lib/sound';
import { useSong } from '../lib/music';
import { useInstall } from '../lib/install';

export function FullscreenButton({ className = 'btn btn-sm btn-icon' }) {
  const { t } = useT();
  const fs = useDocFullscreen();
  const { standalone } = useInstall();
  const [hint, setHint] = useState(false);
  if (standalone) return null; // an installed app already runs full-screen
  const click = async () => {
    if (!fs.supported) { setHint(true); setTimeout(() => setHint(false), 3500); return; }
    await fs.toggle();
  };
  const label = fs.active ? t('exitFullscreen') : t('fullscreen');
  return (
    <>
      <button className={className} onClick={click} aria-pressed={fs.active} aria-label={label} title={label}>{fs.active ? '⤡' : '⛶'}</button>
      {hint && <div className="toast" role="status">{t('fsUnavailable')}</div>}
    </>
  );
}

export function SoundButton({ className = 'btn btn-sm btn-icon' }) {
  const { t } = useT();
  const [on, toggle] = useSfx();
  const label = on ? t('soundOn') : t('soundOff');
  return <button className={className} onClick={toggle} aria-pressed={on} aria-label={label} title={label}>{on ? '🔊' : '🔇'}</button>;
}

export function MusicButton({ className = 'btn btn-sm btn-icon' }) {
  const { t, lang } = useT();
  const m = useSong();
  const [open, setOpen] = useState(false);
  const label = m.on ? t('musicOn') : t('musicOff');
  return (
    <>
      <button className={className} onClick={() => setOpen(true)} aria-label={label} title={label}>{m.on ? '🎵' : '🎶'}</button>
      {open && createPortal(
        <div className="modal fixed" role="dialog" aria-modal="true" aria-label={t('musicTitle')} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal-card">
            <h3>🎶 {t('musicTitle')}</h3>
            <div className="song-list">
              {m.list.map((s, i) => (
                <button key={s.id} className={`song${m.index === i && m.on ? ' on' : ''}`} onClick={() => m.choose(i)}>
                  <span>{m.index === i && m.on ? '▶' : '♪'}</span> {s.name[lang] || s.name.en}
                </button>
              ))}
            </div>
            <div className="row">
              <button className="btn btn-primary" onClick={m.toggle}>{m.on ? t('musicStop') : t('musicPlay')}</button>
              {m.on && <button className="btn" onClick={m.next}>{t('musicNext')}</button>}
              <button className="btn" onClick={() => setOpen(false)}>{t('close')}</button>
            </div>
          </div>
        </div>
        , document.body)}
    </>
  );
}

export function LangButton({ className = 'btn btn-sm' }) {
  const { t, toggle } = useT();
  return <button className={className} onClick={toggle} lang={t('langSwitch') === 'English' ? 'en' : 'ar'}>🌐 {t('langSwitch')}</button>;
}

export function InstallButton({ className = 'btn btn-sm' }) {
  const { t } = useT();
  const inst = useInstall();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  if (inst.standalone) return null;
  const click = async () => {
    if (inst.canPrompt) { const r = await inst.prompt(); if (r === 'accepted') setMsg(t('installDone')); return; }
    setOpen(true);
  };
  return (
    <>
      <button className={className} onClick={click}>📲 {t('install')}</button>
      {msg && <div className="toast" role="status">{msg}</div>}
      {open && createPortal(
        <div className="modal fixed" role="dialog" aria-modal="true" aria-label={t('installTitle')} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal-card">
            <h3>{t('installTitle')}</h3>
            <p>{inst.ios ? t('installIos') : t('installAndroid')}</p>
            <button className="btn btn-primary" onClick={() => setOpen(false)}>{t('close')}</button>
          </div>
        </div>
        , document.body)}
    </>
  );
}
