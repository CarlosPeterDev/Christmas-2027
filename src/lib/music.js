import { useSyncExternalStore } from 'react';

// Background music (the synthesized carol from the Hand Particles audio engine).
// Always OFF when the site opens; starts only after the visitor taps the music button.
let on = false;
let engine = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export async function setMusic(next) {
  if (next === on) return;
  on = next; emit();
  if (next) {
    try {
      if (!engine) { const { HolidayAudioEngine } = await import('../studio/engine/audioEngine'); engine = new HolidayAudioEngine(); }
      if (!on) return;
      await engine.play(); engine.tryResume();
    } catch { on = false; emit(); }
  } else if (engine) engine.pause();
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!engine || !on) return;
    if (document.hidden) engine.pause(); else engine.play().then(() => engine.tryResume());
  });
}

export function useMusic() {
  const v = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => on, () => false);
  return [v, () => setMusic(!on)];
}
