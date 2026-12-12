export const SITE_URL = 'https://christmas-2027-carlos.vercel.app/';

/** Shares text through the system share sheet when available, otherwise copies it. Returns 'shared' | 'copied' | 'failed'. */
export async function shareText(text, title = 'Merry Christmas 2027') {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return 'shared'; } catch (e) { if (e?.name === 'AbortError') return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch { /* fall through */ }
  try { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok ? 'copied' : 'failed'; } catch { return 'failed'; }
}

/** Draws a 1080x1350 Christmas "score card" image. */
export async function scoreImage({ game, score, best, challenge, madeBy, rtl }) {
  try { await document.fonts?.load('700 80px Cairo'); await document.fonts?.load('700 80px "Playfair Display"'); } catch { /* ignore */ }
  const W = 1080, H = 1350; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#071033'); g.addColorStop(0.65, '#1f3a82'); g.addColorStop(1, '#4b6fb8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  let a = 17; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  x.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { x.globalAlpha = 0.3 + r() * 0.7; x.beginPath(); x.arc(r() * W, r() * H * 0.8, 1 + r() * 3.2, 0, 6.3); x.fill(); } x.globalAlpha = 1;
  x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(880, 170, 70, 0, 6.3); x.fill();
  // hills + trees
  x.fillStyle = '#e9f1ff'; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 20) x.lineTo(i, 1180 + Math.sin(i / 160) * 34); x.lineTo(W, H); x.fill();
  for (let i = 0; i < 9; i++) { const tx = 60 + i * 125 + r() * 40, ty = 1190 + r() * 60, s = 70 + r() * 50; x.fillStyle = '#0f5c3b'; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(tx, ty - s * (1.2 + k * 0.45)); x.lineTo(tx + s * (0.55 - k * 0.1), ty - s * (0.35 + k * 0.45)); x.lineTo(tx - s * (0.55 - k * 0.1), ty - s * (0.35 + k * 0.45)); x.fill(); } }
  // gift
  const gx = W / 2, gy = 330; x.fillStyle = '#e63950'; x.fillRect(gx - 110, gy - 70, 220, 180); x.fillStyle = '#b02038'; x.fillRect(gx - 120, gy - 100, 240, 50); x.fillStyle = '#ffd166'; x.fillRect(gx - 20, gy - 100, 40, 210); x.beginPath(); x.ellipse(gx - 45, gy - 125, 50, 28, -0.4, 0, 6.3); x.ellipse(gx + 45, gy - 125, 50, 28, 0.4, 0, 6.3); x.fill();
  x.textAlign = 'center'; x.direction = rtl ? 'rtl' : 'ltr';
  x.fillStyle = '#ffe08a'; x.font = '700 64px Cairo, "Playfair Display", serif'; x.fillText('Merry Christmas 2027', W / 2, 140);
  x.fillStyle = '#fff'; x.font = '700 76px Cairo, "Playfair Display", serif'; x.fillText(game, W / 2, 600);
  x.fillStyle = '#ffd166'; x.font = '700 250px Cairo, "Playfair Display", serif'; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 24; x.fillText(String(score), W / 2, 850); x.shadowBlur = 0;
  x.fillStyle = '#cfe0ff'; x.font = '600 56px Cairo, sans-serif'; x.fillText(best, W / 2, 940);
  x.fillStyle = '#fff'; x.font = '700 60px Cairo, sans-serif'; x.fillText(challenge, W / 2, 1050);
  x.fillStyle = '#1b2d63'; x.font = '600 40px Cairo, sans-serif'; x.fillText('christmas-2027-carlos.vercel.app', W / 2, 1290); x.font = '600 34px Cairo, sans-serif'; x.fillText(madeBy, W / 2, 1240);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}

/** Shares text + an image file. Falls back to downloading the image and copying the text. */
export async function shareImage(blob, text, name = 'my-score.png') {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text, title: 'Merry Christmas 2027' }); return 'shared'; } catch (e) { if (e?.name === 'AbortError') return 'cancelled'; }
  }
  const url = URL.createObjectURL(blob); const el = document.createElement('a'); el.href = url; el.download = name; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
  return 'copied';
}
