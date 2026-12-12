import { useEffect, useState } from 'react';
import { QUALITY_LEVELS, detectQuality } from '../lib/quality';
import { clearAll } from '../lib/storage';
import { offlineStatus } from '../lib/offline';
import { useT } from '../lib/i18n';

export default function Settings({ quality, onQuality, onClose }) {
  const { t } = useT();
  const [off, setOff] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { offlineStatus().then(setOff); }, []);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const clear = () => {
    if (!window.confirm(t('clearConfirm'))) return;
    const n = clearAll();
    onQuality('auto');
    setMsg(n ? t('cleared') : t('nothingSaved'));
  };
  return (
    <div className="modal fixed" role="dialog" aria-modal="true" aria-label={t('settings')} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <h3>{t('settings')}</h3>
        <div className="field">
          <label htmlFor="q">{t('quality')}</label>
          <select id="q" className="input" value={quality} onChange={(e) => onQuality(e.target.value)}>
            {QUALITY_LEVELS.map((q) => <option key={q.id} value={q.id}>{t(q.id)}{q.id === 'auto' ? ` ${t('nowQ', { q: t(detectQuality()) })}` : ''}</option>)}
          </select>
          <p className="note">{t('qualityNote')}</p>
        </div>
        <div className="field">
          <span className="lbl">{t('offlineStatus')}</span>
          {!off ? <p className="note">{t('checking')}</p> : !off.supported ? (
            <p className="note">{t('noCache')}</p>
          ) : (
            <ul>
              <li>{off.core ? '✅' : '⏳'} {off.core ? t('offCore') : t('offCoreNo')}</li>
              <li>{off.studio ? '✅' : '➖'} {off.studio ? t('offStudio') : t('offStudioNo')}</li>
            </ul>
          )}
        </div>
        <div className="field">
          <span className="lbl">{t('yourData')}</span>
          <p className="note">{t('dataNote')}</p>
          <div className="row"><button className="btn btn-red btn-sm" onClick={clear}>{t('clearData')}</button>{msg && <span className="note" role="status">{msg}</span>}</div>
        </div>
        <button className="btn btn-primary" onClick={onClose}>{t('done')}</button>
      </div>
    </div>
  );
}
