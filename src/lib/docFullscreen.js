import { useCallback, useEffect, useState } from 'react';

// Fullscreen for the WHOLE website (the document), shared by every screen.
const el = () => document.documentElement;
const current = () => document.fullscreenElement || document.webkitFullscreenElement || null;
export const fullscreenSupported = () =>
  !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(el().requestFullscreen || el().webkitRequestFullscreen);

export function useDocFullscreen() {
  const [active, setActive] = useState(!!current());
  useEffect(() => {
    const on = () => setActive(!!current());
    document.addEventListener('fullscreenchange', on);
    document.addEventListener('webkitfullscreenchange', on);
    return () => { document.removeEventListener('fullscreenchange', on); document.removeEventListener('webkitfullscreenchange', on); };
  }, []);
  const toggle = useCallback(async () => {
    if (!fullscreenSupported()) return false;
    try {
      if (current()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await (el().requestFullscreen || el().webkitRequestFullscreen).call(el());
      return true;
    } catch { return false; }
  }, []);
  return { active, toggle, supported: fullscreenSupported() };
}
