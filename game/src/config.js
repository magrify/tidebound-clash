// Tidebound Clash configuration: arena, timing and the two fighters.
// Marlo is a slow dock crane operator with long reach and heavy hits.
// Veska is a fast ferry captain with quick hands and a quicker dash.

export const ARENA = {
  width: 960,
  height: 540,
  floorY: 452,
  wallLeft: 36,
  wallRight: 924,
  gravity: 0.85,
  roundSeconds: 60,
  roundsToWin: 2,
};

export const MOVES = {
  light:   { damage: 6,  range: 62, startup: 5,  active: 6,  recovery: 9,  knockback: 4,  hitstop: 3, cooldown: 0 },
  heavy:   { damage: 13, range: 84, startup: 13, active: 8,  recovery: 20, knockback: 9,  hitstop: 6, cooldown: 0 },
  special: { damage: 11, range: 340, startup: 16, active: 30, recovery: 24, knockback: 7,  hitstop: 5, cooldown: 150 },
};

export const FIGHTER_DEFS = [
  {
    name: 'MARLO',
    title: 'Dock Crane Operator',
    body: '#e8762c', trim: '#ffd23f', dark: '#8a3d12', skin: '#f2b183',
    width: 54, height: 118, speed: 3.1, jump: 14.5,
    damageScale: 1.12, reachScale: 1.1, specialName: 'Harbour Hook',
  },
  {
    name: 'VESKA',
    title: 'Ferry Captain',
    body: '#1fa8a0', trim: '#eaf6ff', dark: '#0d5c58', skin: '#c98a5e',
    width: 48, height: 110, speed: 3.9, jump: 15.5,
    damageScale: 0.92, reachScale: 0.94, specialName: 'Wake Dash',
  },
];

export const CONTROLS_TEXT = [
  ['Player 1  MARLO', 'A / D move    W jump    S block'],
  ['', 'F light    G heavy    H special'],
  ['Player 2  VESKA', 'Left / Right move    Up jump    Down block'],
  ['', 'K light    L heavy    M or ; special'],
];
