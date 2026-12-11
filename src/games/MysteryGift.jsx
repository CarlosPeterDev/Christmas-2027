import { useMemo, useState } from 'react';
import { BANK, ROUNDS } from './mysteryBank';
import { getItem, updateBest } from '../lib/storage';

const LEVELS = [['Easy', 1], ['Medium', 2], ['Hard', 3]];

function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

function buildRound(level) {
  // Prefer gifts at the chosen level, top up from neighbouring levels so there are always enough.
  const pool = [...shuffle(BANK.filter((b) => b.level === level)), ...shuffle(BANK.filter((b) => b.level !== level))];
  return pool.slice(0, ROUNDS).map((q) => {
    const wrong = shuffle(BANK.filter((b) => b.answer !== q.answer)).slice(0, 3).map((b) => b.answer);
    return { ...q, options: shuffle([q.answer, ...wrong]) };
  });
}

export default function MysteryGift() {
  const [level, setLevel] = useState(null);
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [clues, setClues] = useState(1);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState(() => getItem('best.mystery', null));
  const [newBest, setNewBest] = useState(false);
  const [shake, setShake] = useState(false);

  const q = qs[i];
  const open = picked != null;
  const maxPts = useMemo(() => 4 - clues, [clues]); // 3, 2 or 1 points

  const startGame = (lv) => { setLevel(lv); setQs(buildRound(lv)); setI(0); setClues(1); setPicked(null); setScore(0); setDone(false); setNewBest(false); };
  const choose = (opt) => {
    if (open) return;
    setPicked(opt);
    if (opt === q.answer) setScore((s) => s + maxPts);
    else { setShake(true); setTimeout(() => setShake(false), 500); }
  };
  const next = () => {
    if (i + 1 >= qs.length) {
      const total = score;
      const r = updateBest('best.mystery', total);
      setBest(r.best); setNewBest(r.isNew); setDone(true);
    } else { setI(i + 1); setClues(1); setPicked(null); }
  };

  if (level == null) {
    return (
      <div className="mystery">
        <div className="center-note" style={{ margin: 0 }}>
          <h3>Guess What’s Inside 🎁</h3>
          <p>Read the clues, then pick what’s in the wrapped gift. Fewer clues = more points. {ROUNDS} gifts per game.</p>
          <p className="note" style={{ margin: '.6rem 0' }}>Best total: {best ?? '—'}{best != null ? ' pts' : ''} (max {ROUNDS * 3})</p>
          <div className="seg" role="group" aria-label="Choose difficulty">
            {LEVELS.map(([n, v]) => <button key={v} aria-pressed="false" onClick={() => startGame(v)}>{n}</button>)}
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mystery">
        <div className="center-note" style={{ margin: 0 }}>
          <h3>{score >= ROUNDS * 2 ? 'Wonderful guessing! 🌟' : 'All unwrapped! 🎄'}</h3>
          <p>You scored <b>{score}</b> / {ROUNDS * 3}{newBest ? ' — a new best! 🎉' : ''}</p>
          <div className="controls" style={{ marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={() => startGame(level)}>Play again</button>
            <button className="btn" onClick={() => setLevel(null)}>Change difficulty</button>
          </div>
        </div>
      </div>
    );
  }

  const right = picked === q.answer;
  return (
    <div className="mystery">
      <div className="hud" style={{ width: 'min(34rem,100%)' }}>
        <span>Gift <b>{i + 1}</b>/{qs.length}</span>
        <span>Points <b>{score}</b></span>
        <span>{LEVELS.find((l) => l[1] === level)[0]}</span>
      </div>
      <div className={`gift-box${open ? ' open' : ''}${shake ? ' shake' : ''}`} aria-hidden="true">
        <div className="prize">{q.emoji}</div>
        <div className="base" />
        <div className="lid" />
        <div className="bow">🎀</div>
      </div>
      <ol className="clues" aria-label="Clues">
        {q.clues.slice(0, clues).map((c, k) => <li key={k}><b>Clue {k + 1}:</b>{c}</li>)}
      </ol>
      {!open && clues < q.clues.length && <button className="btn btn-sm" onClick={() => setClues(clues + 1)}>💡 Another clue (−1 pt)</button>}
      <div className="options" role="group" aria-label="Possible answers">
        {q.options.map((o) => (
          <button key={o} className={`opt${open && o === q.answer ? ' right' : ''}${open && o === picked && o !== q.answer ? ' wrong' : ''}`} disabled={open} onClick={() => choose(o)}>{o}</button>
        ))}
      </div>
      {open && (
        <div role="status" className="controls" style={{ flexDirection: 'column', alignItems: 'center' }}>
          <p>{right ? `🎉 Yes! It’s a ${q.answer.toLowerCase()}! +${maxPts} pt${maxPts > 1 ? 's' : ''}` : `Not quite — it was ${q.emoji} ${q.answer.toLowerCase()}.`}</p>
          <button className="btn btn-primary" onClick={next}>{i + 1 >= qs.length ? 'See score' : 'Next gift ›'}</button>
        </div>
      )}
    </div>
  );
}
