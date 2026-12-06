// scene.js — paints the café itself: walls, floor, counter, window with rain
// and city lights, hanging lamp, chalkboard menu, jukebox and Madame's table.
// Everything is procedural canvas drawing (gradients, shapes, layered glows);
// the game ships no image files at all.

import {
  CANVAS_WIDTH,
  SCENE_HEIGHT,
  PALETTE,
} from './config.js';
import { seededValues } from './random.js';

// Rain streaks and city lights, fixed by the seed so every render agrees.
const RAIN = seededValues(1, 90).map((v, i) => ({
  x: 830 + v * 290,
  y: 60 + seededValues(7 + i, 1)[0] * 190,
  len: 14 + v * 18,
  speed: 0.6 + v * 0.9,
}));
const CITY_LIGHTS = seededValues(99, 26).map((v, i) => ({
  x: 838 + v * 280,
  y: 150 + seededValues(200 + i, 1)[0] * 96,
  w: 6 + v * 14,
  h: 8 + v * 22,
  hue: ['#ffd76a', '#7fd4ff', '#ff9e5e', '#c9a7ff'][i % 4],
}));

// Steam puffs above the espresso machine, drifting on a slow loop.
const STEAM = seededValues(31, 12).map((v, i) => ({
  dx: (v - 0.5) * 44,
  r: 6 + seededValues(400 + i, 1)[0] * 10,
  phase: v * Math.PI * 2,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);

  // Wainscot line and warm skirting.
  ctx.fillStyle = '#3a2330';
  ctx.fillRect(0, 452, CANVAS_WIDTH, 10);
  ctx.fillStyle = '#241a20';
  ctx.fillRect(0, 462, CANVAS_WIDTH, SCENE_HEIGHT - 462);

  // Floorboards catching the lamp light.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 478; y < SCENE_HEIGHT; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  const floorGlow = ctx.createRadialGradient(620, 300, 40, 620, 300, 520);
  floorGlow.addColorStop(0, 'rgba(255, 184, 92, 0.10)');
  floorGlow.addColorStop(1, 'rgba(255, 184, 92, 0)');
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}

function drawWindow(ctx, t, dawn) {
  const x = 828;
  const y = 56;
  const w = 300;
  const h = 200;
  // Night sky, or dawn breaking through after the song.
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  if (dawn) {
    sky.addColorStop(0, '#ffb85c');
    sky.addColorStop(0.6, '#ff9e7a');
    sky.addColorStop(1, '#7a4a6a');
  } else {
    sky.addColorStop(0, '#0e1a2e');
    sky.addColorStop(1, '#274a63');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // City lights below the skyline.
  for (const light of CITY_LIGHTS) {
    ctx.globalAlpha = dawn ? 0.25 : 0.9;
    ctx.fillStyle = light.hue;
    ctx.fillRect(light.x, light.y, light.w, light.h);
  }
  ctx.globalAlpha = 1;

  // Rain streaks sliding down the glass.
  if (!dawn) {
    ctx.strokeStyle = PALETTE.rain;
    ctx.lineWidth = 1.5;
    for (const drop of RAIN) {
      const yy = y + ((drop.y - y + t * 40 * drop.speed) % h);
      ctx.beginPath();
      ctx.moveTo(drop.x, yy);
      ctx.lineTo(drop.x - 3, yy + drop.len);
      ctx.stroke();
    }
  }

  // Window frame and crossbars.
  ctx.strokeStyle = '#5a3320';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Moon, or the dawn sun.
  ctx.fillStyle = dawn ? '#fff3c9' : '#f5ead0';
  ctx.beginPath();
  ctx.arc(dawn ? x + 210 : x + 60, dawn ? y + 120 : y + 46, dawn ? 26 : 20, 0, Math.PI * 2);
  ctx.fill();
}

function drawLamp(ctx, t) {
  const x = 620;
  const y = 0;
  // Cord.
  ctx.strokeStyle = '#1a1216';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, 78);
  ctx.stroke();
  // Warm halo, breathing gently.
  const breathe = 0.85 + 0.15 * Math.sin(t * 1.2);
  const halo = ctx.createRadialGradient(x, 128, 8, x, 128, 190 * breathe);
  halo.addColorStop(0, 'rgba(255, 216, 138, 0.55)');
  halo.addColorStop(1, 'rgba(255, 216, 138, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 200, 0, 400, 340);
  // Shade and bulb.
  ctx.fillStyle = '#8a4a2b';
  ctx.beginPath();
  ctx.moveTo(x - 62, 96);
  ctx.lineTo(x + 62, 96);
  ctx.lineTo(x + 34, 66);
  ctx.lineTo(x - 34, 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lampCore;
  ctx.beginPath();
  ctx.arc(x, 104, 13, 0, Math.PI * 2);
  ctx.fill();
}

function drawChalkboard(ctx, chalkLines) {
  const x = 486;
  const y = 92;
  const w = 268;
  const h = 168;
  ctx.fillStyle = '#2e4a3a';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 6;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.chalk;
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— TONIGHT —', x + w / 2, y + 32);
  ctx.font = '16px Georgia, serif';
  chalkLines.forEach((line, i) => {
    ctx.fillText(line, x + w / 2, y + 62 + i * 24);
  });
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = 'rgba(232, 226, 200, 0.75)';
  ctx.fillText('kopi tubruk · teh melati · es kopi', x + w / 2, y + h - 16);
}

function drawCounter(ctx) {
  // Counter body and top, catching the lamp.
  ctx.fillStyle = PALETTE.counterFront;
  ctx.fillRect(0, 470, CANVAS_WIDTH, 90);
  const top = ctx.createLinearGradient(0, 452, 0, 472);
  top.addColorStop(0, PALETTE.counterEdge);
  top.addColorStop(1, PALETTE.counterTop);
  ctx.fillStyle = top;
  ctx.fillRect(0, 452, CANVAS_WIDTH, 18);
  // Panel lines on the counter front.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 120; x < CANVAS_WIDTH; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 476);
    ctx.lineTo(x, SCENE_HEIGHT);
    ctx.stroke();
  }
}

function drawEspressoMachine(ctx, t, brewing) {
  const x = 52;
  const y = 296;
  // Body with a warm glow from its boiler light.
  const glow = ctx.createRadialGradient(160, 380, 10, 160, 380, 130);
  glow.addColorStop(0, brewing ? 'rgba(255, 160, 80, 0.5)' : 'rgba(255, 184, 92, 0.22)');
  glow.addColorStop(1, 'rgba(255, 184, 92, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(20, 240, 280, 220);
  ctx.fillStyle = '#3d3a44';
  roundRect(ctx, x, y, 216, 156, 10);
  ctx.fill();
  ctx.fillStyle = '#57525f';
  roundRect(ctx, x + 10, y + 10, 196, 60, 8);
  ctx.fill();
  // Pressure gauge.
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath();
  ctx.arc(x + 50, y + 40, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a2f2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 50, y + 40);
  const needle = -Math.PI * 0.75 + (brewing ? 1.1 : 0.5);
  ctx.lineTo(x + 50 + Math.cos(needle) * 12, y + 40 + Math.sin(needle) * 12);
  ctx.stroke();
  // Group head, portafilter and cup.
  ctx.fillStyle = '#2a272e';
  ctx.fillRect(x + 84, y + 84, 48, 26);
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(x + 92, y + 108, 32, 10);
  ctx.fillStyle = brewing ? '#5a2e16' : '#e8e2c8';
  ctx.fillRect(x + 96, y + 118, 24, 22);
  // Steam while brewing.
  if (brewing) {
    for (const puff of STEAM) {
      const rise = ((t * 0.9 + puff.phase) % (Math.PI * 2)) / (Math.PI * 2);
      const px = 160 + puff.dx * (0.4 + rise);
      const py = 300 - rise * 90;
      ctx.globalAlpha = 0.5 * (1 - rise);
      ctx.fillStyle = '#e8e2e8';
      ctx.beginPath();
      ctx.arc(px, py, puff.r * (0.5 + rise), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Boiler light.
  ctx.fillStyle = brewing ? '#ff7a3c' : '#ffb85c';
  ctx.beginPath();
  ctx.arc(x + 168, y + 40, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawJukebox(ctx, t, playing, unlocked) {
  const x = 1092;
  const y = 208;
  // Body.
  ctx.fillStyle = '#5a2e4a';
  roundRect(ctx, x, y, 148, 272, 18);
  ctx.fill();
  ctx.fillStyle = '#7a3a5e';
  roundRect(ctx, x + 10, y + 10, 128, 120, 12);
  ctx.fill();
  // Arch of coloured lights, brighter while the song plays.
  const colors = ['#ff5e7a', '#ffd76a', '#7fd4ff', '#9dff8a'];
  colors.forEach((color, i) => {
    const lx = x + 28 + i * 30;
    const ly = y + 34 + Math.sin(i * 1.2) * 6;
    ctx.fillStyle = color;
    ctx.globalAlpha = playing ? 0.7 + 0.3 * Math.sin(t * 4 + i) : 0.55;
    ctx.beginPath();
    ctx.arc(lx, ly, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  // Record window.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(x + 74, y + 96, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x + 74, y + 96, 9, 0, Math.PI * 2);
  ctx.fill();
  if (playing) {
    ctx.save();
    ctx.translate(x + 74, y + 96);
    ctx.rotate(t * 1.5);
    ctx.strokeStyle = 'rgba(245,230,200,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();
  }
  // Keyhole / lock.
  ctx.fillStyle = unlocked ? '#9dff8a' : '#e8b64c';
  ctx.beginPath();
  ctx.arc(x + 74, y + 168, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(x + 71, y + 168, 6, 12);
  // Selection buttons.
  ctx.fillStyle = '#2e1a28';
  roundRect(ctx, x + 22, y + 200, 104, 56, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.chalk;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(unlocked ? 'READY' : 'LOCKED', x + 74, y + 222);
  ctx.fillText(playing ? '♪ PLAYING ♪' : '— 45 rpm —', x + 74, y + 244);
}

function drawMadameTable(ctx) {
  // Small round table with a vase and a candle under the window.
  ctx.fillStyle = '#4a2c22';
  ctx.beginPath();
  ctx.ellipse(967, 500, 92, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a221a';
  ctx.fillRect(959, 500, 16, 56);
  // Vase with a single flower.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(906, 492);
  ctx.lineTo(918, 492);
  ctx.lineTo(914, 470);
  ctx.lineTo(910, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a7a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(912, 470);
  ctx.lineTo(912, 448);
  ctx.stroke();
  ctx.fillStyle = '#ff9e7a';
  ctx.beginPath();
  ctx.arc(912, 444, 7, 0, Math.PI * 2);
  ctx.fill();
  // Candle, lit.
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(1010, 468, 10, 22);
  ctx.fillStyle = '#ffb85c';
  ctx.beginPath();
  ctx.arc(1015, 462, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSugarJar(ctx) {
  // The glass sugar jar Mochi guards, sitting on the counter top.
  const x = 340;
  const y = 408;
  ctx.fillStyle = 'rgba(245, 230, 200, 0.35)';
  roundRect(ctx, x, y, 42, 44, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, 42, 44, 6);
  ctx.stroke();
  // White sugar inside.
  ctx.fillStyle = '#f5f0e0';
  ctx.beginPath();
  ctx.ellipse(x + 21, y + 34, 17, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Metal lid.
  ctx.fillStyle = '#8a8f96';
  roundRect(ctx, x - 2, y - 8, 46, 10, 4);
  ctx.fill();
  // A little scoop leaning on the jar.
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 20);
  ctx.lineTo(x + 56, y + 44);
  ctx.stroke();
}

// Paint the whole scene for the current game state. `t` is seconds of
// animation time; shot modes pass a frozen t so renders are identical.
export function drawScene(ctx, state, t) {
  const dawn = state.flags.songPlayed && state.phase === 'ending';
  drawWallAndFloor(ctx);
  drawWindow(ctx, t, dawn);
  drawLamp(ctx, t);
  drawChalkboard(ctx, state.chalkLines);
  drawJukebox(ctx, t, state.flags.songPlayed, state.flags.jukeboxUnlocked);
  drawCounter(ctx);
  drawSugarJar(ctx);
  drawMadameTable(ctx);
  drawEspressoMachine(ctx, t, state.flags.brewing);
}
