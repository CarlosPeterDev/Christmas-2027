import { useRef } from 'react';
import { useFullscreen } from '../lib/fullscreen';

/** Shared page frame for every section: Back button, title, fullscreen control. */
export default function Screen({ title, onBack, backLabel = 'Back', fullscreen = true, extra, children, bodyClass = '' }) {
  const ref = useRef(null);
  const fs = useFullscreen(ref);
  return (
    <section ref={ref} className={`screen${fs.active ? ' pseudo-fs' : ''}`} aria-label={title}>
      <header className="screen-bar">
        <button className="btn btn-sm" onClick={onBack} aria-label={`${backLabel}`}>‹ {backLabel}</button>
        <h2>{title}</h2>
        {extra}
        {fullscreen && (
          <button className="btn btn-sm btn-icon" onClick={fs.toggle} aria-pressed={fs.active}
            aria-label={fs.active ? 'Exit fullscreen' : 'Enter fullscreen'} title={fs.active ? 'Exit fullscreen' : 'Fullscreen'}>
            {fs.active ? '⤡' : '⛶'}
          </button>
        )}
      </header>
      <div className={`screen-body ${bodyClass}`}>{children}</div>
    </section>
  );
}
