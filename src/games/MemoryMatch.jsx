import ShareScore from '../components/ShareScore';
import { useEffect, useRef, useState } from 'react';
import { getItem, updateBest } from '../lib/storage';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';

const EMOJI = ['🎄', '🎅', '🦌', '⛄', '🎁', '🔔', '🍪', '🕯️', '⭐', '🧦', '🛷', '❄️'];
const LEVELS = { easy: 6, medium: 8, hard: 10 };

function deck(pairs) {
  const a = EMOJI.slice().sort(() => Math.random() - 0.5).slice(0, pairs);
  return [...a, ...a].map((e, i) => ({ id: i, e })).sort(() => Math.random() - 0.5);
}

export default function MemoryMatch() {
  const { t } = useT();
  const [level, setLevel] = useState(null);
  const [cards, setCards] = useState([]);
  const [open, setOpen] = useState([]); // indexes face up (unmatched)
  const [done, setDone] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [secs, setSecs] = useState(0);
  const [won, setWon] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const lock = useRef(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (level == null || won) return undefined;
    const id = setInterval(() => { if (!document.hidden) setSecs((s) => s + 1); }, 1000);
    return () => clearInterval(id);
  }, [level, won]);

  const begin = (lv) => { setLevel(lv); setCards(deck(LEVELS[lv])); setOpen([]); setDone(new Set()); setMoves(0); setSecs(0); setWon(false); setNewBest(false); lock.current = false; };

  const flip = (i) => {
    if (lock.current || open.includes(i) || done.has(i)) return;
    sfx('flip');
    const next = [...open, i]; setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1); lock.current = true;
    const [a, b] = next;
    if (cards[a].e === cards[b].e) {
      timer.current = setTimeout(() => {
        const d = new Set(done); d.add(a); d.add(b); setDone(d); setOpen([]); lock.current = false; sfx('match');
        if (d.size === cards.length) {
          const r = updateBest(`best.memory.${level}`, moves + 1, true); setNewBest(r.isNew); setWon(true); sfx('win');
        }
      }, 450);
    } else timer.current = setTimeout(() => { setOpen([]); lock.current = false; }, 800);
  };

  if (level == null) {
    return (
      <div className="mystery">
        <div className="center-note" style={{ margin: 0 }}>
          <h3>{t('gMemory')} 🃏</h3>
          <p>{t('memIntro')}</p>
          <div className="seg" role="group" style={{ marginTop: '1rem' }}>
            {Object.keys(LEVELS).map((k) => <button key={k} aria-pressed="false" onClick={() => begin(k)}>{t(k)} · {LEVELS[k]}</button>)}
          </div>
          <p className="note" style={{ marginTop: '.8rem' }}>{Object.keys(LEVELS).map((k) => { const b = getItem(`best.memory.${k}`); return b ? `${t(k)}: ${t('bestMoves', { n: b })}` : null; }).filter(Boolean).join(' · ')}</p>
        </div>
      </div>
    );
  }
  const cols = cards.length <= 12 ? 4 : cards.length <= 16 ? 4 : 5;
  const rows = Math.ceil(cards.length / cols);
  return (
    <div className="game">
      <div className="hud"><span>{t('memMoves')} <b>{moves}</b></span><span>{t('memTime')} <b>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</b></span><span>{t('memPairs')} <b>{done.size / 2}/{cards.length / 2}</b></span></div>
      <div className="stage mem-stage">
        <div className="mem-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
          {cards.map((c, i) => {
            const up = open.includes(i) || done.has(i);
            return (
              <button key={c.id} className={`mem-card${up ? ' up' : ''}${done.has(i) ? ' done' : ''}`} onClick={() => flip(i)} aria-label={up ? c.e : '?'}>
                <span className="mem-face back">🎄</span><span className="mem-face front">{c.e}</span>
              </button>
            );
          })}
        </div>
        {won && (
          <div className="overlay">
            <h3>{t('memWin')}</h3>
            <p>{t('memMoves')}: <b>{moves}</b> · {t('memTime')}: <b>{secs}s</b>{newBest ? ` — ${t('memNew')}` : ''}</p>
            <div className="controls"><button className="btn btn-primary" onClick={() => begin(level)}>{t('playAgain')}</button><button className="btn" onClick={() => setLevel(null)}>{t('changeDifficulty')}</button><ShareScore gameKey="gMemory" score={`${moves} ${t('memMoves')}`} best={`${getItem(`best.memory.${level}`, moves)} ${t('memMoves')}`} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
