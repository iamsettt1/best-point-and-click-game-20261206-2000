// shots.js — deterministic shot modes for the screenshots, driven by the
// game's own code (never by editing images). Each shot sets up a story state
// and freezes animation time, so the same URL always renders the same frame.
// ?shot=start  — opening: full café, hotspots glowing, Mira's opening line,
//               inventory Brass Key + Toy Mouse.
// ?shot=brew   — mid-game: steam at the machine, Mochi mid-pounce, dialogue
//               about the usual, inventory Brass Key + Sugar Packet.
// ?shot=jukebox — jukebox open, record playing, notes in the air, Madame
//               smiling, inventory Brass Key + Song Record.
// ?shot=end    — dawn ending: warm light, Madame fading happily, "She
//               remembered.", results banner, inventory Brass Key + Song Record.

export const SHOT_TIME = 2.4; // frozen animation seconds for every shot

export function applyShot(game, shot) {
  const state = game.state;
  // Every shot starts from the café, past the title card.
  state.phase = 'playing';
  state.titleShown = false;
  switch (shot) {
    case 'brew': {
      state.step = 3;
      state.flags.knowsOrder = true;
      state.flags.mochiMoved = true;
      state.flags.brewing = true;
      state.inventory.replace('mouse', 'sugar');
      state.completedHotspots.add('mochi');
      state.completedHotspots.add('sugar');
      state.chalkLines = ['kopi tubruk · two sugars', 'teh melati · es kopi'];
      game.dialogue.setLine('machineBrew', true);
      break;
    }
    case 'jukebox': {
      state.step = 5;
      state.flags.knowsOrder = true;
      state.flags.mochiMoved = true;
      state.flags.brewed = true;
      state.flags.served = true;
      state.flags.jukeboxUnlocked = true;
      state.flags.songPlayed = true;
      state.inventory.replace('mouse', 'sugar');
      state.inventory.replace('sugar', 'coffee');
      state.inventory.replace('coffee', 'record');
      state.completedHotspots.add('mochi');
      state.completedHotspots.add('sugar');
      state.completedHotspots.add('machine');
      state.completedHotspots.add('madame');
      state.chalkLines = [
        'kopi tubruk · two sugars',
        'teh melati · es kopi',
        'Tonight: Lestari remembered',
      ];
      // Keep the scene in play (not the ending screen) so the jukebox,
      // the notes and Madame all show at once.
      state.phase = 'playing';
      game.dialogue.setLine('jukeboxPlay', true);
      break;
    }
    case 'end': {
      state.step = 6;
      state.flags.knowsOrder = true;
      state.flags.mochiMoved = true;
      state.flags.brewed = true;
      state.flags.served = true;
      state.flags.jukeboxUnlocked = true;
      state.flags.songPlayed = true;
      state.inventory.replace('mouse', 'sugar');
      state.inventory.replace('sugar', 'coffee');
      state.inventory.replace('coffee', 'record');
      state.completedHotspots.add('mochi');
      state.completedHotspots.add('sugar');
      state.completedHotspots.add('machine');
      state.completedHotspots.add('madame');
      state.completedHotspots.add('jukebox');
      state.chalkLines = [
        'kopi tubruk · two sugars',
        'teh melati · es kopi',
        'Tonight: Lestari remembered',
      ];
      state.phase = 'ending';
      state.endingAt = 42000;
      state.score.clicks = 11;
      state.score.lines = 9;
      game.dialogue.setLine('ending', true);
      game.dialogue.linesDiscovered = 9;
      break;
    }
    case 'start':
    default: {
      // Opening state: nothing solved yet, Mira's opening line.
      game.dialogue.setLine('opening', true);
      break;
    }
  }
}
