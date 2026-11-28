// Bloomfall Isles, the rules: mine blocks, place blocks, plant seeds in soil, watch them grow
// into blocks, harvest them for points, and grow the one Heartseed on the hilltop shrine.
//
// Odd-numbered moments here are deliberately gentle: falling off the island or into the chasm
// only respawns you at the camp. The only ending is the Heartbloom blooming.
import {
  AIR, BEST_KEY, BLOOMWOOD, BLOCKS, CRYSTAL, DAY_LENGTH, GLOWCRYSTAL, GRASS, GROWN, HEARTBLOOM,
  LEAF, SEEDS, SHRINE, SHRINE_X, SOIL, SAND, STARBLOOM, STEP, STONE, TILE, VIEW, WOOD, WORLD,
} from './config.js';
import { generateWorld } from './world.js';
import { createGrowth } from './growth.js';
import { createPlayer, overlapsTile, respawn, updatePlayer, withinReach } from './player.js';
import { createRandom } from './random.js';

export const MODE_TITLE = 'title';
export const MODE_PLAY = 'play';
export const MODE_WON = 'won';

const VIEW_TILES_X = VIEW.width / TILE;
const VIEW_TILES_Y = VIEW.height / TILE;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function createGame(seed) {
  let random = createRandom(seed);
  let world = generateWorld(random);
  let growth = createGrowth(world);
  let player = createPlayer(world);

  const run = {
    mode: MODE_TITLE,
    started: false,
    help: false,
    time: 0,
    elapsed: 0,
    dayTime: 0.18,
    score: 0,
    harvested: 0,
    seeds: { bloom: 2, glow: 1, star: 0 },
    heartseed: 1,
    inv: { soil: 30, stone: 20, sand: 12, wood: 0 },
    slot: 0,
    message: 'Press E beside soil to plant a seed.',
    messageTime: 5,
    mining: { x: -1, y: -1, progress: 0, total: 0 },
    particles: [],
    best: readBest(),
    respawns: 0,
    lastNight: false,
    heartFlash: 0,
    winBonus: 0,
  };
  const camera = { x: 0, y: 0 };
  const swing = { t: 0, dir: 1 };

  function setMessage(text, seconds = 3) {
    run.message = text;
    run.messageTime = seconds;
  }

  function reset(fresh = true) {
    if (fresh) {
      random = createRandom(seed);
      world = generateWorld(random);
      growth = createGrowth(world);
      player = createPlayer(world);
    }
    run.time = 0;
    run.elapsed = 0;
    run.dayTime = 0.18;
    run.score = 0;
    run.harvested = 0;
    run.seeds = { bloom: 2, glow: 1, star: 0 };
    run.heartseed = 1;
    run.inv = { soil: 30, stone: 20, sand: 12, wood: 0 };
    run.slot = 0;
    run.mining = { x: -1, y: -1, progress: 0, total: 0 };
    run.particles = [];
    run.respawns = 0;
    run.heartFlash = 0;
    run.winBonus = 0;
    run.messageTime = 5;
    run.message = 'Dig for seed pods, then press E in soil.';
    camera.x = 0;
    camera.y = 0;
    updateCamera(true);
  }

  function start() {
    if (!run.started) reset(false);
    run.started = true;
    run.mode = MODE_PLAY;
    run.help = false;
    setMessage('Plant seeds in soil. Glowseeds grow fastest at night.', 5);
  }

  function restart() {
    reset(true);
    run.started = true;
    run.mode = MODE_PLAY;
    run.help = false;
  }

  function nightFactor() {
    return run.dayTime < 0.10 || run.dayTime > 0.63;
  }

  function darkness() {
    const t = run.dayTime;
    // Dawn 0.06, noon 0.3, dusk 0.58, midnight 0.82.
    if (t < 0.06) return 0.55 + (0.06 - t) * 2;
    if (t < 0.16) return 0.55 * (1 - (t - 0.06) / 0.1) + 0.05;
    if (t < 0.5) return 0.02;
    if (t < 0.6) return Math.min(0.62, (t - 0.5) * 6.2);
    if (t < 0.86) return 0.62;
    return Math.max(0.05, 0.62 * (1 - (t - 0.86) / 0.14));
  }

  function dayPhaseName() {
    const t = run.dayTime;
    if (t < 0.10) return 'Dawn';
    if (t < 0.18) return 'Morning';
    if (t < 0.55) return 'Day';
    if (t < 0.63) return 'Dusk';
    if (t < 0.9) return 'Night';
    return 'Dawn';
  }

  function updateCamera(snap = false) {
    const targetX = player.x + player.w / 2 - VIEW_TILES_X / 2;
    const targetY = player.y + player.h / 2 - VIEW_TILES_Y * 0.56;
    const maxX = WORLD.width - VIEW_TILES_X;
    const maxY = WORLD.height - VIEW_TILES_Y;
    const tx = Math.max(0, Math.min(maxX, targetX));
    const ty = Math.max(0, Math.min(maxY, targetY));
    if (snap) {
      camera.x = tx;
      camera.y = ty;
    } else {
      camera.x += (tx - camera.x) * 0.11;
      camera.y += (ty - camera.y) * 0.11;
    }
  }

  function screenToWorld(sx, sy) {
    return { x: camera.x + sx / TILE, y: camera.y + sy / TILE };
  }

  function tileAtMouse(sx, sy) {
    const p = screenToWorld(sx, sy);
    return { x: Math.floor(p.x), y: Math.floor(p.y) };
  }

  function burst(x, y, color, count = 6, power = 3) {
    for (let i = 0; i < count; i += 1) {
      run.particles.push({
        x: x + 0.5,
        y: y + 0.5,
        vx: (Math.random() - 0.5) * power,
        vy: -Math.random() * power - 0.5,
        life: 0.5 + Math.random() * 0.6,
        max: 1.1,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  function rollSeed(block) {
    const chance = block === CRYSTAL ? 0.4 : block === STONE ? 0.17 : block === LEAF ? 0.12 : 0.3;
    if (Math.random() > chance) return null;
    const r = Math.random();
    return r < 0.62 ? 'bloom' : r < 0.94 ? 'glow' : 'star';
  }

  function mineBlock(tx, ty) {
    const block = world.get(tx, ty);
    if (block === AIR || block === HEARTBLOOM || block === SHRINE) return false;
    const def = BLOCKS[block];
    if (!def) return false;

    world.set(tx, ty, AIR);
    growth.removeAt(tx, ty);
    let color = '#b8865e';
    if (block === STONE) { run.inv.stone = Math.min(99, run.inv.stone + 1); color = '#9a9d9f'; }
    if (block === SOIL) { run.inv.soil = Math.min(99, run.inv.soil + 1); color = '#8b5b3b'; }
    if (block === GRASS) { run.inv.soil = Math.min(99, run.inv.soil + 1); color = '#5fae4c'; }
    if (block === SAND) { run.inv.sand = Math.min(99, run.inv.sand + 1); color = '#e2ce8e'; }
    if (block === WOOD) { run.inv.wood = Math.min(99, run.inv.wood + 1); color = '#8b6243'; }
    if (block === CRYSTAL) color = '#6be7ff';
    if (GROWN.has(block)) {
      run.harvested += 1;
      run.score += def.worth;
      color = block === BLOOMWOOD ? '#ff9dc0' : block === GLOWCRYSTAL ? '#7cf6eb' : '#ffe184';
      setMessage(`${def.name} harvested. +${def.worth}`, 2);
      burst(tx, ty, color, 14, 5);
      return true;
    }
    burst(tx, ty, color, 5, 2.5);
    const found = rollSeed(block);
    if (found) {
      run.seeds[found] += 1;
      run.score += 1;
      setMessage(`A ${SEEDS[found].name} pod! Seeds +1.`, 2.2);
    }
    return true;
  }

  function canPlaceAt(tx, ty) {
    if (world.get(tx, ty) !== AIR && world.get(tx, ty) !== LEAF) return false;
    if (overlapsTile(player, tx, ty)) return false;
    if (!withinReach(player, tx, ty)) return false;
    return world.isSolid(tx - 1, ty) || world.isSolid(tx + 1, ty) || world.isSolid(tx, ty - 1) || world.isSolid(tx, ty + 1);
  }

  function placeAt(tx, ty, slotOverride = -1) {
    const slot = slotOverride >= 0 ? slotOverride : run.slot;
    const entry = HOTBAR_SAFE(slot);
    if (!entry || entry.kind !== 'block') { setMessage('Pick a block with 1-3 to place.', 1.8); return false; }
    if (!canPlaceAt(tx, ty)) return false;
    const key = entry.block === SOIL ? 'soil' : entry.block === STONE ? 'stone' : 'sand';
    if (run.inv[key] <= 0) { setMessage(`No ${entry.label} left. Mine some.`, 1.8); return false; }
    run.inv[key] -= 1;
    world.set(tx, ty, entry.block);
    run.score += 1;
    burst(tx, ty, entry.block === SOIL ? '#8b5b3b' : entry.block === STONE ? '#9a9d9f' : '#e2ce8e', 3, 1.6);
    return true;
  }

  // Hotbar lookup kept tiny so the rest of the rules read plainly.
  function HOTBAR_SAFE(slot) {
    return SLOTS[slot] ?? null;
  }
  const SLOTS = [
    { kind: 'block', block: SOIL, label: 'Soil' },
    { kind: 'block', block: STONE, label: 'Stone' },
    { kind: 'block', block: SAND, label: 'Sand' },
    { kind: 'seed', seed: 'bloom', label: 'Bloomseed' },
    { kind: 'seed', seed: 'glow', label: 'Glowseed' },
    { kind: 'seed', seed: 'star', label: 'Starseed' },
  ];

  /** The soil cell the gardener is facing: the hovered soil if any, else soil in front. */
  function facedSoil(mouseTile) {
    if (mouseTile) {
      const b = world.get(mouseTile.x, mouseTile.y);
      if ((b === SOIL || b === GRASS || b === SHRINE) && withinReach(player, mouseTile.x, mouseTile.y)) return mouseTile;
    }
    const front = player.facing;
    const feet = Math.floor(player.y + player.h - 0.15);
    const mid = Math.floor(player.y + player.h * 0.55);
    const head = Math.floor(player.y + 0.2);
    const cx = Math.floor(player.x + player.w / 2);
    const tries = [[cx + front, feet], [cx + front, mid], [cx + front, head], [cx, feet], [cx, feet - 1]];
    for (const [x, y] of tries) {
      const b = world.get(x, y);
      if (b === SOIL || b === GRASS || b === SHRINE) return { x, y };
    }
    return null;
  }

  function plantFaced(mouseTile) {
    const soil = facedSoil(mouseTile);
    if (!soil) { setMessage('Face a soil block with room above it.', 2.2); return false; }

    // The Heartseed has its own rule and its own soil: the shrine bed.
    if (world.get(soil.x, soil.y) === SHRINE) {
      if (run.heartseed > 0 && !growth.heartPlanted) {
        run.heartseed -= 1;
        growth.plant('heart', soil.x, soil.y);
        setMessage('The Heartseed takes root. Watch it through the night.', 4);
        return true;
      }
      if (growth.heartPlanted && !growth.heartMature) {
        setMessage('The Heartbloom is growing. Glowseeds light the hill at night.', 2.6);
        return false;
      }
    }

    const slot = SLOTS[run.slot];
    if (!slot || slot.kind !== 'seed') {
      const seed = run.seeds.glow > 0 ? 'glow' : 'bloom';
      const result = growth.plant(seed, soil.x, soil.y);
      if (!result.ok) { setMessage(result.reason, 2); return false; }
      run.seeds[seed] -= 1;
      setMessage(`${SEEDS[seed].name} planted.`, 2);
      return true;
    }
    if (run.seeds[slot.seed] <= 0) { setMessage(`No ${SEEDS[slot.seed].name} pods. Dig for more.`, 2.2); return false; }
    const result = growth.plant(slot.seed, soil.x, soil.y);
    if (!result.ok) { setMessage(result.reason, 2.2); return false; }
    run.seeds[slot.seed] -= 1;
    setMessage(`${SEEDS[slot.seed].name} planted.`, 2);
    return true;
  }

  let audio = { /* replaced by main with the real audio bus */ play() {} };

  function setAudio(bus) {
    audio = bus;
  }

  function handleGrowth(events) {
    for (const e of events) {
      if (e.type === 'stage') {
        audio.play('stage');
        const color = SEEDS[e.seed].color;
        burst(e.x, e.y, color, 2, 1);
      } else if (e.type === 'bloomed') {
        audio.play('bloom');
        burst(e.x, e.y, SEEDS[e.seed].accent, 16, 4.5);
        setMessage(`${SEEDS[e.seed].name} has grown into ${BLOCKS[e.block].name}!`, 3);
      } else if (e.type === 'withered') {
        setMessage('A plant lost its soil and withered.', 2);
      } else if (e.type === 'heartbloom') {
        run.mode = MODE_WON;
        run.heartFlash = 1;
        run.winBonus = 250;
        run.score += run.winBonus;
        audio.play('win');
        for (let i = 0; i < 46; i += 1) burst(e.x + (Math.random() - 0.5) * 4, e.y - Math.random() * 3, i % 3 ? '#ffd86b' : '#ff9dc0', 1, 6);
        if (run.score > run.best) {
          run.best = run.score;
          try { window.localStorage.setItem(BEST_KEY, String(run.best)); } catch { /* private mode */ }
        }
      }
    }
  }

  function updateParticles(dt) {
    for (let i = run.particles.length - 1; i >= 0; i -= 1) {
      const p = run.particles[i];
      p.life -= dt;
      if (p.life <= 0) { run.particles.splice(i, 1); continue; }
      p.vy += 8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function step(dt, controls) {
    if (run.mode !== MODE_PLAY || run.help) return;
    run.time += dt;
    run.elapsed += dt;
    run.dayTime = (run.dayTime + dt / DAY_LENGTH) % 1;
    run.messageTime = Math.max(0, run.messageTime - dt);
    run.heartFlash = Math.max(0, run.heartFlash - dt * 0.7);

    const wasNight = run.lastNight;
    const night = nightFactor();
    if (night !== wasNight) {
      run.lastNight = night;
      audio.setNight?.(night);
    }

    updatePlayer(player, controls, world, dt);
    if (controls.jumpPressed) audio.play('jump');

    if (player.y > world.height + 2 || player.x < -4 || player.x > world.width + 4) {
      respawn(player, world);
      run.respawns += 1;
      setMessage('The isles caught you and set you back at camp.', 3);
      audio.play('splash');
      run.mining.progress = 0;
    }

    const mouseTile = controls.mouse ? { x: Math.floor(controls.mouse.x), y: Math.floor(controls.mouse.y) } : null;
    const target = mouseTile && withinReach(player, mouseTile.x, mouseTile.y) ? mouseTile : null;

    if (controls.mine && target) {
      const block = world.get(target.x, target.y);
      const def = BLOCKS[block];
      if (def && def.mineTime > 0 && block !== HEARTBLOOM && block !== SHRINE) {
        if (run.mining.x !== target.x || run.mining.y !== target.y) {
          run.mining = { x: target.x, y: target.y, progress: 0, total: def.mineTime };
        }
        swing.t += dt;
        run.mining.progress += dt;
        if (run.mining.progress >= def.mineTime) {
          if (mineBlock(target.x, target.y)) audio.play('mine');
          run.mining = { x: -1, y: -1, progress: 0, total: 0 };
        }
      } else {
        run.mining = { x: -1, y: -1, progress: 0, total: 0 };
      }
    } else {
      run.mining = { x: -1, y: -1, progress: 0, total: 0 };
    }

    if (controls.place && target) {
      if (placeAt(target.x, target.y)) audio.play('place');
    }
    if (controls.plant) {
      if (plantFaced(mouseTile)) audio.play('plant');
      else if (mouseTile && world.get(mouseTile.x, mouseTile.y) === SHRINE) audio.play('deny');
    }

    handleGrowth(growth.update(dt, night));
    updateParticles(dt);
    updateCamera();
    run.mining.swing = swing.t;
  }

  reset(true);
  run.mode = MODE_TITLE;
  run.message = 'Plant seeds in soil. Watch them become blocks.';
  return {
    seed,
    get world() { return world; },
    get growth() { return growth; },
    get player() { return player; },
    run,
    camera,
    start,
    restart,
    reset,
    step,
    setMessage,
    setAudio,
    screenToWorld,
    tileAtMouse,
    plantFaced,
    placeAt,
    mineBlock,
    nightFactor,
    darkness,
    dayPhaseName,
    get arena() { return { world, player, growth, run, camera }; },
  };
}

export { SOIL };
