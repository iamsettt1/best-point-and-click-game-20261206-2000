// main.js — the game loop and the state the harness reads. One canvas,
// one scene, one dialogue bar and one inventory strip, always visible.
// The game starts on its own (title ~2.5 s, then the café), the autopilot
// finishes the story when the player idles, and every game ends on a timer
// with an ending screen and a restart button.

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  SCENE_HEIGHT,
  HUD_TOP,
  DIALOGUE_X,
  DIALOGUE_WIDTH,
  PALETTE,
  CHARACTERS,
  HOTSPOTS,
  TITLE_MS,
  RANKS,
} from './config.js';
import { drawScene } from './scene.js';
import { drawMira, drawMochi, drawMadame } from './characters.js';
import { drawHotspots, hotspotAt } from './hotspots.js';
import { DialogueBar } from './dialogue.js';
import { Inventory, drawInventory } from './inventory.js';
import { interactHotspot, useItemOn } from './puzzles.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { applyShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// Fit the 1280x720 canvas to the window while keeping its aspect.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

class Game {
  constructor() {
    this.state = this.freshState();
    this.dialogue = new DialogueBar();
    this.sounds = new SoundBank();
    this.shot = new URLSearchParams(window.location.search).get('shot');
    this.frozenTime = this.shot ? SHOT_TIME : null;
    this.hoveredId = null;
    this.selectedHotspotIndex = 0;
    this.botCursor = null;
    this.lastFrameAt = performance.now();
    this.input = new Input(canvas, {
      unlockAudio: () => this.sounds.unlock(),
      inventorySlotAt: (x, y) => this.state.inventory.slotAt(x, y),
      onInventory: (id) => this.selectItem(id),
      onDialogue: () => this.advanceDialogue(),
      onHotspot: (id) => this.clickHotspot(id),
      onBackground: (x, y) => this.clickBackground(x, y),
      onMute: () => this.toggleMute(),
      onRestart: () => this.restart(),
      onCycleHotspot: () => this.cycleHotspot(),
      onActivateHotspot: () => this.activateHotspot(),
      onSelectHotspot: (id) => this.selectHotspot(id),
    });
    if (this.shot) {
      applyShot(this, this.shot);
    } else {
      this.dialogue.setLine('opening');
    }
    this.publishState();
  }

  freshState() {
    return {
      phase: 'title', // title -> playing -> ending
      step: 0,
      titleStartedAt: performance.now(),
      elapsedMs: 0,
      endingAt: null,
      score: { clicks: 0, lines: 0, timeMs: 0 },
      flags: {
        knowsOrder: false,
        mochiMoved: false,
        brewing: false,
        brewed: false,
        served: false,
        jukeboxUnlocked: false,
        songPlayed: false,
      },
      inventory: new Inventory(),
      completedHotspots: new Set(),
      chalkLines: ['kopi tubruk · two sugars', 'teh melati · es kopi'],
    };
  }

  restart() {
    const keepShot = this.shot;
    this.state = this.freshState();
    this.dialogue = new DialogueBar();
    this.dialogue.setLine('opening');
    if (keepShot) applyShot(this, keepShot);
    this.publishState();
  }

  toggleMute() {
    this.sounds.toggleMute();
  }

  selectItem(id) {
    this.state.inventory.select(id);
    this.state.score.clicks++;
    this.publishState();
  }

  advanceDialogue() {
    if (!this.dialogue.click()) {
      // Line already complete: a nudge line keeps the bar alive.
      this.dialogue.setLine(this.state.step === 0 ? 'opening' : 'windowNight');
    }
    this.publishState();
  }

