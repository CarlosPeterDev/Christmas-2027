import { useEffect, useState } from 'react';

// Capture the browser's install prompt as early as possible (imported from main.jsx).
let deferred = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit(); });
  window.addEventListener('appinstalled', () => { deferred = null; emit(); });
}

export function isStandalone() {
  return !!(window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone);
}
export function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function useInstall() {
  const [, force] = useState(0);
  useEffect(() => { const l = () => force((n) => n + 1); listeners.add(l); return () => listeners.delete(l); }, []);
  return {
    standalone: isStandalone(),
    canPrompt: !!deferred,
    ios: isIos(),
    async prompt() {
      if (!deferred) return 'unavailable';
      deferred.prompt();
      const res = await deferred.userChoice.catch(() => ({ outcome: 'dismissed' }));
      deferred = null; emit();
      return res.outcome;
    },
  };
}
