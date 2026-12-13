import { useState } from 'react';
import { createPortal } from 'react-dom';
import Screen from '../components/Screen';
import OrientationGate from '../components/OrientationGate';
import { useT } from '../lib/i18n';

// "Sky Gift Shot": the hand-controlled shooter (SKYSHOT by Carlos) in its Christmas edition.
// The game itself is a self-contained page in /public/skyshot (hand tracking, calibration, shooting);
// the header (back, guide, music, fullscreen) is the same as every other game.
export default function SkyShot({ go }) {
  const { t } = useT();
  const [guide, setGuide] = useState(false);
  const back = () => go('games');
  const steps = ['shotG1', 'shotG2', 'shotG3', 'shotG4', 'shotG5'];
  return (
    <OrientationGate need="landscape" title={t('gShot')} onBack={back} backLabel={t('games')}>
      <Screen title={t('gShot')} onBack={back} backLabel={t('games')} extra={<button className="btn btn-sm" onClick={() => setGuide(true)}>{t('guide')}</button>}>
        <iframe
          title={t('gShot')}
          src={`${import.meta.env.BASE_URL}skyshot/index.html`}
          allow="camera; fullscreen; autoplay"
          allowFullScreen
          style={{ flex: 1, width: '100%', border: 0, background: '#070913' }}
        />
      </Screen>
      {guide && createPortal(
        <div className="modal fixed" role="dialog" aria-modal="true" aria-label={t('guideTitle')} onClick={(e) => e.target === e.currentTarget && setGuide(false)}>
          <div className="modal-card">
            <h3>🎯 {t('gShot')}</h3>
            <ul className="guide-list" style={{ paddingInlineStart: '1.1rem', display: 'grid', gap: '.4rem' }}>{steps.map((k) => <li key={k}>{t(k)}</li>)}</ul>
            <button className="btn btn-primary" onClick={() => setGuide(false)}>{t('gotIt')}</button>
          </div>
        </div>, document.body)}
    </OrientationGate>
  );
}
