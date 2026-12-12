import Snow from './Snow';
import Countdown from './Countdown';
import DailySurprise from './DailySurprise';
import { FullscreenButton, MusicButton, SoundButton, LangButton, InstallButton } from './Toolbar';
import { useT } from '../lib/i18n';

export default function Home({ go, onSettings, density }) {
  const { t } = useT();
  const dests = [
    { id: 'games', cls: 'games', emoji: '🎮', title: t('homeGames'), text: t('homeGamesText') },
    { id: 'card', cls: 'cards', emoji: '💌', title: t('homeCard'), text: t('homeCardText') },
    { id: 'studio', cls: 'studio', emoji: '✨', title: t('homeStudio'), text: t('homeStudioText') },
  ];
  return (
    <main className="home">
      <Snow density={density} />
      <div className="top-tools">
        <LangButton /><InstallButton /><span className="grow" /><MusicButton /><SoundButton /><FullscreenButton />
      </div>
      <header className="home-head">
        <div className="lights" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <h1>{t('siteTitle')}</h1>
        <p>{t('tagline')}</p>
      </header>
      <nav className="dest-grid" aria-label="Main sections">
        {dests.map((d) => (
          <a key={d.id} className={`dest ${d.cls}`} href={`#/${d.id}`} onClick={(e) => { e.preventDefault(); go(d.id); }}>
            <span className="emoji" aria-hidden="true">{d.emoji}</span>
            <h2>{d.title}</h2>
            <p>{d.text}</p>
            <span className="go">{t('open')}</span>
          </a>
        ))}
      </nav>
      <div className="home-extra">
        <Countdown />
        <DailySurprise go={go} />
      </div>
      <footer className="home-foot">
        <button className="btn btn-sm" onClick={onSettings}>{t('settingsLink')}</button>
        <span>{t('madeWith')}</span>
        <span>{t('madeBy')}</span>
      </footer>
    </main>
  );
}
