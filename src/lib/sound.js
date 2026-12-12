import { useSyncExternalStore } from 'react';
import { getItem, setItem } from './storage';

// Tiny synthesized sound effects (no audio files). Off switch is saved locally.
let enabled = getItem('sfx', true);
let ctx = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0, slideTo = null) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  click: () => tone(660, 0.06, 'triangle', 0.08),
  catch: () => tone(880, 0.08, 'triangle', 0.1),
  star: () => { tone(988, 0.08, 'triangle', 0.1); tone(1319, 0.1, 'triangle', 0.1, 0.07); tone(1760, 0.14, 'triangle', 0.1, 0.14); },
  coal: () => tone(180, 0.25, 'sawtooth', 0.12, 0, 70),
  over: () => { tone(392, 0.18, 'triangle', 0.12); tone(311, 0.18, 'triangle', 0.12, 0.16); tone(220, 0.35, 'triangle', 0.12, 0.32); },
  go: () => tone(1046, 0.12, 'square', 0.07),
  early: () => tone(160, 0.25, 'sawtooth', 0.1, 0, 90),
  right: () => { tone(659, 0.1, 'triangle', 0.12); tone(988, 0.18, 'triangle', 0.12, 0.09); },
  wrong: () => tone(200, 0.28, 'sawtooth', 0.09, 0, 120),
  flip: () => tone(520, 0.05, 'triangle', 0.07),
  match: () => { tone(740, 0.09, 'triangle', 0.11); tone(1109, 0.14, 'triangle', 0.11, 0.08); },
  win: () => [523, 659, 784, 1046, 1319].forEach((f, i) => tone(f, 0.18, 'triangle', 0.11, i * 0.1)),
  tick: () => tone(1200, 0.025, 'square', 0.04),
};

export function sfx(name) { if (enabled) SOUNDS[name]?.(); }
export function setSfx(on) { enabled = on; setItem('sfx', on); emit(); }
export function useSfx() {
  const on = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => enabled, () => true);
  return [on, () => setSfx(!enabled)];
}
