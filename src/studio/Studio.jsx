import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import Screen from '../components/Screen';
import ParticleCanvas from './ParticleCanvas';
import { HandTrackerService } from './engine/handTracker';
import { SHAPE_CATALOG } from './engine/shapes';
import { resolveQuality } from '../lib/quality';
import { useT } from '../lib/i18n';

const EMPTY_HAND = {
  handCount: 0, fingersUp: 0, offsetX: 0, offsetY: 0, indexTipX: 0, indexTipY: 0, tipNX: 0.5, tipNY: 0.5,
  gestureKey: 'none', depthZ: 0, roll: 0, pinchFactor: 1, twoHandScale: 1, velocity: 0, burstTriggered: false,
};

const NAMES = {
  en: { magic: 'Wizard magic', snowman: 'Snowman', tree: 'Magic Christmas tree', reindeer: 'Rudolph', gift: 'Gift box', snowflake: 'Snowflake', sleigh: 'Santa’s sleigh', intro2027: 'Merry Christmas 2027', trail: 'Stardust', year2027: '2027', saturn: 'Saturn', galaxy: 'Galaxy', heart: 'Aurora heart', fireworks: 'Fireworks' },
  ar: { magic: 'سحر الساحر', snowman: 'رجل الثلج', tree: 'شجرة الميلاد', reindeer: 'رودولف', gift: 'علبة هدية', snowflake: 'ندفة ثلج', sleigh: 'مزلجة سانتا', intro2027: 'عيد ميلاد مجيد 2027', trail: 'غبار النجوم', year2027: '2027', saturn: 'زحل', galaxy: 'مجرة', heart: 'قلب الشفق', fireworks: 'ألعاب نارية' },
};
const GUIDE = [
  ['👍', 'snowman', { en: 'Thumb only', ar: 'الإبهام فقط' }],
  ['✌️', 'tree', { en: '2 fingers', ar: 'إصبعان' }],
  ['🤟', 'reindeer', { en: '3 fingers', ar: '3 أصابع' }],
  ['🖖', 'gift', { en: '4 fingers', ar: '4 أصابع' }],
  ['🖐️', 'snowflake', { en: 'Open hand', ar: 'يد مفتوحة' }],
  ['✊', 'sleigh', { en: 'Fist', ar: 'قبضة' }],
  ['☝️', 'magic', { en: 'Point with index finger', ar: 'أشر بالسبابة' }],
];
const SHOWCASE = ['intro2027', 'tree', 'snowman', 'reindeer', 'gift', 'snowflake', 'sleigh', 'year2027', 'saturn', 'galaxy', 'heart', 'fireworks'];

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export default function Studio({ onBack, quality: qualityPref }) {
  const { t, lang } = useT();
  const [shape, setShape] = useState('intro2027');
  const [cam, setCam] = useState('starting'); // starting | on | denied | none | error
  const [handSeen, setHandSeen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [burst, setBurst] = useState(0);
  const [webgl] = useState(hasWebGL);

  const quality = resolveQuality(qualityPref);
  const handRef = useRef({ ...EMPTY_HAND });
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const streamRef = useRef(null);
  const trackerRef = useRef(null);
  const startingRef = useRef(false);
  const mountedRef = useRef(true);
  const lastHand = useRef(0);
  const manual = useRef(0);
  const ptr = useRef({ down: false, sx: 0, sy: 0, t: 0, lx: 0, ly: 0 });
  const handSeenRef = useRef(false);

  const stopCamera = useCallback((state = 'error') => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    trackerRef.current?.dispose(); trackerRef.current = null;
    handRef.current = { ...EMPTY_HAND };
    if (mountedRef.current) setCam(state);
  }, []);

  // The studio opens the camera automatically (the visitor chose to open the studio). Video never leaves the device.
  const startCamera = useCallback(async () => {
    if (startingRef.current || streamRef.current) return;
    startingRef.current = true; setCam('starting');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('nomedia'), { name: 'NotFoundError' });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (!mountedRef.current) { stream.getTracks().forEach((tr) => tr.stop()); return; }
      streamRef.current = stream;
      const tracker = new HandTrackerService(); trackerRef.current = tracker;
      await tracker.init();
      if (!mountedRef.current || streamRef.current !== stream) return;
      videoRef.current.srcObject = stream; await videoRef.current.play();
      setCam('on');
    } catch (err) {
      const n = err?.name;
      stopCamera(n === 'NotAllowedError' || n === 'SecurityError' ? 'denied' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'none' : 'error');
    } finally { startingRef.current = false; }
  }, [stopCamera]);

  useEffect(() => {
    mountedRef.current = true;
    startCamera();
    return () => {
      mountedRef.current = false;
      streamRef.current?.getTracks().forEach((tr) => tr.stop()); streamRef.current = null;
      trackerRef.current?.dispose(); trackerRef.current = null;
    };
  }, [startCamera]);

  // Hand tracking loop (only while camera on + tab visible).
  useEffect(() => {
    if (cam !== 'on') return undefined;
    let raf = 0, got = false; const t0 = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const tracker = trackerRef.current, video = videoRef.current;
      if (!tracker || !video || document.hidden) return;
      if (tracker.failed) { stopCamera('error'); return; }
      const res = tracker.detect(video, now);
      if (!res) { if (!got && now - t0 > 10000) stopCamera('error'); return; }
      got = true; handRef.current = res;
      if (res.handCount > 0) {
        lastHand.current = now; manual.current = now;
        if (!handSeenRef.current) { handSeenRef.current = true; setHandSeen(true); }
        if (res.gestureKey && res.gestureKey !== 'none') {
          const next = res.gestureKey === 'wand' ? 'magic' : res.gestureKey;
          if (NAMES.en[next]) setShape((p) => (p !== next ? next : p));
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cam, stopCamera]);

  // Showcase: with no hand, the scene cycles through the figures by itself so it is never empty.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return;
      const now = performance.now();
      if (now - lastHand.current < 3000 || now - manual.current < 3000 || ptr.current.down) return;
      setShape((p) => SHOWCASE[(SHOWCASE.indexOf(p) + 1) % SHOWCASE.length]);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  // Touch / mouse: drag moves the figure, tap gives a burst.
  const onPointer = (type) => (e) => {
    if (cam === 'on' || e.target.closest('.studio-hud, .modal')) return;
    const r = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height; const p = ptr.current;
    if (type === 'down') { p.down = true; p.sx = e.clientX; p.sy = e.clientY; p.t = performance.now(); p.lx = nx; p.ly = ny; stageRef.current.setPointerCapture?.(e.pointerId); }
    if (type === 'up' || type === 'cancel') {
      p.down = false; manual.current = performance.now();
      if (type === 'up' && performance.now() - p.t < 300 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 12) setBurst((n) => n + 1);
      handRef.current = { ...EMPTY_HAND }; return;
    }
    if (!p.down) return;
    const vel = Math.min(1.6, Math.hypot(nx - p.lx, ny - p.ly) * 18); p.lx = nx; p.ly = ny; manual.current = performance.now();
    handRef.current = { ...EMPTY_HAND, handCount: 1, offsetX: (nx - 0.5) * 4.2, offsetY: (0.5 - ny) * 2.6, tipNX: nx, tipNY: ny, velocity: vel, gestureKey: 'none' };
  };

  const names = NAMES[lang] || NAMES.en;
  const caption = cam === 'starting' ? t('gCamStarting')
    : cam === 'denied' ? t('gCamDenied') : cam === 'none' ? t('gCamNone') : cam === 'error' ? t('gCamErr')
    : handSeen ? `${names[shape] || ''}` : t('gShowHand');

  return (
    <Screen title={t('gStudio')} onBack={onBack} backLabel={t('home')} fullscreen={false}
      extra={<button className="btn btn-sm" onClick={() => setShowGuide(true)}>{t('guide')}</button>}>
      <div className="studio-stage" ref={stageRef}
        onPointerDown={onPointer('down')} onPointerMove={onPointer('move')} onPointerUp={onPointer('up')} onPointerCancel={onPointer('cancel')}>
        {webgl ? (
          <ParticleCanvas shapeId={shape} customText=" " quality={quality} handStateRef={handRef} audioEngine={null} burstSignal={burst} />
        ) : (
          <div className="center-note"><p>{t('gWebgl')}</p></div>
        )}
        <video ref={videoRef} className="studio-video" playsInline muted aria-hidden="true" />
        <div className="studio-caption" role="status" aria-live="polite">
          <span className="cap-main">{caption}</span>
          {cam === 'on' && <span className="cap-sub">{t('gCamPrivacy')}</span>}
        </div>
        {showGuide && (
          <div className="modal" role="dialog" aria-modal="true" aria-label={t('guideTitle')} onClick={(e) => e.target === e.currentTarget && setShowGuide(false)}>
            <div className="modal-card">
              <h3>{t('guideTitle')}</h3>
              <div className="guide-table">
                {GUIDE.map(([ic, id, g]) => (<Fragment key={id}><b>{ic} {g[lang] || g.en}</b><span>{names[id]}</span></Fragment>))}
              </div>
              <ul><li>{t('gBurst')}</li><li>{t('gWand')}</li><li>{t('gTouch')}</li><li>{t('gCamPrivacy')}</li></ul>
              <button className="btn btn-primary" onClick={() => setShowGuide(false)}>{t('gotIt')}</button>
            </div>
          </div>
        )}
      </div>
    </Screen>
  );
}
