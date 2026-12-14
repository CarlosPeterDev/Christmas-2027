// Ready-to-paste ChatGPT image prompts. Every prompt starts with "Create image" so ChatGPT calls its image tool.
// Nothing here is sent anywhere: the visitor copies the text and pastes it into ChatGPT themselves.

export const PROMPTS = [
  {
    id: 'planets', emoji: '🪐', accent: ['#3b3fb8', '#0f1a5c'], ratio: '3:2 landscape',
    en: {
      title: 'My Christmas Planet Collection',
      desc: 'Five floating Christmas planets, each one a real part of you: hobbies, skills, projects, achievements and dreams.',
      concept: 'a collection of five or more floating miniature Christmas planets, joined by one glowing Christmas star, where each planet is a real part of me',
      scene: [
        'Planet 1 = my hobbies and interests. Planet 2 = my technical skills and things I love learning. Planet 3 = my personal projects and creations (each project becomes a tiny world of its own). Planet 4 = my achievements and milestones. Planet 5 = my ambitions and future dreams. Add more planets only if I truly have more to show.',
        'Each planet has its own look: snowy landscapes, miniature Christmas trees, glowing lights, tiny buildings and symbolic objects that connect directly to my real experiences (for example a futuristic planet with tiny computers if I love programming).',
        'A magical central Christmas star links all the planets with golden light.',
      ],
      style: 'deep blue cosmic background, golden light, sparkling stars, subtle nebulae, realistic 3D render, detailed textures, cinematic lighting, premium fantasy artwork, balanced composition with every planet clearly visible',
    },
    ar: {
      title: 'مجموعة كواكب الكريسماس الخاصة بي',
      desc: 'خمسة كواكب كريسماس عائمة، كل كوكب جزء حقيقي منك: هواياتك ومهاراتك ومشاريعك وإنجازاتك وأحلامك.',
      concept: 'مجموعة من خمسة كواكب كريسماس مصغّرة عائمة أو أكثر، يربطها نجمة كريسماس مضيئة في المنتصف، وكل كوكب يمثل جزءًا حقيقيًا مني',
      scene: [
        'الكوكب 1 = هواياتي واهتماماتي. الكوكب 2 = مهاراتي التقنية وما أحب تعلمه. الكوكب 3 = مشاريعي وأعمالي الشخصية (كل مشروع يصبح عالمًا صغيرًا خاصًا به). الكوكب 4 = إنجازاتي وأهم محطاتي. الكوكب 5 = طموحاتي وأحلامي المستقبلية. أضف كواكب أكثر فقط إذا كان عندي فعلًا ما يستحق.',
        'لكل كوكب شكل مميز: مناظر ثلجية، أشجار كريسماس مصغّرة، أضواء متوهجة، مبانٍ صغيرة وأشياء رمزية مرتبطة مباشرة بتجاربي الحقيقية (مثلًا كوكب مستقبلي بأجهزة كمبيوتر صغيرة إذا كنت أحب البرمجة).',
        'نجمة كريسماس سحرية في المنتصف تربط كل الكواكب بضوء ذهبي.',
      ],
      style: 'خلفية كونية زرقاء داكنة، ضوء ذهبي، نجوم لامعة، سدم خفيفة، تصيير ثلاثي الأبعاد واقعي، خامات مفصّلة، إضاءة سينمائية، فن خيالي فاخر، تكوين متوازن وكل الكواكب واضحة',
    },
  },
  {
    id: 'galaxy', emoji: '🌌', accent: ['#5a2db8', '#0b1240'], ratio: '3:2 landscape',
    en: {
      title: 'My Christmas Galaxy',
      desc: 'A whole Christmas universe where planets, constellations and shooting stars are your interests, projects, skills and dreams.',
      concept: 'a spectacular 3D Christmas galaxy that represents me, where every celestial object has a real personal meaning',
      scene: [
        'Planets = my major interests and passions. Tiny futuristic worlds = my personal projects. Glowing constellations = my skills and achievements. Shooting stars = my ambitions and future dreams.',
        'Miniature Christmas planets decorated with lights, snow, trees and ornaments, with small detailed scenes of things I genuinely enjoy or have created. Floating Christmas trees in space.',
        'A beautiful glowing central star that represents my identity.',
      ],
      style: 'deep midnight-blue space, glowing planets, golden stars, magical nebulae, sparkling snow, warm Christmas lights, cinematic depth, realistic 3D materials, extraordinary detail',
    },
    ar: {
      title: 'مجرة الكريسماس الخاصة بي',
      desc: 'كون كريسماس كامل: الكواكب والأبراج والشهب هي اهتماماتك ومشاريعك ومهاراتك وأحلامك.',
      concept: 'مجرة كريسماس ثلاثية الأبعاد مذهلة تمثلني، وكل جرم سماوي فيها له معنى شخصي حقيقي',
      scene: [
        'الكواكب = اهتماماتي وشغفي الكبير. العوالم المستقبلية الصغيرة = مشاريعي الشخصية. الأبراج المضيئة = مهاراتي وإنجازاتي. الشهب = طموحاتي وأحلامي المستقبلية.',
        'كواكب كريسماس مصغّرة مزينة بالأضواء والثلج والأشجار والزينة، ومشاهد صغيرة مفصّلة لأشياء أحبها فعلًا أو صنعتها. أشجار كريسماس عائمة في الفضاء.',
        'نجمة مضيئة جميلة في المنتصف تمثل هويتي.',
      ],
      style: 'فضاء أزرق منتصف الليل، كواكب متوهجة، نجوم ذهبية، سدم سحرية، ثلج متلألئ، أضواء كريسماس دافئة، عمق سينمائي، خامات ثلاثية الأبعاد واقعية، تفاصيل استثنائية',
    },
  },
  {
    id: 'gift', emoji: '🎁', accent: ['#a3182f', '#3b0a16'], ratio: '1:1 square',
    en: {
      title: 'The Gift of Me',
      desc: 'A luxurious Christmas gift box opens to reveal a tiny magical world made of everything that makes you, you.',
      concept: 'a magnificent luxury Christmas gift box, beautifully wrapped, with the lid opening and golden light shining out to reveal a miniature universe that represents me',
      scene: [
        'Inside the box: tiny objects and scenes for my real hobbies and interests, skills and things I enjoy learning, personal projects and creations, achievements and milestones, passions, ambitions and dreams (for example a tiny laptop for programming, a miniature scene for something I built, a glowing star for an ambition).',
        'Miniature objects and tiny worlds emerge from the box with glowing particles, snowflakes and Christmas lights.',
      ],
      style: 'rich evergreen, champagne gold, cranberry red and warm ivory, detailed ribbons and ornaments, cinematic composition, realistic materials, premium 3D rendering, magical atmosphere, every detail intentional and personal',
    },
    ar: {
      title: 'هدية اسمها أنا',
      desc: 'علبة هدية كريسماس فاخرة تنفتح لتكشف عالمًا صغيرًا سحريًا مصنوعًا من كل ما يجعلك أنت.',
      concept: 'علبة هدية كريسماس فاخرة ومغلّفة بأناقة، غطاؤها ينفتح وضوء ذهبي يشع منها ليكشف كونًا مصغّرًا يمثلني',
      scene: [
        'داخل العلبة: أشياء ومشاهد صغيرة تمثل هواياتي واهتماماتي الحقيقية، ومهاراتي وما أحب تعلمه، ومشاريعي وأعمالي، وإنجازاتي ومحطاتي، وشغفي وطموحاتي وأحلامي (مثلًا لابتوب صغير للبرمجة، ومشهد مصغّر لشيء صنعته، ونجمة متوهجة لطموح).',
        'أشياء وعوالم صغيرة تخرج من العلبة مع جزيئات متوهجة وندف ثلج وأضواء كريسماس.',
      ],
      style: 'ألوان أخضر غامق وذهبي شمبانيا وأحمر توتي وعاجي دافئ، أشرطة وزينة مفصّلة، تكوين سينمائي، خامات واقعية، تصيير ثلاثي الأبعاد فاخر، أجواء سحرية، كل تفصيلة مقصودة وشخصية',
    },
  },
  {
    id: 'poster', emoji: '🎬', accent: ['#7a1d3a', '#12081f'], ratio: '2:3 portrait',
    en: {
      title: 'Christmas Movie Poster of Me',
      desc: 'A cinematic holiday film poster about you, with a title, a tagline and credits made from your real story.',
      concept: 'a cinematic Christmas movie poster about my life, as if I were the hero of a big holiday film (an imaginary character design, not a realistic portrait)',
      scene: [
        'A bold movie title and a one-line tagline that fit my real personality and journey. Spell all the text correctly and keep it large and readable.',
        'Poster art: a heroic central figure surrounded by symbols of my real hobbies, skills, projects, achievements and dreams, standing in a snowy, glowing Christmas world with a huge star in the sky.',
        'At the bottom, a small “starring” credits block that lists real traits or interests of mine, and a release line “This Christmas”. Do not invent awards or facts.',
      ],
      style: 'epic cinematic movie-poster composition, dramatic warm lighting against a deep winter blue sky, volumetric light and falling snow, rich detail, premium key-art quality',
    },
    ar: {
      title: 'بوستر فيلم كريسماس عني',
      desc: 'بوستر فيلم سينمائي للكريسماس عنك، بعنوان وشعار وأسماء مأخوذة من قصتك الحقيقية.',
      concept: 'بوستر فيلم كريسماس سينمائي عن حياتي، كأنني بطل فيلم احتفالي كبير (تصميم شخصية خيالية وليست صورة واقعية)',
      scene: [
        'عنوان فيلم قوي وشعار من سطر واحد يناسبان شخصيتي ورحلتي الحقيقية. اكتب كل النصوص بدقة واجعلها كبيرة وواضحة.',
        'رسم البوستر: شخصية بطولية في المنتصف تحيط بها رموز لهواياتي ومهاراتي ومشاريعي وإنجازاتي وأحلامي الحقيقية، في عالم كريسماس ثلجي متوهج ونجمة ضخمة في السماء.',
        'في الأسفل، شريط صغير «بطولة» يذكر صفات أو اهتمامات حقيقية عندي، وسطر «هذا الكريسماس». لا تخترع جوائز أو معلومات.',
      ],
      style: 'تكوين بوستر سينمائي ملحمي، إضاءة دافئة درامية على سماء شتوية زرقاء داكنة، ضوء حجمي وثلج متساقط، تفاصيل غنية، جودة بوستر احترافية',
    },
  },
  {
    id: 'snowglobe', emoji: '🔮', accent: ['#2a79c9', '#0b1d45'], ratio: '1:1 square',
    en: {
      title: 'Snow Globe of Me',
      desc: 'A crystal snow globe holding a tiny snowy world, where every little scene is something real about you.',
      concept: 'a large crystal snow globe on a wooden base, holding a tiny snowy Christmas world that is the story of my life',
      scene: [
        'Inside the globe: a small snowy landscape with several tiny scenes, each one a real thing about me (a hobby, a skill, something I built, an achievement, a dream). Add a glowing star above them for my biggest ambition.',
        'Falling snow inside the glass, warm lights, a few miniature trees and houses, and soft golden reflections on the glass. Around the base: pine branches, ornaments and a small gift.',
      ],
      style: 'photorealistic macro shot, glass reflections, shallow depth of field, warm glow against a dark blue background, premium product-photo quality, highly detailed',
    },
    ar: {
      title: 'كرة الثلج الخاصة بي',
      desc: 'كرة ثلج كريستالية فيها عالم ثلجي صغير، وكل مشهد صغير بداخلها شيء حقيقي عنك.',
      concept: 'كرة ثلج كريستالية كبيرة على قاعدة خشبية، بداخلها عالم كريسماس ثلجي صغير هو قصة حياتي',
      scene: [
        'داخل الكرة: منظر ثلجي صغير فيه عدة مشاهد مصغّرة، كل مشهد شيء حقيقي عني (هواية أو مهارة أو شيء صنعته أو إنجاز أو حلم). وفوقها نجمة متوهجة لأكبر طموح عندي.',
        'ثلج يتساقط داخل الزجاج، أضواء دافئة، بعض الأشجار والبيوت المصغّرة، وانعكاسات ذهبية ناعمة على الزجاج. حول القاعدة: أغصان صنوبر وزينة وهدية صغيرة.',
      ],
      style: 'تصوير ماكرو واقعي، انعكاسات زجاج، عمق ميدان ضيق، توهج دافئ على خلفية زرقاء داكنة، جودة تصوير منتجات فاخرة، تفاصيل عالية',
    },
  },
  {
    id: 'gingerbread', emoji: '🍪', accent: ['#b4691f', '#4a2209'], ratio: '3:2 landscape',
    en: {
      title: 'Gingerbread Village of Me',
      desc: 'Your life as a candy town: every gingerbread house is a project, skill or dream, and the streets are your journey.',
      concept: 'a charming gingerbread village that tells the story of my life, built from cookies, icing and candy',
      scene: [
        'Each gingerbread house or building represents something real about me: my hobbies, my skills, the projects I built, my achievements and my dreams. Show their meaning through the shapes, signs and decorations (candy-cane signs, icing details, tiny objects).',
        'A winding candy path connects them like my journey, with a gingerbread-and-icing tower at the end for my biggest dream. Powdered-sugar snow, gumdrop trees, glowing windows and string lights.',
      ],
      style: 'delicious macro photography feel, realistic icing and cookie textures, warm golden lighting, cozy winter evening, shallow depth of field, ultra-detailed',
    },
    ar: {
      title: 'قرية الجنجر بريد الخاصة بي',
      desc: 'حياتك كمدينة حلوى: كل بيت جنجر بريد هو مشروع أو مهارة أو حلم، والشوارع هي رحلتك.',
      concept: 'قرية جنجر بريد ساحرة تحكي قصة حياتي، مصنوعة من البسكويت والآيسينغ والحلوى',
      scene: [
        'كل بيت أو مبنى من الجنجر بريد يمثل شيئًا حقيقيًا عني: هواياتي ومهاراتي والمشاريع التي صنعتها وإنجازاتي وأحلامي. أظهر معناه عبر الأشكال واللافتات والزخارف (لافتات عصا الحلوى، تفاصيل الآيسينغ، أشياء صغيرة).',
        'طريق حلوى متعرج يربطها مثل رحلتي، وفي نهايته برج جنجر بريد لأكبر أحلامي. ثلج من سكر ناعم، أشجار حلوى، نوافذ متوهجة وأضواء زينة.',
      ],
      style: 'إحساس تصوير ماكرو شهي، خامات آيسينغ وبسكويت واقعية، إضاءة ذهبية دافئة، مساء شتوي دافئ، عمق ميدان ضيق، تفاصيل فائقة',
    },
  },
  {
    id: 'tree', emoji: '🎄', accent: ['#1c8a57', '#08311f'], ratio: '2:3 portrait',
    en: {
      title: 'The Christmas Tree of Me',
      desc: 'One magnificent tree where every ornament is a real memory, skill or project, topped with your biggest dream.',
      concept: 'one magnificent Christmas tree where every ornament, light and decoration is a real part of me',
      scene: [
        'Ornaments: each one holds a tiny scene of a real hobby, skill, project or achievement. Lights and garlands show the paths of my journey. Gifts under the tree stand for things I am still working toward.',
        'On top of the tree: a glowing star that represents my biggest ambition or dream.',
        'Behind it: a cozy snowy night with a warm window glow.',
      ],
      style: 'realistic 3D render, glass and gold ornaments with fine detail, warm bokeh lights, evergreen and champagne-gold palette, cinematic lighting, premium quality',
    },
    ar: {
      title: 'شجرة الكريسماس الخاصة بي',
      desc: 'شجرة واحدة رائعة كل زينة فيها ذكرى أو مهارة أو مشروع حقيقي، وفوقها أكبر أحلامك.',
      concept: 'شجرة كريسماس واحدة رائعة، كل زينة وضوء وزخرفة فيها جزء حقيقي مني',
      scene: [
        'الزينة: كل كرة تحمل مشهدًا صغيرًا لهواية أو مهارة أو مشروع أو إنجاز حقيقي. الأضواء والحبال المضيئة تعبّر عن مسارات رحلتي. والهدايا تحت الشجرة ترمز لأشياء ما زلت أعمل عليها.',
        'فوق الشجرة: نجمة متوهجة تمثل أكبر طموح أو حلم عندي.',
        'في الخلفية: ليلة ثلجية دافئة بنور نافذة دافئ.',
      ],
      style: 'تصيير ثلاثي الأبعاد واقعي، زينة زجاج وذهب بتفاصيل دقيقة، أضواء بوكيه دافئة، ألوان أخضر غامق وذهبي شمبانيا، إضاءة سينمائية، جودة فاخرة',
    },
  },
  {
    id: 'pixar', emoji: '🧑‍🎄', accent: ['#e0556b', '#4a1230'], ratio: '2:3 portrait',
    en: {
      title: 'Pixar-Style Christmas Hero',
      desc: 'A cute animated character built from your real interests, standing in a festive scene full of things from your life.',
      concept: 'a charming Pixar-style 3D animated Christmas character that represents my personality (an imaginary cartoon character, not a realistic portrait)',
      scene: [
        'The character’s outfit, gadgets and the objects around them come from my real interests, skills and projects. Show my passion and mood through the pose and expression.',
        'A festive background: a snowy street or cozy workshop with a Christmas tree, string lights, tiny props that tell my story, and a glowing star for my dream.',
      ],
      style: 'high-quality animated-film 3D look, expressive big eyes, soft subsurface skin and fabric textures, warm cinematic lighting, vivid colors, shallow depth of field',
    },
    ar: {
      title: 'بطل الكريسماس بستايل بيكسار',
      desc: 'شخصية كرتونية لطيفة مبنية من اهتماماتك الحقيقية، في مشهد احتفالي مليء بأشياء من حياتك.',
      concept: 'شخصية كريسماس ثلاثية الأبعاد بستايل أفلام بيكسار تمثل شخصيتي (شخصية كرتونية خيالية وليست صورة واقعية)',
      scene: [
        'ملابس الشخصية وأدواتها والأشياء حولها مأخوذة من اهتماماتي ومهاراتي ومشاريعي الحقيقية. أظهر شغفي ومزاجي من خلال الوضعية وتعبير الوجه.',
        'خلفية احتفالية: شارع ثلجي أو ورشة دافئة فيها شجرة كريسماس وأضواء زينة وأشياء صغيرة تحكي قصتي، ونجمة متوهجة لحلمي.',
      ],
      style: 'مظهر ثلاثي الأبعاد بجودة أفلام الأنيميشن، عيون كبيرة معبّرة، خامات ناعمة للبشرة والقماش، إضاءة سينمائية دافئة، ألوان زاهية، عمق ميدان ضيق',
    },
  },
  {
    id: 'workshop', emoji: '🛠️', accent: ['#c0392b', '#3a0f0a'], ratio: '3:2 landscape',
    en: {
      title: 'Santa’s Workshop of Me',
      desc: 'Your real work and projects turned into a busy elf workshop with machines, toys and tools that match what you make.',
      concept: 'Santa’s workshop reimagined so that everything being built inside is my real work and projects',
      scene: [
        'Elves are busy building toys that are really my projects, with machines, tools, blueprints and screens that match my real skills and what I create (for example elves coding at tiny computers if I program).',
        'Each workbench stands for one project or skill, with small signs. Conveyor belts carry gifts that stand for my achievements, and a big glowing star-shaped goal sits at the end of the room for my future dreams.',
        'Warm fireplace, wooden beams, snow outside the windows.',
      ],
      style: 'detailed 3D diorama, cozy warm lighting, rich wood and brass materials, cinematic depth, magical sparkles, premium fantasy render',
    },
    ar: {
      title: 'ورشة بابا نويل الخاصة بي',
      desc: 'شغلك ومشاريعك الحقيقية تتحول إلى ورشة جان نشيطة بآلات وألعاب وأدوات تشبه ما تصنعه.',
      concept: 'ورشة بابا نويل بشكل جديد بحيث كل ما يُصنع بداخلها هو شغلي ومشاريعي الحقيقية',
      scene: [
        'الجان منشغلون بصناعة ألعاب هي في الحقيقة مشاريعي، بآلات وأدوات ومخططات وشاشات تناسب مهاراتي الحقيقية وما أصنعه (مثلًا جان يبرمجون على أجهزة كمبيوتر صغيرة إذا كنت أبرمج).',
        'كل طاولة عمل ترمز لمشروع أو مهارة مع لافتات صغيرة. سيور متحركة تحمل هدايا ترمز لإنجازاتي، وفي آخر الغرفة هدف كبير متوهج على شكل نجمة لأحلامي المستقبلية.',
        'مدفأة دافئة، عوارض خشبية، وثلج خارج النوافذ.',
      ],
      style: 'ديوراما ثلاثية الأبعاد مفصّلة، إضاءة دافئة مريحة، خامات خشب ونحاس غنية، عمق سينمائي، بريق سحري، تصيير خيالي فاخر',
    },
  },
  {
    id: 'lego', emoji: '🧱', accent: ['#e8b923', '#6a1d12'], ratio: '1:1 square',
    en: {
      title: 'LEGO-Style Christmas Set of Me',
      desc: 'A toy box and a built brick scene “starring you”, with a parts list made of the things you love.',
      concept: 'a toy-brick Christmas building set (an original, generic brick-toy style) with the box art and the finished build, starring me',
      scene: [
        'The finished build: a snowy brick scene with a decorated tree, small houses and minifigure-style characters, where every piece stands for something real about me (hobbies, skills, projects, achievements, dreams).',
        'The box: bold title “The Christmas Set of Me”, a picture of the build, and a little strip of icons that lists my real interests as “included pieces”.',
      ],
      style: 'glossy plastic bricks, bright cheerful colors, studio product photography, soft shadows, shallow depth of field, ultra-detailed',
    },
    ar: {
      title: 'مجموعة المكعبات الكريسماس الخاصة بي',
      desc: 'علبة لعبة ومشهد مبني بالمكعبات «بطولتك أنت»، مع قائمة قطع مصنوعة من الأشياء التي تحبها.',
      concept: 'مجموعة بناء كريسماس بمكعبات ألعاب (بستايل مكعبات أصلي وعام) مع غلاف العلبة والمشهد المكتمل، وبطلها أنا',
      scene: [
        'المشهد المبني: مشهد ثلجي من المكعبات فيه شجرة مزينة وبيوت صغيرة وشخصيات صغيرة، وكل قطعة ترمز لشيء حقيقي عني (هوايات ومهارات ومشاريع وإنجازات وأحلام).',
        'العلبة: عنوان واضح «مجموعة الكريسماس الخاصة بي»، وصورة للمشهد، وشريط أيقونات صغير يعرض اهتماماتي الحقيقية كـ«قطع مرفقة».',
      ],
      style: 'مكعبات بلاستيك لامعة، ألوان مبهجة زاهية، تصوير منتجات احترافي، ظلال ناعمة، عمق ميدان ضيق، تفاصيل فائقة',
    },
  },
  {
    id: 'train', emoji: '🚂', accent: ['#16467e', '#06142d'], ratio: '3:2 landscape',
    en: {
      title: 'Polar Express Journey of Me',
      desc: 'A magical night train where every station is a milestone in your life and the final stop is your future.',
      concept: 'a magical Christmas night train travelling through a snowy fantasy landscape, where the journey is my life story',
      scene: [
        'Each station along the track is a real milestone or chapter of mine (a hobby I started, a skill I learned, a project I built, an achievement), shown as a small glowing station with its own tiny scene and sign.',
        'The train carries gifts that stand for my passions. The last station, shining brightest, is my future dream, with a huge golden star above it.',
        'Falling snow, steam, glowing windows, pine forests and a starry midnight sky.',
      ],
      style: 'cinematic fantasy illustration with 3D depth, rich blues and warm golds, volumetric light and steam, highly detailed, premium quality',
    },
    ar: {
      title: 'رحلة قطار الكريسماس الخاصة بي',
      desc: 'قطار ليلي سحري كل محطة فيه محطة حقيقية من حياتك، والمحطة الأخيرة هي مستقبلك.',
      concept: 'قطار كريسماس ليلي سحري يسير في منظر ثلجي خيالي، والرحلة هي قصة حياتي',
      scene: [
        'كل محطة على المسار هي محطة أو فصل حقيقي في حياتي (هواية بدأتها، مهارة تعلمتها، مشروع صنعته، إنجاز حققته)، وتظهر كمحطة صغيرة متوهجة بمشهدها ولافتتها الخاصة.',
        'القطار يحمل هدايا ترمز لشغفي. والمحطة الأخيرة، الأكثر إشراقًا، هي حلمي المستقبلي وفوقها نجمة ذهبية ضخمة.',
        'ثلج يتساقط، بخار، نوافذ متوهجة، غابات صنوبر وسماء منتصف الليل المرصعة بالنجوم.',
      ],
      style: 'رسم خيالي سينمائي بعمق ثلاثي الأبعاد، أزرق غني وذهبي دافئ، ضوء وبخار حجمي، تفاصيل عالية، جودة فاخرة',
    },
  },
];

