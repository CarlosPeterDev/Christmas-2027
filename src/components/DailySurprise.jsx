import { useState } from 'react';
import { useT } from '../lib/i18n';
import { todaysSurprise } from '../lib/daily';
import { getItem, setItem } from '../lib/storage';

export default function DailySurprise({ go }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = todaysSurprise()[lang];
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ } };
  const toCard = () => { const d = getItem('card.draft', {}); setItem('card.draft', { ...d, message: text }); setOpen(false); go('card'); };
  return (
    <>
      <button className="btn btn-primary" onClick={() => setOpen(true)}>{t('dailyBtn')}</button>
      {open && (
        <div className="modal fixed" role="dialog" aria-modal="true" aria-label={t('dailyTitle')} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal-card">
            <h3>{t('dailyTitle')}</h3>
            <p style={{ color: 'var(--snow)', fontSize: '1.1rem' }}>{text}</p>
            <div className="row">
              <button className="btn btn-green" onClick={toCard}>💌 {t('makeCard')}</button>
              <button className="btn" onClick={copy}>{copied ? t('copied') : `📋 ${t('copy')}`}</button>
              <button className="btn" onClick={() => setOpen(false)}>{t('close')}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
