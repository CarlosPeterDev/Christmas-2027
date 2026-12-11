// Text layout + drawing for the greeting card. The same function renders the live preview
// and the exported PNG, at the same logical size, so they match. Nothing is ever truncated:
// if the message is too long for the card the font shrinks until all of it fits.

export const LAYOUTS = {
  portrait: { label: 'Portrait 9:16', w: 1080, h: 1920 },
  square: { label: 'Square 1:1', w: 1080, h: 1080 },
  landscape: { label: 'Landscape 16:9', w: 1920, h: 1080 },
};

export const FONT = `"Noto Sans Arabic Local", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`;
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

  const compute = (fs) => {
    const cache = new Map();
    const fontOf = (px, weight = 400, serif = false) => `${weight} ${px}px ${serif ? SERIF : FONT}`;
    const measureWith = (font) => (s) => { const k = font + '|' + ctx.direction + '|' + s; let v = cache.get(k); if (v == null) { ctx.font = font; v = ctx.measureText(s).width; cache.set(k, v); } return v; };
    const lh = fs * 1.42;
    const parts = [];
    let height = 0;
    if (showHeading) {
      let hf = Math.min(fs * 1.5, innerW / 11);
      const f = fontOf(hf, 700, true);
      parts.push({ kind: 'heading', font: f, lines: [{ t: 'Merry Christmas 2027', dir: 'ltr' }], lh: hf * 1.3, fs: hf, color: state.accent });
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
