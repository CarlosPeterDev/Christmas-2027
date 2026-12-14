import { Suspense, lazy, useCallback, useState } from 'react';
import Intro from './components/Intro';
import Home from './components/Home';
import Settings from './components/Settings';
import ErrorBoundary from './components/ErrorBoundary';
import Loading from './components/Loading';
import { useHashRoute } from './lib/useHashRoute';
import SharePrompt, { useSharePrompt } from './components/SharePrompt';
import { LangProvider } from './lib/i18n';
import { loadQualityPref, resolveQuality, saveQualityPref } from './lib/quality';

// Every section is its own chunk; Three.js and MediaPipe only load inside the Studio chunk.
const GamesSection = lazy(() => import('./games/GamesSection'));
const CardCreator = lazy(() => import('./cards/CardCreator'));
const Prompts = lazy(() => import('./prompts/Prompts'));
const Studio = lazy(() => import('./studio/Studio'));

function Inner() {
  const [route, go] = useHashRoute();
  const [showIntro, setShowIntro] = useState(true);
  const [settings, setSettings] = useState(false);
  const [promptOpen, closePrompt] = useSharePrompt(route);
  const [qualityPref, setQualityPref] = useState(loadQualityPref);

  const finishIntro = useCallback(() => {
    setShowIntro(false);
  }, []);
  const changeQuality = useCallback((q) => { setQualityPref(q); saveQualityPref(q); }, []);
  const quality = resolveQuality(qualityPref);
  const home = useCallback(() => go(''), [go]);

  const [section, ...rest] = route.split('/');
  let page;
  if (section === 'games') page = <GamesSection sub={rest[0]} go={go} />;
  else if (section === 'card') page = <CardCreator onBack={home} quality={quality} />;
  else if (section === 'prompts') page = <Prompts onBack={home} />;
  else if (section === 'studio') page = <Studio onBack={home} quality={qualityPref} onQuality={changeQuality} />;
  else page = <Home go={go} onSettings={() => setSettings(true)} density={quality === 'veryLow' ? 0.4 : quality === 'low' ? 0.7 : 1} />;

  return (
    <>
      {showIntro && <Intro onDone={finishIntro} />}
      <ErrorBoundary key={route} onBack={home}>
        <Suspense fallback={<Loading />}>{page}</Suspense>
      </ErrorBoundary>
      {promptOpen && !showIntro && <SharePrompt onClose={closePrompt} />}
      {settings && <Settings quality={qualityPref} onQuality={changeQuality} onClose={() => setSettings(false)} />}
    </>
  );
}

export default function App() {
  return <LangProvider><Inner /></LangProvider>;
}
