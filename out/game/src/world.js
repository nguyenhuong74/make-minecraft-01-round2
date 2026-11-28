// The island: a 200 by 72 side-view slice. Rolling grass hills, soil and stone, sand around
// a deep pit, crystal geodes, bloomwood trees and one raised hilltop shrine. Everything is
// derived from the seed, so ?seed=N always gives the same island.
import {
  AIR, CRYSTAL, GRASS, LEAF, PIT, SAND, SHRINE, SHRINE_X, SOIL, STONE, WOOD, WORLD,
} from './config.js';

function carvePocket(set, cx, cy, rx, ry) {
  for (let y = cy - ry; y <= cy + ry; y += 1) {
    for (let x = cx - rx; x <= cx + rx; x += 1) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) set(x, y, AIR);
    }
  }
}

export function generateWorld(random) {
  const { width, height } = WORLD;
  const blocks = new Uint8Array(width * height);
  const surface = new Int16Array(width);

  const index = (x, y) => y * width + x;
  const get = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return AIR;
    return blocks[index(x, y)];
  };
  const set = (x, y, block) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    blocks[index(x, y)] = block;
  };

  // A rolling profile: broad swells, small bumps, and one deliberate hill for the shrine.
  for (let x = 0; x < width; x += 1) {
    let h = WORLD.surface;
    h += Math.sin(x * 0.075) * 2.1;
    h += Math.sin(x * 0.021 + 1.7) * 3.2;
    h += Math.sin(x * 0.31) * 0.45;
    const dx = (x - SHRINE_X) / 17;
    if (Math.abs(dx) < 1) h -= Math.cos((dx * Math.PI) / 2) ** 2 * 13;
    const pitEdge = Math.abs(x - (PIT.x + PIT.width / 2));
    if (pitEdge < 13) h += 0.6;
    surface[x] = Math.max(8, Math.round(h));
  }
  // Smooth once so no column is a one-tile spike.
  for (let pass = 0; pass < 2; pass += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      surface[x] = Math.round((surface[x - 1] + surface[x] * 2 + surface[x + 1]) / 4);
    }
  }

  for (let x = 0; x < width; x += 1) {
    const top = surface[x];
    const sandy = (x > PIT.x - 11 && x < PIT.x + PIT.width + 11) || (x < 5 || x > width - 5);
    const soilDepth = 3 + Math.floor(random() * 2);
    for (let y = top; y < height; y += 1) {
      let kind = STONE;
      if (y === top) kind = sandy ? SAND : GRASS;
      else if (y <= top + soilDepth) kind = sandy ? SAND : SOIL;
      set(x, y, kind);
    }
  }

  // A chasm through the island: sand at the lips, crystal at the bottom.
  for (let x = PIT.x; x < PIT.x + PIT.width; x += 1) {
    for (let y = surface[x] - 1; y < height; y += 1) set(x, y, AIR);
    set(x - 1, surface[x], SAND);
    set(x + PIT.width, surface[x], SAND);
  }
  for (let i = 0; i < 6; i += 1) {
    set(PIT.x + 1 + i, height - 2, i % 2 === 0 ? CRYSTAL : STONE);
  }

  // Glowing crystal geodes in the stone, plus a few small caves to find them through.
  for (let i = 0; i < 22; i += 1) {
    const cx = 12 + Math.floor(random() * (width - 24));
    const cy = surface[cx] + 8 + Math.floor(random() * (height - surface[cx] - 12));
    if (cy > height - 4) continue;
    carvePocket(set, cx, cy, 1 + Math.floor(random() * 2), 1 + Math.floor(random() * 2));
    set(cx, cy, CRYSTAL);
    if (random.chance(0.7)) set(cx + 1, cy, CRYSTAL);
    if (random.chance(0.5)) set(cx, cy - 1, CRYSTAL);
  }

  // Old bloomwood trees, which are also the wood block you can mine.
  const trees = [];
  for (let i = 0; i < 26; i += 1) {
    const x = 6 + Math.floor(random() * (width - 12));
    if (Math.abs(x - SHRINE_X) < 20 || Math.abs(x - (PIT.x + 4)) < 8) continue;
    if ((x > 150 && x < 166)) continue;
    const top = surface[x];
    if (get(x, top) !== GRASS) continue;
    const trunk = 3 + Math.floor(random() * 3);
    for (let k = 1; k <= trunk; k += 1) set(x, top - k, WOOD);
    const crown = top - trunk;
    for (let dy = -2; dy <= 1; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) > 2.7) continue;
        if (get(x + dx, crown + dy) === AIR) set(x + dx, crown + dy, LEAF);
      }
    }
    trees.push({ x, y: top });
  }

  // The hilltop shrine: a pale rune-stone platform with one central bed of shrine soil.
  const shrineTop = surface[SHRINE_X];
  for (let x = SHRINE_X - 4; x <= SHRINE_X + 4; x += 1) {
    for (let y = shrineTop; y < shrineTop + 2; y += 1) set(x, y, SHRINE);
    for (let y = shrineTop - 2; y < shrineTop; y += 1) {
      if (Math.abs(x - SHRINE_X) === 4) set(x, y, SHRINE);
    }
  }
  set(SHRINE_X, shrineTop, SHRINE);
  // Two little rune pillars to frame the bed.
  for (const px of [SHRINE_X - 3, SHRINE_X + 3]) {
    set(px, shrineTop - 1, SHRINE);
    set(px, shrineTop - 2, SHRINE);
  }
  const shrineY = shrineTop - 1;

  const spawn = { x: 15 + Math.floor(random() * 10), y: surface[24] - 3 };
  for (let y = spawn.y - 2; y < spawn.y + 2; y += 1) set(spawn.x, y, AIR);

  return {
    width,
    height,
    blocks,
    surface,
    spawn,
    trees,
    shrine: { x: SHRINE_X, y: shrineTop, plantY: shrineY },
    index,
    get,
    set,
    isSolid(x, y) {
      const b = get(Math.floor(x), Math.floor(y));
      return b !== AIR && b !== LEAF;
    },
  };
}
