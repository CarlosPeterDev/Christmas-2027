// Every hand sign owns exactly ONE fixed shape (no cycling while a hand is in view).
// One hand: each of the 32 finger patterns (thumb, index, middle, ring, pinky) is its own sign.
const FINGERS = { en: ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'], ar: ['الإبهام', 'السبابة', 'الوسطى', 'البنصر', 'الخنصر'] };

const FIXED = {
  p00000: 'sleigh', p11111: 'star', p10000: 'snowman',
  p01100: 'tree', p01110: 'reindeer', p01111: 'gift', p01001: 'saturn', p10001: 'galaxy',
  ok: 'snowflake', heart: 'heart', wand: 'magic',
  t6: 'e:🔔', t7: 'e:🎅', t8: 'e:🏠', t9: 'e:🍬', t10: 'fireworks',
};
const POOL = ['e:🐧', 'e:🐻‍❄️', 'e:🧝', 'e:🕯️', 'e:🦉', 'e:🍪', 'e:🧦', 'e:🌙', 'e:☀️', 'e:🚀', 'e:🎈', 'e:🎀', 'e:🤶', 'e:🧸', 'e:⛪', 'e:🏰', 'e:🍭', 'e:🎂', 'e:🎆', 'e:💎', 'e:👑', 'e:🌈', 'e:☁️', 'e:🎉'];

export const SHAPE_OF = { ...FIXED };
{
  let k = 0;
  for (let n = 0; n < 32; n++) {
    const key = 'p' + n.toString(2).padStart(5, '0');
    if (!SHAPE_OF[key]) SHAPE_OF[key] = POOL[k++ % POOL.length];
  }
}
export const FAMILIES = SHAPE_OF; // kept for older imports

// With no hand in view, every shape is shown one after another.
export const SHOWCASE = ['intro2027', ...new Set(Object.values(SHAPE_OF)), 'year2027'];

const NAMES = {
  sleigh: ['Santa’s sleigh', 'مزلجة سانتا'], star: ['Golden star', 'نجمة ذهبية'], magic: ['Magic dust', 'غبار سحري'], snowman: ['Snowman', 'رجل الثلج'],
  tree: ['Christmas tree', 'شجرة الميلاد'], reindeer: ['Reindeer', 'الرنة'], gift: ['Gift box', 'علبة هدية'], saturn: ['Saturn', 'زحل'], galaxy: ['Galaxy', 'مجرة'],
  snowflake: ['Snowflake', 'ندفة ثلج'], heart: ['Heart', 'قلب'], fireworks: ['Fireworks', 'ألعاب نارية'], year2027: ['2027', '2027'],
};
const shapeName = (id) => (id.startsWith('e:') ? { en: id.slice(2), ar: id.slice(2) } : { en: NAMES[id]?.[0] || id, ar: NAMES[id]?.[1] || id });

function patternText(key) {
  const bits = key.slice(1).split('').map((b) => b === '1');
  const names = (l) => bits.map((b, i) => (b ? FINGERS[l][i] : null)).filter(Boolean);
  if (!names('en').length) return { en: 'Fist (all fingers closed)', ar: 'قبضة (كل الأصابع مغلقة)' };
  if (names('en').length === 5) return { en: 'Open hand (all 5 fingers)', ar: 'يد مفتوحة (الأصابع الخمسة)' };
  return { en: names('en').join(' + '), ar: names('ar').join(' + ') };
}

const SPECIAL = [
  ['🫶', { en: 'Heart with two hands (or finger heart)', ar: 'قلب بيدين (أو قلب بإصبعين)' }, 'heart'],
  ['👌', { en: 'OK sign (touch thumb + index, other 3 up)', ar: 'علامة أوكي' }, 'ok'],
  ['🙌', { en: 'Both hands: 6 fingers', ar: 'يدان: 6 أصابع' }, 't6'],
  ['🙌', { en: 'Both hands: 7 fingers', ar: 'يدان: 7 أصابع' }, 't7'],
  ['🙌', { en: 'Both hands: 8 fingers', ar: 'يدان: 8 أصابع' }, 't8'],
  ['🙌', { en: 'Both hands: 9 fingers', ar: 'يدان: 9 أصابع' }, 't9'],
  ['🙌', { en: 'Both hands: 10 fingers', ar: 'يدان: 10 أصابع' }, 't10'],
];
export const GUIDE = [
  ['☝️', { en: 'Index finger only — the magic wizard wand (draws light as you move)', ar: 'السبابة فقط — عصا الساحر السحرية (ترسم ضوءاً أثناء الحركة)' }, shapeName('magic')],
  ...SPECIAL.map(([ic, g, k]) => [ic, g, shapeName(SHAPE_OF[k])]),
  ...Object.keys(SHAPE_OF).filter((k) => /^p\d{5}$/.test(k) && k !== 'p11000' && k !== 'p01000').map((k) => ['✋', patternText(k), shapeName(SHAPE_OF[k])]),
];
