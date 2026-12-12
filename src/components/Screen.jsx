import { useT } from '../lib/i18n';
import { FullscreenButton, MusicButton, SoundButton } from './Toolbar';

/** Shared page frame: Back button, title, sound + whole-site fullscreen. */
export default function Screen({ title, onBack, backLabel, fullscreen = true, sound = false, extra, children, bodyClass = '' }) {
  const { t, dir } = useT();
  return (
    <section className="screen" aria-label={title}>
      <header className="screen-bar">
        <button className="btn btn-sm" onClick={onBack}><span aria-hidden="true">{dir === 'rtl' ? '›' : '‹'}</span> {backLabel || t('back')}</button>
        <h2>{title}</h2>
        {extra}
        {sound && <SoundButton />}
        <MusicButton />
        {fullscreen && <FullscreenButton />}
      </header>
      <div className={`screen-body ${bodyClass}`}>{children}</div>
    </section>
  );
}
