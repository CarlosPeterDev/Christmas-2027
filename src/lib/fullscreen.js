import { useCallback, useEffect, useState } from 'react';

const doc = typeof document !== 'undefined' ? document : null;

function fsElement() {
  return doc?.fullscreenElement || doc?.webkitFullscreenElement || null;
}

function canNativeFullscreen(el) {
  return !!(el && (el.requestFullscreen || el.webkitRequestFullscreen)) &&
    (doc?.fullscreenEnabled ?? doc?.webkitFullscreenEnabled ?? false);
}

/**
 * Fullscreen for a ref'd element. Uses the Fullscreen API when available and falls back
 * to a full-viewport layout (class `pseudo-fs`) when it isn't (e.g. iPhone Safari) or the
 * browser refuses. Only ever triggered by a user action (call toggle() from a click).
 */
export function useFullscreen(ref) {
  const [active, setActive] = useState(false);
  const [native, setNative] = useState(false);

  useEffect(() => {
    const onChange = () => {
      const isNative = !!fsElement() && fsElement() === ref.current;
      setNative(isNative);
      if (!isNative) {
        // Left native fullscreen (Escape / browser UI): also drop the fallback.
        setActive((was) => (was && !fsElement() ? false : was));
      }
    };
    doc.addEventListener('fullscreenchange', onChange);
    doc.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      doc.removeEventListener('fullscreenchange', onChange);
      doc.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, [ref]);

  // Escape leaves the full-viewport fallback too.
  useEffect(() => {
    if (!active || native) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setActive(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, native]);

  // Make sure nothing stays fullscreen when the component goes away.
  useEffect(
    () => () => {
      if (fsElement() === ref.current) {
        (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc)?.catch?.(() => {});
      }
    },
    [ref]
  );

  const exit = useCallback(async () => {
    setActive(false);
    if (fsElement()) {
      try {
        await (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const enter = useCallback(async () => {
    const el = ref.current;
    if (!el) return;
    setActive(true); // always give the full-viewport layout immediately
    if (canNativeFullscreen(el)) {
      try {
        await (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      } catch {
        /* refused: the full-viewport fallback stays in place */
      }
    }
  }, [ref]);

  const toggle = useCallback(() => (active ? exit() : enter()), [active, enter, exit]);

  return { active, toggle, enter, exit };
}
