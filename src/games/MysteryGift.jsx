import ShareScore from '../components/ShareScore';
import { useMemo, useState } from 'react';
import { BANK as BANK1, ROUNDS } from './mysteryBank';
import { AR as AR1 } from './mysteryBankAr';
import { BANK2, AR2 } from './mysteryBank2';
import { getItem, setItem, updateBest } from '../lib/storage';
import { useT } from '../lib/i18n';
import { sfx } from '../lib/sound';

const BANK = [...BANK1, ...BANK2];
const AR = { ...AR1, ...AR2 };
const LEVELS = [['easy', 1], ['medium', 2], ['hard', 3]];

function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

function buildRound(level) {
  // Gifts you have not seen yet come first, so repeats are rare; the memory resets once nearly all were seen.
  let seen = getItem('mystery.seen', []); if (!Array.isArray(seen) || seen.length > BANK.length - 40) seen = [];
  const fresh = (b) => !seen.includes(b.answer);
  const pool = [...shuffle(BANK.filter((b) => b.level === level && fresh(b))), ...shuffle(BANK.filter((b) => b.level !== level && fresh(b))), ...shuffle(BANK.filter((b) => !fresh(b)))];
  const chosen = pool.slice(0, ROUNDS);
  setItem('mystery.seen', [...seen, ...chosen.map((c) => c.answer)]);
  return chosen.map((q) => {
    const wrong = shuffle(BANK.filter((b) => b.answer !== q.answer)).slice(0, 3).map((b) => b.answer);
    return { ...q, options: shuffle([q.answer, ...wrong]) };
  });
}

export default function MysteryGift() {
  const { t, lang } = useT();
  // Localised view of a gift (answer and clues) from the bank.
  const loc = (g) => (lang === 'ar' && AR[g.answer] ? { answer: AR[g.answer].answer, clues: AR[g.answer].clues } : { answer: g.answer, clues: g.clues });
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
    if (opt === q.answer) { setScore((s) => s + maxPts); sfx('right'); }
    else { sfx('wrong'); setShake(true); setTimeout(() => setShake(false), 500); }
  };
  const next = () => {
    if (i + 1 >= qs.length) {
      const total = score;
      const r = updateBest('best.mystery', total);
      sfx('win'); setBest(r.best); setNewBest(r.isNew); setDone(true);
    } else { setI(i + 1); setClues(1); setPicked(null); }
  };

  if (level == null) {
    return (
      <div className="mystery">
        <div className="center-note" style={{ margin: 0 }}>
          <h3>{t('mTitle')}</h3>
          <p>{t('mIntro', { n: ROUNDS })}</p>
          <p className="note" style={{ margin: '.6rem 0' }}>{t('mBestTotal', { v: best ?? '—', m: ROUNDS * 3 })}</p>
          <div className="seg" role="group" aria-label="Choose difficulty">
            {LEVELS.map(([n, v]) => <button key={v} aria-pressed="false" onClick={() => startGame(v)}>{t(n)}</button>)}
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mystery">
        <div className="center-note" style={{ margin: 0 }}>
          <h3>{score >= ROUNDS * 2 ? t('wonderful') : t('allUnwrapped')}</h3>
          <p>{t('youScoredOf', { n: score, m: ROUNDS * 3 })}{newBest ? t('newBest') : ''}</p>
          <div className="controls" style={{ marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={() => startGame(level)}>{t('playAgain')}</button>
            <button className="btn" onClick={() => setLevel(null)}>{t('changeDifficulty')}</button>
            <ShareScore gameKey="gMystery" score={`${score}/${ROUNDS * 3}`} best={best} />
          </div>
        </div>
      </div>
    );
  }

  const right = picked === q.answer;
  return (
    <div className="mystery">
      <div className="hud" style={{ width: 'min(34rem,100%)' }}>
        <span>{t('gift')} <b>{i + 1}</b>/{qs.length}</span>
        <span>{t('points')} <b>{score}</b></span>
        <span>{t(LEVELS.find((l) => l[1] === level)[0])}</span>
      </div>
      <div className={`gift-box${open ? ' open' : ''}${shake ? ' shake' : ''}`} aria-hidden="true">
        <div className="prize">{q.emoji}</div>
        <div className="base" />
        <div className="lid" />
        <div className="bow">🎀</div>
      </div>
      <ol className="clues" aria-label="Clues">
        {loc(q).clues.slice(0, clues).map((c, k) => <li key={k}><b>{t('clue', { n: k + 1 })}</b>{c}</li>)}
      </ol>
      {!open && clues < q.clues.length && <button className="btn btn-sm" onClick={() => setClues(clues + 1)}>{t('anotherClue')}</button>}
      <div className="options" role="group" aria-label="Possible answers">
        {q.options.map((o) => (
          <button key={o} className={`opt${open && o === q.answer ? ' right' : ''}${open && o === picked && o !== q.answer ? ' wrong' : ''}`} disabled={open} onClick={() => choose(o)}>{loc(BANK.find((b) => b.answer === o)).answer}</button>
        ))}
      </div>
      {open && (
        <div role="status" className="controls" style={{ flexDirection: 'column', alignItems: 'center' }}>
          <p>{right ? t('mYes', { a: loc(q).answer, p: maxPts }) : t('mNo', { a: `${q.emoji} ${loc(q).answer}` })}</p>
          <button className="btn btn-primary" onClick={next}>{i + 1 >= qs.length ? t('seeScore') : t('nextGift')}</button>
        </div>
      )}
    </div>
  );
}
