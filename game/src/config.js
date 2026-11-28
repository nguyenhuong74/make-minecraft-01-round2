// Every tuning number and block definition for Bloomfall Isles in one place.
// Tiles are the unit of length, seconds the unit of time.

export const STEP = 1 / 60;
export const VIEW = { width: 1280, height: 720 };
export const TILE = 30;

/** The one island: 200 tiles wide, 72 deep. Falling past either edge respawns you. */
export const WORLD = { width: 200, height: 72, surface: 26 };
export const DAY_LENGTH = 150;

export const AIR = 0;
export const GRASS = 1;
export const SOIL = 2;
export const STONE = 3;
export const SAND = 4;
export const WOOD = 5;
export const LEAF = 6;
export const CRYSTAL = 7;
export const BLOOMWOOD = 8;
export const GLOWCRYSTAL = 9;
export const STARBLOOM = 10;
export const HEARTBLOOM = 11;
export const SHRINE = 12;
export const GROWN = new Set([BLOOMWOOD, GLOWCRYSTAL, STARBLOOM]);

/** Each block: name, whether it collides, whether it can be mined and what it is worth. */
export const BLOCKS = {
  [AIR]: { name: 'Air', solid: false, mineTime: 0, worth: 0 },
  [GRASS]: { name: 'Grass', solid: true, mineTime: 0.28, worth: 0, drops: SOIL },
  [SOIL]: { name: 'Soil', solid: true, mineTime: 0.30, worth: 0 },
  [STONE]: { name: 'Stone', solid: true, mineTime: 0.55, worth: 0 },
  [SAND]: { name: 'Sand', solid: true, mineTime: 0.24, worth: 0 },
  [WOOD]: { name: 'Wood', solid: true, mineTime: 0.45, worth: 0 },
  [LEAF]: { name: 'Leaf', solid: false, mineTime: 0.12, worth: 0 },
  [CRYSTAL]: { name: 'Crystal', solid: true, mineTime: 0.6, worth: 1 },
  [BLOOMWOOD]: { name: 'Bloomwood', solid: true, mineTime: 0.5, worth: 10 },
  [GLOWCRYSTAL]: { name: 'Glowcrystal', solid: true, mineTime: 0.7, worth: 25 },
  [STARBLOOM]: { name: 'Starbloom', solid: true, mineTime: 0.9, worth: 60 },
  [HEARTBLOOM]: { name: 'Heartbloom', solid: true, mineTime: 99, worth: 0 },
  [SHRINE]: { name: 'Shrine soil', solid: true, mineTime: 99, worth: 0 },
};

/** Seed kinds, what they grow into, how long they take, and their palette. */
export const SEEDS = {
  bloom: { name: 'Bloomseed', grown: BLOOMWOOD, growTime: 11, color: '#ff8fb8', accent: '#ffe0b0', points: 10 },
  glow: { name: 'Glowseed', grown: GLOWCRYSTAL, growTime: 14, color: '#6ff2e8', accent: '#d6ffff', points: 25 },
  star: { name: 'Starseed', grown: STARBLOOM, growTime: 24, color: '#ffd86b', accent: '#fff7cf', points: 60 },
  heart: { name: 'Heartseed', grown: HEARTBLOOM, growTime: 32, color: '#ffcf5a', accent: '#fff1a8', points: 0 },
};
export const SEED_ORDER = ['bloom', 'glow', 'star'];

/** Six hotbar slots: three building blocks and three seeds. */
export const HOTBAR = [
  { kind: 'block', block: SOIL, label: 'Soil' },
  { kind: 'block', block: STONE, label: 'Stone' },
  { kind: 'block', block: SAND, label: 'Sand' },
  { kind: 'seed', seed: 'bloom', label: 'Bloomseed' },
  { kind: 'seed', seed: 'glow', label: 'Glowseed' },
  { kind: 'seed', seed: 'star', label: 'Starseed' },
];

export const PLAYER = { width: 0.7, height: 1.68, speed: 5.6, jump: 11.8, gravity: 34, reach: 5.2 };

export const SPAWN_X = 24;
export const SHRINE_X = 158;
export const PIT = { x: 68, width: 8 };
export const BEST_KEY = 'bloomfall-best-score';
