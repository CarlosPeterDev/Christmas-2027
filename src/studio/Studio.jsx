import { useCallback, useEffect, useRef, useState } from 'react';
import Screen from '../components/Screen';
import ParticleCanvas from './ParticleCanvas';
import { HandTrackerService } from './engine/handTracker';
import { HolidayAudioEngine } from './engine/audioEngine';
import { SHAPE_CATALOG } from './engine/shapes';
import { QUALITY_LEVELS, resolveQuality } from '../lib/quality';

const EMPTY_HAND = {
  handCount: 0, fingersUp: 0, offsetX: 0, offsetY: 0, indexTipX: 0, indexTipY: 0, tipNX: 0.5, tipNY: 0.5,
  gestureKey: 'none', depthZ: 0, roll: 0, pinchFactor: 1, twoHandScale: 1, velocity: 0, burstTriggered: false,
};

const SHAPES = SHAPE_CATALOG.map((s) => (s.id === 'tree' ? { ...s, name: 'Magic Christmas Tree', badge: '🎄' } : s));

function cameraMessage(err) {
  switch (err?.name) {
    case 'NotAllowedError': case 'SecurityError':
      return 'Camera permission was denied. You can keep using touch or mouse — or allow the camera in your browser’s site settings and press Enable Camera again.';
    case 'NotFoundError': case 'OverconstrainedError':
      return 'No camera was found on this device. Touch and mouse controls still work.';
    case 'NotReadableError': case 'AbortError':
      return 'The camera is busy in another app. Close it and try again, or keep using touch/mouse.';
    default:
      return err?.message || 'Could not start the camera. Touch and mouse controls still work.';
  }
}

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export default function Studio({ onBack, quality: qualityPref, onQuality }) {
  const [shape, setShape] = useState('tree');
  const [customText, setCustomText] = useState('MERRY CHRISTMAS');
  const [cam, setCam] = useState('off'); // off | starting | on | error
  const [camMsg, setCamMsg] = useState('');
  const [showIntro, setShowIntro] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [music, setMusic] = useState(false);
  const [burst, setBurst] = useState(0);
  const [toast, setToast] = useState('');
  const [webgl] = useState(hasWebGL);

  const quality = resolveQuality(qualityPref);
  const handRef = useRef({ ...EMPTY_HAND });
  const videoRef = useRef(null);
  const canvasApi = useRef(null);
  const stageRef = useRef(null);
  const streamRef = useRef(null);
  const trackerRef = useRef(null);
  const audioRef = useRef(null);
  const startingRef = useRef(false);
  const mountedRef = useRef(true);
  const ptr = useRef({ down: false, x: 0, y: 0, sx: 0, sy: 0, t: 0, lx: 0, ly: 0 });
  const shapeRef = useRef(shape);
  shapeRef.current = shape;

  const stopCamera = useCallback((msg = '') => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    trackerRef.current?.dispose();
    trackerRef.current = null;
    handRef.current = { ...EMPTY_HAND };
    if (mountedRef.current) { setCam(msg ? 'error' : 'off'); setCamMsg(msg); }
  }, []);

  const startCamera = useCallback(async () => {
    if (startingRef.current || streamRef.current) return; // never two camera instances
    startingRef.current = true;
    setCam('starting'); setCamMsg(''); setShowIntro(false);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('The camera needs a secure (HTTPS) connection and a supported browser. Touch and mouse controls still work.');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (!mountedRef.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      streamRef.current = stream;
      const tracker = new HandTrackerService();
      trackerRef.current = tracker;
      try { await tracker.init(); } catch { throw new Error('Could not load the hand-tracking engine. Visit the studio once while online, then it can work offline. Touch and mouse still work.'); }
      if (!mountedRef.current || streamRef.current !== stream) return;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setCam('on');
    } catch (err) {
      stopCamera(cameraMessage(err));
    } finally {
      startingRef.current = false;
    }
  }, [stopCamera]);

  // Tracking loop: runs only while the camera is on and the tab is visible.
  useEffect(() => {
    if (cam !== 'on') return undefined;
    let raf = 0, got = false;
    const t0 = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const tracker = trackerRef.current, video = videoRef.current;
      if (!tracker || !video || document.hidden) return;
      if (tracker.failed) { stopCamera(`${tracker.lastError || 'Hand tracking stopped working.'} Touch and mouse still work.`); return; }
      const res = tracker.detect(video, now);
      if (!res) { if (!got && now - t0 > 10000) stopCamera('The camera is on but no video frames are arriving.'); return; }
      got = true;
      handRef.current = res;
      if (res.handCount > 0 && res.gestureKey && res.gestureKey !== 'none') {
        const next = res.gestureKey === 'wand' ? 'magic' : res.gestureKey;
        setShape((p) => (p !== next ? next : p));
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cam, stopCamera]);

  // Leaving the studio always releases the camera, tracker, audio.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      trackerRef.current?.dispose(); trackerRef.current = null;
      audioRef.current?.dispose(); audioRef.current = null;
    };
  }, []);

  // Touch / mouse fallback: drag to move the figure (or draw with the wand), tap for a burst.
  const onPointer = (type) => (e) => {
    if (cam === 'on' || e.target.closest('.studio-hud, .modal')) return;
    const r = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    const p = ptr.current;
    if (type === 'down') { p.down = true; p.sx = e.clientX; p.sy = e.clientY; p.t = performance.now(); stageRef.current.setPointerCapture?.(e.pointerId); }
    if (type === 'up' || type === 'cancel') {
      p.down = false;
      if (type === 'up' && performance.now() - p.t < 300 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 12) setBurst((n) => n + 1);
      handRef.current = { ...EMPTY_HAND };
      return;
    }
    if (!p.down) return;
    const vel = Math.min(1.6, Math.hypot(nx - p.lx, ny - p.ly) * 18); p.lx = nx; p.ly = ny;
    handRef.current = { ...EMPTY_HAND, handCount: 1, offsetX: (nx - 0.5) * 4.2, offsetY: (0.5 - ny) * 2.6, tipNX: nx, tipNY: ny, velocity: vel, gestureKey: shapeRef.current === 'magic' ? 'wand' : 'none' };
  };

  const toggleMusic = async () => {
    if (!audioRef.current) audioRef.current = new HolidayAudioEngine();
    const a = audioRef.current;
    if (music) { a.pause(); setMusic(false); } else { await a.play(); a.tryResume(); setMusic(true); }
  };

  const screenshot = async () => {
    const blob = await canvasApi.current?.capturePng();
    if (!blob) { setToast('Nothing to capture yet.'); return; }
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = `hand-particles-2027-${shape}.png`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); setToast('Screenshot saved ✅');
  };
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 2500); return () => clearTimeout(t); }, [toast]);

  const camLabel = { off: 'Camera off', starting: 'Starting camera…', on: 'Camera on — show your hand', error: 'Camera unavailable' }[cam];
  const pillCls = cam === 'on' ? 'on' : cam === 'error' ? 'err' : cam === 'starting' ? 'busy' : '';

  return (
    <Screen title="Hand Particles Christmas Studio" onBack={onBack} backLabel="Home">
      <div className="studio-stage" ref={stageRef}
        onPointerDown={onPointer('down')} onPointerMove={onPointer('move')} onPointerUp={onPointer('up')} onPointerCancel={onPointer('cancel')}>
        {webgl ? (
          <ParticleCanvas ref={canvasApi} shapeId={shape} customText={customText || ' '} quality={quality} handStateRef={handRef} audioEngine={audioRef.current} burstSignal={burst} />
        ) : (
          <div className="center-note"><h3>3D graphics aren’t available</h3><p>This browser or device can’t run WebGL, which the studio needs. The games and card creator still work.</p></div>
        )}
        <video ref={videoRef} className="studio-video" playsInline muted aria-hidden="true" />

        <div className="studio-hud">
          {camMsg && <div className="status-pill err" role="alert" style={{ whiteSpace: 'normal', textAlign: 'center', maxWidth: 'min(36rem, 94vw)' }}><i />{camMsg}</div>}
          {shape === 'customText' && (
            <input className="input" style={{ maxWidth: 320 }} maxLength={16} value={customText} onChange={(e) => setCustomText(e.target.value.toUpperCase())} aria-label="Text for 3D letters (short)" placeholder="Short text" />
          )}
          <div className="shape-strip" role="group" aria-label="Particle shapes">
            {SHAPES.map((s) => <button key={s.id} aria-pressed={shape === s.id} onClick={() => setShape(s.id)} title={s.gesture}>{s.badge && s.badge.length > 1 ? s.badge : ''} {s.name}</button>)}
          </div>
          <div className="tool-row">
            <span className={`status-pill ${pillCls}`} role="status"><i />{camLabel}</span>
            {cam === 'on' || cam === 'starting'
              ? <button className="btn btn-sm btn-red" onClick={() => stopCamera()}>⏹ Stop camera</button>
              : <button className="btn btn-sm btn-primary" onClick={startCamera}>📷 Enable camera</button>}
            <button className="btn btn-sm" onClick={toggleMusic} aria-pressed={music}>{music ? '🔊 Music on' : '🔇 Music off'}</button>
            <label className="btn btn-sm" style={{ gap: '.3rem' }}>Quality
              <select value={qualityPref} onChange={(e) => onQuality(e.target.value)} style={{ background: 'transparent', border: 0, color: 'inherit' }} aria-label="Graphics quality">
                {QUALITY_LEVELS.map((q) => <option key={q.id} value={q.id} style={{ color: '#000' }}>{q.label}</option>)}
              </select>
            </label>
            <button className="btn btn-sm" onClick={screenshot}>📸 PNG</button>
            <button className="btn btn-sm" onClick={() => setShowGuide(true)}>❓ Guide</button>
          </div>
        </div>

        {showIntro && (
          <div className="modal" role="dialog" aria-modal="true" aria-label="About the studio">
            <div className="modal-card">
              <h3>Hand Particles Christmas Studio ✨</h3>
              <p>Thousands of glowing particles shape themselves into Christmas figures. Control them with your hand through the camera — or simply drag and tap with touch or mouse.</p>
              <ul>
                <li><b>Touch / mouse:</b> drag to move the figure, tap for a burst, pick a shape below. In “Wizard Magic”, drag to draw with the wand.</li>
                <li><b>Camera (optional):</b> hold up 1–5 fingers to switch figures, point to use the wand, close then open your hand for a burst.</li>
              </ul>
              <div className="privacy">🔒 The camera is <b>off</b> until you press “Enable camera”. Hand tracking runs entirely in your browser — no video or images are ever uploaded. You can stop it at any time.</div>
              <div className="row">
                <button className="btn btn-primary" onClick={startCamera}>📷 Enable camera</button>
                <button className="btn" onClick={() => setShowIntro(false)}>Continue with touch / mouse</button>
              </div>
            </div>
          </div>
        )}

        {showGuide && (
          <div className="modal" role="dialog" aria-modal="true" aria-label="Gesture guide" onClick={(e) => e.target === e.currentTarget && setShowGuide(false)}>
            <div className="modal-card">
              <h3>Gesture guide</h3>
              <div className="guide-table">
                {SHAPES.filter((s) => !['intro2027', 'customText'].includes(s.id)).map((s) => (<><b key={s.id + 'g'}>{s.gesture}</b><span key={s.id}>{s.name}</span></>))}
              </div>
              <ul>
                <li>Close your hand, then open it quickly → particle burst.</li>
                <li>With the wand: draw circles in the air to cast a spell.</li>
                <li>No camera? Tap a shape name, drag on the scene, tap for a burst.</li>
              </ul>
              <button className="btn btn-primary" onClick={() => setShowGuide(false)}>Got it</button>
            </div>
          </div>
        )}
        {toast && <div className="toast" role="status">{toast}</div>}
      </div>
    </Screen>
  );
}
