import { useEffect, useState } from 'react';
import Screen from './Screen';
import { useT } from '../lib/i18n';

// Some games only work well in one orientation. On phones/tablets (touch screens) the wrong orientation
// shows a "rotate your device" message; desktop windows are never blocked.
function wrong(need) {
  const m = (q) => window.matchMedia?.(q).matches;
  return !!m('(pointer: coarse)') && !!m(`(orientation: ${need === 'portrait' ? 'landscape' : 'portrait'})`);
}

export default function OrientationGate({ need, title, onBack, backLabel, children }) {
  const { t } = useT();
  const [bad, setBad] = useState(() => wrong(need));
  useEffect(() => {
    const check = () => setBad(wrong(need));
    window.addEventListener('resize', check); window.addEventListener('orientationchange', check);
    try { screen.orientation?.lock?.(need).catch(() => {}); } catch { /* not supported */ }
    return () => { window.removeEventListener('resize', check); window.removeEventListener('orientationchange', check); try { screen.orientation?.unlock?.(); } catch { /* ignore */ } };
  }, [need]);
  if (!bad) return children;
  return (
    <Screen title={title} onBack={onBack} backLabel={backLabel}>
      <div className="center-note rotate-note">
        <div className={`rotate-icon ${need}`} aria-hidden="true">📱</div>
        <h3>{need === 'landscape' ? t('rotateLandscape') : t('rotatePortrait')}</h3>
        <p>{need === 'landscape' ? t('rotateLandscapeText') : t('rotatePortraitText')}</p>
      </div>
    </Screen>
  );
}
