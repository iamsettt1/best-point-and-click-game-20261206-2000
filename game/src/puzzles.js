// puzzles.js — the story's puzzle chain. Five steps, each gated on the one
// before it, so brute-force combining fails: learn the order, lure the cat,
// brew the coffee, serve it, play her song. Wrong uses answer with a story
// line, never silence.

import { STEPS } from './config.js';

// The next correct action, for the autopilot bot and for the hint line.
export function nextAction(state) {
  switch (state.step) {
    case 0: return { kind: 'hotspot', id: 'madame' };
    case 1: return { kind: 'hotspot', id: 'chalkboard' };
    case 2: return { kind: 'use', item: 'mouse', id: 'mochi' };
    case 3: return { kind: 'use', item: 'sugar', id: 'machine' };
    case 4: return { kind: 'use', item: 'coffee', id: 'madame' };
    case 5:
      return state.flags.jukeboxUnlocked
        ? { kind: 'use', item: 'record', id: 'jukebox' }
        : { kind: 'use', item: 'key', id: 'jukebox' };
    default: return null;
  }
}

// Handle a click on a hotspot with no item selected: examine or talk.
// Returns the dialogue key to show.
export function interactHotspot(state, id) {
  const f = state.flags;
  switch (id) {
    case 'madame': {
      if (state.step === 0) {
        state.step = 1;
        return 'madameOrder';
      }
      if (state.step === 1) return 'madameOrderAgain';
      if (state.step >= 2 && state.step <= 4) return 'serveNoCoffee';
      if (state.step === 5) return 'madameTasting';
      return 'jukeboxPlay';
    }
    case 'chalkboard': {
      if (state.step === 0) {
        // She has not ordered yet: the chalkboard means nothing without her.
        return 'madameOrderAgain';
      }
      if (state.step === 1) {
        state.step = 2;
        state.flags.knowsOrder = true;
        return 'chalkboardFirst';
      }
      if (f.songPlayed) return 'chalkboardRemembered';
      return 'chalkboardAgain';
    }
    case 'sugar': {
      if (f.mochiMoved) return 'machineNoSugar';
      return 'sugarGuarded';
    }
    case 'mochi': {
      if (f.mochiMoved) return 'mochiAwake';
      return 'mochiAsleep';
    }
    case 'machine': {
      if (f.brewed) return 'machineAgain';
      if (!f.knowsOrder) return 'machineNoOrder';
      return 'machineNoSugar';
    }
    case 'jukebox': {
      if (f.songPlayed) return 'jukeboxPlay';
      if (!f.jukeboxUnlocked) return 'jukeboxLocked';
      return 'jukeboxNoRecord';
    }
    case 'window': {
      return f.songPlayed ? 'windowDawn' : 'windowNight';
    }
    default:
      return 'wrongUse';
  }
}

// Handle using a selected inventory item on a hotspot. Advances the story
// when the use is the right one at the right step; otherwise answers with a
// story line. Returns the dialogue key to show.
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  // The toy mouse lures Mochi off the sugar jar — but only once the order
  // is known, so the player cannot skip the story.
  if (itemId === 'mouse' && hotspotId === 'mochi') {
    if (!f.knowsOrder) return 'mochiAsleep';
    if (f.mochiMoved) return 'mochiAwake';
    f.mochiMoved = true;
    state.step = 3;
    state.inventory.replace('mouse', 'sugar');
    state.completedHotspots.add('mochi');
    state.completedHotspots.add('sugar');
    return 'mochiToy';
  }
  // Sugar at the machine brews the kopi tubruk.
  if (itemId === 'sugar' && hotspotId === 'machine') {
    if (!f.knowsOrder) return 'machineNoOrder';
    if (!f.mochiMoved) return 'machineNoSugar';
    f.brewed = true;
    f.brewing = true;
    state.step = 4;
    state.inventory.replace('sugar', 'coffee');
    state.completedHotspots.add('machine');
    return 'machineBrew';
  }
  // The hot coffee, served to Madame, wins her record.
  if (itemId === 'coffee' && hotspotId === 'madame') {
    if (!f.brewed) return 'serveNoCoffee';
    f.served = true;
    f.brewing = false;
    state.step = 5;
    state.inventory.replace('coffee', 'record');
    state.completedHotspots.add('madame');
    state.chalkLines = [
      'kopi tubruk · two sugars',
      'teh melati · es kopi',
      'Tonight: Lestari remembered',
    ];
    return 'serveCoffee';
  }
  // The brass key unlocks the jukebox.
  if (itemId === 'key' && hotspotId === 'jukebox') {
    if (f.songPlayed) return 'jukeboxPlay';
    if (f.jukeboxUnlocked) return 'jukeboxNoRecord';
    f.jukeboxUnlocked = true;
    return 'jukeboxUnlocked';
  }
  // Her record, played on the open jukebox, ends the night.
  if (itemId === 'record' && hotspotId === 'jukebox') {
    if (!f.jukeboxUnlocked) return 'jukeboxLocked';
    f.songPlayed = true;
    state.phase = 'ending';
    state.endingAt = state.elapsedMs;
    state.completedHotspots.add('jukebox');
    return 'jukeboxPlay';
  }
  // Wrong uses get story lines, never silence.
  if (itemId === 'key' && hotspotId === 'mochi') return 'keyOnCat';
  if (itemId === 'sugar' && hotspotId === 'mochi') return 'sugarOnCat';
  if (itemId === 'coffee' && hotspotId === 'mochi') return 'coffeeOnCat';
  if (itemId === 'record' && hotspotId === 'mochi') return 'recordOnCat';
  return 'wrongUse';
}

export { STEPS };
