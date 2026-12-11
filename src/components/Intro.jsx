import { useEffect } from 'react';
import Snow from './Snow';
import { prefersReducedMotion } from '../lib/quality';

export default function Intro({ onDone }) {
  useEffect(() => {
    // Auto-continue after a few seconds; Skip and Enter are always available.
    const t = setTimeout(onDone, prefersReducedMotion() ? 2500 : 6000);
    const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onDone(); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [onDone]);
  return (
    <div className="intro" role="dialog" aria-label="Merry Christmas 2027 introduction">
      <Snow className="snow" />
      <div className="intro-glow" aria-hidden="true" />
      <button className="btn intro-skip" onClick={onDone}>Skip intro ›</button>
      <h1 className="intro-title">
        <span className="merry intro-in">Merry</span>
        <span className="xmas layered intro-in d2">Christmas</span>
        <span className="year intro-in d3">2027</span>
      </h1>
      <button className="btn btn-primary intro-enter intro-in d3" onClick={onDone}>Enter ✨</button>
    </div>
  );
}
