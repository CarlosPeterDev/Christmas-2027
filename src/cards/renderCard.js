// Text layout + drawing for the greeting card. The same function renders the live preview
// and the exported PNG, at the same logical size, so they match. Nothing is ever truncated:
// if the message is too long for the card the font shrinks until all of it fits.

export const LAYOUTS = {
  portrait: { label: 'Portrait 9:16', w: 1080, h: 1920 },
  square: { label: 'Square 1:1', w: 1080, h: 1080 },
  landscape: { label: 'Landscape 16:9', w: 1920, h: 1080 },
};

export const FONT = `"Noto Sans Arabic Local", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`;
export const FONT_SETS = {
  modern: { body: `"Cairo", ${FONT}`, head: `"Cairo", ${FONT}` },
  elegant: { body: `"Playfair Display", "Amiri", ${FONT}`, head: `"Playfair Display", "Amiri", ${FONT}` },
  script: { body: `"Playfair Display", "Amiri", ${FONT}`, head: `"Great Vibes", "Amiri", cursive, ${FONT}` },
  traditional: { body: `"Amiri", ${FONT}`, head: `"Amiri", ${FONT}` },
};
export const SERIF = `"Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Noto Sans Arabic Local", serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`;

const RTL_RE = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const LTR_RE = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;

/** Direction from the first strongly-directional character of a paragraph. */
export function detectDir(text) {
  for (const ch of text) {
    if (RTL_RE.test(ch)) return 'rtl';
    if (LTR_RE.test(ch)) return 'ltr';
  }
  return 'ltr';
}

const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
function graphemes(s) { return seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s); }

function wrapParagraph(ctx, text, maxW, dir, measure) {
  ctx.direction = dir;
  if (text === '') return [''];
  const words = text.split(/ +/);
  const lines = [];
  let cur = '';
  const push = () => { lines.push(cur); cur = ''; };
  for (const word of words) {
    if (word === '') continue;
    const cand = cur ? `${cur} ${word}` : word;
    if (measure(cand) <= maxW) { cur = cand; continue; }
    if (cur) push();
    if (measure(word) <= maxW) { cur = word; continue; }
    // Very long word / URL: break between characters (grapheme clusters keep emoji and Arabic joins intact).
    let piece = '';
    for (const g of graphemes(word)) {
      if (piece && measure(piece + g) > maxW) { lines.push(piece); piece = g; } else piece += g;
    }
    cur = piece;
  }
  if (cur || !lines.length) push();
  return lines;
}

function layoutBlock(ctx, text, maxW, measure) {
  const out = [];
  for (const para of String(text).replace(/\r\n?/g, '\n').split('\n')) {
    const dir = detectDir(para);
    wrapParagraph(ctx, para, maxW, dir, measure).forEach((t) => out.push({ t, dir }));
  }
  return out;
}

function labelFor(kind, name) {
  const ar = RTL_RE.test(name);
  return kind === 'to' ? (ar ? 'إلى' : 'To') : (ar ? 'من' : 'From');
}

/**
 * Draws the whole card into ctx (already scaled to logical W×H).
 * `bg` is a canvas with the background (any size, stretched to W×H).
 */
