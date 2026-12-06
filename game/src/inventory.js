// inventory.js — the inventory strip: always visible, always exactly two
// objects. Items are swapped in and out as the story advances, never added
// or removed beyond two. Icons are drawn procedurally, one per item.

import { ITEMS, INVENTORY_X, INVENTORY_WIDTH, HUD_TOP, PALETTE } from './config.js';

export class Inventory {
  constructor() {
    // The night starts with a brass key and a toy mouse.
    this.slots = ['key', 'mouse'];
    this.selected = null;
  }

  get items() {
    return this.slots.map((id) => ITEMS[id]);
  }

  has(id) {
    return this.slots.includes(id);
  }

  // Swap one item for another, keeping exactly two slots.
  replace(oldId, newId) {
    const i = this.slots.indexOf(oldId);
    if (i === -1) return false;
    this.slots[i] = newId;
    if (this.selected === oldId) this.selected = null;
    return true;
  }

  select(id) {
    this.selected = this.selected === id ? null : id;
  }

  slotAt(x, y) {
    if (y < HUD_TOP + 44 || y > HUD_TOP + 124) return null;
    const slotW = 168;
    for (let i = 0; i < 2; i++) {
      const sx = INVENTORY_X + 14 + i * (slotW + 12);
      if (x >= sx && x <= sx + slotW) return this.slots[i];
    }
    return null;
  }
}

// Draw one item's icon inside a box of size `s`, centred at (cx, cy).
export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(-s * 0.14, 0, s * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.06, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.3, s * 0.16);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.16);
    ctx.stroke();
  } else if (id === 'mouse') {
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.06, s * 0.3, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.14, s * 0.13, 0, Math.PI * 2);
    ctx.arc(s * 0.02, -s * 0.16, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9aa0a8';
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.06);
    ctx.quadraticCurveTo(s * 0.48, s * 0.02, s * 0.46, -s * 0.16);
    ctx.stroke();
    ctx.fillStyle = '#241a20';
    ctx.beginPath();
    ctx.arc(-s * 0.26, s * 0.02, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'sugar') {
    ctx.fillStyle = '#f5e6c8';
    ctx.strokeStyle = '#c9a25e';
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.rect(-s * 0.26, -s * 0.2, s * 0.52, s * 0.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a6a3f';
    ctx.font = `bold ${Math.round(s * 0.2)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SUGAR', 0, s * 0.07);
  } else if (id === 'coffee') {
    ctx.fillStyle = '#e8e2c8';
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, -s * 0.14);
    ctx.lineTo(s * 0.26, -s * 0.14);
    ctx.lineTo(s * 0.18, s * 0.26);
    ctx.lineTo(-s * 0.18, s * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a2e16';
    ctx.fillRect(-s * 0.24, -s * 0.14, s * 0.48, s * 0.1);
    ctx.strokeStyle = '#e8e2c8';
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.arc(s * 0.3, s * 0.06, s * 0.12, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(245,230,200,0.7)';
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.3);
    ctx.quadraticCurveTo(-s * 0.02, -s * 0.42, -s * 0.08, -s * 0.5);
    ctx.moveTo(s * 0.1, -s * 0.3);
    ctx.quadraticCurveTo(s * 0.16, -s * 0.42, s * 0.1, -s * 0.5);
    ctx.stroke();
  } else if (id === 'record') {
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,230,200,0.5)';
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Draw the inventory strip: title, two slots, item icons, names, and the
// selected item's gold outline.
export function drawInventory(ctx, inventory) {
  const y = HUD_TOP;
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(INVENTORY_X, y, INVENTORY_WIDTH, 720 - y);
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(INVENTORY_X + 1, y + 1, INVENTORY_WIDTH - 2, 720 - y - 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', INVENTORY_X + 16, y + 28);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(inventory.selected ? 'Use on: click a hotspot' : 'Click an item, then a hotspot', INVENTORY_X + 16, y + 148);
  const slotW = 168;
  inventory.slots.forEach((id, i) => {
    const sx = INVENTORY_X + 14 + i * (slotW + 12);
    const sy = y + 40;
    ctx.fillStyle = PALETTE.slotBg;
    ctx.beginPath();
    ctx.roundRect(sx, sy, slotW, 84, 10);
    ctx.fill();
    ctx.strokeStyle = inventory.selected === id ? PALETTE.gold : PALETTE.slotBorder;
    ctx.lineWidth = inventory.selected === id ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(sx, sy, slotW, 84, 10);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + 34, sy + 42, 44);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(ITEMS[id].name, sx + 66, sy + 38);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(ITEMS[id].blurb.split('.')[0] + '.', sx + 66, sy + 58);
  });
}
