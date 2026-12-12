import { getItem, setItem } from './storage';

export const QUALITY_LEVELS = [
  { id: 'auto', label: 'Auto' },
  { id: 'veryLow', label: 'Very Low' },
  { id: 'low', label: 'Low' },
  { id: 'normal', label: 'Normal' },
  { id: 'high', label: 'High' },
  { id: 'ultra', label: 'Ultra' },
];

/** Picks a sensible level from device hints (phones and weak CPUs get fewer particles). */
export function detectQuality() {
  if (typeof navigator === 'undefined') return 'normal';
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  if (mem <= 2 || cores <= 2) return 'veryLow';
  if (coarse || mem <= 4 || cores <= 4) return 'low';
  return cores >= 8 && mem >= 8 ? 'high' : 'normal';
}

export const QUALITY_ORDER = ['veryLow', 'low', 'normal', 'high', 'ultra'];

export function resolveQuality(pref) {
  return pref === 'auto' || !pref ? detectQuality() : pref;
}

export function loadQualityPref() {
  return getItem('quality', 'auto');
}

export function saveQualityPref(q) {
  setItem('quality', q);
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
