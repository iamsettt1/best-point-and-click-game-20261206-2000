// config.js — tuning, palette and hotspot geometry for The Midnight Cat Café.
// One job: every number the rest of the game shares lives here, so the scene,
// the hotspots and the HUD can never drift apart.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The scene (painted café) occupies the top band; the HUD band at the bottom
// always shows the dialogue bar (left) and the inventory strip (right).
export const SCENE_HEIGHT = 560;
export const HUD_TOP = 560;
export const DIALOGUE_X = 16;
export const DIALOGUE_WIDTH = 852;
export const INVENTORY_X = 884;
export const INVENTORY_WIDTH = 380;

export const PALETTE = {
  wallTop: '#2b1d33',
  wallBottom: '#4a2c33',
  floor: '#241a20',
  counterTop: '#7a4a2b',
  counterFront: '#5a3320',
  counterEdge: '#c98a4b',
  lampGlow: '#ffb85c',
  lampCore: '#ffd98a',
  teal: '#2e6f6a',
  tealDark: '#1d4a47',
  cream: '#f5e6c8',
  ink: '#241a20',
  ghost: 'rgba(235, 220, 255, 0.82)',
  rain: 'rgba(170, 210, 235, 0.55)',
  chalk: '#e8e2c8',
  gold: '#e8b64c',
  hotspotGlow: '#ffd76a',
  dialogueBg: 'rgba(20, 12, 18, 0.92)',
  dialogueBorder: '#8a6a3f',
  inventoryBg: 'rgba(20, 12, 18, 0.92)',
  slotBg: '#33241f',
  slotBorder: '#a8793f',
  text: '#f5e6c8',
  textDim: '#c9b48f',
  accent: '#ff9e5e',
};

// Hotspot geometry, in canvas coordinates. Each hotspot has a rect (hit area),
// a label, and a glow anchor used to draw its pulse ring.
export const HOTSPOTS = [
  {
    id: 'machine',
    label: 'Espresso Machine',
    rect: { x: 52, y: 296, w: 216, h: 168 },
    glow: { x: 160, y: 380, r: 96 },
  },
  {
    id: 'chalkboard',
    label: 'Chalkboard Menu',
    rect: { x: 486, y: 92, w: 268, h: 168 },
    glow: { x: 620, y: 176, r: 118 },
  },
  {
    id: 'sugar',
    label: 'Sugar Jar',
    rect: { x: 322, y: 386, w: 78, h: 84 },
    glow: { x: 361, y: 428, r: 52 },
  },
  {
    id: 'mochi',
    label: 'Sleeping Cat Mochi',
    rect: { x: 428, y: 398, w: 150, h: 82 },
    glow: { x: 503, y: 440, r: 72 },
  },
  {
    id: 'jukebox',
    label: 'Jukebox',
    rect: { x: 1092, y: 208, w: 148, h: 272 },
    glow: { x: 1166, y: 344, r: 96 },
  },
  {
    id: 'madame',
    label: 'Madame Lestari',
    rect: { x: 872, y: 268, w: 190, h: 240 },
    glow: { x: 967, y: 388, r: 104 },
  },
  {
    id: 'window',
    label: 'Rainy Window',
    rect: { x: 828, y: 56, w: 300, h: 200 },
    glow: { x: 978, y: 156, r: 110 },
  },
];

// Where each character stands, in canvas coordinates.
export const CHARACTERS = {
  mira: { x: 300, y: 330 },
  mochi: { x: 503, y: 442 },
  madame: { x: 967, y: 380 },
};

export const AUTOPILOT_IDLE_MS = 5000;
export const TITLE_MS = 2500;
export const TYPEWRITER_MS_PER_CHAR = 18;

// Inventory catalogue: every object the strip can ever hold, with its icon
// drawn procedurally (no image files) and a one-line description.
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Jukebox key.',
    color: '#e8b64c',
  },
  mouse: {
    id: 'mouse',
    name: 'Toy Mouse',
    blurb: 'Mochi loves it.',
    color: '#9aa0a8',
  },
  sugar: {
    id: 'sugar',
    name: 'Sugar Packet',
    blurb: 'Two sugars.',
    color: '#f5e6c8',
  },
  coffee: {
    id: 'coffee',
    name: 'Kopi Tubruk',
    blurb: 'Hot, two sugars.',
    color: '#5a2e16',
  },
  record: {
    id: 'record',
    name: 'Song Record',
    blurb: 'Her song.',
    color: '#1c1c22',
  },
};

// The five story steps, in order. Each step names what the player must do;
// the puzzle machine in puzzles.js gates every later step on the earlier one.
export const STEPS = [
  'ask-madame',
  'read-chalkboard',
  'lure-mochi',
  'brew-coffee',
  'serve-coffee',
  'play-song',
];

export const RANKS = [
  { maxClicks: 14, title: 'Purr-fect Host' },
  { maxClicks: 22, title: 'Fine Barista' },
  { maxClicks: 40, title: 'Night Owl Regular' },
  { maxClicks: Infinity, title: 'Sleepy Apprentice' },
];
