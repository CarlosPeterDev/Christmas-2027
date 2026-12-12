import { useState } from 'react';
import { useT } from '../lib/i18n';
import { SITE_URL, shareText } from '../lib/share';

// "Challenge a friend" button: shares the score, the best score and the game link.
export default function ShareScore({ gameKey, score, best }) {
  const { t } = useT();
  const [msg, setMsg] = useState('');
  const go = async () => {
    const text = `${t('shareScoreText', { score, game: t(gameKey), best: best ?? score, url: SITE_URL })}\n— ${t('madeBy')}`;
    const r = await shareText(text, t('siteTitle'));
    if (r === 'copied') { setMsg(t('shareCopied')); setTimeout(() => setMsg(''), 2500); }
    else if (r === 'failed') { setMsg(t('shareFail')); setTimeout(() => setMsg(''), 2500); }
  };
  return <><button className="btn btn-green btn-sm" onClick={go}>{t('shareBtn')}</button>{msg && <span className="note" role="status"> {msg}</span>}</>;
}
