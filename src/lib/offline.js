// Honest offline status: reads what is really in the Cache Storage.
export async function offlineStatus() {
  const out = { supported: 'caches' in window && 'serviceWorker' in navigator, core: false, studio: false };
  if (!out.supported) return out;
  try {
    const names = await caches.keys();
    for (const n of names) {
      const c = await caches.open(n);
      const keys = await c.keys();
      const urls = keys.map((r) => r.url);
      if (urls.some((u) => /\/index\.html$|\/$/.test(new URL(u).pathname)) && urls.some((u) => /\/assets\/.+\.js$/.test(u))) out.core = true;
      if (urls.some((u) => u.includes('hands_solution_simd_wasm_bin.wasm')) && urls.some((u) => /assets\/Studio-.*\.js$/.test(u))) out.studio = true;
    }
  } catch { /* ignore */ }
  return out;
}
