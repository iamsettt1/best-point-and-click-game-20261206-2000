// dialogue.js — the game's voice. Every interaction answers with a line in
// the dialogue bar (speaker name + typewriter text, click to skip/advance).
// Madame Lestari's lines change with her mood: ordering, tasting, remembering.

import { TYPEWRITER_MS_PER_CHAR } from './config.js';

// The full script. Lines are keyed so puzzles.js can ask for the right one
// for the current story step, and so Madame can remember what the player did.
export const LINES = {
  opening: {
    speaker: 'Mira',
    text: 'Midnight. The rain is back, the lamp is warm, and Madame Lestari will be here any minute. Tonight, I will help her remember.',
  },
  madameOrder: {
    speaker: 'Madame Lestari',
    text: '"The usual, dear. I have ordered it every night for forty years... and tonight I cannot remember what it is. Forgive an old ghost."',
  },
  madameOrderAgain: {
    speaker: 'Madame Lestari',
    text: '"The usual... kopi tubruk, I think? No — ask the chalkboard, dear. It remembers what I cannot."',
  },
  chalkboardFirst: {
    speaker: 'Mira',
    text: 'The chalk is faded, but one line is underlined twice: "Lestari\'s usual: kopi tubruk, two sugars — ask Mochi, he guards the sugar."',
  },
  chalkboardAgain: {
    speaker: 'Mira',
    text: '"Kopi tubruk, two sugars." The chalkboard never forgets. If only the sugar jar were not guarded by a sleeping cat.',
  },
  chalkboardRemembered: {
    speaker: 'Mira',
    text: 'A fresh line glows on the chalkboard now: "Tonight: Lestari remembered." I wrote it myself, just now.',
  },
  sugarGuarded: {
    speaker: 'Mira',
    text: 'The sugar jar is right there — and Mochi is asleep on top of it, one paw draped over the lid. Cats guard what they love.',
  },
  mochiAsleep: {
    speaker: 'Mira',
    text: 'Mochi is asleep, purring softly. He dreams of mice, probably. A toy mouse might wake him kindly...',
  },
  mochiToy: {
    speaker: 'Mochi',
    text: 'Mrrp! Mochi pounces after the toy mouse, tail high, and the sugar jar stands unguarded at last. He will remember this kindness.',
  },
  mochiAwake: {
    speaker: 'Mochi',
    text: 'Mochi watches me with wide eyes, tail flicking. He remembers the toy — and he remembers that I was kind.',
  },
  machineNoSugar: {
    speaker: 'Mira',
    text: 'Bitter and wrong — Lestari takes two sugars. The jar is under Mochi, and Mochi is under a spell of sleep.',
  },
  machineNoOrder: {
    speaker: 'Mira',
    text: 'Brew what? I should ask Madame what she wants first — and the chalkboard knows the rest.',
  },
  machineBrew: {
    speaker: 'Mira',
    text: 'Steam, hiss, the smell of dark coffee and sugar. Kopi tubruk, two sugars — the usual, exactly as the chalkboard promised.',
  },
  machineAgain: {
    speaker: 'Mira',
    text: 'The machine hums, warm and ready. One perfect cup is already in my hand.',
  },
  serveNoCoffee: {
    speaker: 'Madame Lestari',
    text: '"You have kind eyes, dear. Bring me the usual when it is ready, and I will tell you about the song I used to sing."',
  },
  serveCoffee: {
    speaker: 'Madame Lestari',
    text: '"Oh... oh, this smell. The café, the rain, the applause — I remember! Take my record, dear. Play it. If I hear it once more, I will remember my name."',
  },
  madameTasting: {
    speaker: 'Madame Lestari',
    text: '"You asked the chalkboard — clever girl. The coffee is perfect. Now the song, dear. The jukebox only opens for the brass key."',
  },
  jukeboxLocked: {
    speaker: 'Mira',
    text: 'The jukebox is locked. The brass key on my ring should open it — if I ever find the record to play.',
  },
  jukeboxUnlocked: {
    speaker: 'Mira',
    text: 'Click. The brass key turns, and the jukebox wakes with a warm hum. Now it only needs her record.',
  },
  jukeboxNoRecord: {
    speaker: 'Mira',
    text: 'The jukebox is open and waiting. It needs a record — and only one record in this café matters tonight.',
  },
  jukeboxPlay: {
    speaker: 'Madame Lestari',
    text: '"That is my song... Lestari. My name is Lestari, and this was my song. Thank you, Mira. Dawn can come now."',
  },
  windowNight: {
    speaker: 'Mira',
    text: 'Rain on the glass, city lights below. Somewhere out there the night is ordinary. In here, it is anything but.',
  },
  windowDawn: {
    speaker: 'Mira',
    text: 'Dawn breaks over the rooftops, gold through the rain. She remembered — and the café can finally rest.',
  },
  keyOnCat: {
    speaker: 'Mira',
    text: 'Mochi eyes the key. Cats do not do locks.',
  },
  sugarOnCat: {
    speaker: 'Mira',
    text: 'Mochi sniffs the sugar packet and sneezes. He guards sugar; he does not eat it.',
  },
  coffeeOnCat: {
    speaker: 'Mira',
    text: 'Mochi would love the cream, but this coffee is for Madame. He settles for a purr.',
  },
  recordOnCat: {
    speaker: 'Mira',
    text: 'Mochi bats at the record sleeve, then thinks better of it. Vinyl is not a toy.',
  },
  wrongUse: {
    speaker: 'Mira',
    text: 'That does not belong there. The story knows its own order — the chalkboard, the cat, the machine, the lady, the song.',
  },
  ending: {
    speaker: 'Madame Lestari',
    text: 'She remembered.',
  },
};

// Typewriter state for the dialogue bar. `setLine` starts a line; `update`
// advances the visible characters; click skips to the full line, click again
// advances. In shot mode the line is shown whole at once.
export class DialogueBar {
  constructor() {
    this.speaker = 'Mira';
    this.fullLine = '';
    this.shown = 0;
    this.charTimer = 0;
    this.complete = true;
    this.linesDiscovered = 0;
    this.seenKeys = new Set();
  }

  setLine(key, instant = false) {
    const line = LINES[key];
    if (!line) return;
    this.speaker = line.speaker;
    this.fullLine = line.text;
    this.shown = instant ? line.text.length : 0;
    this.charTimer = 0;
    this.complete = instant;
    if (!this.seenKeys.has(key)) {
      this.seenKeys.add(key);
      this.linesDiscovered++;
    }
  }

  update(dtMs) {
    if (this.complete) return;
    this.charTimer += dtMs;
    const chars = Math.floor(this.charTimer / TYPEWRITER_MS_PER_CHAR);
    if (chars > 0) {
      this.shown = Math.min(this.fullLine.length, this.shown + chars);
      this.charTimer = 0;
      if (this.shown >= this.fullLine.length) this.complete = true;
    }
  }

  // Returns true when the click finished the line instead of advancing.
  click() {
    if (!this.complete) {
      this.shown = this.fullLine.length;
      this.complete = true;
      return true;
    }
    return false;
  }

  get text() {
    return this.fullLine.slice(0, this.shown);
  }
}
