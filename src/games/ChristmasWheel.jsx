import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES } from './wheelData';
import { AR } from './wheelDataAr';
import { EXTRA } from './wheelData2';
import { EXTRA_AR } from './wheelDataAr2';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { getItem, setItem } from '../lib/storage';
import { prefersReducedMotion } from '../lib/quality';

// 12 segments: each category appears twice, interleaved for variety.
const SEGS = [...CATEGORIES, ...CATEGORIES.slice().reverse()].map((c, i) => ({ ...c, key: `${c.id}-${i}` }));
const N = SEGS.length;
const ANG = 360 / N;

// Picks an item index not shown recently; once every item was seen the list restarts.
function fresh(id, n) {
  const key = `wheel.seen.${id}`; let seen = getItem(key, []); if (!Array.isArray(seen) || seen.length >= n) seen = [];
  const left = []; for (let i = 0; i < n; i++) if (!seen.includes(i)) left.push(i);
  const k = left[(Math.random() * left.length) | 0]; setItem(key, [...seen, k]); return k;
}

function polar(r, deg) { const a = ((deg - 90) * Math.PI) / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; }

export default function ChristmasWheel() {
  const { t, lang } = useT();
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [spins, setSpins] = useState(() => getItem('wheel.spins', 0));
  const rotRef = useRef(0);
  const timer = useRef(0);
  const [confetti, setConfetti] = useState([]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const slices = useMemo(() => SEGS.map((s, i) => {
    const a0 = i * ANG, a1 = (i + 1) * ANG;
    const [x0, y0] = polar(48, a0), [x1, y1] = polar(48, a1);
    const [tx, ty] = polar(34, a0 + ANG / 2);
    return { s, d: `M50 50 L${x0} ${y0} A48 48 0 0 1 ${x1} ${y1} Z`, tx, ty, mid: a0 + ANG / 2 };
  }), []);

  const spin = () => {
    if (spinning) return;
    const idx = (Math.random() * N) | 0;
    const jitter = (Math.random() - 0.5) * ANG * 0.7;
    // Pointer is at the top (0°). Segment centre must end up at 0°.
    const target = 360 - (idx * ANG + ANG / 2 + jitter);
    const base = Math.ceil(rotRef.current / 360) * 360;
    const reduced = prefersReducedMotion();
    const next = base + (reduced ? 360 : 360 * (5 + ((Math.random() * 3) | 0))) + target;
    rotRef.current = next;
    setResult(null); setSpinning(true); setRot(next);
    timer.current = setTimeout(() => {
      const seg = SEGS[idx];
      const en = [...seg.items, ...(EXTRA[seg.id] || [])];
      const ar = AR[seg.id] ? [...AR[seg.id].items, ...(EXTRA_AR[seg.id] || [])] : null;
      const use = lang === 'ar' && ar && ar.length === en.length ? ar : en;
      const loc = lang === 'ar' && AR[seg.id] ? AR[seg.id] : seg;
      setResult({ cat: { ...seg, name: loc.name }, text: use[fresh(seg.id, en.length)] });
      sfx('win');
      setSpinning(false);
      const n = spins + 1; setSpins(n); setItem('wheel.spins', n);
      if (!reduced) {
        setConfetti(Array.from({ length: 26 }, (_, k) => ({ k, left: Math.random() * 100, delay: Math.random() * 0.4, c: ['#ff6b7d', '#ffd166', '#4cd9a0', '#6ec1ff', '#fff'][k % 5] })));
        setTimeout(() => setConfetti([]), 2200);
      }
    }, reduced ? 700 : 5100);
  };

  return (
    <div className="wheel-wrap">
      <div className="wheel-box">
        <svg viewBox="0 0 100 100" className="wheel-pointer-svg" aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
          <polygon points="46,0.5 54,0.5 50,9" fill="#fff3c4" stroke="#8a6218" strokeWidth="0.8" />
        </svg>
        <svg viewBox="0 0 100 100" role="img" aria-label={t('gWheel')}>
          <circle cx="50" cy="50" r="49.5" fill="#fff3c4" />
          <g className="wheel-rot" style={{ transform: `rotate(${rot}deg)`, transitionDuration: prefersReducedMotion() ? '.6s' : undefined }}>
            {slices.map(({ s, d, tx, ty, mid }, i) => (
              <g key={s.key}>
                <path d={d} fill={i % 2 ? s.color : s.color} stroke="#fff3c4" strokeWidth="0.6" opacity={i < N / 2 ? 1 : 0.88} />
                <g transform={`translate(${tx} ${ty}) rotate(${mid})`}>
                  <text textAnchor="middle" dominantBaseline="central" fontSize="8">{s.icon}</text>
                </g>
              </g>
            ))}
          </g>
          <circle cx="50" cy="50" r="49.5" fill="none" stroke="#fff3c4" strokeWidth="1.4" />
          {Array.from({ length: N }, (_, i) => { const [x, y] = polar(49.5, i * ANG); return <circle key={i} cx={x} cy={y} r="1" fill="#ffd166" />; })}
        </svg>
        <button className="wheel-hub" onClick={spin} disabled={spinning} aria-label={t('spin')}>{spinning ? '…' : t('spin')}</button>
      </div>
      <div style={{ width: 'min(23rem,100%)' }} aria-live="polite">
        {result ? (
          <div className="result-card pop">
            <div className="confetti" aria-hidden="true">{confetti.map((c) => <i key={c.k} style={{ left: `${c.left}%`, background: c.c, animationDelay: `${c.delay}s` }} />)}</div>
            <div className="cat" aria-hidden="true">{result.cat.icon}</div>
            <h3>{result.cat.name}</h3>
            <p>{result.text}</p>
            <button className="btn btn-primary btn-sm" style={{ marginTop: '.8rem' }} onClick={spin}>{t('spinAgain')}</button>
          </div>
        ) : (
          <div className="center-note" style={{ padding: '.5rem' }}>
            <h3>{spinning ? t('wheelSpinning') : t('wheelGive')}</h3>
            <p>{t('wheelText')}</p>
            <p className="note" style={{ marginTop: '.4rem' }}>{spins ? t('spinsSoFar', { n: spins }) : ''}</p>
          </div>
        )}
      </div>
    </div>
  );
}
