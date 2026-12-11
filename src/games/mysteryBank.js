// Question bank for "Guess What's Inside". To add a gift, append one object:
//   { level: 1|2|3, emoji: '🎁', answer: 'Name', clues: ['easy-ish clue', 'medium clue', 'obvious clue'] }
// level 1 = easy, 2 = medium, 3 = hard. Clues go from vaguest to most obvious.
// Wrong options are picked automatically from the other gifts in the bank.
export const BANK = [
  { level: 1, emoji: '🧸', answer: 'Teddy bear', clues: ['It is soft and fluffy.', 'Children hug it at bedtime.', 'It has button eyes and shares its name with a US president.'] },
  { level: 1, emoji: '🧣', answer: 'Scarf', clues: ['You wear it in winter.', 'It wraps around your neck.', 'A snowman often has a red one.'] },
  { level: 1, emoji: '🧦', answer: 'Socks', clues: ['They come in pairs.', 'Stockings by the fireplace are an oversized version.', 'They keep your feet warm inside boots.'] },
  { level: 1, emoji: '🚂', answer: 'Toy train', clues: ['It runs on a track.', 'It goes choo-choo.', 'It circles the Christmas tree on rails.'] },
  { level: 1, emoji: '🎨', answer: 'Paint set', clues: ['It comes with a brush.', 'It makes a colourful mess.', 'You mix colours on a palette.'] },
  { level: 1, emoji: '📚', answer: 'Book', clues: ['It has pages.', 'You can read it on a cosy night.', 'A library is full of them.'] },
  { level: 1, emoji: '⚽', answer: 'Football', clues: ['It is round and you can kick it.', 'It is played on a pitch with goals.', 'It is black and white and bounces.'] },
  { level: 1, emoji: '🎸', answer: 'Guitar', clues: ['It makes music.', 'It has strings you strum.', 'Rock stars play it on stage.'] },
  { level: 1, emoji: '🍫', answer: 'Chocolate', clues: ['It is a sweet treat.', 'It melts in your hand.', 'It is made from cocoa beans.'] },
  { level: 1, emoji: '🧤', answer: 'Mittens', clues: ['They are worn in pairs.', 'They keep your fingers warm.', 'Like gloves, but fingers share one space.'] },
  { level: 2, emoji: '🔭', answer: 'Telescope', clues: ['It helps you see far away.', 'Astronomers love it.', 'Point it at the night sky to see the stars and planets.'] },
  { level: 2, emoji: '🎧', answer: 'Headphones', clues: ['Wear it on your head.', 'It plays sound only you can hear.', 'It has two ear cups and a band.'] },
  { level: 2, emoji: '📷', answer: 'Camera', clues: ['It captures moments.', 'Say cheese!', 'It has a lens and a flash.'] },
  { level: 2, emoji: '🎹', answer: 'Keyboard piano', clues: ['It has black and white keys.', 'It can play many songs.', 'Press the keys to make notes.'] },
  { level: 2, emoji: '🛷', answer: 'Sled', clues: ['It loves hills covered in snow.', 'It has runners.', 'You slide downhill on it.'] },
  { level: 2, emoji: '⛸️', answer: 'Ice skates', clues: ['They have a thin metal edge.', 'They need a frozen rink.', 'You glide on ice with them.'] },
  { level: 2, emoji: '🕯️', answer: 'Candle', clues: ['It gives a warm glow.', 'It melts as it burns.', 'Blow it out and make a wish.'] },
  { level: 2, emoji: '🧩', answer: 'Jigsaw puzzle', clues: ['It is made of many pieces.', 'It is quiet family fun.', 'Fit the pieces together to complete the picture.'] },
  { level: 2, emoji: '🤖', answer: 'Toy robot', clues: ['It has a metal-look body.', 'Beep boop!', 'It may walk and talk with blinking lights.'] },
  { level: 2, emoji: '🎒', answer: 'Backpack', clues: ['It has zips and straps.', 'Students carry it.', 'You wear it on your back.'] },
  { level: 2, emoji: '☕', answer: 'Mug', clues: ['It has a handle.', 'It holds something hot.', 'Perfect for hot chocolate.'] },
  { level: 3, emoji: '🔮', answer: 'Snow globe', clues: ['It is full of liquid.', 'Shake it and it snows indoors.', 'A tiny winter village lives under glass.'] },
  { level: 3, emoji: '🪁', answer: 'Kite', clues: ['It needs wind.', 'It flies but has no engine.', 'You hold the string while it soars.'] },
  { level: 3, emoji: '🥁', answer: 'Drum', clues: ['The little drummer boy played one.', 'You hit it with sticks.', 'Pa-rum-pa-pum-pum!'] },
  { level: 3, emoji: '⌚', answer: 'Wristwatch', clues: ['It never stops ticking.', 'It wraps around your arm.', 'It tells you when Santa is due.'] },
  { level: 3, emoji: '🪴', answer: 'Potted plant', clues: ['It is alive.', 'It needs water and light.', 'It grows in a pot on a windowsill.'] },
  { level: 3, emoji: '🎻', answer: 'Violin', clues: ['It is played with a bow.', 'It has four strings.', 'It sits under your chin when played.'] },
  { level: 3, emoji: '🔦', answer: 'Flashlight', clues: ['It chases away darkness.', 'It runs on batteries.', 'Click the switch for a beam of light.'] },
  { level: 3, emoji: '🎲', answer: 'Board game', clues: ['It is played around a table.', 'Luck and strategy decide who wins.', 'It comes with dice, cards and a board.'] },
  { level: 3, emoji: '🏔️', answer: 'Hiking boots', clues: ['They are made for rough ground.', 'They have thick soles.', 'Wear them to climb mountains.'] },
  { level: 3, emoji: '🍪', answer: 'Cookie tin', clues: ['It rattles when shaken.', 'The lid pops off.', 'It is filled with baked treats, maybe left out for Santa.'] },
];

export const ROUNDS = 5;