  clickHotspot(id) {
    const state = this.state;
    if (state.phase !== 'playing') return;
    state.score.clicks++;
    const selected = state.inventory.selected;
    let key;
    if (selected) {
      key = useItemOn(state, selected, id);
      state.inventory.selected = null;
      if (key === 'mochiToy') this.sounds.purr();
      if (key === 'machineBrew') this.sounds.hiss();
      if (key === 'jukeboxPlay') this.sounds.playMelody();
      if (key === 'jukeboxUnlocked' || key === 'serveCoffee') this.sounds.chime();
    } else {
      key = interactHotspot(state, id);
      if (key === 'chalkboardFirst' || key === 'serveCoffee') this.sounds.chime();
    }
    this.dialogue.setLine(key);
    if (state.phase === 'ending') {
      this.sounds.playMelody();
    }
    this.publishState();
  }

  clickBackground(x, y) {
    // Ending screen: the restart button.
    if (this.state.phase === 'ending') {
      if (x >= 540 && x <= 740 && y >= 470 && y <= 522) this.restart();
    }
  }

  cycleHotspot() {
    this.selectedHotspotIndex = (this.selectedHotspotIndex + 1) % HOTSPOTS.length;
    this.hoveredId = HOTSPOTS[this.selectedHotspotIndex].id;
  }

  selectHotspot(id) {
    this.hoveredId = id;
    this.selectedHotspotIndex = HOTSPOTS.findIndex((h) => h.id === id);
  }

  activateHotspot() {
    if (this.hoveredId) this.clickHotspot(this.hoveredId);
  }

  madameMood() {
    if (this.state.flags.songPlayed) return 2;
    if (this.state.flags.served) return 1;
    return 0;
  }

  rankTitle() {
    const clicks = this.state.score.clicks;
    for (const rank of RANKS) {
      if (clicks <= rank.maxClicks) return rank.title;
    }
    return 'Night Owl Regular';
  }

  // The harness reads this: phase, step, inventory, dialogue, score, flags.
  publishState() {
    const s = this.state;
    window.__game = {
      phase: s.phase,
      step: s.step,
      inventory: s.inventory.slots.slice(),
      dialogue: { speaker: this.dialogue.speaker, line: this.dialogue.fullLine },
      score: {
        clicks: s.score.clicks,
        lines: this.dialogue.linesDiscovered,
        timeMs: Math.round(s.elapsedMs),
      },
      flags: { ...s.flags },
    };
  }

  update(now, dtMs) {
    const s = this.state;
    const t = this.frozenTime !== null ? this.frozenTime : now / 1000;
    if (s.phase === 'title' && now - s.titleStartedAt >= TITLE_MS) {
      s.phase = 'playing';
    }
    if (s.phase === 'playing') {
      s.elapsedMs += dtMs;
    }
    this.dialogue.update(dtMs);
    this.botCursor = this.input.update(s, now);
    // Hover follows the mouse (or the keyboard-selected hotspot).
    const mouse = this.input.mouse;
    const hovered = hotspotAt(HOTSPOTS, mouse.x, mouse.y);
    if (hovered) this.hoveredId = hovered.id;
    canvas.style.cursor = this.hoveredId ? 'pointer' : 'default';
    this.publishState();
    return t;
  }

