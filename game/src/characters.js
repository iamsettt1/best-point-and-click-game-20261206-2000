// characters.js — draws Mira, Mochi and Madame Lestari, with their idle
// animation: breathing, blinking, steam, Mochi's tail flick and Madame's
// gentle ghost shimmer. Silhouettes first: apron + bun, round orange cat,
// shawl + hair bun.

import { PALETTE } from './config.js';

// Mira, the barista, behind the counter. Apron, bun, warm smile.
export function drawMira(ctx, x, y, t, talking) {
  const breathe = Math.sin(t * 1.6) * 2;
  // Hair bun and head.
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(x, y - 108 + breathe, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 88 + breathe, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(x, y - 96 + breathe, 20, Math.PI, Math.PI * 2);
  ctx.fill();
  // Eyes: blink every few seconds; mouth opens while she talks.
  const blink = (t % 3.4) < 0.12;
  ctx.fillStyle = '#241a20';
  if (blink) {
    ctx.fillRect(x - 9, y - 90 + breathe, 6, 1.5);
    ctx.fillRect(x + 3, y - 90 + breathe, 6, 1.5);
  } else {
    ctx.beginPath();
    ctx.arc(x - 6, y - 90 + breathe, 2.4, 0, Math.PI * 2);
    ctx.arc(x + 6, y - 90 + breathe, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (talking) {
    ctx.arc(x, y - 78 + breathe, 4, 0, Math.PI);
  } else {
    ctx.arc(x, y - 80 + breathe, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();
  // Body: teal shirt, cream apron with a pocket.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 30);
  ctx.lineTo(x - 20, y - 66 + breathe);
  ctx.lineTo(x + 20, y - 66 + breathe);
  ctx.lineTo(x + 26, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 60 + breathe);
  ctx.lineTo(x + 16, y - 60 + breathe);
  ctx.lineTo(x + 20, y + 30);
  ctx.lineTo(x - 20, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 60 + breathe);
  ctx.lineTo(x - 8, y - 44 + breathe);
  ctx.moveTo(x + 16, y - 60 + breathe);
  ctx.lineTo(x + 8, y - 44 + breathe);
  ctx.stroke();
  // Arms resting on the counter.
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 50 + breathe);
  ctx.lineTo(x - 34, y - 8);
  ctx.moveTo(x + 20, y - 50 + breathe);
  ctx.lineTo(x + 34, y - 8);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

// Mochi, the orange cat. Asleep curled on the sugar jar's counter at first;
// after the toy, awake, sitting up, tail flicking, watching the player.
export function drawMochi(ctx, x, y, t, awake, pouncing) {
  const flick = Math.sin(t * 3.2) * 6;
  // Tail, always moving a little.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 6);
  ctx.quadraticCurveTo(x - 62, y - 22 + flick, x - 48, y - 40 + flick);
  ctx.stroke();
  ctx.lineCap = 'butt';
  if (!awake && !pouncing) {
    // Asleep: a round loaf with a curled tail and slow breathing.
    const breathe = Math.sin(t * 1.1) * 2;
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.ellipse(x, y - 8 + breathe, 46, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head tucked in, ears flat.
    ctx.beginPath();
    ctx.arc(x + 34, y - 14 + breathe, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 28 + breathe);
    ctx.lineTo(x + 28, y - 40 + breathe);
    ctx.lineTo(x + 34, y - 28 + breathe);
    ctx.closePath();
    ctx.fill();
    // Closed eye and a soft "z".
    ctx.strokeStyle = '#7a3a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 36, y - 14 + breathe, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245,230,200,0.9)';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('z', x + 52, y - 34 + breathe - Math.sin(t * 1.1) * 4);
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('z', x + 60, y - 48 + breathe - Math.sin(t * 1.1) * 4);
  } else {
    // Awake and sitting up, mid-pounce or watching.
    const crouch = pouncing ? 6 : 0;
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.ellipse(x, y - 12 + crouch, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head up, ears pricked.
    ctx.beginPath();
    ctx.arc(x + 8, y - 46 + crouch, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 60 + crouch);
    ctx.lineTo(x - 2, y - 76 + crouch);
    ctx.lineTo(x + 6, y - 62 + crouch);
    ctx.closePath();
    ctx.moveTo(x + 14, y - 62 + crouch);
    ctx.lineTo(x + 20, y - 78 + crouch);
    ctx.lineTo(x + 26, y - 60 + crouch);
    ctx.closePath();
    ctx.fill();
    // Wide eyes and pink nose.
    ctx.fillStyle = '#1d2a1a';
    ctx.beginPath();
    ctx.arc(x + 2, y - 48 + crouch, 3, 0, Math.PI * 2);
    ctx.arc(x + 15, y - 48 + crouch, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e86a8a';
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 40 + crouch);
    ctx.lineTo(x + 12, y - 40 + crouch);
    ctx.lineTo(x + 8.5, y - 36 + crouch);
    ctx.closePath();
    ctx.fill();
    // Whiskers.
    ctx.strokeStyle = 'rgba(245,230,200,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 40 + crouch);
    ctx.lineTo(x - 26, y - 44 + crouch);
    ctx.moveTo(x - 8, y - 36 + crouch);
    ctx.lineTo(x - 26, y - 34 + crouch);
    ctx.moveTo(x + 24, y - 40 + crouch);
    ctx.lineTo(x + 42, y - 44 + crouch);
    ctx.moveTo(x + 24, y - 36 + crouch);
    ctx.lineTo(x + 42, y - 34 + crouch);
    ctx.stroke();
  }
}

// Madame Lestari, the ghost regular at the window table. Semi-transparent,
// shawl over her shoulders, hair in a bun, warm smile that grows as she
// remembers. `mood` is 0 (ordering), 1 (tasting) or 2 (remembering).
export function drawMadame(ctx, x, y, t, mood) {
  const shimmer = 0.72 + 0.1 * Math.sin(t * 0.9);
  const rise = Math.sin(t * 0.8) * 3;
  ctx.save();
  ctx.globalAlpha = shimmer;
  // Shawl and dress, down to the table.
  ctx.fillStyle = '#6a4a7a';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 92);
  ctx.lineTo(x - 26, y - 40 + rise);
  ctx.lineTo(x + 26, y - 40 + rise);
  ctx.lineTo(x + 34, y + 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a9a';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 40 + rise);
  ctx.lineTo(x + 26, y - 40 + rise);
  ctx.lineTo(x + 18, y - 6 + rise);
  ctx.lineTo(x - 18, y - 6 + rise);
  ctx.closePath();
  ctx.fill();
  // Head, hair bun, pearl earring.
  ctx.fillStyle = '#e8d8f0';
  ctx.beginPath();
  ctx.arc(x, y - 62 + rise, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d0e8';
  ctx.beginPath();
  ctx.arc(x, y - 82 + rise, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath();
  ctx.arc(x - 20, y - 58 + rise, 3, 0, Math.PI * 2);
  ctx.fill();
  // Closed, content eyes and a smile that widens with her mood.
  ctx.strokeStyle = '#4a2a5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 8, y - 64 + rise, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.arc(x + 8, y - 64 + rise, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  const smile = 4 + mood * 2.5;
  ctx.arc(x, y - 56 + rise, smile, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A hand raised to her cheek when she remembers.
  if (mood >= 2) {
    ctx.strokeStyle = '#e8d8f0';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 20 + rise);
    ctx.lineTo(x + 30, y - 52 + rise);
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
  ctx.restore();
  // Music notes drift up from her when the song plays.
  if (mood >= 2) {
    ctx.fillStyle = 'rgba(255, 215, 106, 0.95)';
    ctx.font = 'bold 22px Georgia, serif';
    const n1 = (t * 0.5) % 1;
    ctx.fillText('♪', x - 44, y - 70 - n1 * 60);
    ctx.fillText('♫', x + 34, y - 80 - ((t * 0.5 + 0.5) % 1) * 60);
  }
}