const RULES = {
  en: {
    open: (c) => `Create image: ${c}.`,
    look: 'Before creating it, look through everything you genuinely remember about me from your memory and our previous conversations: my hobbies and interests, skills, projects, achievements, ambitions and dreams.',
    rules: 'Rules: use only real details you actually know about me. Do NOT invent hobbies, projects, achievements or memories to fill the scene, and do not pretend to know more than you do. Do NOT ask me questions and do NOT ask me to upload anything: generate the image directly.',
    facts: (f) => (f ? `Facts about me (use these too): ${f}` : 'If your memory about me is limited, represent what you do know and keep the rest simple and beautiful, without inventing anything.'),
    scene: 'The scene:',
    style: 'Style:',
    format: 'Format:',
  },
  ar: {
    open: (c) => `Create image: ${c}.`,
    look: 'قبل إنشاء الصورة، راجع كل ما تتذكره فعلًا عني من ذاكرتك ومحادثاتنا السابقة: هواياتي واهتماماتي ومهاراتي ومشاريعي وإنجازاتي وطموحاتي وأحلامي.',
    rules: 'القواعد: استخدم فقط التفاصيل الحقيقية التي تعرفها عني. لا تخترع هوايات أو مشاريع أو إنجازات أو ذكريات لملء المشهد، ولا تتظاهر بأنك تعرف أكثر مما تعرف. لا تسألني أي أسئلة ولا تطلب مني رفع أي شيء: أنشئ الصورة مباشرة.',
    facts: (f) => (f ? `معلومات عني (استخدمها أيضًا): ${f}` : 'إذا كانت ذاكرتك عني محدودة، عبّر عمّا تعرفه فقط واجعل الباقي بسيطًا وجميلًا دون اختراع أي شيء.'),
    scene: 'المشهد:',
    style: 'الأسلوب:',
    format: 'الشكل:',
  },
};

export function buildPrompt(p, lang, facts = '') {
  const L = lang === 'ar' ? 'ar' : 'en';
  const R = RULES[L], d = p[L];
  const ratio = L === 'ar' ? ({ '3:2 landscape': '3:2 عرضي', '1:1 square': '1:1 مربع', '2:3 portrait': '2:3 طولي' }[p.ratio]) : p.ratio;
  return [
    R.open(d.concept), '',
    R.look, R.rules, R.facts(facts.trim()), '',
    R.scene, ...d.scene.map((s) => `- ${s}`), '',
    `${R.style} ${d.style}.`,
    `${R.format} ${ratio}.`,
  ].join('\n');
}
