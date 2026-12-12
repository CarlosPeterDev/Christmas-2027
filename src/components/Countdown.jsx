import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n';

// Counts down to 25 December 2027 (local time of the visitor).
const TARGET = new Date(2027, 11, 25, 0, 0, 0).getTime();

export default function Countdown() {
  const { t } = useT();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    let id = setInterval(tick, 1000);
    const vis = () => { clearInterval(id); if (!document.hidden) { tick(); id = setInterval(tick, 1000); } };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis); };
  }, []);
  const ms = Math.max(0, TARGET - now);
  const parts = [[Math.floor(ms / 86400000), 'days'], [Math.floor(ms / 3600000) % 24, 'hours'], [Math.floor(ms / 60000) % 60, 'minutes'], [Math.floor(ms / 1000) % 60, 'seconds']];
  return (
    <section className="countdown" aria-label={t('countdownTitle')}>
      <h2>{ms === 0 ? t('itsChristmas') : t('countdownTitle')}</h2>
      {ms > 0 && (
        <div className="cd-row" role="timer">
          {parts.map(([n, k]) => <div className="cd-box" key={k}><b>{String(n).padStart(2, '0')}</b><span>{t(k)}</span></div>)}
        </div>
      )}
    </section>
  );
}
