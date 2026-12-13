/* 14 lessons. chars = new characters. pool = the characters a lesson is built from (if missing, everything learned so far).
   czOnly = always uses Czech words (the lesson teaches Czech letters). */
const LESSONS = [
  { n:1, title:'Left hand', place:'Cemetery gate', chars:'asdf', pool:'asdf',
    intro:'The first lesson is for your left hand only. Put your fingers on the home row: pinky on A, ring finger on S, middle finger on D and index finger on F. Your thumb presses the space bar.',
    tip:'Feel the small bump on F. It lets your index finger find home without looking.' },
  { n:2, title:'Right hand', place:'Old graveyard', chars:'jklů', pool:'jklů',
    intro:'Now the right hand. Index finger on J, middle finger on K, ring finger on L and pinky on Ů. Your thumb stays on the space bar.',
    tip:'J has a bump too. Index fingers on F and J means your hands are home.' },
  { n:3, title:'Both hands', place:'Abandoned chapel', chars:'', pool:'asdfjklů',
    intro:'Put both hands together. Left hand on A S D F, right hand on J K L Ů. Press space with whichever thumb is closer.',
    tip:'Do not look at your keyboard. Look at the text and at the keyboard on the screen.' },
  { n:4, title:'G and H', place:'Crypt stairs', chars:'gh',
    intro:'Each index finger gets one more key. Your left index slides right from F to G. Your right index slides left from J to H.',
    tip:'After every press, move the finger back to F or J.' },
  { n:5, title:'E and I', place:'Catacombs', chars:'ei',
    intro:'Middle fingers reach up. Left middle finger from D to E. Right middle finger from K to I.',
    tip:'Move only the finger. Keep your hand where it is.' },
  { n:6, title:'R and U', place:'Ossuary', chars:'ru',
    intro:'Index fingers reach up. Left index from F to R. Right index from J to U.',
    tip:'R and U sit just above F and J, a little to the left.' },
  { n:7, title:'T and Z', place:'Flooded tunnel', chars:'tz',
    intro:'Index fingers reach up and inward. Left index from F to T. Right index from J to Z.',
    tip:'Careful: on the Czech keyboard Z is on the top row, where Y sits on an English one.' },
  { n:8, title:'W and O', place:'Spider cave', chars:'wo',
    intro:'Ring fingers reach up. Left ring finger from S to W. Right ring finger from L to O.',
    tip:'The ring finger is weak. Go slower, but stay accurate.' },
  { n:9, title:'Q and P', place:'Cursed library', chars:'qp',
    intro:'Pinkies reach up. Left pinky from A to Q. Right pinky from Ů to P.',
    tip:'Q is rare. P you will type all the time.' },
  { n:10, title:'Index fingers down', place:'Bridge over the abyss', chars:'vbnm',
    intro:'Index fingers reach down. Left index from F to V and B. Right index from J to N and M.',
    tip:'B is far away, but it still belongs to the left hand.' },
  { n:11, title:'Bottom row', place:'River of souls', chars:'yxc,.',
    intro:'The rest of the bottom row. Left pinky Y, left ring finger X, left middle finger C. Right middle finger comma, right ring finger period.',
    tip:'On the Czech keyboard Y is bottom left, right next to the \\ key.' },
  { n:12, title:'Capital letters', place:'Hall of statues', chars:'?!', caps:true,
    intro:'A capital letter is Shift + the letter. Press Shift with the pinky of the hand that is NOT typing the letter. Capital A: right Shift. Capital J: left Shift.',
    tip:'The question mark is Shift + comma. The exclamation mark is Shift + §.' },
  { n:13, title:'Háčky', place:'Gates of the underworld', chars:'ěščřž', caps:true, czOnly:true,
    intro:'The top row with Czech háčky. Left ring finger Ě, left middle finger Š, left index Č and Ř, right index Ž. This lesson always uses Czech words.',
    tip:'Numbers on this row need Shift. Without Shift you type the Czech letters.' },
  { n:14, title:'Čárky', place:'Bone altar', chars:'ýáíéú', extra:'ňťďó', caps:true, czOnly:true,
    intro:'Right hand on the top row: index Ý, middle finger Á, ring finger Í, pinky É. Ú is right next to P. You already know Ů. This lesson always uses Czech words.',
    tip:'Ň, Ť, Ď and Ó: first press Shift + ´ (top right) for a háček, or just ´ for a čárka, then the letter.' }
];

/* Characters learned up to lesson n (inclusive). */
function learnedUpTo(n) {
  let s = '';
  for (const l of LESSONS) {
    if (l.n > n) break;
    s += l.pool || l.chars;
  }
  return [...new Set(s)].join('');
}

/* Targets for 3 skulls */
function goalFor(n) {
  const wpm = n <= 3 ? 10 : n <= 8 ? 14 : 18;
  return { wpm, acc: 96 };
}
