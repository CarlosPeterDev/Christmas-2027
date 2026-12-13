import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '../lib/i18n';
import { SITE_URL, shareText } from '../lib/share';
import { getItem, setItem } from '../lib/storage';

/** Counts how many tools the visitor has closed and now and then asks them to share the site:
 *  after 3 closes, then 4 more, then 5, then 6 ... forever. */
export function useSharePrompt(route) {
  const [show, setShow] = useState(false);
  const prev = useRef(route);
  useEffect(() => {
    const before = prev.current; prev.current = route;
    const wasTool = /^(games\/[^/]+|card|studio)$/.test(before);
    if (!wasTool || route === before) return;
    const count = getItem('share.closes', 0) + 1; const gap = getItem('share.gap', 3);
    if (count >= gap) { setItem('share.closes', 0); setItem('share.gap', gap + 1); setShow(true); } else setItem('share.closes', count);
  }, [route]);
  return [show, () => setShow(false)];
}

export function shareSite(t) { return shareText(t('shareSiteText', { url: SITE_URL }), t('shareTitle')); }

export default function SharePrompt({ onClose }) {
  const { t } = useT();
  const go = async () => { await shareSite(t); onClose(); };
  return createPortal(
    <div className="modal fixed" role="dialog" aria-modal="true" aria-label={t('sharePromptTitle')} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem' }} aria-hidden="true">🎁</div>
        <h3>{t('sharePromptTitle')}</h3>
        <p>{t('sharePromptText')}</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn btn-green" onClick={go}>{t('shareFriends')}</button>
          <button className="btn" onClick={onClose}>{t('shareLater')}</button>
        </div>
      </div>
    </div>, document.body);
}
