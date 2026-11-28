// Keyboard and mouse, normalized to the game's 1280 by 720 drawing space. One-shot presses
// (jump, plant, place, hotbar, help, mute, restart, title click) are handed out once per frame.
import { VIEW } from './config.js';

const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const JUMP = ['KeyW', 'Space', 'ArrowUp'];

export function createInput(canvas) {
  const held = new Set();
  const mouse = { x: VIEW.width / 2, y: VIEW.height / 2, left: false, right: false, inside: false };
  const edges = { jump: false, plant: false, place: false, slot: -1, help: false, mute: false, restart: false, confirm: false, click: null };

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    // The canvas is letterboxed with object-fit: contain, so map through the real drawn rect.
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    const offsetX = (rect.width - VIEW.width * scale) / 2;
    const offsetY = (rect.height - VIEW.height * scale) / 2;
    mouse.x = (event.clientX - rect.left - offsetX) / scale;
    mouse.y = (event.clientY - rect.top - offsetY) / scale;
    mouse.inside = mouse.x >= 0 && mouse.x <= VIEW.width && mouse.y >= 0 && mouse.y <= VIEW.height;
  }

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    held.add(event.code);
    if (JUMP.includes(event.code)) edges.jump = true;
    if (event.code === 'KeyE') edges.plant = true;
    if (event.code === 'KeyH') edges.help = true;
    if (event.code === 'KeyM') edges.mute = true;
    if (event.code === 'KeyR') edges.restart = true;
    if (event.code === 'Enter') edges.confirm = true;
    if (event.code === 'Escape') edges.confirm = true;
    if (event.code.startsWith('Digit')) {
      const n = Number.parseInt(event.code.slice(5), 10);
      if (n >= 1 && n <= 6) edges.slot = n - 1;
    }
  });

  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });

  window.addEventListener('blur', () => {
    held.clear();
    mouse.left = false;
    mouse.right = false;
  });

  canvas.addEventListener('mousemove', toView);

  canvas.addEventListener('mousedown', (event) => {
    toView(event);
    if (event.button === 0) {
      mouse.left = true;
      edges.click = { x: mouse.x, y: mouse.y };
    }
    if (event.button === 2) {
      mouse.right = true;
      edges.place = true;
    }
  });

  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) mouse.left = false;
    if (event.button === 2) mouse.right = false;
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });

  let lastSlot = -1;

  function consume() {
    const out = {
      jump: edges.jump,
      plant: edges.plant,
      place: edges.place,
      slot: edges.slot,
      help: edges.help,
      mute: edges.mute,
      restart: edges.restart,
      confirm: edges.confirm,
      click: edges.click,
    };
    edges.jump = false;
    edges.plant = false;
    edges.place = false;
    edges.help = false;
    edges.mute = false;
    edges.restart = false;
    edges.confirm = false;
    edges.click = null;
    edges.slot = lastSlot;
    lastSlot = -1;
    return out;
  }

  function controls(extra) {
    return {
      left: LEFT.some((k) => held.has(k)),
      right: RIGHT.some((k) => held.has(k)),
      jump: JUMP.some((k) => held.has(k)),
      jumpPressed: Boolean(extra?.jumpPressed),
      mine: mouse.left && mouse.inside,
      place: Boolean(extra?.place),
      plant: Boolean(extra?.plant),
      mouse: { x: mouse.x, y: mouse.y },
    };
  }

  return { mouse, consume, controls, held };
}
