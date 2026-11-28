// Seeds grow into blocks. A planted seed lives in the air cell above its soil; it moves through
// sprout, sapling and bloom, then turns into a real block you can harvest. Glowseeds and the
// Heartseed grow faster at night, which is the whole reason to plant before dusk.
import { AIR, GRASS, HEARTBLOOM, LEAF, SEEDS, SHRINE, SOIL, STARBLOOM } from './config.js';

const STAGE_AT = [0, 0.18, 0.46, 1];

export function createGrowth(world) {
  const plants = [];
  let heartPlanted = false;
  let heartProgress = 0;
  let heartMature = false;

  function hasPlant(x, y) {
    return plants.some((p) => p.x === x && p.y === y);
  }

  function plant(seed, sx, sy) {
    if (seed === 'heart' && heartPlanted) return { ok: false, reason: 'The Heartseed is already planted.' };
    const soil = world.get(sx, sy);
    if (soil !== SOIL && soil !== GRASS && soil !== SHRINE) return { ok: false, reason: 'Seeds need soil to root in.' };
    if (seed === 'heart' && soil !== SHRINE) return { ok: false, reason: 'The Heartseed only roots in the shrine soil on the hilltop.' };
    if (world.get(sx, sy - 1) !== AIR) return { ok: false, reason: 'There is no room to sprout there.' };
    if (hasPlant(sx, sy - 1)) return { ok: false, reason: 'Something is already growing there.' };
    const p = { seed, x: sx, y: sy - 1, soilY: sy, progress: 0, stage: 0, sway: Math.random() * 6.28, pulse: 0 };
    plants.push(p);
    if (seed === 'heart') {
      heartPlanted = true;
      heartProgress = 0;
    }
    return { ok: true, plant: p };
  }

  /** Turn a finished plant into its grown block and return the event for the game to handle. */
  function mature(p) {
    if (p.seed === 'heart') {
      heartMature = true;
      heartProgress = 1;
      world.set(p.x, p.y, HEARTBLOOM);
      world.set(p.x, p.y - 1, HEARTBLOOM);
      for (let dy = -3; dy <= 1; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.abs(dx) + Math.abs(dy) > 4) continue;
          if (world.get(p.x + dx, p.y + dy) === AIR && !(dx === 0 && dy === 0)) world.set(p.x + dx, p.y + dy, LEAF);
        }
      }
      world.set(p.x, p.y, HEARTBLOOM);
      return { type: 'heartbloom', x: p.x, y: p.y };
    }
    const grown = SEEDS[p.seed].grown;
    world.set(p.x, p.y, grown);
    if (p.seed === 'star') {
      world.set(p.x, p.y - 1, STARBLOOM);
    }
    return { type: 'bloomed', seed: p.seed, x: p.x, y: p.y, block: grown };
  }

  /**
   * Advance every plant. `night` doubles the growth of glowseed and heartseed; returns events
   * (bloomed, heartbloom, withered).
   */
  function update(dt, night) {
    const events = [];
    for (let i = plants.length - 1; i >= 0; i -= 1) {
      const p = plants[i];
      const soil = world.get(p.x, p.soilY);
      if (soil !== SOIL && soil !== GRASS && soil !== SHRINE) {
        plants.splice(i, 1);
        events.push({ type: 'withered', x: p.x, y: p.y });
        continue;
      }
      if (world.get(p.x, p.y) !== AIR) {
        plants.splice(i, 1);
        continue;
      }
      const rate = night ? (p.seed === 'glow' || p.seed === 'heart' ? 2.4 : 1.2) : 1;
      p.progress = Math.min(1, p.progress + (dt / SEEDS[p.seed].growTime) * rate);
      p.pulse += dt * (2 + p.progress * 3);
      if (p.seed === 'heart') heartProgress = p.progress;
      let stage = 0;
      for (let s = 0; s < STAGE_AT.length; s += 1) if (p.progress >= STAGE_AT[s]) stage = s;
      if (stage !== p.stage) {
        p.stage = stage;
        events.push({ type: 'stage', seed: p.seed, stage, x: p.x, y: p.y });
      }
      if (p.progress >= 1) {
        const event = mature(p);
        plants.splice(i, 1);
        events.push(event);
      }
    }
    return events;
  }

  function removeAt(x, y) {
    const i = plants.findIndex((p) => p.x === x && p.y === y);
    if (i >= 0) plants.splice(i, 1);
  }

  return {
    plants,
    plant,
    update,
    removeAt,
    hasPlant,
    get heartPlanted() { return heartPlanted; },
    get heartProgress() { return heartMature ? 1 : heartProgress; },
    get heartMature() { return heartMature; },
  };
}
