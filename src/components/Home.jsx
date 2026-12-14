import Snow from './Snow';
import Countdown from './Countdown';
import DailySurprise from './DailySurprise';
import { FullscreenButton, MusicButton, SoundButton, LangButton, InstallButton } from './Toolbar';
import { useT } from '../lib/i18n';
import { shareSite } from './SharePrompt';

export default function Home({ go, onSettings, density }) {
  const { t } = useT();
  const dests = [
    { id: 'games', cls: 'games', emoji: '🎮', title: t('homeGames'), text: t('homeGamesText') },
    { id: 'card', cls: 'cards', emoji: '💌', title: t('homeCard'), text: t('homeCardText') },
  ];
  const more = [
    { id: 'studio', cls: 'studio', emoji: '✨', title: t('homeStudio'), text: t('homeStudioText') },
    { id: 'games/shot', cls: 'shot', emoji: '🎯', title: t('gShot'), text: t('gShotText') },
    { id: 'prompts', cls: 'prompts', emoji: '🪄', title: t('homePrompts'), text: t('homePromptsText') },
  ];
  const tile = (d) => (
    <a key={d.id} className={`dest ${d.cls}`} href={`#/${d.id}`} onClick={(e) => { e.preventDefault(); go(d.id); }}>
      <span className="emoji" aria-hidden="true">{d.emoji}</span>
      <h2>{d.title}</h2>
      <p>{d.text}</p>
      <span className="go">{t('open')}</span>
    </a>
  );
  return (
    <main className="home">
      <Snow density={density} />
      <div className="top-tools">
        <LangButton /><InstallButton /><span className="grow" /><MusicButton /><SoundButton /><FullscreenButton />
      </div>
      <header className="home-head">
        <div className="lights" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <h1>{t('siteTitle')}</h1>
      </header>
      <nav className="dest-grid two" aria-label="Main sections">{dests.map(tile)}</nav>
      <h3 className="may-like">{t('youMayLike')}</h3>
      <nav className="dest-grid two" aria-label="You may like">{more.map(tile)}</nav>
      <a className="omni-ad" href="https://play.google.com/store/apps/details?id=com.omniconvert.carlospeter" target="_blank" rel="noopener noreferrer">
        <img src="/icons/omniconvert.png" alt="" width="72" height="72" loading="lazy" />
        <span className="omni-txt">
          <small>{t('adLabel')}</small>
          <strong>{t('omniTitle')}</strong>
          <span>{t('omniText')}</span>
        </span>
        <span className="omni-btn">{t('omniBtn')}</span>
      </a>
      <div className="home-extra">
        <Countdown />
        <DailySurprise go={go} />
      </div>
      <footer className="home-foot">
        <button className="btn btn-sm" onClick={onSettings}>{t('settingsLink')}</button>
        <span>{t('madeWith')}</span>
        <span>{t('madeBy')}</span>
        <button className="btn btn-sm btn-green" onClick={() => shareSite(t)}>{t('shareFriends')}</button>
        <a className="btn btn-sm gh-link" href="https://github.com/CarlosPeterDev/Christmas-2027" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg> {t('openSource')}</a>
      </footer>
    </main>
  );
}
