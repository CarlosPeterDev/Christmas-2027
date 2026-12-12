// Card backgrounds. Every design is drawn procedurally on a canvas, so all of them are
// available offline with no image files or external URLs, and stay sharp at any size.

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const TAU = Math.PI * 2;

function grad(ctx, w, h, stops, x0 = 0, y0 = 0, x1 = 0, y1 = h) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function stars(ctx, w, h, n, r, maxY = h) {
  for (let i = 0; i < n; i++) { ctx.globalAlpha = 0.3 + r() * 0.7; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r() * w, r() * maxY, 0.6 + r() * 1.8 * (w / 1080), 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function glow(ctx, x, y, rad, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}
function hills(ctx, w, baseY, amp, color, r, step = 6) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, baseY + amp * 2 + 9999); ctx.lineTo(0, baseY);
  const p1 = r() * 6, p2 = r() * 6;
  for (let x = 0; x <= w + step; x += step) ctx.lineTo(x, baseY + Math.sin(x / w * 3 + p1) * amp * 0.6 + Math.sin(x / w * 7.3 + p2) * amp * 0.4);
  ctx.lineTo(w, baseY + 9999); ctx.closePath(); ctx.fill();
}
function pine(ctx, x, y, s, { snow = true, lights = null, trunk = '#4a2f1b', tiers = 4, a = '#0f5c3b', b = '#177a50' } = {}) {
  ctx.fillStyle = trunk; ctx.fillRect(x - s * 0.06, y - s * 0.12, s * 0.12, s * 0.16);
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers; const ty = y - s * 0.1 - t * s * 0.82; const tw = s * (0.52 - t * 0.34);
    const g = ctx.createLinearGradient(x - tw, ty, x + tw, ty); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, ty - s * 0.38); ctx.lineTo(x + tw, ty); ctx.lineTo(x - tw, ty); ctx.closePath(); ctx.fill();
    if (snow) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(x, ty - s * 0.38); ctx.lineTo(x + tw * 0.45, ty - s * 0.38 + tw * 0.45 * (s * 0.38 / tw)); ctx.lineTo(x - tw * 0.45, ty - s * 0.38 + tw * 0.45 * (s * 0.38 / tw)); ctx.closePath(); ctx.fill(); }
  }
  if (lights) lights(x, y, s);
}
function star5(ctx, x, y, r, color, rot = -Math.PI / 2) {
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const aa = rot + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.42 : r; ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
  ctx.closePath(); ctx.fill();
}
function flake(ctx, x, y, r, lw = 2) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = lw; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.22, -r * 0.8); ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.22, -r * 0.8); ctx.stroke();
  }
  ctx.restore();
}
function ball(ctx, x, y, r, c) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, '#fff'); g.addColorStop(0.25, c); g.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = g; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#e8c26b'; ctx.fillRect(x - r * 0.18, y - r * 1.18, r * 0.36, r * 0.24);
}
function giftBox(ctx, x, y, s, c1, c2) {
  ctx.fillStyle = c1; ctx.fillRect(x - s / 2, y - s, s, s);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - s / 2, y - s, s, s * 0.14);
  ctx.fillStyle = c2; ctx.fillRect(x - s * 0.07, y - s, s * 0.14, s); ctx.fillRect(x - s / 2, y - s * 0.55, s, s * 0.12);
  ctx.beginPath(); ctx.ellipse(x - s * 0.17, y - s * 1.08, s * 0.18, s * 0.11, -0.5, 0, TAU); ctx.ellipse(x + s * 0.17, y - s * 1.08, s * 0.18, s * 0.11, 0.5, 0, TAU); ctx.fill();
}
function house(ctx, x, y, s, wall, roof, r) {
  ctx.fillStyle = wall; ctx.fillRect(x - s / 2, y - s * 0.6, s, s * 0.6);
  ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - s * 0.62, y - s * 0.58); ctx.lineTo(x, y - s * 1.1); ctx.lineTo(x + s * 0.62, y - s * 0.58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - s * 0.62, y - s * 0.58); ctx.lineTo(x, y - s * 1.1); ctx.lineTo(x + s * 0.62, y - s * 0.58); ctx.lineTo(x + s * 0.5, y - s * 0.58); ctx.lineTo(x, y - s * 0.98); ctx.lineTo(x - s * 0.5, y - s * 0.58); ctx.closePath(); ctx.fill();
  const lit = '#ffd166';
  [[-0.25, -0.4], [0.25, -0.4]].forEach(([dx, dy]) => { glow(ctx, x + dx * s, y + dy * s, s * 0.35, 'rgba(255,200,90,.45)'); ctx.fillStyle = r() > 0.2 ? lit : '#9ab'; ctx.fillRect(x + dx * s - s * 0.08, y + dy * s - s * 0.08, s * 0.16, s * 0.16); });
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - s * 0.07, y - s * 0.24, s * 0.14, s * 0.24);
}

