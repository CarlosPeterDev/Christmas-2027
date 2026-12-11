import { useCallback, useEffect, useRef, useState } from 'react';
import { getItem, setItem, updateBest } from '../lib/storage';

export default function ReactionTest() {
  const [state, setState] = useState('idle'); // idle | waiting | go | early | result
  const [last, setLast] = useState(null);
  const [best, setBest] = useState(() => getItem('best.reaction', null));
  const [history, setHistory] = useState(() => getItem('reaction.history', []));
  const [isBest, setIsBest] = useState(false);
  const timer = useRef(0);
  const goAt = useRef(0);
  const stateRef = useRef('idle');
  stateRef.current = state;

  useEffect(() => () => clearTimeout(timer.current), []);

  const begin = useCallback(() => {
    clearTimeout(timer.current);
    setState('waiting'); setIsBest(false);
    timer.current = setTimeout(() => { goAt.current = performance.now(); setState('go'); }, 1500 + Math.random() * 3500);
  }, []);

  const press = useCallback((ts) => {
    const s = stateRef.current;
    if (s === 'idle' || s === 'result' || s === 'early') return begin();
    if (s === 'waiting') { clearTimeout(timer.current); setState('early'); return undefined; }
    if (s === 'go') {
      const ms = Math.max(1, Math.round((ts ?? performance.now()) - goAt.current));
      setLast(ms);
      const r = updateBest('best.reaction', ms, true);
      setBest(r.best); setIsBest(r.isNew);
      setHistory((h) => { const n = [ms, ...h].slice(0, 5); setItem('reaction.history', n); return n; });
      setState('result');
    }
    return undefined;
  }, [begin]);

  useEffect(() => {
    const kd = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [press]);

  const avg = history.length ? Math.round(history.reduce((a, b) => a + b, 0) / history.length) : null;
  const text = {
    idle: ['Ready, Santa?', 'Tap (or press Space) to start. When the screen turns green, tap as fast as you can!'],
    waiting: ['Wait for green…', "Don't tap yet!"],
    go: ['GO! 🎄', 'Tap now!'],
    early: ['Too soon! 🙈', 'You tapped before green. Tap to try again.'],
    result: [`${last} ms`, isBest ? 'New personal best! 🎉 Tap to go again.' : 'Tap to try again.'],
  }[state];

  return (
    <div className="game">
      <button className={`react-pad ${state}`} onPointerDown={(e) => { e.preventDefault(); press(e.timeStamp < 1e12 ? e.timeStamp : performance.now()); }} aria-live="polite" onClick={(e) => { if (e.detail === 0) press(); }}>
        <span className="big">{text[0]}</span>
        <span className="sub">{text[1]}</span>
        <span className="chips">
          <span className="chip">Best: {best != null ? `${best} ms` : '—'}</span>
          <span className="chip">Avg (last {history.length || 0}): {avg != null ? `${avg} ms` : '—'}</span>
        </span>
      </button>
    </div>
  );
}
