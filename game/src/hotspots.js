// hotspots.js — the clickable places in the café. Each hotspot has a hit
// rect, a label chip that is always drawn (so every screenshot shows three
// or more labelled, usable hotspots at a glance), a pulsing glow ring, and a
// hover state that also flips the cursor.

import { HOTSPOTS, PALETTE } from './config.js';

export function hotspotAt(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const h = hotspots[i];
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
      return h;
    }
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

// Draw every hotspot's glow and label. The glow pulses on a slow loop; the
// hovered hotspot glows brighter and its label chip fills in.
export function drawHotspots(ctx, t, hoveredId, completedIds) {
  for (const h of HOTSPOTS) {
    const done = completedIds.has(h.id);
    const hovered = h.id === hoveredId;
    const pulse = 0.55 + 0.3 * Math.sin(t * 2 + h.glow.x * 0.01);
    const alpha = hovered ? 0.95 : done ? 0.25 : pulse;
    // Dashed ring around the hotspot.
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = PALETTE.hotspotGlow;
    ctx.lineWidth = hovered ? 3.5 : 2.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(h.glow.x, h.glow.y, h.glow.r, h.glow.r * 0.62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small sparkle dot that says "click me".
    ctx.fillStyle = PALETTE.hotspotGlow;
    ctx.beginPath();
    ctx.arc(h.glow.x + h.glow.r * 0.7, h.glow.y - h.glow.r * 0.42, hovered ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Label chip, always visible, centred above the hotspot.
    const labelY = Math.max(14, h.rect.y - 26);
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(h.label).width + 20;
    const lx = Math.min(Math.max(h.glow.x - w / 2, 8), 1280 - w - 8);
    ctx.fillStyle = hovered ? 'rgba(255, 215, 106, 0.96)' : 'rgba(20, 12, 18, 0.88)';
    ctx.strokeStyle = PALETTE.hotspotGlow;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(lx, labelY, w, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hovered ? '#241a20' : PALETTE.hotspotGlow;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, lx + w / 2, labelY + 11.5);
    ctx.textBaseline = 'alphabetic';
  }
}