export const BACKGROUNDS = [
  { id: 'village', name: 'Snowy Village', draw(ctx, w, h) {
    const r = rng(11), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0b1740'], [0.6, '#27418a'], [1, '#6c89c9']]); stars(ctx, w, h, 120, r, h * 0.5);
    glow(ctx, w * 0.78, h * 0.16, s * 0.35, 'rgba(255,245,200,.35)'); ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.16, s * 0.07, 0, TAU); ctx.fill();
    hills(ctx, w, h * 0.62, s * 0.08, '#cfdcf5', r); hills(ctx, w, h * 0.72, s * 0.06, '#e9f1ff', r);
    for (let i = 0; i < 5; i++) pine(ctx, w * (0.08 + i * 0.22 + r() * 0.05), h * (0.72 + r() * 0.04), s * (0.2 + r() * 0.1), { tiers: 3 });
    house(ctx, w * 0.3, h * 0.78, s * 0.22, '#8a4b2a', '#b63a3a', r); house(ctx, w * 0.68, h * 0.76, s * 0.26, '#6f3f66', '#2c6a8f', r); house(ctx, w * 0.5, h * 0.74, s * 0.16, '#a1673d', '#c24a2e', r);
    hills(ctx, w, h * 0.86, s * 0.04, '#ffffff', r); stars(ctx, w, h, 0, r);
  } },
  { id: 'tree', name: 'Lit Tree', draw(ctx, w, h) {
    const r = rng(22), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#07132f'], [1, '#17306b']]); stars(ctx, w, h, 80, r); glow(ctx, w / 2, h * 0.5, s * 0.8, 'rgba(255,200,90,.22)');
    pine(ctx, w / 2, h * 0.86, Math.min(h * 0.8, w * 1.1), { snow: false, tiers: 5, lights: (x, y, sz) => {
      const cols = ['#ff4d5f', '#ffd166', '#6ec1ff', '#4cd9a0'];
      for (let i = 0; i < 46; i++) { const t = r(); const py = y - sz * 0.15 - t * sz * 0.72; const tw = sz * (0.46 - t * 0.38); const px = x + (r() * 2 - 1) * tw * 0.9; const c = cols[i % 4]; glow(ctx, px, py, sz * 0.05, c); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, sz * 0.012, 0, TAU); ctx.fill(); }
      for (let i = 0; i < 9; i++) { const t = r(); ball(ctx, x + (r() * 2 - 1) * sz * (0.34 - t * 0.28), y - sz * 0.18 - t * sz * 0.66, sz * 0.025, ['#d7263d', '#e8c26b', '#4f7cff'][i % 3]); }
      star5(ctx, x, y - sz * 0.98, sz * 0.07, '#ffd166'); glow(ctx, x, y - sz * 0.98, sz * 0.2, 'rgba(255,220,120,.6)');
    } });
    giftBox(ctx, w * 0.34, h * 0.9, s * 0.1, '#d7263d', '#ffd166'); giftBox(ctx, w * 0.66, h * 0.9, s * 0.12, '#2aa774', '#fff3c4');
    ctx.fillStyle = '#eaf3ff'; ctx.fillRect(0, h * 0.9, w, h * 0.1);
  } },
  { id: 'santa', name: 'Santa & Reindeer', draw(ctx, w, h) {
    const r = rng(33), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#050b24'], [0.7, '#1f2f6c'], [1, '#41609e']]); stars(ctx, w, h, 140, r);
    glow(ctx, w * 0.3, h * 0.28, s * 0.5, 'rgba(255,240,190,.3)'); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(w * 0.3, h * 0.28, s * 0.14, 0, TAU); ctx.fill();
    hills(ctx, w, h * 0.82, s * 0.05, '#dfe9fb', r); hills(ctx, w, h * 0.9, s * 0.04, '#fff', r);
    ctx.save(); ctx.translate(w * 0.56, h * 0.3); ctx.scale(s / 1000, s / 1000); ctx.fillStyle = '#080d22';
    // sleigh: curled runner, body, Santa and a sack
    ctx.strokeStyle = '#080d22'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-80, 78); ctx.lineTo(150, 78); ctx.quadraticCurveTo(190, 78, 185, 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, 78); ctx.lineTo(-40, 50); ctx.moveTo(110, 78); ctx.lineTo(110, 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-85, -10); ctx.quadraticCurveTo(-95, 55, -40, 56); ctx.lineTo(150, 56); ctx.quadraticCurveTo(190, 50, 180, -10); ctx.lineTo(120, 10); ctx.lineTo(-30, 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -22, 24, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(22, -78); ctx.lineTo(34, -30); ctx.fill();
    ctx.beginPath(); ctx.ellipse(95, -14, 40, 30, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) { const rx = -260 - i * 190, ry = -10 - i * 28; ctx.beginPath(); ctx.ellipse(rx, ry, 58, 26, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(rx - 56, ry - 22, 15, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#080d22'; ctx.beginPath(); ctx.moveTo(rx - 56, ry - 34); ctx.lineTo(rx - 76, ry - 68); ctx.moveTo(rx - 66, ry - 52); ctx.lineTo(rx - 90, ry - 54); ctx.stroke(); ctx.beginPath(); ctx.moveTo(rx - 30, ry + 22); ctx.lineTo(rx - 44, ry + 60); ctx.moveTo(rx + 30, ry + 22); ctx.lineTo(rx + 44, ry + 60); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx + 58, ry); ctx.lineTo(rx + 150, ry + 4 + i * 4); ctx.stroke(); }
    ctx.fillStyle = '#ff4d5f'; ctx.beginPath(); ctx.arc(-376, -61, 5, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffd166'; for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.2 + r() * 0.6; ctx.beginPath(); ctx.arc(w * 0.1 + r() * w * 0.55, h * 0.28 + r() * h * 0.14, 1 + r() * 3, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  } },
  { id: 'gifts', name: 'Gift Pile', draw(ctx, w, h) {
    const r = rng(44), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#7d1424'], [1, '#2b0710']]); glow(ctx, w / 2, h * 0.6, s * 0.9, 'rgba(255,190,80,.3)');
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = s * 0.006; for (let i = -h; i < w + h; i += s * 0.08) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h * 0.5, h); ctx.stroke(); }
    const cols = [['#2aa774', '#ffd166'], ['#4f7cff', '#fff3c4'], ['#ffd166', '#d7263d'], ['#b05cff', '#ffe08a'], ['#ffffff', '#d7263d'], ['#ff9f1c', '#2aa774']];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row * 1.5; i++) { const c = cols[(i * 2 + row) % cols.length]; giftBox(ctx, w * (0.15 + i * (0.7 / (5.5 - row * 1.5)) + row * 0.04), h * (0.93 - row * 0.11), s * (0.17 - row * 0.015 + r() * 0.04), c[0], c[1]); }
    stars(ctx, w, h, 40, r, h * 0.5);
  } },
  { id: 'snowflakes', name: 'Snowflakes', draw(ctx, w, h) {
    const r = rng(55), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0a2a6b'], [1, '#4fa3e8']]);
    for (let i = 0; i < 34; i++) { ctx.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.65})`; flake(ctx, r() * w, r() * h, s * (0.03 + r() * 0.12), Math.max(1.5, s * 0.004)); }
    ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 120; i++) { ctx.beginPath(); ctx.arc(r() * w, r() * h, 1 + r() * 4, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#fff'; ctx.shadowColor = '#bfe2ff'; ctx.shadowBlur = s * 0.04; flake(ctx, w * 0.5, h * 0.25, s * 0.28, s * 0.01); ctx.shadowBlur = 0;
  } },
  { id: 'ornaments', name: 'Golden Ornaments', draw(ctx, w, h) {
    const r = rng(66), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#14213f'], [1, '#050a1a']]); stars(ctx, w, h, 90, r); glow(ctx, w / 2, h * 0.4, s * 0.8, 'rgba(240,190,80,.16)');
    const cols = ['#e8b84a', '#d7263d', '#f2d27a', '#1f8a5b', '#e8b84a'];
    for (let i = 0; i < 13; i++) { const x = w * (0.06 + (i * 0.88) / 12 + (r() - 0.5) * 0.02), len = h * (0.1 + r() * 0.5), rad = s * (0.045 + r() * 0.06); ctx.strokeStyle = 'rgba(232,194,107,.7)'; ctx.lineWidth = Math.max(1.5, s * 0.003); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, len); ctx.stroke(); ball(ctx, x, len + rad * 1.1, rad, cols[i % cols.length]); }
    ctx.strokeStyle = '#e8c26b'; ctx.lineWidth = s * 0.004; ctx.beginPath(); ctx.moveTo(0, h * 0.02); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * 0.02 + Math.sin(x / w * 18) * s * 0.012); ctx.stroke();
  } },
  { id: 'fireplace', name: 'Cozy Fireplace', draw(ctx, w, h) {
    const r = rng(77), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#3a1f14'], [1, '#1c0f0a']]);
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; for (let y = 0; y < h; y += s * 0.06) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const fw = Math.min(w * 0.7, s * 0.8), fx = (w - fw) / 2, fy = h * 0.4, fh = h * 0.5;
    ctx.fillStyle = '#7a4a2e'; ctx.fillRect(fx - fw * 0.06, fy - fh * 0.08, fw * 1.12, fh * 0.12); ctx.fillStyle = '#5b3622'; ctx.fillRect(fx, fy, fw, fh);
    ctx.fillStyle = '#0c0504'; ctx.fillRect(fx + fw * 0.12, fy + fh * 0.12, fw * 0.76, fh * 0.88);
    glow(ctx, w / 2, fy + fh * 0.75, fw * 0.8, 'rgba(255,140,40,.55)');
    for (let i = 0; i < 6; i++) { const x = w / 2 + (i - 2.5) * fw * 0.1; const g = ctx.createLinearGradient(0, fy + fh, 0, fy + fh * 0.3); g.addColorStop(0, '#ff3b1f'); g.addColorStop(0.5, '#ff9a1f'); g.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - fw * 0.06, fy + fh); ctx.quadraticCurveTo(x - fw * 0.02, fy + fh * (0.55 + r() * 0.2), x, fy + fh * (0.3 + r() * 0.25)); ctx.quadraticCurveTo(x + fw * 0.03, fy + fh * 0.6, x + fw * 0.06, fy + fh); ctx.fill(); }
    ctx.fillStyle = '#4a2a14'; ctx.fillRect(w / 2 - fw * 0.28, fy + fh * 0.9, fw * 0.56, fh * 0.07);
    [[0.2, '#d7263d'], [0.5, '#1f8a5b'], [0.8, '#d7263d']].forEach(([t, c]) => { const x = fx + fw * t, y = fy - fh * 0.08; ctx.fillStyle = '#e8c26b'; ctx.fillRect(x - s * 0.002, y - s * 0.07, s * 0.004, s * 0.07); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - s * 0.035, y); ctx.lineTo(x + s * 0.035, y); ctx.lineTo(x + s * 0.035, y + s * 0.1); ctx.quadraticCurveTo(x + s * 0.035, y + s * 0.16, x - s * 0.01, y + s * 0.15); ctx.lineTo(x - s * 0.035, y + s * 0.13); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - s * 0.04, y, s * 0.08, s * 0.025); });
    pine(ctx, w * 0.1, h * 0.3, s * 0.2, { snow: false, tiers: 3 });
  } },
  { id: 'winter', name: 'Winter Landscape', draw(ctx, w, h) {
    const r = rng(88), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0b1a45'], [0.5, '#2c5aa0'], [1, '#f0c4a0']]); stars(ctx, w, h, 60, r, h * 0.3);
    const peak = (x, y, bw, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - bw, h); ctx.lineTo(x - bw, y + bw * 0.9); ctx.lineTo(x, y); ctx.lineTo(x + bw, y + bw * 0.9); ctx.lineTo(x + bw, h); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + bw * 0.32, y + bw * 0.3); ctx.lineTo(x + bw * 0.1, y + bw * 0.26); ctx.lineTo(x, y + bw * 0.38); ctx.lineTo(x - bw * 0.14, y + bw * 0.28); ctx.lineTo(x - bw * 0.32, y + bw * 0.3); ctx.closePath(); ctx.fill(); };
    peak(w * 0.25, h * 0.38, s * 0.45, '#5b6fa8'); peak(w * 0.72, h * 0.34, s * 0.5, '#4a5c96');
    hills(ctx, w, h * 0.62, s * 0.05, '#dfe9fb', r); hills(ctx, w, h * 0.72, s * 0.05, '#f4f8ff', r);
    for (let i = 0; i < 9; i++) pine(ctx, w * (i / 8) + (r() - 0.5) * w * 0.06, h * (0.74 + r() * 0.1), s * (0.14 + r() * 0.12), { tiers: 3 });
    hills(ctx, w, h * 0.9, s * 0.03, '#fff', r);
  } },
  { id: 'minimalGreen', name: 'Minimal Green', draw(ctx, w, h) {
    const s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0f3d2a'], [1, '#0a2a1d']]);
    ctx.strokeStyle = '#f3e3b0'; ctx.lineWidth = s * 0.006; ctx.strokeRect(s * 0.04, s * 0.04, w - s * 0.08, h - s * 0.08); ctx.lineWidth = s * 0.002; ctx.strokeRect(s * 0.06, s * 0.06, w - s * 0.12, h - s * 0.12);
    ctx.fillStyle = '#f3e3b0'; const cx = w / 2, top = h * 0.07, hh = s * 0.17;
    for (let i = 0; i < 3; i++) { const y = top + i * hh * 0.34; const bw = hh * (0.22 + i * 0.16); ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx + bw, y + hh * 0.4); ctx.lineTo(cx - bw, y + hh * 0.4); ctx.closePath(); ctx.fill(); }
    ctx.fillRect(cx - hh * 0.04, top + hh * 1.02, hh * 0.08, hh * 0.14); star5(ctx, cx, top - hh * 0.05, hh * 0.08, '#e8b84a');
  } },
  { id: 'minimalRed', name: 'Minimal Red', draw(ctx, w, h) {
    const s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#b5172d'], [1, '#6f0e1c']]);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < h; y += s * 0.07) for (let x = (Math.round(y / (s * 0.07)) % 2) * s * 0.035; x < w; x += s * 0.07) { ctx.beginPath(); ctx.arc(x, y, s * 0.008, 0, TAU); ctx.fill(); }
    glow(ctx, w / 2, h * 0.2, s * 0.5, 'rgba(255,220,130,.3)'); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = s * 0.006; ctx.beginPath(); ctx.arc(w / 2, h * 0.2, s * 0.13, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(w / 2, h * 0.2, s * 0.105, 0, TAU); ctx.lineWidth = s * 0.002; ctx.stroke();
    star5(ctx, w / 2, h * 0.2, s * 0.06, '#ffe08a'); ctx.fillStyle = '#ffe08a'; ctx.fillRect(s * 0.06, h - s * 0.09, w - s * 0.12, s * 0.004);
  } },
  { id: 'candy', name: 'Candy Cane Stripes', draw(ctx, w, h) {
    const s = Math.min(w, h);
    ctx.fillStyle = '#fff8f0'; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.55); ctx.fillStyle = '#d7263d'; const sw = s * 0.09;
    for (let x = -w - h; x < w + h; x += sw * 2) ctx.fillRect(x, -h - w, sw, (h + w) * 2); ctx.restore();
    ctx.fillStyle = 'rgba(31,138,91,.92)'; ctx.fillRect(0, 0, w, s * 0.05); ctx.fillRect(0, h - s * 0.05, w, s * 0.05);
    for (let i = 0; i < 9; i++) { ball(ctx, w * (0.05 + i * 0.113), s * 0.065, s * 0.015, i % 2 ? '#ffd166' : '#d7263d'); }
  } },
  { id: 'bokeh', name: 'Twinkle Lights', draw(ctx, w, h) {
    const r = rng(1212), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0a0f2c'], [1, '#1b1445']]);
    const cols = ['#ff4d5f', '#ffd166', '#4cd9a0', '#6ec1ff', '#ff9ff3'];
    for (let i = 0; i < 46; i++) { const c = cols[i % 5]; const x = r() * w, y = r() * h, rad = s * (0.02 + r() * 0.07); const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, c); g.addColorStop(0.6, c + '66'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.45 + r() * 0.4; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = s * 0.003; ctx.beginPath(); ctx.moveTo(0, h * 0.05); for (let x = 0; x <= w; x += 10) ctx.lineTo(x, h * 0.05 + Math.sin(x / w * 7) * h * 0.03); ctx.stroke();
    for (let i = 0; i < 14; i++) { const x = (i + 0.5) * (w / 14); const y = h * 0.05 + Math.sin(x / w * 7) * h * 0.03; const c = cols[i % 5]; glow(ctx, x, y + s * 0.02, s * 0.06, c + 'aa'); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y + s * 0.02, s * 0.01, s * 0.016, 0, 0, TAU); ctx.fill(); }
  } },
  { id: 'aurora', name: 'Northern Lights', draw(ctx, w, h) {
    const r = rng(1313), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#030a1f'], [1, '#0e2a4f']]); stars(ctx, w, h, 140, r, h * 0.7);
    [['rgba(80,255,170,', 0.22], ['rgba(110,150,255,', 0.3], ['rgba(190,110,255,', 0.4]].forEach(([c, y0], k) => {
      for (let x = 0; x < w; x += 4) { const yy = h * y0 + Math.sin(x / w * 5 + k * 1.7) * h * 0.06 + Math.sin(x / w * 11 + k) * h * 0.02; const g = ctx.createLinearGradient(0, yy - h * 0.18, 0, yy + h * 0.2); g.addColorStop(0, c + '0)'); g.addColorStop(0.5, c + '0.4)'); g.addColorStop(1, c + '0)'); ctx.fillStyle = g; ctx.fillRect(x, yy - h * 0.18, 4, h * 0.38); }
    });
    hills(ctx, w, h * 0.82, s * 0.05, '#e6eefc', r); for (let i = 0; i < 7; i++) pine(ctx, w * (0.05 + i * 0.15), h * (0.9 + r() * 0.03), s * (0.15 + r() * 0.1), { tiers: 3, a: '#06281c', b: '#0b3b2a' });
    ctx.fillStyle = '#f4f8ff'; ctx.fillRect(0, h * 0.94, w, h * 0.06);
  } },
  { id: 'snowman', name: 'Friendly Snowman', draw(ctx, w, h) {
    const r = rng(21), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#14275e'], [1, '#6f94d6']]); stars(ctx, w, h, 90, r, h * 0.5);
    hills(ctx, w, h * 0.74, s * 0.05, '#e9f2ff', r); hills(ctx, w, h * 0.86, s * 0.04, '#fff', r);
    const cx = w / 2, by = h * 0.86, r1 = s * 0.17, r2 = s * 0.125, r3 = s * 0.09;
    const y1 = by - r1 * 0.6, y2 = y1 - r1 - r2 * 0.5, y3 = y2 - r2 - r3 * 0.5;
    [[y1, r1], [y2, r2], [y3, r3]].forEach(([y, rr]) => { const g = ctx.createRadialGradient(cx - rr * 0.3, y - rr * 0.3, rr * 0.1, cx, y, rr); g.addColorStop(0, '#fff'); g.addColorStop(1, '#b9cdee'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, y, rr, 0, TAU); ctx.fill(); });
    ctx.fillStyle = '#222'; [-1, 1].forEach((k) => { ctx.beginPath(); ctx.arc(cx + k * r3 * 0.35, y3 - r3 * 0.15, r3 * 0.08, 0, TAU); ctx.fill(); });
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, y2 - r2 * 0.3 + i * r2 * 0.4, r2 * 0.07, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.moveTo(cx, y3); ctx.lineTo(cx + r3 * 0.9, y3 + r3 * 0.15); ctx.lineTo(cx, y3 + r3 * 0.3); ctx.fill();
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.ellipse(cx, y3 + r3 * 0.85, r3 * 1.05, r3 * 0.22, 0, 0, TAU); ctx.fill(); ctx.fillRect(cx + r3 * 0.3, y3 + r3 * 0.85, r3 * 0.35, r3 * 1.1);
    ctx.fillStyle = '#1b1b1b'; ctx.fillRect(cx - r3 * 1.1, y3 - r3 * 0.9, r3 * 2.2, r3 * 0.2); ctx.fillRect(cx - r3 * 0.65, y3 - r3 * 1.9, r3 * 1.3, r3 * 1.05);
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = s * 0.008; ctx.lineCap = 'round'; [-1, 1].forEach((k) => { ctx.beginPath(); ctx.moveTo(cx + k * r2 * 0.9, y2); ctx.lineTo(cx + k * r2 * 2, y2 - r2 * 0.7); ctx.stroke(); });
    for (let i = 0; i < 70; i++) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 1.5 + r() * 3, 0, TAU); ctx.fill(); }
  } },
  { id: 'wreath', name: 'Holly Wreath', draw(ctx, w, h) {
    const r = rng(22), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#5a0f1c'], [1, '#2a0710']]);
    const cx = w / 2, cy = h * 0.42, R = s * 0.36;
    for (let i = 0; i < 260; i++) { const a = r() * TAU, d = R + (r() - 0.5) * s * 0.1; ctx.save(); ctx.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.rotate(a + r()); ctx.fillStyle = r() > 0.5 ? '#146b3a' : '#1f8a50'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.035, s * 0.014, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    for (let i = 0; i < 30; i++) { const a = r() * TAU, d = R + (r() - 0.5) * s * 0.08; ctx.fillStyle = '#e8283f'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s * 0.012, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.ellipse(cx - s * 0.06, cy + R, s * 0.07, s * 0.045, -0.4, 0, TAU); ctx.ellipse(cx + s * 0.06, cy + R, s * 0.07, s * 0.045, 0.4, 0, TAU); ctx.fill(); ctx.fillRect(cx - s * 0.015, cy + R - s * 0.02, s * 0.03, s * 0.12);
    stars(ctx, w, h, 40, r);
  } },
  { id: 'gingerbread', name: 'Gingerbread House', draw(ctx, w, h) {
    const r = rng(23), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#2b1a4f'], [1, '#c9758a']]); stars(ctx, w, h, 60, r, h * 0.4);
    hills(ctx, w, h * 0.8, s * 0.04, '#fff', r);
    const x = w / 2, y = h * 0.82, hs = s * 0.5;
    ctx.fillStyle = '#9a5a2c'; ctx.fillRect(x - hs / 2, y - hs * 0.55, hs, hs * 0.55);
    ctx.fillStyle = '#7a3f1d'; ctx.beginPath(); ctx.moveTo(x - hs * 0.62, y - hs * 0.52); ctx.lineTo(x, y - hs * 1.05); ctx.lineTo(x + hs * 0.62, y - hs * 0.52); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = hs * 0.035; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - hs * 0.62, y - hs * 0.52); ctx.lineTo(x, y - hs * 1.05); ctx.lineTo(x + hs * 0.62, y - hs * 0.52); ctx.stroke();
    ['#e8283f', '#3ec97b', '#ffd166', '#6ec1ff'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x - hs * 0.3 + i * hs * 0.2, y - hs * 0.58, hs * 0.03, 0, TAU); ctx.fill(); });
    ctx.fillStyle = '#ffd166'; [-0.25, 0.25].forEach((k) => { glow(ctx, x + k * hs, y - hs * 0.3, hs * 0.25, 'rgba(255,200,90,.4)'); ctx.fillRect(x + k * hs - hs * 0.07, y - hs * 0.36, hs * 0.14, hs * 0.14); });
    ctx.fillStyle = '#fff'; ctx.fillRect(x - hs * 0.08, y - hs * 0.28, hs * 0.16, hs * 0.28);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#e8283f' : '#fff'; ctx.fillRect(x - hs * 0.5 + i * hs * 0.17, y - hs * 0.55, hs * 0.08, hs * 0.04); }
    for (let i = 0; i < 80; i++) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 1 + r() * 2.5, 0, TAU); ctx.fill(); }
  } },
  { id: 'stockings', name: 'Hanging Stockings', draw(ctx, w, h) {
    const r = rng(24), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#4a1620'], [1, '#210910']]);
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(0, h * 0.2, w, s * 0.03); ctx.fillStyle = '#1f7a4a'; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.ellipse((i + 0.5) * w / 30, h * 0.2, w / 60, s * 0.018, 0, 0, TAU); ctx.fill(); }
    const cols = [['#d7263d', '#fff'], ['#1f8a5b', '#ffd166'], ['#3a6fe0', '#fff']];
    cols.forEach(([c, t], i) => { const x = w * (0.2 + i * 0.3), top = h * 0.23, sw = s * 0.12, sh = s * 0.3; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - sw / 2, top); ctx.lineTo(x + sw / 2, top); ctx.lineTo(x + sw / 2, top + sh * 0.7); ctx.quadraticCurveTo(x + sw / 2, top + sh, x - sw * 0.5, top + sh); ctx.quadraticCurveTo(x - sw * 0.1, top + sh, x - sw * 0.5, top + sh * 0.8); ctx.closePath(); ctx.fill(); ctx.fillStyle = t; ctx.fillRect(x - sw * 0.55, top - sh * 0.02, sw * 1.1, sh * 0.15); star5(ctx, x, top + sh * 0.45, sw * 0.18, t); });
    glow(ctx, w * 0.5, h * 0.8, s * 0.5, 'rgba(255,150,60,.35)'); for (let i = 0; i < 4; i++) giftBox(ctx, w * (0.2 + i * 0.2), h * 0.93, s * (0.1 + r() * 0.05), ['#d7263d', '#1f8a5b', '#3a6fe0', '#b05cff'][i], '#ffd166');
    stars(ctx, w, h, 20, r, h * 0.2);
  } },
  { id: 'candles', name: 'Candlelight', draw(ctx, w, h) {
    const r = rng(25), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0c0a1c'], [1, '#2a1630']]);
    for (let i = 0; i < 5; i++) { const x = w * (0.14 + i * 0.18), cw = s * 0.07, ch = s * (0.18 + r() * 0.2), y = h * 0.8; glow(ctx, x, y - ch - s * 0.03, s * 0.3, 'rgba(255,170,60,.4)'); ctx.fillStyle = ['#fff3dc', '#d7263d', '#fff3dc', '#1f8a5b', '#fff3dc'][i]; ctx.fillRect(x - cw / 2, y - ch, cw, ch); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(x, y - ch - s * 0.025, cw * 0.18, s * 0.03, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff6b0'; ctx.beginPath(); ctx.ellipse(x, y - ch - s * 0.02, cw * 0.09, s * 0.017, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#1f6b44'; ctx.fillRect(0, h * 0.8, w, h * 0.2); for (let i = 0; i < 40; i++) { ctx.fillStyle = '#e8283f'; ctx.beginPath(); ctx.arc(r() * w, h * 0.8 + r() * h * 0.05, s * 0.01, 0, TAU); ctx.fill(); }
    stars(ctx, w, h, 50, r, h * 0.5);
  } },
  { id: 'rudolph', name: 'Rudolph Night', draw(ctx, w, h) {
    const r = rng(26), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0b1230'], [1, '#2d4a8f']]); stars(ctx, w, h, 130, r, h * 0.6);
    hills(ctx, w, h * 0.82, s * 0.05, '#eaf2ff', r);
    const cx = w / 2, cy = h * 0.55, hr = s * 0.2;
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = s * 0.02; ctx.lineCap = 'round'; [-1, 1].forEach((k) => { ctx.beginPath(); ctx.moveTo(cx + k * hr * 0.5, cy - hr * 0.7); ctx.lineTo(cx + k * hr * 0.9, cy - hr * 1.5); ctx.moveTo(cx + k * hr * 0.75, cy - hr * 1.15); ctx.lineTo(cx + k * hr * 1.2, cy - hr * 1.25); ctx.moveTo(cx + k * hr * 0.9, cy - hr * 1.5); ctx.lineTo(cx + k * hr * 0.7, cy - hr * 1.8); ctx.stroke(); });
    ctx.fillStyle = '#9a6234'; ctx.beginPath(); ctx.ellipse(cx, cy, hr * 0.85, hr, 0, 0, TAU); ctx.fill();
    [-1, 1].forEach((k) => { ctx.beginPath(); ctx.ellipse(cx + k * hr * 0.85, cy - hr * 0.55, hr * 0.3, hr * 0.14, k * 0.5, 0, TAU); ctx.fill(); });
    ctx.fillStyle = '#fff'; [-1, 1].forEach((k) => { ctx.beginPath(); ctx.arc(cx + k * hr * 0.33, cy - hr * 0.2, hr * 0.14, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx + k * hr * 0.33, cy - hr * 0.2, hr * 0.07, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; });
    glow(ctx, cx, cy + hr * 0.45, hr * 0.7, 'rgba(255,40,40,.65)'); ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(cx, cy + hr * 0.45, hr * 0.16, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.ellipse(cx, cy + hr * 0.85, hr * 0.4, hr * 0.22, 0, 0, TAU); ctx.fill();
  } },
  { id: 'holly', name: 'Holly Pattern', draw(ctx, w, h) {
    const r = rng(27), s = Math.min(w, h);
    ctx.fillStyle = '#0f4a2e'; ctx.fillRect(0, 0, w, h);
    const step = s * 0.14;
    for (let y = 0; y < h + step; y += step) for (let x = 0; x < w + step; x += step) {
      const ox = x + ((y / step) % 2 ? step / 2 : 0); ctx.save(); ctx.translate(ox, y); ctx.rotate((r() - 0.5) * 0.4);
      ctx.fillStyle = '#1f8a50'; [-1, 1].forEach((k) => { ctx.beginPath(); ctx.ellipse(k * step * 0.14, 0, step * 0.16, step * 0.07, k * 0.5, 0, TAU); ctx.fill(); });
      ctx.fillStyle = '#e8283f'; ctx.beginPath(); ctx.arc(0, step * 0.02, step * 0.05, 0, TAU); ctx.arc(step * 0.07, step * 0.07, step * 0.045, 0, TAU); ctx.fill(); ctx.restore();
    }
    const v = ctx.createRadialGradient(w / 2, h / 2, s * 0.2, w / 2, h / 2, Math.max(w, h) * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
  } },
  { id: 'cabin', name: 'Log Cabin', draw(ctx, w, h) {
    const r = rng(28), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#101c44'], [1, '#4f6fb5']]); stars(ctx, w, h, 100, r, h * 0.5);
    hills(ctx, w, h * 0.7, s * 0.07, '#dfe9fb', r); hills(ctx, w, h * 0.84, s * 0.04, '#fff', r);
    const x = w * 0.5, y = h * 0.84, cs = s * 0.42;
    ctx.fillStyle = '#6b3f1f'; ctx.fillRect(x - cs / 2, y - cs * 0.55, cs, cs * 0.55); for (let i = 1; i < 5; i++) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - cs / 2, y - cs * 0.55 + i * cs * 0.11, cs, 2); }
    ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.moveTo(x - cs * 0.6, y - cs * 0.52); ctx.lineTo(x, y - cs * 1.0); ctx.lineTo(x + cs * 0.6, y - cs * 0.52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - cs * 0.6, y - cs * 0.52); ctx.lineTo(x, y - cs * 1.0); ctx.lineTo(x + cs * 0.6, y - cs * 0.52); ctx.lineTo(x + cs * 0.5, y - cs * 0.52); ctx.lineTo(x, y - cs * 0.9); ctx.lineTo(x - cs * 0.5, y - cs * 0.52); ctx.fill();
    glow(ctx, x - cs * 0.2, y - cs * 0.3, cs * 0.3, 'rgba(255,190,80,.5)'); ctx.fillStyle = '#ffd166'; ctx.fillRect(x - cs * 0.3, y - cs * 0.38, cs * 0.2, cs * 0.18);
    ctx.fillStyle = '#4a2a14'; ctx.fillRect(x + cs * 0.1, y - cs * 0.3, cs * 0.16, cs * 0.3);
    ctx.fillStyle = '#4a4a55'; ctx.fillRect(x + cs * 0.25, y - cs * 1.0, cs * 0.09, cs * 0.25);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 - i * 0.07})`; ctx.beginPath(); ctx.arc(x + cs * 0.3 + i * cs * 0.04, y - cs * 1.08 - i * cs * 0.09, cs * (0.05 + i * 0.02), 0, TAU); ctx.fill(); }
    pine(ctx, w * 0.12, h * 0.86, s * 0.3, { tiers: 3 }); pine(ctx, w * 0.88, h * 0.87, s * 0.34, { tiers: 3 });
  } },
  { id: 'goldstar', name: 'Golden Star Night', draw(ctx, w, h) {
    const r = rng(29), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#050a22'], [1, '#1b2a66']]); stars(ctx, w, h, 160, r);
    const cx = w / 2, cy = h * 0.32;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * s * 0.7, cy + Math.sin(a) * s * 0.7); g.addColorStop(0, 'rgba(255,220,120,.35)'); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.strokeStyle = g; ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * s * 0.7, cy + Math.sin(a) * s * 0.7); ctx.stroke(); }
    glow(ctx, cx, cy, s * 0.4, 'rgba(255,210,100,.6)'); star5(ctx, cx, cy, s * 0.17, '#ffd166'); star5(ctx, cx, cy, s * 0.1, '#fff3c4');
    hills(ctx, w, h * 0.88, s * 0.04, '#0b1a3d', r); for (let i = 0; i < 4; i++) pine(ctx, w * (0.15 + i * 0.23), h * 0.92, s * 0.3, { snow: false, a: '#08331f', b: '#0c4a2c' });
  } },
  { id: 'baubles', name: 'Hanging Baubles', draw(ctx, w, h) {
    const r = rng(30), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#7a0f26'], [1, '#2a0814']]);
    const cols = ['#ffd166', '#e8283f', '#3ec97b', '#6ec1ff', '#b05cff', '#fff3c4'];
    for (let i = 0; i < 9; i++) { const x = w * (0.08 + (i / 8) * 0.84), len = h * (0.15 + r() * 0.45), rad = s * (0.05 + r() * 0.035); ctx.strokeStyle = 'rgba(255,230,150,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, len); ctx.stroke(); ball(ctx, x, len + rad * 1.2, rad, cols[i % cols.length]); }
    stars(ctx, w, h, 40, r); glow(ctx, w / 2, h, s * 0.6, 'rgba(255,170,60,.25)');
  } },
  { id: 'cocoa', name: 'Hot Cocoa', draw(ctx, w, h) {
    const r = rng(31), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#3a2a4a'], [1, '#c9855f']]);
    const cx = w / 2, cy = h * 0.6, cw = s * 0.34, ch = s * 0.3;
    ctx.fillStyle = '#e8e2d6'; ctx.beginPath(); ctx.moveTo(cx - cw / 2, cy - ch / 2); ctx.lineTo(cx + cw / 2, cy - ch / 2); ctx.quadraticCurveTo(cx + cw / 2, cy + ch / 2, cx, cy + ch / 2); ctx.quadraticCurveTo(cx - cw / 2, cy + ch / 2, cx - cw / 2, cy - ch / 2); ctx.fill();
    ctx.strokeStyle = '#e8e2d6'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.arc(cx + cw / 2, cy - ch * 0.05, ch * 0.22, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = '#4a2a18'; ctx.beginPath(); ctx.ellipse(cx, cy - ch / 2, cw / 2, ch * 0.1, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - cw * 0.3 + i * cw * 0.12, cy - ch / 2 + (i % 2) * 3, s * 0.03, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#d7263d'; for (let i = 0; i < 4; i++) ctx.fillRect(cx - cw / 2 + cw * 0.1 + i * cw * 0.22, cy - ch * 0.1, cw * 0.1, ch * 0.25);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = s * 0.01; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - cw * 0.2 + i * cw * 0.2, cy - ch * 0.6); ctx.bezierCurveTo(cx - cw * 0.3 + i * cw * 0.2, cy - ch * 0.9, cx - cw * 0.1 + i * cw * 0.2, cy - ch * 1.1, cx - cw * 0.2 + i * cw * 0.2, cy - ch * 1.5); ctx.stroke(); }
    for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 1 + r() * 2.5, 0, TAU); ctx.fill(); }
  } },
  { id: 'santahat', name: 'Santa Hat', draw(ctx, w, h) {
    const r = rng(32), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#1a5a3a'], [1, '#0a2e1e']]);
    const cx = w / 2, cy = h * 0.5, hs = s * 0.5;
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(cx - hs * 0.5, cy + hs * 0.2); ctx.quadraticCurveTo(cx - hs * 0.4, cy - hs * 0.7, cx + hs * 0.4, cy - hs * 0.55); ctx.quadraticCurveTo(cx + hs * 0.75, cy - hs * 0.35, cx + hs * 0.65, cy + hs * 0.05); ctx.lineTo(cx + hs * 0.5, cy + hs * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx, cy + hs * 0.22, hs * 0.58, hs * 0.13, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx + hs * 0.65, cy + hs * 0.02, hs * 0.13, 0, TAU); ctx.fill();
    for (let i = 0; i < 100; i++) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 1 + r() * 3, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 6; i++) star5(ctx, r() * w, r() * h, s * 0.02, '#ffd166');
  } },
  { id: 'sleighmoon', name: 'Sleigh Over the Moon', draw(ctx, w, h) {
    const r = rng(41), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#050b2e'], [0.7, '#1c3a85'], [1, '#3d6bb8']]);
    for (let i = 0; i < 140; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; ctx.beginPath(); ctx.arc(r() * w, r() * h * 0.8, 0.8 + r() * 2.4, 0, TAU); ctx.fill(); }
    const mx = w * 0.5, my = h * 0.38, mr = s * 0.28; const g = ctx.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 2); g.addColorStop(0, 'rgba(255,244,200,.35)'); g.addColorStop(1, 'rgba(255,244,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0a1230'; const u = s * 0.05, sx = mx - u * 2, sy = my + u * 0.5;
    for (let d = 0; d < 3; d++) { ctx.beginPath(); ctx.ellipse(sx + u * (3.2 + d * 1.5), sy - d * u * 0.15, u * 0.7, u * 0.42, 0, 0, TAU); ctx.fill(); ctx.fillRect(sx + u * (3.5 + d * 1.5), sy - u * 0.9, u * 0.12, u * 0.6); }
    ctx.beginPath(); ctx.ellipse(sx, sy, u * 1.5, u * 0.65, 0, 0, TAU); ctx.fill(); ctx.fillRect(sx - u * 1.8, sy + u * 0.6, u * 3.4, u * 0.14);
    ctx.fillStyle = '#e8f0ff'; ctx.beginPath(); ctx.moveTo(0, h); for (let i = 0; i <= w; i += 16) ctx.lineTo(i, h * 0.86 + Math.sin(i / (w * 0.1)) * h * 0.02); ctx.lineTo(w, h); ctx.fill();
  } },
  { id: 'penguin', name: 'Cozy Penguin', draw(ctx, w, h) {
    const r = rng(42), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#a8d8ff'], [1, '#e8f4ff']]);
    for (let i = 0; i < 70; i++) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 1 + r() * 3, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#f7fbff'; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.86, w * 0.7, h * 0.14, 0, 0, TAU); ctx.fill();
    const cx = w / 2, cy = h * 0.6, ps = s * 0.3;
    ctx.fillStyle = '#1b2438'; ctx.beginPath(); ctx.ellipse(cx, cy, ps * 0.6, ps * 0.85, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx, cy + ps * 0.12, ps * 0.42, ps * 0.65, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffa31a'; ctx.beginPath(); ctx.moveTo(cx - ps * 0.12, cy - ps * 0.55); ctx.lineTo(cx + ps * 0.12, cy - ps * 0.55); ctx.lineTo(cx, cy - ps * 0.4); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx - ps * 0.25, cy + ps * 0.85, ps * 0.2, ps * 0.08, 0, 0, TAU); ctx.ellipse(cx + ps * 0.25, cy + ps * 0.85, ps * 0.2, ps * 0.08, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - ps * 0.2, cy - ps * 0.68, ps * 0.09, 0, TAU); ctx.arc(cx + ps * 0.2, cy - ps * 0.68, ps * 0.09, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx - ps * 0.19, cy - ps * 0.68, ps * 0.045, 0, TAU); ctx.arc(cx + ps * 0.19, cy - ps * 0.68, ps * 0.045, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d7263d'; ctx.fillRect(cx - ps * 0.5, cy - ps * 0.32, ps, ps * 0.16); ctx.fillRect(cx + ps * 0.15, cy - ps * 0.2, ps * 0.16, ps * 0.4);
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(cx - ps * 0.5, cy - ps * 0.8); ctx.lineTo(cx, cy - ps * 1.3); ctx.lineTo(cx + ps * 0.5, cy - ps * 0.8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy - ps * 1.3, ps * 0.08, 0, TAU); ctx.fill(); ctx.fillRect(cx - ps * 0.52, cy - ps * 0.86, ps * 1.04, ps * 0.1);
  } },
  { id: 'bigbauble', name: 'Giant Bauble', draw(ctx, w, h) {
    const r = rng(43), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0e3b2a'], [1, '#061a12']]);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,215,120,${0.1 + r() * 0.35})`; ctx.beginPath(); ctx.arc(r() * w, r() * h, 6 + r() * 26, 0, TAU); ctx.fill(); }
    const cx = w / 2, cy = h * 0.52, R = s * 0.34;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cy - R); ctx.stroke(); ctx.fillStyle = '#ffd166'; ctx.fillRect(cx - R * 0.14, cy - R - R * 0.1, R * 0.28, R * 0.14);
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R); g.addColorStop(0, '#ff7b86'); g.addColorStop(0.5, '#d7263d'); g.addColorStop(1, '#7a0f20'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.28, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.4, cy - R * 0.42, R * 0.14, R * 0.26, -0.7, 0, TAU); ctx.fill();
  } },
  { id: 'mistletoe', name: 'Mistletoe', draw(ctx, w, h) {
    const r = rng(44), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#f9efe0'], [1, '#e8d6bd']]);
    ctx.strokeStyle = '#2d6a3e'; ctx.lineWidth = s * 0.012; ctx.lineCap = 'round';
    const bx = w / 2, by = h * 0.22; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, by); ctx.stroke();
    for (let i = 0; i < 14; i++) { const a = Math.PI / 2 + (i - 6.5) * 0.19, len = s * (0.22 + r() * 0.2); const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke(); ctx.fillStyle = i % 2 ? '#3f8f56' : '#2d6a3e'; ctx.beginPath(); ctx.ellipse(ex, ey, s * 0.07, s * 0.027, a, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cfd6cf'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx + (i - 1) * s * 0.05, by + s * 0.05 + (i % 2) * s * 0.03, s * 0.027, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - s * 0.16, by - s * 0.08, bx - s * 0.2, by + s * 0.03); ctx.quadraticCurveTo(bx - s * 0.1, by + s * 0.02, bx, by); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + s * 0.16, by - s * 0.08, bx + s * 0.2, by + s * 0.03); ctx.quadraticCurveTo(bx + s * 0.1, by + s * 0.02, bx, by); ctx.fill(); ctx.beginPath(); ctx.arc(bx, by, s * 0.03, 0, TAU); ctx.fill();
  } },
  { id: 'church', name: 'Snowy Church', draw(ctx, w, h) {
    const r = rng(45), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#0a1740'], [0.8, '#34549c'], [1, '#6f8fd0']]);
    for (let i = 0; i < 100; i++) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 0.8 + r() * 2.4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#f2f7ff'; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.95, w * 0.8, h * 0.18, 0, 0, TAU); ctx.fill();
    const cx = w / 2, by = h * 0.82, cw = s * 0.34, ch = s * 0.26;
    ctx.fillStyle = '#8a6a4f'; ctx.fillRect(cx - cw / 2, by - ch, cw, ch); ctx.fillStyle = '#f2f7ff'; ctx.beginPath(); ctx.moveTo(cx - cw * 0.6, by - ch); ctx.lineTo(cx, by - ch * 1.55); ctx.lineTo(cx + cw * 0.6, by - ch); ctx.fill();
    ctx.fillStyle = '#8a6a4f'; ctx.fillRect(cx - cw * 0.12, by - ch * 2.2, cw * 0.24, ch * 0.9); ctx.fillStyle = '#f2f7ff'; ctx.beginPath(); ctx.moveTo(cx - cw * 0.17, by - ch * 2.2); ctx.lineTo(cx, by - ch * 2.75); ctx.lineTo(cx + cw * 0.17, by - ch * 2.2); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, by - ch * 2.75); ctx.lineTo(cx, by - ch * 2.95); ctx.moveTo(cx - 8, by - ch * 2.87); ctx.lineTo(cx + 8, by - ch * 2.87); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(cx - cw * 0.3, by - ch * 0.7, cw * 0.14, ch * 0.35); ctx.fillRect(cx + cw * 0.16, by - ch * 0.7, cw * 0.14, ch * 0.35); ctx.beginPath(); ctx.arc(cx, by - ch * 0.3, cw * 0.1, Math.PI, 0); ctx.fillRect(cx - cw * 0.1, by - ch * 0.3, cw * 0.2, ch * 0.3); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.16, s * 0.06, 0, TAU); ctx.fill();
  } },
  { id: 'cookies', name: 'Gingerbread Cookies', draw(ctx, w, h) {
    const r = rng(46), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#f6e7cf'], [1, '#e9d0ac']]);
    for (let i = 0; i < 14; i++) {
      const x = r() * w, y = r() * h, k = s * (0.06 + r() * 0.05), kind = i % 3; ctx.save(); ctx.translate(x, y); ctx.rotate(r() * 6.3); ctx.fillStyle = '#b8743a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      if (kind === 0) { ctx.beginPath(); ctx.arc(0, -k, k * 0.45, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillRect(-k * 0.6, -k * 0.5, k * 1.2, k * 0.5); ctx.fillRect(-k * 1.1, -k * 0.5, k * 0.6, k * 0.25); ctx.fillRect(k * 0.5, -k * 0.5, k * 0.6, k * 0.25); ctx.fillRect(-k * 0.5, 0, k * 0.4, k * 0.8); ctx.fillRect(k * 0.1, 0, k * 0.4, k * 0.8); }
      else if (kind === 1) { star5(ctx, 0, 0, k, '#b8743a'); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(0, -k * 1.1); ctx.lineTo(k * 0.8, k * 0.6); ctx.lineTo(-k * 0.8, k * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.arc(0, kind === 0 ? -k * 0.95 : 0, k * 0.08, 0, TAU); ctx.fill(); ctx.restore();
    }
  } },
  { id: 'frostwindow', name: 'Frosted Window', draw(ctx, w, h) {
    const r = rng(47), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#ffb35a'], [0.5, '#7a4a3a'], [1, '#1c2a55']]);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,220,140,${0.15 + r() * 0.4})`; ctx.beginPath(); ctx.arc(r() * w, r() * h, 8 + r() * 30, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(235,248,255,.9)'; ctx.lineWidth = 2;
    for (let k = 0; k < 26; k++) { const x0 = r() < 0.5 ? 0 : w, y0 = r() * h; let x = x0, y = y0; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 14; j++) { x += (w / 2 - x) * 0.06 + (r() - 0.5) * 26; y += (r() - 0.5) * 30; ctx.lineTo(x, y); if (j % 3 === 0) { ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 50); ctx.moveTo(x, y); } } ctx.stroke(); }
    ctx.fillStyle = 'rgba(240,250,255,.18)'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = s * 0.025; ctx.strokeRect(s * 0.02, s * 0.02, w - s * 0.04, h - s * 0.04); ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
  } },
  { id: 'nightfireworks', name: 'Festive Fireworks', draw(ctx, w, h) {
    const r = rng(48), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#03061a'], [1, '#1b2a66']]);
    const cols = ['#ff4d5e', '#ffd166', '#5aa9ff', '#7dffb2', '#d58bff'];
    for (let b = 0; b < 6; b++) { const cx = w * (0.15 + r() * 0.7), cy = h * (0.15 + r() * 0.45), R = s * (0.1 + r() * 0.1), c = cols[b % 5]; for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU, d = R * (0.6 + 0.4 * r()); ctx.strokeStyle = c; ctx.globalAlpha = 0.9; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3); ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3.5, 0, TAU); ctx.fill(); } }
    ctx.globalAlpha = 1; ctx.fillStyle = '#05081c'; ctx.beginPath(); ctx.moveTo(0, h); for (let i = 0; i <= 14; i++) ctx.lineTo((w / 14) * i, h * (0.88 - (i % 3) * 0.03)); ctx.lineTo(w, h); ctx.fill();
    for (let i = 0; i < 14; i++) { ctx.fillStyle = '#ffd166'; ctx.fillRect((w / 14) * i + w * 0.02, h * 0.92, 5, 7); }
  } },
  { id: 'lightsgarland', name: 'Light Garland', draw(ctx, w, h) {
    const r = rng(49), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#2a1a12'], [1, '#120a06']]);
    const cols = ['#ff4d5e', '#ffd166', '#5aa9ff', '#7dffb2'];
    for (let row = 0; row < 3; row++) { const y0 = h * (0.12 + row * 0.12), amp = h * 0.05; ctx.strokeStyle = '#1d3a2a'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin((x / w) * 9 + row) * amp; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      for (let i = 0; i < 12; i++) { const x = (i + 0.5) * (w / 12), y = y0 + Math.sin((x / w) * 9 + row) * amp + 14, c = cols[(i + row) % 4]; const g = ctx.createRadialGradient(x, y, 0, x, y, s * 0.06); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 0.06, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, s * 0.014, s * 0.022, 0, 0, TAU); ctx.fill(); } }
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(r() * w, h * (0.5 + r() * 0.5), 1 + r() * 2.4, 0, TAU); ctx.fill(); }
  } },
  { id: 'pinebranch', name: 'Pine Branches', draw(ctx, w, h) {
    const r = rng(50), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#f4f1ea'], [1, '#e3ded2']]);
    const branch = (x0, y0, ang, len) => { ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang); ctx.strokeStyle = '#5a3d25'; ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke(); for (let i = 0; i < 26; i++) { const x = (i / 26) * len, nl = s * (0.07 + 0.04 * (1 - i / 26)); for (const sg of [-1, 1]) { ctx.strokeStyle = i % 2 ? '#1f6b43' : '#2f8a58'; ctx.lineWidth = s * 0.006; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + nl * 0.5, sg * nl); ctx.stroke(); } } ctx.restore(); };
    branch(-s * 0.05, h * 0.08, 0.5, s * 0.8); branch(w + s * 0.05, h * 0.92, Math.PI + 0.5, s * 0.8);
    for (const [x, y] of [[w * 0.22, h * 0.2], [w * 0.78, h * 0.8]]) { ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.ellipse(x, y, s * 0.04, s * 0.06, 0.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4a2c16'; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x - s * 0.04, y + k * s * 0.02); ctx.lineTo(x + s * 0.04, y + k * s * 0.02); ctx.stroke(); } }
    for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 1.5 + r() * 3, 0, TAU); ctx.fill(); }
  } },
  { id: 'snowglobe', name: 'Snow Globe', draw(ctx, w, h) {
    const r = rng(51), s = Math.min(w, h);
    grad(ctx, w, h, [[0, '#2a1230'], [1, '#12081a']]);
    const cx = w / 2, cy = h * 0.46, R = s * 0.36;
    const g = ctx.createRadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R); g.addColorStop(0, '#5f8fe0'); g.addColorStop(1, '#1b2f6e'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.fillStyle = '#f2f7ff'; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.85, R, R * 0.4, 0, 0, TAU); ctx.fill();
    for (let k = 0; k < 3; k++) { const ty = cy + R * 0.7 - k * R * 0.28, tw = R * (0.42 - k * 0.1); ctx.fillStyle = '#127a4a'; ctx.beginPath(); ctx.moveTo(cx, ty - R * 0.34); ctx.lineTo(cx + tw, ty); ctx.lineTo(cx - tw, ty); ctx.fill(); }
    star5(ctx, cx, cy - R * 0.28, R * 0.1, '#ffd166');
    for (let i = 0; i < 70; i++) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * 2 * R, cy + (r() - 0.5) * 2 * R, 1 + r() * 2.6, 0, TAU); ctx.fill(); } ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.45, cy - R * 0.5, R * 0.12, R * 0.26, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7a1f2e'; ctx.fillRect(cx - R * 0.75, cy + R * 0.95, R * 1.5, R * 0.3); ctx.fillStyle = '#ffd166'; ctx.fillRect(cx - R * 0.75, cy + R * 0.95, R * 1.5, R * 0.05);
  } },
];

