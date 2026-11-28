// Boot Bloomfall Isles: read ?seed=N and ?shot=start|play|end, create the game, then run the
// fixed-step loop. A shot stages a scene, paints it twice and sets window.__shotReady.
import { STEP, VIEW } from './config.js';
import { createGame, MODE_PLAY, MODE_TITLE, MODE_WON } from './game.js';
import { createInput } from './input.js';
import { createRenderer, START_BUTTON, RESTART_BUTTON } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const game = createGame(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();
game.setAudio(audio);

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function targetFor() {
  return game.tileAtMouse(input.mouse.x, input.mouse.y);
}

const input = createInput(canvas);

function runShot(name) {
  stageShot(name, game);
  const target = name === 'play' ? { x: Math.floor(game.player.x) + 4, y: Math.floor(game.player.y) } : null;
  const mouse = name === 'play' ? { x: VIEW.width / 2 - 30, y: VIEW.height / 2 + 20 } : { x: VIEW.width / 2, y: VIEW.height / 2 };
  let painted = 0;
  function paint() {
    renderer.draw(game, { mouse, target, hoverStart: false });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let best = game.run.best;
  let accumulator = 0;
  let last = performance.now();
  window.__frames = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    window.__frames += 1;
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const edges = input.consume();
    const run = game.run;

    if (edges.mute) audio.toggleMute();
    game.audioMuted = audio.muted;

    if (run.mode === MODE_TITLE) {
      run.elapsed += dt * 0.2;
      const overStart = input.mouse.inside && inside(START_BUTTON, input.mouse.x, input.mouse.y);
      if (edges.confirm || (edges.click && inside(START_BUTTON, edges.click.x, edges.click.y))) {
        audio.startAmbient();
        audio.play('plant');
        game.start();
        accumulator = 0;
      }
      renderer.draw(game, { mouse: input.mouse, target: null, hoverStart: overStart });
      return;
    }

    if (run.mode === MODE_WON) {
      run.elapsed += dt * 0.35;
      if (edges.confirm || edges.restart || (edges.click && inside(RESTART_BUTTON, edges.click.x, edges.click.y))) {
        audio.startAmbient();
        game.restart();
        accumulator = 0;
      }
      renderer.draw(game, { mouse: input.mouse, target: null, hoverStart: false });
      return;
    }

    if (edges.help) run.help = !run.help;
    if (edges.slot >= 0 && !run.help) {
      run.slot = edges.slot;
      audio.play('seed');
    }

    if (!run.help) {
      accumulator += dt;
      let first = true;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const controls = input.controls({
          jumpPressed: first && edges.jump,
          place: first && edges.place,
          plant: first && edges.plant,
        });
        // The rules work in world tiles; the pointer arrives in screen pixels.
        if (controls.mouse) controls.mouse = game.screenToWorld(controls.mouse.x, controls.mouse.y);
        game.step(STEP, controls);
        first = false;
        if (game.run.mode !== MODE_PLAY) break;
      }
    }

    const target = input.mouse.inside ? targetFor() : null;
    renderer.draw(game, { mouse: input.mouse, target, hoverStart: false });
    if (game.run.best !== best) best = game.run.best;
  }
  requestAnimationFrame(frame);
}

window.__bloomfall = game;
window.__bloomfallInput = input;

if (shot) runShot(shot);
else runGame();

window.__clickStart = () => {
  audio.startAmbient();
  game.start();
};
