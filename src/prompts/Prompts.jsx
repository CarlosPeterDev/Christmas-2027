import { useState } from 'react';
import Screen from '../components/Screen';
import { useT } from '../lib/i18n';
import { getItem, setItem } from '../lib/storage';
import { PROMPTS, buildPrompt } from './promptsData';

const RATIO_AR = { '3:2 landscape': 'عرضي 3:2', '1:1 square': 'مربع 1:1', '2:3 portrait': 'طولي 2:3' };

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back below */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
  } catch { return false; }
}

export default function Prompts({ onBack }) {
  const { t, lang } = useT();
  const [pl, setPl] = useState(lang === 'ar' ? 'ar' : 'en');
  const [facts, setFacts] = useState(() => getItem('prompts.facts', '') || '');
  const [factsOpen, setFactsOpen] = useState(false);
  const [open, setOpen] = useState(null);
  const [done, setDone] = useState(null);
  const [failed, setFailed] = useState(false);

  const onFacts = (v) => { setFacts(v); setItem('prompts.facts', v); };
  const copy = async (p) => {
    const ok = await copyText(buildPrompt(p, pl, facts));
    setFailed(!ok); setDone(ok ? p.id : null);
    if (!ok) setOpen(p.id);
    setTimeout(() => setDone((d) => (d === p.id ? null : d)), 2600);
  };

  return (
    <Screen title={t('prTitle')} onBack={onBack} bodyClass="scroll">
      <div className="pr-wrap">
        <p className="pr-lead">{t('prLead')}</p>
        <ol className="pr-steps">
          <li><b>1</b><span>{t('prStep1')}</span></li>
          <li><b>2</b><span>{t('prStep2')}</span></li>
          <li><b>3</b><span>{t('prStep3')}</span></li>
          <li><b>4</b><span>{t('prStep4')}</span></li>
        </ol>
        <div className="pr-controls">
          <div className="pr-seg" role="group" aria-label={t('prLang')}>
            <button type="button" className={pl === 'en' ? 'on' : ''} onClick={() => setPl('en')} aria-pressed={pl === 'en'}>English</button>
            <button type="button" className={pl === 'ar' ? 'on' : ''} onClick={() => setPl('ar')} aria-pressed={pl === 'ar'}>العربية</button>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setFactsOpen((v) => !v)} aria-expanded={factsOpen}>✍️ {t('prFactsBtn')}</button>
          <a className="btn btn-sm btn-green" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">{t('prOpenChat')} ↗</a>
        </div>
        {factsOpen && (
          <div className="pr-facts">
            <label htmlFor="pr-facts">{t('prFactsHint')}</label>
            <textarea id="pr-facts" rows={3} maxLength={600} value={facts} placeholder={t('prFactsPh')} onChange={(e) => onFacts(e.target.value)} />
            <small>{t('prFactsNote')}</small>
          </div>
        )}
        <div className="pr-grid">
          {PROMPTS.map((p) => {
            const d = p[pl];
            const isOpen = open === p.id;
            return (
              <article key={p.id} className="pr-card" style={{ '--a': p.accent[0], '--b': p.accent[1] }}>
                <div className="pr-head">
                  <span className="pr-emoji" aria-hidden="true">{p.emoji}</span>
                  <span className="pr-tag"><bdi>🖼 {t('prImage')} · {lang === 'ar' ? RATIO_AR[p.ratio] : p.ratio}</bdi></span>
                </div>
                <h3 dir={pl === 'ar' ? 'rtl' : 'ltr'}>{d.title}</h3>
                <p dir={pl === 'ar' ? 'rtl' : 'ltr'}>{d.desc}</p>
                <div className="pr-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => copy(p)}>{done === p.id ? `✓ ${t('prCopied')}` : `📋 ${t('prCopy')}`}</button>
                  <button type="button" className="btn btn-sm" onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen}>{isOpen ? t('prHide') : t('prPreview')}</button>
                </div>
                {isOpen && (
                  <pre className="pr-text" dir={pl === 'ar' ? 'rtl' : 'ltr'} tabIndex={0}>{buildPrompt(p, pl, facts)}</pre>
                )}
              </article>
            );
          })}
        </div>
        {failed && <p className="pr-warn" role="alert">{t('prFail')}</p>}
        <p className="pr-tip">💡 {t('prTip')}</p>
      </div>
      <div className={`pr-toast${done ? ' show' : ''}`} role="status" aria-live="polite">{done ? `✓ ${t('prCopiedToast')}` : ''}</div>
    </Screen>
  );
}
