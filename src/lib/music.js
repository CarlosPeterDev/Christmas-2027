import { useSyncExternalStore } from 'react';
import { SONGS, SongPlayer } from './songs';
import { getItem, setItem } from './storage';

// Background music: several synthesized public-domain carols. ON by default: browsers only allow sound after
// a tap, so it starts with the visitor's first touch/click (unless they turned music off before).
// Songs continue across all screens.
let on = false;
let idx = Math.min(Math.max(0, +getItem('music.song', 0) || 0), SONGS.length - 1);
let version = 0;
const listeners = new Set();
const emit = () => { version++; listeners.forEach((l) => l()); };
let player = null;

function ensurePlayer() { if (!player) player = new SongPlayer(() => { if (on) next(true); }); return player; }

export function setMusic(nextOn) {
  setItem('music.on', nextOn);
  if (nextOn === on) return;
  on = nextOn; emit();
  try {
    if (on) ensurePlayer().play(SONGS[idx], false); else player?.pause();
  } catch { on = false; emit(); }
}

export function next(auto = false) {
  idx = (idx + 1) % SONGS.length; setItem('music.song', idx);
  emit();
  if (on || auto) { try { ensurePlayer().play(SONGS[idx], true); } catch { /* ignore */ } }
}

export function chooseSong(i) { idx = i; setItem('music.song', idx); emit(); if (on) ensurePlayer().play(SONGS[idx], true); else setMusic(true); }

if (typeof document !== 'undefined') {
  if (getItem('music.on', true) !== false) {
    const kick = () => { ['pointerdown', 'keydown', 'touchend'].forEach((e) => window.removeEventListener(e, kick, true)); if (!on && getItem('music.on', true) !== false) setMusic(true); };
    ['pointerdown', 'keydown', 'touchend'].forEach((e) => window.addEventListener(e, kick, true));
  }
  document.addEventListener('visibilitychange', () => {
    if (!player || !on) return;
    if (document.hidden) player.pause(); else player.play(SONGS[idx], false);
  });
}

const sub = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };
export function useMusic() {
  useSyncExternalStore(sub, () => version, () => 0);
  return [on, () => setMusic(!on)];
}
export function useSong() {
  useSyncExternalStore(sub, () => version, () => 0);
  return { index: idx, song: SONGS[idx], list: SONGS, on, next: () => next(), choose: chooseSong, toggle: () => setMusic(!on) };
}
