import { useEffect, useState } from 'react';
import { QUALITY_LEVELS, detectQuality } from '../lib/quality';
import { clearAll } from '../lib/storage';
import { offlineStatus } from '../lib/offline';

export default function Settings({ quality, onQuality, onClose }) {
  const [off, setOff] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { offlineStatus().then(setOff); }, []);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const clear = () => {
    if (!window.confirm('Clear all saved scores, preferences and card drafts on this device?')) return;
    const n = clearAll();
    onQuality('auto');
    setMsg(n ? 'Saved data cleared.' : 'Nothing was saved yet.');
  };
  return (
    <div className="modal fixed" role="dialog" aria-modal="true" aria-label="Settings" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <h3>Settings</h3>
        <div className="field">
          <label htmlFor="q">Graphics quality</label>
          <select id="q" className="input" value={quality} onChange={(e) => onQuality(e.target.value)}>
            {QUALITY_LEVELS.map((q) => <option key={q.id} value={q.id}>{q.label}{q.id === 'auto' ? ` (now: ${detectQuality()})` : ''}</option>)}
          </select>
          <p className="note">Applies to snow and the Hand Particles Studio. Lower is better for older phones.</p>
        </div>
        <div className="field">
          <span className="lbl">Offline status</span>
          {!off ? <p className="note">Checking…</p> : !off.supported ? (
            <p className="note">This browser can’t cache the site for offline use.</p>
          ) : (
            <ul>
              <li>{off.core ? '✅' : '⏳'} Home, 4 mini-games and card creator: {off.core ? 'saved for offline use' : 'not saved yet (finishes after the first full online load)'}</li>
              <li>{off.studio ? '✅' : '➖'} Hand Particles Studio: {off.studio ? 'saved for offline use' : 'camera-tracking files are saved the first time you use the camera while online'}</li>
            </ul>
          )}
        </div>
        <div className="field">
          <span className="lbl">Your data</span>
          <p className="note">Best scores, quality choice and your card draft are stored only in this browser. Nothing is uploaded; camera video never leaves your device.</p>
          <div className="row"><button className="btn btn-red btn-sm" onClick={clear}>Clear saved data</button>{msg && <span className="note" role="status">{msg}</span>}</div>
        </div>
        <button className="btn btn-primary" onClick={onClose}>Done</button>
      </div>
    </div>
  );
}
