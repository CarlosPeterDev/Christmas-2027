// One surprise per calendar day (same all day, changes at midnight). Add more entries freely.
export const DAILY = [
  { en: 'Wishing you a Christmas filled with warm lights, kind hearts and good company. 🎄', ar: 'أتمنى لك كريسماس مليئاً بالأضواء الدافئة والقلوب الطيبة والصحبة الجميلة. 🎄' },
  { en: 'Fun fact: the first Christmas cards were sent in London in 1843.', ar: 'معلومة طريفة: أُرسلت أولى بطاقات الكريسماس في لندن عام 1843.' },
  { en: 'May your day be merry, your cocoa warm and your snow just deep enough for a snowman. ☃️', ar: 'أتمنى أن يكون يومك مبهجاً، وكاكاوك دافئاً، وثلجك كافياً لرجل ثلج صغير. ☃️' },
  { en: 'Joke: What do you call a snowman in July? A puddle!', ar: 'نكتة: ماذا تسمي رجل الثلج في يوليو؟ بركة ماء!' },
  { en: 'Peace on earth begins with a small kindness today. 💛', ar: 'السلام على الأرض يبدأ بلفتة طيبة صغيرة اليوم. 💛' },
  { en: 'Fun fact: Jingle Bells was the first song broadcast from space, in 1965.', ar: 'معلومة طريفة: كانت «Jingle Bells» أول أغنية تُبث من الفضاء عام 1965.' },
  { en: 'Merry little moments are the best gifts. Notice one today. ✨', ar: 'اللحظات الصغيرة السعيدة هي أجمل الهدايا. انتبه لواحدة منها اليوم. ✨' },
  { en: 'Joke: Why did Santa go to music school? To improve his wrapping skills!', ar: 'نكتة: لماذا ذهب سانتا إلى مدرسة الموسيقى؟ ليحسّن مهاراته في التغليف!' },
  { en: 'Wishing you laughter around the table and love in every corner of your home. 🕯️', ar: 'أتمنى لك ضحكات حول المائدة وحباً في كل ركن من بيتك. 🕯️' },
  { en: 'Fun fact: Christmas trees were sold in the US as early as 1851.', ar: 'معلومة طريفة: بيعت أشجار الكريسماس في أمريكا منذ عام 1851.' },
  { en: 'May the new year bring you courage, calm and plenty of reasons to smile. 🌟', ar: 'أتمنى أن تحمل لك السنة الجديدة الشجاعة والهدوء وأسباباً كثيرة للابتسام. 🌟' },
  { en: 'Joke: What do reindeer say before telling a joke? “This one will sleigh you!”', ar: 'نكتة: ماذا تقول الرنة قبل أن تحكي نكتة؟ «هذه ستُضحكك حتى الموت!»' },
  { en: 'Send a message to someone you miss today. They will smile. 💌', ar: 'أرسل رسالة لشخص تشتاق إليه اليوم. سيبتسم. 💌' },
  { en: 'Fun fact: Rudolph’s red nose first appeared in a story written in 1939.', ar: 'معلومة طريفة: ظهر أنف رودولف الأحمر لأول مرة في قصة كُتبت عام 1939.' },
  { en: 'Wishing you cozy evenings, sweet treats and a heart full of peace. 🍪', ar: 'أتمنى لك أمسيات دافئة وحلوى لذيذة وقلباً مليئاً بالسلام. 🍪' },
  { en: 'Joke: What’s a Christmas tree’s favourite candy? Pine-apple chunks!', ar: 'نكتة: ما حلوى شجرة الكريسماس المفضلة؟ قطع الأناناس الصنوبرية!' },
  { en: 'Gratitude is the best decoration. Say thank you to someone today. 🙏', ar: 'الامتنان أجمل زينة. قل شكراً لشخص ما اليوم. 🙏' },
  { en: 'Fun fact: In Egypt, Coptic Christmas is celebrated on January 7th.', ar: 'معلومة طريفة: في مصر يُحتفل بعيد الميلاد القبطي في السابع من يناير.' },
  { en: 'May every star you see tonight remind you that you are loved. ⭐', ar: 'ليذكّرك كل نجم تراه الليلة بأنك محبوب. ⭐' },
  { en: 'Joke: Why was the snowman looking through the carrots? He was picking his nose!', ar: 'نكتة: لماذا كان رجل الثلج يبحث بين الجزر؟ كان يختار أنفه!' },
  { en: 'Wishing you gifts that cannot be wrapped: health, joy and time with loved ones. 🎁', ar: 'أتمنى لك هدايا لا تُغلَّف: الصحة والفرح ووقتاً مع من تحب. 🎁' },
  { en: 'Fun fact: Candy canes were often handed out to keep children quiet in church long ago.', ar: 'معلومة طريفة: كانت عصي الحلوى تُوزَّع قديماً لتهدئة الأطفال في الكنيسة.' },
  { en: 'Light one candle of hope today and share it with someone. 🕯️', ar: 'أشعل شمعة أمل اليوم وشاركها مع شخص ما. 🕯️' },
  { en: 'Joke: What do you get when you cross a snowman with a vampire? Frostbite!', ar: 'نكتة: ماذا ينتج عن خلط رجل ثلج بمصاص دماء؟ لسعة صقيع!' },
  { en: 'May your heart be light, your days be bright and your Christmas be merry. 🎅', ar: 'أتمنى أن يكون قلبك خفيفاً وأيامك مشرقة وكريسماسك سعيداً. 🎅' },
];
export function todaysSurprise(now = new Date()) {
  const day = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000);
  return DAILY[day % DAILY.length];
}