// Particle compositions reuse the Hand Particles engine's shape generators.
export const PARTICLE_BACKGROUNDS = [
  { id: 'p-tree', shape: 'tree', name: 'Particle Tree' },
  { id: 'p-snowflake', shape: 'snowflake', name: 'Particle Snowflake' },
  { id: 'p-heart', shape: 'heart', name: 'Particle Heart' },
  { id: 'p-galaxy', shape: 'galaxy', name: 'Particle Galaxy' },
  { id: 'p-2027', shape: 'year2027', name: 'Particle 2027' },
  { id: 'p-fireworks', shape: 'fireworks', name: 'Particle Fireworks' },
];

export const ALL_BACKGROUNDS = [
  ...BACKGROUNDS.map((b) => ({ id: b.id, name: b.name, kind: 'scene' })),
  ...PARTICLE_BACKGROUNDS.map((b) => ({ id: b.id, name: b.name, kind: 'particle', shape: b.shape })),
];

function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c;
}

let spriteCache = null;
function glowSprite() {
  if (spriteCache) return spriteCache;
  const c = makeCanvas(64, 64), x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.85)'); g.addColorStop(0.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  spriteCache = c; return c;
}

async function drawParticles(ctx, w, h, shape, count) {
  const { generateShapeData } = await import('../studio/engine/shapes.js');
  const s = Math.min(w, h);
  grad(ctx, w, h, [[0, '#06091c'], [1, '#101a40']]);
  const r = rng(99); stars(ctx, w, h, 70, r);
  const { positions, colors } = generateShapeData(shape, count, 'MERRY CHRISTMAS 2027');
  // Fit the shape's bounding box into the card, centred slightly above the middle.
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (let i = 0; i < count; i++) { const x = positions[i * 3], y = positions[i * 3 + 1]; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  const bw = Math.max(0.01, maxX - minX), bh = Math.max(0.01, maxY - minY);
  const k = Math.min((w * 0.86) / bw, (h * 0.62) / bh);
  const cx = w / 2 - ((minX + maxX) / 2) * k, cy = h * 0.4 + ((minY + maxY) / 2) * k;
  const sprite = glowSprite(); const size = Math.max(6, s * 0.022);
  ctx.globalCompositeOperation = 'lighter';
  const tint = makeCanvas(1, 1); void tint;
  for (let i = 0; i < count; i++) {
    const x = cx + positions[i * 3] * k, y = cy - positions[i * 3 + 1] * k;
    const cr = colors[i * 3], cg = colors[i * 3 + 1], cb = colors[i * 3 + 2];
    ctx.globalAlpha = 0.5;
    // Tint by drawing the white sprite then multiplying via fillStyle on a tiny rect is costly; use coloured arcs instead.
    ctx.fillStyle = `rgb(${(cr * 255) | 0},${(cg * 255) | 0},${(cb * 255) | 0})`;
    ctx.beginPath(); ctx.arc(x, y, size * 0.32, 0, TAU); ctx.fill();
    if (i % 3 === 0) { ctx.globalAlpha = 0.18; ctx.drawImage(sprite, x - size, y - size, size * 2, size * 2); }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

const cache = new Map();

/** Returns a canvas of exactly (w*scale)×(h*scale) containing the background, drawn at logical size w×h. */
export async function getBackground(id, w, h, scale = 1, particleCount = 9000) {
  const key = `${id}|${w}x${h}@${scale}|${particleCount}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(w * scale, h * scale), ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  const scene = BACKGROUNDS.find((b) => b.id === id);
  if (scene) scene.draw(ctx, w, h);
  else {
    const p = PARTICLE_BACKGROUNDS.find((b) => b.id === id) || PARTICLE_BACKGROUNDS[0];
    await drawParticles(ctx, w, h, p.shape, particleCount);
  }
  if (cache.size > 12) cache.delete(cache.keys().next().value);
  cache.set(key, c);
  return c;
}

/** Cover-fits a user's photo (already decoded) into a background canvas, darkened by `dim` (0..0.8). Stays on device. */
export function photoBackground(img, w, h, scale = 1, dim = 0.25) {
  const c = makeCanvas(w * scale, h * scale), ctx = c.getContext('2d'); ctx.scale(scale, scale);
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const k = Math.max(w / iw, h / ih); const dw = iw * k, dh = ih * k;
  ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.fillStyle = `rgba(5,9,28,${dim})`; ctx.fillRect(0, 0, w, h);
  return c;
}
