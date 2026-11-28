// The screenshot scenes behind ?shot=start|play|end&seed=N. Each one drives the real rules
// forward to a repeatable frame: a title screen, a working garden with the twist at three stages,
// and the Heartbloom win screen.
import {
  AIR, BLOOMWOOD, GLOWCRYSTAL, SEEDS, SHRINE, SOIL, STARBLOOM, STONE, SAND, SHRINE_X,
} from './config.js';
import { MODE_PLAY, MODE_TITLE } from './game.js';

function step(game, seconds, controls = {}) {
  for (let t = 0; t < seconds; t += 1 / 60) {
    game.step(1 / 60, {
      left: false, right: false, jump: false, jumpPressed: false, mine: false,
      place: false, plant: false, mouse: null, ...controls,
    });
  }
}

function centerCameraOn(game, x, y) {
  game.camera.x = Math.max(0, Math.min(game.world.width - 1280 / 30, x - 21));
  game.camera.y = Math.max(0, Math.min(game.world.height - 24, y - 13));
}

/** Plant a seed at (x, soilY) and fast-forward it to `progress`. */
function stagedPlant(game, seed, x, soilY, progress) {
  const result = game.growth.plant(seed, x, soilY);
  if (!result.ok) return;
  const p = result.plant;
  p.progress = progress;
  p.stage = progress > 0.46 ? 2 : progress > 0.18 ? 1 : 0;
}

export function stageShot(name, game) {
  game.reset(true);
  game.run.mode = MODE_TITLE;
  game.run.elapsed = 2.5;
  if (name === 'play') {
    game.start();
    game.run.mode = MODE_PLAY;
    game.run.time = 88;
    game.run.elapsed = 88;
    game.run.dayTime = 0.61; // dusk, so the glowseeds are lit and growing fast
    game.run.score = 164;
    game.run.harvested = 5;
    game.run.seeds = { bloom: 3, glow: 2, star: 1 };
    game.run.inv = { soil: 17, stone: 11, sand: 8, wood: 3 };

    const world = game.world;
    const px = Math.max(30, world.spawn.x);
    // Put the gardener on a flat shelf near camp.
    let top = world.surface[px];
    game.player.x = px + 0.1;
    game.player.y = top - 2.1;

    // A garden the player has already been growing: one of each seed at a different stage,
    // plus two harvested blocks standing as proof the twist pays.
    stagedPlant(game, 'bloom', px + 4, world.surface[px + 4], 0.93);
    stagedPlant(game, 'glow', px + 6, world.surface[px + 6], 0.62);
    stagedPlant(game, 'star', px + 8, world.surface[px + 8], 0.33);
    stagedPlant(game, 'bloom', px - 3, world.surface[px - 3], 0.47);
    world.set(px + 11, world.surface[px + 11] - 1, BLOOMWOOD);
    world.set(px + 12, world.surface[px + 12] - 1, GLOWCRYSTAL);
    world.set(px + 13, world.surface[px + 13] - 1, STARBLOOM);

    // A small build: a stone terrace with soil on top, plus a sand step.
    for (let x = px - 6; x <= px - 4; x += 1) {
      for (let y = world.surface[x] - 1; y >= world.surface[x] - 2; y -= 1) world.set(x, y, y === world.surface[x] - 2 ? STONE : SOIL);
    }
    world.set(px - 7, world.surface[px - 7] - 1, SAND);

    // Light a crystal pocket so the dusk cave mouth reads.
    world.set(px + 2, top + 4, GLOWCRYSTAL);
    step(game, 0.12, {});
    centerCameraOn(game, px + 3, top - 3);
    return;
  }

  if (name === 'end') {
    game.start();
    game.run.mode = MODE_PLAY;
    game.run.time = 163;
    game.run.elapsed = 163;
    game.run.score = 512;
    game.run.harvested = 14;
    game.run.dayTime = 0.74;
    game.run.seeds = { bloom: 5, glow: 3, star: 1 };
    const world = game.world;
    const px = SHRINE_X;
    game.player.x = px - 1.2;
    game.player.y = world.shrine.y - 2.4;
    stagedPlant(game, 'bloom', px - 3, world.surface[px - 3], 0.9);
    stagedPlant(game, 'glow', px + 3, world.surface[px + 3], 0.7);
    stagedPlant(game, 'star', px - 5, world.surface[px - 5], 0.55);
    world.set(px + 6, world.surface[px + 6] - 1, GLOWCRYSTAL);
    const result = game.growth.plant('heart', world.shrine.x, world.shrine.y);
    if (result.ok) result.plant.progress = 0.999;
    game.run.mode = MODE_PLAY;
    step(game, 0.25, {});
    game.run.score = 512 + 250;
    game.run.time = 163;
    centerCameraOn(game, px, world.shrine.y - 4);
    return;
  }

  // start: title over a tidy little island view with three planted beds behind the panel.
  game.run.mode = MODE_TITLE;
  const px = game.world.spawn.x;
  stagedPlant(game, 'bloom', px + 2, game.world.surface[px + 2], 0.8);
  stagedPlant(game, 'glow', px + 4, game.world.surface[px + 4], 0.55);
  stagedPlant(game, 'star', px + 6, game.world.surface[px + 6], 0.25);
  centerCameraOn(game, px + 3, game.world.surface[px] - 4);
  game.run.elapsed = 4.2;
}
