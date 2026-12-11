import Snow from './Snow';

export default function Home({ go, onSettings, density }) {
  const dests = [
    { id: 'games', cls: 'games', emoji: '🎮', title: 'Play Christmas Games', text: 'Five festive mini-games: catch gifts, test your reflexes, guess presents, spin the wheel and more.' },
    { id: 'card', cls: 'cards', emoji: '💌', title: 'Create a Gift Card', text: 'Write a greeting in English or Arabic, pick a design and download or share it as an image.' },
    { id: 'studio', cls: 'studio', emoji: '✨', title: 'Hand Particles Studio', text: 'Shape glowing 3D Christmas particles with your hands — or just touch and mouse.' },
  ];
  return (
    <main className="home">
      <Snow density={density} />
      <header className="home-head">
        <div className="lights" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <h1>Merry Christmas 2027</h1>
        <p>A tiny interactive Christmas world. No sign-up, no tracking — it all runs in your browser.</p>
      </header>
      <nav className="dest-grid" aria-label="Main sections">
        {dests.map((d) => (
          <a key={d.id} className={`dest ${d.cls}`} href={`#/${d.id}`} onClick={(e) => { e.preventDefault(); go(d.id); }}>
            <span className="emoji" aria-hidden="true">{d.emoji}</span>
            <h2>{d.title}</h2>
            <p>{d.text}</p>
            <span className="go">Open →</span>
          </a>
        ))}
      </nav>
      <footer className="home-foot">
        <button className="btn btn-sm" onClick={onSettings}>⚙️ Settings &amp; saved data</button>
        <span>Made with ❄️ for Christmas 2027</span>
      </footer>
    </main>
  );
}
