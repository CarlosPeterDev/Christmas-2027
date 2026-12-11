import { Suspense, lazy } from 'react';
import Screen from '../components/Screen';
import Loading from '../components/Loading';
import { getItem } from '../lib/storage';

const GAMES = [
  { id: 'catcher', icon: '🎁', title: "Santa's Gift Catcher", text: 'Slide the basket, catch gifts, dodge coal.', Comp: lazy(() => import('./GiftCatcher')), best: () => { const b = getItem('best.catcher'); return b != null ? `Best score: ${b}` : ''; } },
  { id: 'reaction', icon: '⚡', title: "Santa's Reaction Test", text: 'Wait for green, then tap as fast as you can.', Comp: lazy(() => import('./ReactionTest')), best: () => { const b = getItem('best.reaction'); return b != null ? `Best: ${b} ms` : ''; } },
  { id: 'mystery', icon: '🎀', title: "Guess What's Inside", text: 'Read the clues and unwrap the mystery gift.', Comp: lazy(() => import('./MysteryGift')), best: () => { const b = getItem('best.mystery'); return b != null ? `Best: ${b} pts` : ''; } },
  { id: 'wheel', icon: '🎡', title: 'Spin the Christmas Wheel', text: 'A harmless surprise, joke or little challenge.', Comp: lazy(() => import('./ChristmasWheel')), best: () => { const b = getItem('wheel.spins'); return b ? `${b} spins so far` : ''; } },
];

export default function GamesSection({ sub, go }) {
  const game = GAMES.find((g) => g.id === sub);
  if (game) {
    const G = game.Comp;
    return (
      <Screen title={game.title} onBack={() => go('games')} backLabel="Games">
        <Suspense fallback={<Loading />}><G /></Suspense>
      </Screen>
    );
  }
  return (
    <Screen title="Christmas Games" onBack={() => go('')} backLabel="Home" fullscreen={false} bodyClass="scroll">
      <div className="hub">
        {GAMES.map((g) => (
          <button key={g.id} className="game-card" onClick={() => go(`games/${g.id}`)}>
            <span className="ic" aria-hidden="true">{g.icon}</span>
            <h3>{g.title}</h3>
            <p>{g.text}</p>
            <span className="best">{g.best()}</span>
          </button>
        ))}
        <button className="game-card" onClick={() => go('studio')}>
          <span className="ic" aria-hidden="true">✨</span>
          <h3>Hand Particles Christmas Studio</h3>
          <p>Conjure glowing 3D Christmas shapes with your hands (camera optional).</p>
          <span className="best">Opens the Studio</span>
        </button>
      </div>
    </Screen>
  );
}
