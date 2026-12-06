// input.js — mouse, keyboard and the autopilot bot. The game starts on its
// own and never leaves the player waiting: after ~5 s with no input, the bot
// visibly moves its cursor and performs the next correct story step, so a
// full game always completes on its own in about ninety seconds.
//
// The bot is driven by the game's own puzzle chain (puzzles.js nextAction),
// never by hard-coded clicks: it asks the story what comes next.

import { AUTOPILOT_IDLE_MS, HOTSPOTS, INVENTORY_X, HUD_TOP } from './config.js';
import { nextAction } from './puzzles.js';

export class Input {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.hooks = hooks; // { onHotspot(id), onInventory(id), onDialogue(), onRestart(), onMute(), onSelectHotspot(id) }
    this.mouse = { x: 640, y: 360, down: false };
    this.hoveredId = null;
    this.lastInputAt = performance.now();
    this.bot = { active: false, x: 640, y: 280, y2: 0, target: null, phase: 'move' };
    this.keys = new Set();

    canvas.addEventListener('mousemove', (e) => this.onMove(e));
    canvas.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  toCanvas(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  onMove(e) {
    const p = this.toCanvas(e);
    this.mouse.x = p.x;
    this.mouse.y = p.y;
    this.noteInput();
  }

  onClick(e) {
    const p = this.toCanvas(e);
    this.mouse.x = p.x;
    this.mouse.y = p.y;
    this.noteInput();
    this.hooks.unlockAudio();
    this.routeClick(p.x, p.y);
  }

  routeClick(x, y) {
    // Inventory slots first (they sit in the HUD band).
    const slot = this.hooks.inventorySlotAt(x, y);
    if (slot) {
      this.hooks.onInventory(slot);
      return;
    }
    // Dialogue bar: click skips the typewriter, or advances.
    if (y >= HUD_TOP && x < 884) {
      this.hooks.onDialogue();
      return;
    }
    // Hotspots.
    for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
      const h = HOTSPOTS[i];
      if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
        this.hooks.onHotspot(h.id);
        return;
      }
    }
    // Ending screen restart button.
    if (this.hooks.onBackground) this.hooks.onBackground(x, y);
  }

  onKey(e) {
    this.noteInput();
    if (e.key === 'm' || e.key === 'M') {
      this.hooks.onMute();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      this.hooks.onRestart();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      this.hooks.onCycleHotspot();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.hooks.onActivateHotspot();
      return;
    }
    const n = Number(e.key);
    if (n >= 1 && n <= HOTSPOTS.length) {
      this.hooks.onSelectHotspot(HOTSPOTS[n - 1].id);
    }
  }

  noteInput() {
    this.lastInputAt = performance.now();
    this.bot.active = false;
    this.bot.target = null;
  }

  // One frame of autopilot. Returns the bot cursor to draw, or null.
  update(state, now) {
    if (state.phase !== 'playing') return null;
    if (now - this.lastInputAt < AUTOPILOT_IDLE_MS) return null;
    if (!this.bot.target) {
      const action = nextAction(state);
      if (!action) return null;
      this.bot.action = action;
      this.bot.active = true;
      // If the step needs an item, the bot first goes to the inventory slot.
      if (action.kind === 'use' && state.inventory.selected !== action.item) {
        const idx = state.inventory.slots.indexOf(action.item);
        this.bot.target = {
          x: INVENTORY_X + 14 + idx * 180 + 84,
          y: HUD_TOP + 82,
          kind: 'item',
          item: action.item,
        };
      } else {
        const h = HOTSPOTS.find((hh) => hh.id === action.id);
        this.bot.target = { x: h.glow.x, y: h.glow.y, kind: 'hotspot', id: action.id };
      }
      this.bot.phase = 'move';
    }
    const t = this.bot.target;
    const dx = t.x - this.bot.x;
    const dy = t.y - this.bot.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      // Glide toward the target at a readable speed.
      const step = Math.min(dist, 9);
      this.bot.x += (dx / dist) * step;
      this.bot.y += (dy / dist) * step;
      return { x: this.bot.x, y: this.bot.y, active: true };
    }
    // Arrived: click, then queue the next leg (item first, hotspot after).
    if (t.kind === 'item') {
      this.hooks.onInventory(t.item);
      this.bot.target = null;
      this.bot.x = t.x;
      this.bot.y = t.y;
    } else {
      this.hooks.onHotspot(t.id);
      this.bot.target = null;
      // A short pause before the next step, so the player can read the line.
      this.lastInputAt = now - AUTOPILOT_IDLE_MS + 2600;
    }
    return { x: this.bot.x, y: this.bot.y, active: true };
  }
}
