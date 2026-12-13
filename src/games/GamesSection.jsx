import { Suspense, lazy } from 'react';
import Screen from '../components/Screen';
import Loading from '../components/Loading';
import { getItem } from '../lib/storage';
import { useT } from '../lib/i18n';
import OrientationGate from '../components/OrientationGate';

const GAMES = [
  { id: 'catcher', need: 'portrait', icon: '🎁', title: 'gCatcher', text: 'gCatcherText', Comp: lazy(() => import('./GiftCatcher')), best: (t) => { const b = getItem('best.catcher'); return b != null ? t('bestScore', { n: b }) : ''; } },
  { id: 'sleigh', need: 'portrait', icon: '🛷', title: 'gSleigh', text: 'gSleighText', Comp: lazy(() => import('./SleighFlight')), best: (t) => { const b = getItem('best.sleigh'); return b != null ? t('bestGifts', { n: b }) : ''; } },
  { id: 'run', icon: '🏃', title: 'gRun', text: 'gRunText', Comp: lazy(() => import('./SleighRun')), best: (t) => { const b = getItem('best.run'); return b != null ? t('bestScore', { n: b }) : ''; } },
  { id: 'shot', own: true, icon: '🎯', title: 'gShot', text: 'gShotText', Comp: lazy(() => import('./SkyShot')), best: (t) => { const b = getItem('best.shot'); return b != null ? t('bestScore', { n: b }) : ''; } },
  { id: 'reaction', icon: '⚡', title: 'gReaction', text: 'gReactionText', Comp: lazy(() => import('./ReactionTest')), best: (t) => { const b = getItem('best.reaction'); return b != null ? t('bestMs', { n: b }) : ''; } },
  { id: 'mystery', icon: '🎀', title: 'gMystery', text: 'gMysteryText', Comp: lazy(() => import('./MysteryGift')), best: (t) => { const b = getItem('best.mystery'); return b != null ? t('bestPts', { n: b }) : ''; } },
  { id: 'wheel', icon: '🎡', title: 'gWheel', text: 'gWheelText', Comp: lazy(() => import('./ChristmasWheel')), best: (t) => { const b = getItem('wheel.spins'); return b ? t('spinsSoFar', { n: b }) : ''; } },
  { id: 'memory', icon: '🃏', title: 'gMemory', text: 'gMemoryText', Comp: lazy(() => import('./MemoryMatch')), best: () => '' },
  { id: 'snowman', icon: '⛄', title: 'gSnowman', text: 'gSnowmanText', Comp: lazy(() => import('./Snowman')), best: () => '' },
];

export default function GamesSection({ sub, go }) {
  const { t } = useT();
  const game = GAMES.find((g) => g.id === sub);
  if (game) {
    const G = game.Comp;
    if (game.own) return <Suspense fallback={<Loading />}><G go={go} /></Suspense>;
    const inner = (
      <Screen title={t(game.title)} onBack={() => go('games')} backLabel={t('games')} sound>
        <Suspense fallback={<Loading />}><G /></Suspense>
      </Screen>
    );
    return game.need
      ? <OrientationGate need={game.need} title={t(game.title)} onBack={() => go('games')} backLabel={t('games')}>{inner}</OrientationGate>
      : inner;
  }
  return (
    <Screen title={t('gamesTitle')} onBack={() => go('')} backLabel={t('home')} sound bodyClass="scroll">
      <div className="hub">
        {GAMES.map((g) => (
          <button key={g.id} className="game-card" onClick={() => go(`games/${g.id}`)}>
            <span className="ic" aria-hidden="true">{g.icon}</span>
            <h3>{t(g.title)}</h3>
            <p>{t(g.text)}</p>
            <span className="best">{g.best(t)}</span>
          </button>
        ))}
        <button className="game-card" onClick={() => go('studio')}>
          <span className="ic" aria-hidden="true">✨</span>
          <h3>{t('gStudio')}</h3>
          <p>{t('gStudioText')}</p>
          <span className="best">{t('opensStudio')}</span>
        </button>
      </div>
    </Screen>
  );
}
