// Each hand sign owns a small family of shapes. Hold the sign for a few seconds and the next shape of the family appears.
export const FAMILIES = {
  snowman: ['snowman', 'e:🐧', 'e:🐻‍❄️'],
  tree: ['tree', 'e:🧝', 'e:🕯️'],
  reindeer: ['reindeer', 'e:🦉', 'e:🐦'],
  gift: ['gift', 'e:🍪', 'e:🧦'],
  star: ['star', 'e:🌙', 'e:☀️'],
  sleigh: ['sleigh', 'e:🚀', 'e:🎈'],
  wand: ['magic'],
  t6: ['e:🔔', 'year2027', 'e:🎀'],
  t7: ['e:🎅', 'e:🤶', 'e:🧸'],
  t8: ['e:🏠', 'e:⛪', 'e:🏰'],
  t9: ['e:🍬', 'e:🍭', 'e:🎂'],
  t10: ['fireworks', 'e:🎆', 'e:🎉'],
  heart: ['heart', 'e:❤️', 'e:💝'],
  ok: ['snowflake', 'e:💎', 'e:👑'],
  rock: ['saturn', 'e:🌍', 'e:☄️'],
  call: ['galaxy', 'e:🌈', 'e:☁️'],
};

// With no hand in view, every shape is shown one after another.
export const SHOWCASE = ['intro2027', ...Object.entries(FAMILIES).flatMap(([k, v]) => (k === 'wand' ? [] : v))];

// [emoji, gesture text, first shape name] for the guide (en / ar).
export const GUIDE = [
  ['☝️', { en: '1 finger or thumb', ar: 'إصبع واحد أو إبهام' }, { en: 'Snowman', ar: 'رجل الثلج' }],
  ['✌️', { en: '2 fingers', ar: 'إصبعان' }, { en: 'Christmas tree', ar: 'شجرة الميلاد' }],
  ['🤟', { en: '3 fingers', ar: '3 أصابع' }, { en: 'Reindeer', ar: 'الرنة' }],
  ['🖖', { en: '4 fingers', ar: '4 أصابع' }, { en: 'Gift box', ar: 'علبة هدية' }],
  ['🖐️', { en: 'Open hand', ar: 'يد مفتوحة' }, { en: 'Golden star', ar: 'نجمة ذهبية' }],
  ['✊', { en: 'Fist', ar: 'قبضة' }, { en: 'Santa’s sleigh', ar: 'مزلجة سانتا' }],
  ['🫵', { en: 'Point with index', ar: 'أشر بالسبابة' }, { en: 'Magic dust', ar: 'غبار سحري' }],
  ['🙌', { en: 'Both hands: 6 fingers', ar: 'يدان: 6 أصابع' }, { en: 'Bell · 2027', ar: 'جرس · 2027' }],
  ['🙌', { en: 'Both hands: 7 fingers', ar: 'يدان: 7 أصابع' }, { en: 'Santa', ar: 'سانتا' }],
  ['🙌', { en: 'Both hands: 8 fingers', ar: 'يدان: 8 أصابع' }, { en: 'House', ar: 'بيت' }],
  ['🙌', { en: 'Both hands: 9 fingers', ar: 'يدان: 9 أصابع' }, { en: 'Candy', ar: 'حلوى' }],
  ['🙌', { en: 'Both hands: 10 fingers', ar: 'يدان: 10 أصابع' }, { en: 'Fireworks', ar: 'ألعاب نارية' }],
  ['🫶', { en: 'Heart with two hands (or finger heart)', ar: 'قلب بيدين (أو قلب بإصبعين)' }, { en: 'Heart', ar: 'قلب' }],
  ['👌', { en: 'OK sign', ar: 'علامة أوكي' }, { en: 'Snowflake', ar: 'ندفة ثلج' }],
  ['🤘', { en: 'Rock sign', ar: 'علامة الروك' }, { en: 'Saturn', ar: 'زحل' }],
  ['🤙', { en: 'Call-me sign', ar: 'علامة اتصل بي' }, { en: 'Galaxy', ar: 'مجرة' }],
];