export function drawCard(ctx, state, bg, W, H) {
  const min = Math.min(W, H);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  if (bg) ctx.drawImage(bg, 0, 0, W, H); else { ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, W, H); }

  const message = state.message || '';
  const from = (state.from || '').trim();
  const to = (state.to || '').trim();
  const m = min * 0.055;
  const pad = min * 0.04;
  const innerW = W - 2 * m - 2 * pad;
  const maxH = H - 2 * m - 2 * pad;
  const base = min * 0.052 * state.size;
  const showHeading = state.heading;
  drawOverlays(ctx, state, W, H, min);
  drawFrame(ctx, state.frame, W, H, min);

  const compute = (fs) => {
    const cache = new Map();
    const fset = FONT_SETS[state.font] || FONT_SETS.modern;
    const fontOf = (px, weight = 400, head = false) => `${weight} ${px}px ${head ? fset.head : fset.body}`;
    const measureWith = (font) => (s) => { const k = font + '|' + ctx.direction + '|' + s; let v = cache.get(k); if (v == null) { ctx.font = font; v = ctx.measureText(s).width; cache.set(k, v); } return v; };
    const lh = fs * 1.42;
    const parts = [];
    let height = 0;
    const ttl = (state.title ?? 'Merry Christmas 2027').trim();
    if (showHeading && ttl) {
      const hd = detectDir(ttl);
      let hf = Math.min(fs * (state.font === 'script' ? 1.9 : 1.5), innerW / 8);
      const wt = state.font === 'script' ? 400 : 700;
      ctx.direction = hd;
      while (hf > 6) { ctx.font = fontOf(hf, wt, true); if (ctx.measureText(ttl).width <= innerW) break; hf *= 0.94; }
      parts.push({ kind: 'heading', font: fontOf(hf, wt, true), lines: [{ t: ttl, dir: hd }], lh: hf * 1.3, fs: hf, color: state.accent });
      height += hf * 1.3 + fs * 0.7;
    }
    const sf = fs * 0.86;
    if (to) {
      const f = fontOf(sf, 700); ctx.font = f;
      const lines = layoutBlock(ctx, `${labelFor('to', to)}: ${to}`, innerW, measureWith(f));
      parts.push({ kind: 'to', font: f, lines, lh: sf * 1.4, fs: sf, color: state.accent }); height += lines.length * sf * 1.4 + fs * 0.4;
    }
    if (message) {
      const f = fontOf(fs, 400); ctx.font = f;
      const lines = layoutBlock(ctx, message, innerW, measureWith(f));
      parts.push({ kind: 'message', font: f, lines, lh, fs, color: state.color }); height += lines.length * lh;
    }
    if (from) {
      const f = fontOf(sf, 700); ctx.font = f;
      const lines = layoutBlock(ctx, `${labelFor('from', from)}: ${from}`, innerW, measureWith(f));
      parts.push({ kind: 'from', font: f, lines, lh: sf * 1.4, fs: sf, color: state.accent }); height += lines.length * sf * 1.4 + fs * 0.5;
    }
    return { parts, height };
  };

  // Shrink-to-fit by bisection. Never truncates.
  let fs = base;
  let res = compute(fs);
  let shrunk = false;
  if (res.height > maxH) {
    shrunk = true;
    let lo = 1, hi = base;
    for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (compute(mid).height <= maxH) lo = mid; else hi = mid; }
    fs = lo; res = compute(fs);
  }

  const { parts, height } = res;
  if (parts.length) {
    const ph = height + 2 * pad;
    const py = state.pos === 'top' ? m : state.pos === 'bottom' ? H - m - ph : (H - ph) / 2;
    if (state.panel) {
      ctx.fillStyle = 'rgba(5, 9, 28, 0.74)';
      roundRect(ctx, m, py, W - 2 * m, ph, min * 0.03); ctx.fill();
      ctx.strokeStyle = hexA(state.accent, 0.55); ctx.lineWidth = Math.max(1.5, min * 0.0025); ctx.stroke();
    }
    let y = py + pad;
    ctx.textBaseline = 'alphabetic';
    for (const part of parts) {
      ctx.font = part.font;
      ctx.fillStyle = part.color;
      if (!state.panel) { ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = fs * 0.35; ctx.shadowOffsetY = fs * 0.05; } else ctx.shadowColor = 'transparent';
      const align = part.kind === 'heading' ? 'center' : state.align;
      for (const ln of part.lines) {
        ctx.direction = ln.dir;
        ctx.textAlign = align;
        const x = align === 'center' ? W / 2 : align === 'left' ? m + pad : W - m - pad;
        ctx.fillText(ln.t, x, y + part.lh * 0.78);
        y += part.lh;
      }
      y += part.kind === 'heading' ? fs * 0.7 : part.kind === 'to' ? fs * 0.4 : part.kind === 'message' ? fs * 0.5 : 0;
    }
  }
  drawStickers(ctx, state.stickers, W, H, min);
  ctx.restore();
  return { fontSize: fs, baseSize: base, shrunk, tooSmall: fs < min * 0.017 };
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function hexA(hex, a) {
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function srng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function drawOverlays(ctx, st, W, H, min) {
  if (st.vignette) {
    const v = ctx.createRadialGradient(W / 2, H / 2, min * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.55);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  if (st.snow) { const r = srng(5); ctx.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.4 + r() * 0.5; ctx.beginPath(); ctx.arc(r() * W, r() * H, min * (0.003 + r() * 0.007), 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; }
  if (st.sparkle) {
    const r = srng(9); ctx.fillStyle = '#ffe9a6';
    for (let i = 0; i < 28; i++) { const x = r() * W, y = r() * H, q = min * (0.008 + r() * 0.014); ctx.globalAlpha = 0.5 + r() * 0.5; ctx.beginPath(); ctx.moveTo(x, y - q * 2); ctx.quadraticCurveTo(x, y, x + q * 2, y); ctx.quadraticCurveTo(x, y, x, y + q * 2); ctx.quadraticCurveTo(x, y, x - q * 2, y); ctx.quadraticCurveTo(x, y, x, y - q * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}

function drawFrame(ctx, kind, W, H, min) {
  if (!kind || kind === 'none') return;
  const b = min * 0.022, lw = Math.max(2, min * 0.006);
  ctx.save();
  if (kind === 'gold') {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.5, '#d9a441'); g.addColorStop(1, '#fff3c4');
    ctx.strokeStyle = g; ctx.lineWidth = lw * 1.6; ctx.strokeRect(b, b, W - 2 * b, H - 2 * b); ctx.lineWidth = lw * 0.7; ctx.strokeRect(b * 2, b * 2, W - 4 * b, H - 4 * b);
    ctx.fillStyle = g; [[b * 2, b * 2], [W - b * 2, b * 2], [b * 2, H - b * 2], [W - b * 2, H - b * 2]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, b * 0.9, 0, 6.283); ctx.fill(); });
  } else if (kind === 'candy') {
    const w = b * 1.8; ctx.lineWidth = w; ctx.strokeStyle = '#fff'; ctx.strokeRect(w / 2, w / 2, W - w, H - w);
    ctx.strokeStyle = '#d7263d'; ctx.setLineDash([w * 1.1, w * 1.1]); ctx.strokeRect(w / 2, w / 2, W - w, H - w); ctx.setLineDash([]);
  } else if (kind === 'lights') {
    ctx.strokeStyle = '#243'; ctx.lineWidth = 2; ctx.strokeRect(b, b, W - 2 * b, H - 2 * b);
    const cols = ['#ff4d5e', '#ffd166', '#4cd9a0', '#6ec1ff']; const step = min * 0.07; let i = 0;
    const bulb = (x, y) => { const c = cols[i++ % 4]; const g = ctx.createRadialGradient(x, y, 0, x, y, b * 1.6); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - b * 1.6, y - b * 1.6, b * 3.2, b * 3.2); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, b * 0.55, 0, 6.283); ctx.fill(); };
    for (let x = b; x <= W - b; x += step) { bulb(x, b); bulb(x, H - b); }
    for (let y = b + step; y < H - b; y += step) { bulb(b, y); bulb(W - b, y); }
  } else if (kind === 'holly') {
    const r = srng(3), step = min * 0.05;
    const leaf = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = r() > 0.5 ? '#1f8a50' : '#146b3a'; ctx.beginPath(); ctx.ellipse(0, 0, b * 1.2, b * 0.5, 0, 0, 6.283); ctx.fill(); ctx.restore(); };
    const berry = (x, y) => { ctx.fillStyle = '#e8283f'; ctx.beginPath(); ctx.arc(x, y, b * 0.4, 0, 6.283); ctx.fill(); };
    for (let x = 0; x <= W; x += step) { [b * 1.1, H - b * 1.1].forEach((y) => { leaf(x, y, (r() - 0.5) * 1.2); if (r() > 0.7) berry(x + step / 2, y); }); }
    for (let y = 0; y <= H; y += step) { [b * 1.1, W - b * 1.1].forEach((x) => { leaf(x, y, Math.PI / 2 + (r() - 0.5) * 1.2); if (r() > 0.7) berry(x, y + step / 2); }); }
  } else if (kind === 'snow') {
    const r = srng(4); ctx.fillStyle = '#fff';
    for (let x = 0; x <= W; x += min * 0.035) { const q = b * (0.6 + r() * 1.2); ctx.beginPath(); ctx.arc(x, 0, q, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(x, H, q * 0.8, 0, 6.283); ctx.fill(); }
    for (let y = 0; y <= H; y += min * 0.035) { const q = b * (0.4 + r()); ctx.beginPath(); ctx.arc(0, y, q, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(W, y, q, 0, 6.283); ctx.fill(); }
  }
  ctx.restore();
}

export const STICKER_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
export function stickerPx(min, scale) { return min * 0.12 * scale; }
function drawStickers(ctx, list, W, H, min) {
  if (!list || !list.length) return;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr'; ctx.shadowColor = 'transparent';
  for (const k of list) { ctx.font = `${stickerPx(min, k.s)}px ${STICKER_FONT}`; ctx.fillText(k.e, k.x * W, k.y * H); }
}
