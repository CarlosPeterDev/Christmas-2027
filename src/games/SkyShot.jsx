import { useT } from '../lib/i18n';

// "Sky Gift Shot": the hand-controlled shooter (SKYSHOT by Carlos) in its Christmas edition.
// It is a self-contained page in /public/skyshot (own landscape gate, hand tracking, fullscreen).
export default function SkyShot() {
  const { t } = useT();
  return (
    <iframe
      title={t('gShot')}
      src={`${import.meta.env.BASE_URL}skyshot/index.html`}
      allow="camera; fullscreen; autoplay"
      allowFullScreen
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0, zIndex: 400, background: '#070913' }}
    />
  );
}