  drawTitle(t) {
    ctx.fillStyle = '#160d14';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    // A lamp glow behind the title, like the café's own.
    const halo = ctx.createRadialGradient(640, 300, 10, 640, 300, 420);
    halo.addColorStop(0, 'rgba(255, 184, 92, 0.35)');
    halo.addColorStop(1, 'rgba(255, 184, 92, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('The Midnight Cat Café', 640, 300);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('Kopi Kucing — open only after midnight', 640, 350);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '20px Georgia, serif';
    ctx.fillText('A point-and-click adventure in one room, one night, one song.', 640, 400);
    ctx.fillStyle = PALETTE.hotspotGlow;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Click anywhere to begin · the cat knows the way', 640, 470);
  }

  drawDialogueBar() {
    const y = HUD_TOP;
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.fillRect(DIALOGUE_X, y, DIALOGUE_WIDTH, 720 - y);
    ctx.strokeStyle = PALETTE.dialogueBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(DIALOGUE_X + 1, y + 1, DIALOGUE_WIDTH - 2, 720 - y - 2);
    // Speaker name tab.
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.dialogue.speaker.toUpperCase(), DIALOGUE_X + 20, y + 30);
    // Typewriter line, wrapped to the bar.
    ctx.fillStyle = PALETTE.text;
    ctx.font = '19px Georgia, serif';
    const maxW = DIALOGUE_WIDTH - 40;
    const words = this.dialogue.text.split(' ');
    let line = '';
    let ly = y + 62;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, DIALOGUE_X + 20, ly);
        line = word;
        ly += 26;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, DIALOGUE_X + 20, ly);
    if (!this.dialogue.complete) {
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '13px Georgia, serif';
      ctx.fillText('click to skip ▸', DIALOGUE_X + DIALOGUE_WIDTH - 110, y + 30);
    }
  }

  drawEnding(t) {
    // Dawn light washes the scene, then the results banner.
    ctx.fillStyle = 'rgba(255, 190, 110, 0.18)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
    ctx.fillStyle = 'rgba(20, 12, 18, 0.88)';
    ctx.beginPath();
    ctx.roundRect(280, 120, 720, 380, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(280, 120, 720, 380, 18);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('She remembered.', 640, 200);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Madame Lestari sang her song once more, and dawn came kindly.', 640, 248);
    const seconds = Math.round((this.state.endingAt ?? this.state.elapsedMs) / 1000);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Time ${seconds}s · Clicks ${this.state.score.clicks} · Lines discovered ${this.dialogue.linesDiscovered}`, 640, 310);
    ctx.fillStyle = PALETTE.hotspotGlow;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`Rank: ${this.rankTitle()}`, 640, 356);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '16px Georgia, serif';
    ctx.fillText('The Midnight Cat Café closes its doors until tomorrow night.', 640, 396);
    // Restart button.
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.roundRect(540, 470, 200, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#241a20';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Play again (R)', 640, 503);
    ctx.textAlign = 'left';
  }

  draw(t) {
    const s = this.state;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (s.phase === 'title') {
      this.drawTitle(t);
      return;
    }
    drawScene(ctx, s, t);
    // Characters, in scene order.
    drawMira(ctx, CHARACTERS.mira.x, CHARACTERS.mira.y, t, this.dialogue.speaker === 'Mira' && !this.dialogue.complete);
    drawMochi(ctx, CHARACTERS.mochi.x, CHARACTERS.mochi.y, t, s.flags.mochiMoved, s.flags.mochiMoved && s.step === 3);
    drawMadame(ctx, CHARACTERS.madame.x, CHARACTERS.madame.y, t, this.madameMood());
    drawHotspots(ctx, t, this.hoveredId, s.completedHotspots);
    this.drawDialogueBar();
    drawInventory(ctx, s.inventory);
    // Mute hint and step counter, small, top-left of the HUD.
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${this.sounds.muted ? 'Muted (M)' : 'Sound on (M)'} · ${Math.min(s.step + 1, 6)}/6`, 1252, HUD_TOP + 18);
    ctx.textAlign = 'left';
    if (s.phase === 'ending') {
      this.drawEnding(t);
    }
    // Autopilot cursor: a small golden paw that shows the bot at work.
    if (this.botCursor) {
      ctx.fillStyle = PALETTE.hotspotGlow;
      ctx.beginPath();
      ctx.arc(this.botCursor.x, this.botCursor.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241a20';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', this.botCursor.x, this.botCursor.y + 4);
      ctx.textAlign = 'left';
    }
  }

  frame(now) {
    const dtMs = Math.min(100, now - this.lastFrameAt);
    this.lastFrameAt = now;
    const t = this.update(now, dtMs);
    this.draw(t);
    requestAnimationFrame((n) => this.frame(n));
  }

  start() {
    requestAnimationFrame((n) => this.frame(n));
  }
}

const game = new Game();
window.__game = window.__game || {};
game.start();
