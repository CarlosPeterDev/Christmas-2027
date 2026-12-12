export const SITE_URL = 'https://christmas-2027-carlos.vercel.app/';

/** Shares text through the system share sheet when available, otherwise copies it. Returns 'shared' | 'copied' | 'failed'. */
export async function shareText(text, title = 'Merry Christmas 2027') {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return 'shared'; } catch (e) { if (e?.name === 'AbortError') return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch { /* fall through */ }
  try { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok ? 'copied' : 'failed'; } catch { return 'failed'; }
}
