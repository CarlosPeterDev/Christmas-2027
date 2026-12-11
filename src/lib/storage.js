// Tiny safe wrapper around localStorage. Everything stays in the visitor's browser.
const NS = 'xmas27:';

export function getItem(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(NS + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setItem(key, value) {
  try {
    window.localStorage.setItem(NS + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeItem(key) {
  try {
    window.localStorage.removeItem(NS + key);
  } catch {
    /* ignore */
  }
}

/** Removes every key written by this site (scores, preferences, quality, card draft). */
export function clearAll() {
  try {
    const keys = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(NS)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
    return keys.length;
  } catch {
    return 0;
  }
}

/** Keeps a "best" value (higher or lower is better). Returns { best, isNew }. */
export function updateBest(key, value, lowerIsBetter = false) {
  const prev = getItem(key, null);
  const better = prev == null || (lowerIsBetter ? value < prev : value > prev);
  if (better) setItem(key, value);
  return { best: better ? value : prev, isNew: better && prev != null };
}
