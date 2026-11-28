// All of Bloomfall Isles' art is drawn here with plain canvas calls: block textures, the sky and
// its sun and moon, floating background isles, the gardener, growing seeds, fireflies, the HUD,
// the title screen and the win screen. No images, fonts or network requests are used.
import {
  AIR, BLOOMWOOD, BLOCKS, CRYSTAL, GLOWCRYSTAL, GRASS, GROWN, HEARTBLOOM, LEAF, SEEDS, SHRINE,
  SHRINE_X, SOIL, STARBLOOM, STONE, SAND, TILE, VIEW, WOOD,
} from './config.js';
import { MODE_PLAY, MODE_TITLE, MODE_WON } from './game.js';

const W = VIEW.width;
const H = VIEW.height;
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

export const START_BUTTON = { x: 490, y: 486, w: 300, h: 62 };
export const RESTART_BUTTON = { x: 163, y: 520, w: 300, h: 54 };

function hexToRgb(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Small deterministic hash for texture speckles, so a block looks the same every frame. */
function hash(a, b) {
  let t = (a * 374761393 + b * 668265263) >>> 0;
  t = Math.imul(t ^ (t >>> 13), 1274126177) >>> 0;
  return (t ^ (t >>> 16)) / 4294967296;
}

function makeTextures() {
  const make = (paint) => {
    const c = document.createElement('canvas');
    c.width = TILE;
    c.height = TILE;
    paint(c.getContext('2d'));
    return c;
  };
  const speckle = (ctx, colors, count, seed) => {
    for (let i = 0; i < count; i += 1) {
      const x = Math.floor(hash(seed + i, 3) * TILE);
      const y = Math.floor(hash(seed + i, 7) * TILE);
      const s = 1 + Math.floor(hash(seed + i, 11) * 3);
      ctx.fillStyle = colors[Math.floor(hash(seed + i, 13) * colors.length)];
      ctx.fillRect(x, y, s, s);
    }
  };

  const grass = make((ctx) => {
    ctx.fillStyle = '#7d5337';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#6b452e', '#8d6040', '#98694a'], 26, 5);
    ctx.fillStyle = '#58a84c';
    ctx.fillRect(0, 0, TILE, 8);
    ctx.fillStyle = '#6fc25a';
    for (let x = 0; x < TILE; x += 4) ctx.fillRect(x, 0, 2, 3 + Math.floor(hash(x, 2) * 4));
    ctx.fillStyle = '#3f8a3c';
    ctx.fillRect(0, 7, TILE, 2);
    ctx.fillStyle = '#a9e07c';
    for (let x = 3; x < TILE; x += 7) ctx.fillRect(x, 1, 1, 3);
  });
  const soil = make((ctx) => {
    ctx.fillStyle = '#7a4e31';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#68412a', '#8d5e3f', '#5d3a26', '#9c7150'], 40, 17);
    ctx.strokeStyle = '#5c3a27';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(5, 4);
    ctx.lineTo(9, 14);
    ctx.lineTo(7, 24);
    ctx.moveTo(23, 2);
    ctx.lineTo(20, 12);
    ctx.lineTo(24, 20);
    ctx.stroke();
  });
  const stone = make((ctx) => {
    ctx.fillStyle = '#7e8389';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#6d727a', '#8f949a', '#5f646b', '#9fa4a9'], 46, 31);
    ctx.strokeStyle = '#5b6067';
    ctx.beginPath();
    ctx.moveTo(3, 11);
    ctx.lineTo(12, 9);
    ctx.lineTo(17, 16);
    ctx.lineTo(27, 14);
    ctx.moveTo(8, 23);
    ctx.lineTo(16, 20);
    ctx.lineTo(24, 25);
    ctx.stroke();
  });
  const sand = make((ctx) => {
    ctx.fillStyle = '#dfc98a';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#cbb577', '#eeda9e', '#bda76e', '#f3e7b6'], 55, 47);
    ctx.strokeStyle = '#c8b076';
    ctx.beginPath();
    for (let y = 4; y < TILE; y += 7) {
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(14, y - 2, TILE, y + 1);
    }
    ctx.stroke();
  });
  const wood = make((ctx) => {
    ctx.fillStyle = '#8a5c3d';
    ctx.fillRect(0, 0, TILE, TILE);
    for (let x = 2; x < TILE; x += 7) {
      ctx.fillStyle = x % 2 ? '#754a30' : '#a06c47';
      ctx.fillRect(x, 0, 2, TILE);
    }
    ctx.fillStyle = '#5e3a24';
    ctx.fillRect(0, 4, TILE, 1);
    ctx.fillRect(0, 19, TILE, 1);
    ctx.fillStyle = '#b07d53';
    ctx.fillRect(9, 9, 2, 5);
    ctx.fillRect(20, 15, 2, 4);
  });
  const leaf = make((ctx) => {
    ctx.clearRect(0, 0, TILE, TILE);
    const colors = ['#4d9450', '#5faf5d', '#3c7a42', '#7cc56f'];
    for (let i = 0; i < 13; i += 1) {
      const x = hash(i, 21) * TILE;
      const y = hash(i, 22) * TILE;
      const r = 4 + hash(i, 23) * 5;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.6, hash(i, 24) * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const crystal = make((ctx) => {
    ctx.fillStyle = '#4b4666';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#3d3857', '#5b5478'], 20, 61);
    for (let i = 0; i < 3; i += 1) {
      const x = 5 + i * 8;
      ctx.fillStyle = i === 1 ? '#7de9ff' : '#5fc9e8';
      ctx.beginPath();
      ctx.moveTo(x, TILE - 3);
      ctx.lineTo(x + 4, 5 + i * 3);
      ctx.lineTo(x + 8, TILE - 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(x + 3, 9 + i * 3, 1, 9);
    }
  });
  const bloomwood = make((ctx) => {
    ctx.fillStyle = '#b56688';
    ctx.fillRect(0, 0, TILE, TILE);
    for (let y = 3; y < TILE; y += 6) {
      ctx.fillStyle = '#d987a7';
      ctx.fillRect(0, y, TILE, 2);
      ctx.fillStyle = '#94496b';
      ctx.fillRect(0, y + 3, TILE, 1);
    }
    ctx.fillStyle = '#ffe3b0';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(3 + i * 5, 8 + (i % 2) * 9, 2, 2);
  });
  const glow = make((ctx) => {
    ctx.fillStyle = '#1f666d';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#184f57', '#2b7f83'], 22, 71);
    ctx.shadowColor = '#7cf6eb';
    ctx.shadowBlur = 8;
    for (let i = 0; i < 4; i += 1) {
      const x = 4 + i * 6;
      const h = 10 + hash(i, 5) * 12;
      ctx.fillStyle = i % 2 ? '#a9fff8' : '#6ff2e8';
      ctx.beginPath();
      ctx.moveTo(x, TILE - 4);
      ctx.lineTo(x + 3, TILE - 4 - h);
      ctx.lineTo(x + 6, TILE - 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  });
  const star = make((ctx) => {
    ctx.fillStyle = '#3a3f74';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#2b2f5c', '#4a4f88'], 18, 83);
    ctx.fillStyle = '#ffe184';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 5 : 11;
      const px = TILE / 2 + Math.cos(a) * r;
      const py = TILE / 2 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff7cf';
    ctx.fillRect(TILE / 2 - 2, TILE / 2 - 2, 4, 4);
  });
  const heart = make((ctx) => {
    ctx.fillStyle = '#7d4158';
    ctx.fillRect(0, 0, TILE, TILE);
    for (let y = 2; y < TILE; y += 5) {
      ctx.fillStyle = '#a55b78';
      ctx.fillRect(0, y, TILE, 2);
    }
    ctx.fillStyle = '#ffcf5a';
    ctx.beginPath();
    ctx.arc(TILE / 2 - 3, TILE / 2 - 2, 4, 0, Math.PI * 2);
    ctx.arc(TILE / 2 + 3, TILE / 2 - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(TILE / 2 - 7, TILE / 2);
    ctx.lineTo(TILE / 2, TILE / 2 + 9);
    ctx.lineTo(TILE / 2 + 7, TILE / 2);
    ctx.fill();
  });
  const shrine = make((ctx) => {
    ctx.fillStyle = '#d3cdbb';
    ctx.fillRect(0, 0, TILE, TILE);
    speckle(ctx, ['#c1baa8', '#e2ddce', '#b6af9d'], 20, 97);
    ctx.strokeStyle = '#a79f8b';
    ctx.strokeRect(3.5, 3.5, TILE - 7, TILE - 7);
    ctx.strokeStyle = '#c9a24b';
    ctx.beginPath();
    ctx.arc(TILE / 2, TILE / 2, 6, 0, Math.PI * 1.5);
    ctx.moveTo(TILE / 2 - 4, TILE / 2 + 4);
    ctx.lineTo(TILE / 2 + 4, TILE / 2 - 4);
    ctx.stroke();
  });
  return {
    [GRASS]: [grass],
    [SOIL]: [soil],
    [STONE]: [stone],
    [SAND]: [sand],
    [WOOD]: [wood],
    [LEAF]: [leaf],
    [CRYSTAL]: [crystal],
    [BLOOMWOOD]: [bloomwood],
    [GLOWCRYSTAL]: [glow],
    [STARBLOOM]: [star],
    [HEARTBLOOM]: [heart],
    [SHRINE]: [shrine],
  };
}

function drawSeedIcon(ctx, x, y, size, kind, heart = false) {
  if (heart) {
    ctx.fillStyle = '#ffcf5a';
    ctx.beginPath();
    ctx.arc(x - size * 0.22, y - size * 0.16, size * 0.26, 0, Math.PI * 2);
    ctx.arc(x + size * 0.22, y - size * 0.16, size * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - size * 0.45, y - size * 0.04);
    ctx.lineTo(x, y + size * 0.55);
    ctx.lineTo(x + size * 0.45, y - size * 0.04);
    ctx.fill();
    return;
  }
  const seed = SEEDS[kind];
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3c6b3a';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.42, size * 0.62, size * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4c8a4b';
  ctx.lineWidth = Math.max(1.5, size * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.4);
  ctx.quadraticCurveTo(-size * 0.12, 0, 0, -size * 0.1);
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = i % 2 ? seed.color : seed.accent;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * size * 0.26, -size * 0.1 + Math.sin(a) * size * 0.26, size * 0.21, size * 0.21, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff4c9';
  ctx.beginPath();
  ctx.arc(0, -size * 0.1, size * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const textures = makeTextures();
  const glowCache = new Map();

  function glowSprite(color, radius) {
    const key = `${color}:${radius}`;
    if (glowCache.has(key)) return glowCache.get(key);
    const c = document.createElement('canvas');
    c.width = radius * 2;
    c.height = radius * 2;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(0.35, color.replace('1)', '0.45)'));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, radius * 2, radius * 2);
    glowCache.set(key, c);
    return c;
  }

  function skyPalette(game) {
    const t = game.run.dayTime;
    if (t < 0.09) return ['#1a2340', '#6e4f5f', '#e8a276'];
    if (t < 0.17) return ['#4c7fb8', '#9dc3d9', '#f5d2a4'];
    if (t < 0.47) return ['#3d93cf', '#82c6e8', '#d8f0f7'];
    if (t < 0.57) return ['#4b6fa8', '#e08a63', '#f6cc93'];
    if (t < 0.66) return ['#242a52', '#6b4363', '#b46a6f'];
    if (t < 0.9) return ['#070d2a', '#111d42', '#26345e'];
    return ['#1b2547', '#6b5570', '#d99a7f'];
  }

  function drawSky(game, time) {
    const [top, mid, low] = skyPalette(game);
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, top);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, low);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const dark = game.darkness();
    if (dark > 0.18) {
      const alpha = Math.min(1, (dark - 0.12) * 1.7);
      ctx.fillStyle = 'rgba(255,248,220,0.75)';
      for (let i = 0; i < 70; i += 1) {
        const sx = (i * 193 + 37) % W;
        const sy = (i * 97 + (i % 5) * 41) % 420;
        const tw = 0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.3);
        ctx.globalAlpha = alpha * (0.35 + tw * 0.5);
        ctx.fillRect(sx, sy, 2, 2);
        if (i % 9 === 0) ctx.fillRect(sx - 1, sy, 4, 1);
      }
      ctx.globalAlpha = 1;
    }

    // Sun and moon ride the same arc, opposite each other.
    const night = game.nightFactor();
    const progress = night ? ((game.run.dayTime - 0.6 + 1) % 1) / 0.4 : Math.min(1, Math.max(0, (game.run.dayTime - 0.04) / 0.56));
    const arc = night ? (game.run.dayTime > 0.6 ? game.run.dayTime - 0.6 : game.run.dayTime + 0.4) / 0.4 : progress;
    const bx = 120 + arc * (W - 240);
    const by = 430 - Math.sin(Math.min(1, Math.max(0, arc)) * Math.PI) * 360;
    if (!night) {
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, 110);
      g.addColorStop(0, 'rgba(255,245,190,0.85)');
      g.addColorStop(0.4, 'rgba(255,220,140,0.25)');
      g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx - 110, by - 110, 220, 220);
      ctx.fillStyle = '#fff4bd';
      ctx.beginPath();
      ctx.arc(bx, by, 34, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, 100);
      g.addColorStop(0, 'rgba(214,232,255,0.6)');
      g.addColorStop(1, 'rgba(214,232,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx - 100, by - 100, 200, 200);
      ctx.fillStyle = '#e8f0ff';
      ctx.beginPath();
      ctx.arc(bx, by, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(160,180,215,0.55)';
      ctx.beginPath();
      ctx.arc(bx - 7, by - 4, 6, 0, Math.PI * 2);
      ctx.arc(bx + 7, by + 7, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Clouds drift slowly behind the isles.
    ctx.fillStyle = night ? 'rgba(150,170,210,0.14)' : 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 311 + time * (4 + i)) % (W + 320)) - 160;
      const cy = 94 + i * 64;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 90, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 46, cy - 12, 56, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 52, cy + 4, 48, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDistantIsles(game, camX, camY) {
    const parallax = -camX * 0.22;
    const isles = [
      { x: 300, y: 250, s: 1.0, ph: 0.4 },
      { x: 880, y: 170, s: 0.72, ph: 1.7 },
      { x: 610, y: 330, s: 0.52, ph: 2.8 },
    ];
    for (const isle of isles) {
      const x = ((isle.x + parallax) % (W + 500)) - 120;
      const y = isle.y + Math.sin(game.run.elapsed * 0.25 + isle.ph) * 7 - camY * 0.06;
      const s = isle.s;
      ctx.fillStyle = 'rgba(30,45,60,0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y + 18 * s, 120 * s, 18 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = game.nightFactor() ? '#23354d' : '#5b8f78';
      ctx.beginPath();
      ctx.moveTo(x - 92 * s, y);
      ctx.quadraticCurveTo(x - 60 * s, y + 50 * s, x - 26 * s, y + 84 * s);
      ctx.quadraticCurveTo(x, y + 108 * s, x + 24 * s, y + 80 * s);
      ctx.quadraticCurveTo(x + 64 * s, y + 38 * s, x + 92 * s, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = game.nightFactor() ? '#2c4a4d' : '#74b878';
      ctx.beginPath();
      ctx.ellipse(x, y - 1, 94 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = game.nightFactor() ? '#3b5f5d' : '#8ccf82';
      ctx.fillRect(x - 30 * s, y - 18 * s, 5 * s, 18 * s);
      ctx.beginPath();
      ctx.arc(x - 28 * s, y - 24 * s, 12 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tileTexture(block, tx, ty) {
    const set = textures[block];
    if (!set) return null;
    return set[(Math.abs(tx * 7 + ty * 13) % set.length)];
  }

  function drawWorld(game) {
    const { world, camera } = game;
    const x0 = Math.floor(camera.x) - 1;
    const y0 = Math.floor(camera.y) - 1;
    const x1 = Math.ceil(camera.x + W / TILE) + 1;
    const y1 = Math.ceil(camera.y + H / TILE) + 1;
    for (let ty = y0; ty <= y1; ty += 1) {
      for (let tx = x0; tx <= x1; tx += 1) {
        const block = world.get(tx, ty);
        if (block === AIR) continue;
        const tex = tileTexture(block, tx, ty);
        if (!tex) continue;
        const px = Math.round((tx - camera.x) * TILE);
        const py = Math.round((ty - camera.y) * TILE);
        ctx.drawImage(tex, px, py, TILE + 0.5, TILE + 0.5);
        if (block === HEARTBLOOM) {
          ctx.fillStyle = 'rgba(255,230,140,0.18)';
          ctx.fillRect(px, py, TILE, TILE);
        }
      }
    }
  }

  function drawGrowth(game) {
    const { growth, camera, run } = game;
    for (const p of growth.plants) {
      const px = (p.x - camera.x + 0.5) * TILE;
      const py = (p.y - camera.y + 1) * TILE;
      drawPlant(px, py, p, run.elapsed, game.nightFactor());
    }
  }

  function drawPlant(px, py, p, time, night) {
    const seed = SEEDS[p.seed];
    const prog = p.progress;
    const heart = p.seed === 'heart';
    ctx.save();
    ctx.translate(px, py);
    ctx.strokeStyle = heart ? '#9a7a35' : '#3f7d3d';
    ctx.lineWidth = heart ? 4 : 2.4;
    ctx.lineCap = 'round';
    const sway = Math.sin(time * 1.8 + p.sway) * (2 + prog * 5);
    const h = 5 + prog * (heart ? TILE * 2.4 : TILE * 1.45);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway * 0.4, -h * 0.5, sway, -h);
    ctx.stroke();

    if (prog > 0.1) {
      const leaves = prog > 0.46 ? 3 : 1;
      for (let i = 0; i < leaves; i += 1) {
        const ly = -h * (0.35 + i * 0.2);
        const side = i % 2 ? 1 : -1;
        ctx.fillStyle = heart ? '#b89a48' : '#5ea95a';
        ctx.beginPath();
        ctx.ellipse(sway * 0.6 + side * 7, ly, 8, 4, side * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (prog > 0.42) {
      const budR = (heart ? 8 : 5) + prog * (heart ? 12 : 7);
      const glow = night && (p.seed === 'glow' || heart);
      if (glow) {
        const sprite = glowSprite(heart ? 'rgba(255,216,107,1)' : 'rgba(124,246,235,1)', 46);
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(sprite, sway - 46, -h - 46, 92, 92);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.fillStyle = seed.color;
      ctx.beginPath();
      ctx.arc(sway, -h, budR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = seed.accent;
      ctx.beginPath();
      ctx.arc(sway - budR * 0.25, -h - budR * 0.25, budR * 0.42, 0, Math.PI * 2);
      ctx.fill();
      if (heart) {
        ctx.strokeStyle = 'rgba(255,247,190,0.8)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i += 1) {
          const a = time * 1.4 + (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(sway + Math.cos(a) * (budR + 5), -h + Math.sin(a) * (budR + 5));
          ctx.lineTo(sway + Math.cos(a) * (budR + 13), -h + Math.sin(a) * (budR + 13));
          ctx.stroke();
        }
      }
    } else {
      ctx.fillStyle = seed.color;
      ctx.beginPath();
      ctx.ellipse(0, -3, 3.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGlowBlocks(game) {
    if (!game.nightFactor()) return;
    const { world, camera, run } = game;
    const x0 = Math.floor(camera.x) - 1;
    const y0 = Math.floor(camera.y) - 1;
    const x1 = Math.ceil(camera.x + W / TILE) + 1;
    const y1 = Math.ceil(camera.y + H / TILE) + 1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let ty = y0; ty <= y1; ty += 1) {
      for (let tx = x0; tx <= x1; tx += 1) {
        const block = world.get(tx, ty);
        if (block !== GLOWCRYSTAL && block !== HEARTBLOOM && block !== STARBLOOM) continue;
        const px = (tx - camera.x + 0.5) * TILE;
        const py = (ty - camera.y + 0.5) * TILE;
        const pulse = 0.72 + Math.sin(run.elapsed * 2 + tx * 0.7) * 0.18;
        const size = (block === HEARTBLOOM ? 120 : 74) * pulse;
        const color = block === HEARTBLOOM ? 'rgba(255,203,80,1)' : block === STARBLOOM ? 'rgba(255,225,132,1)' : 'rgba(124,246,235,1)';
        const sprite = glowSprite(color, 64);
        ctx.globalAlpha = 0.55;
        ctx.drawImage(sprite, px - size / 2, py - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawFireflies(game) {
    if (!game.nightFactor()) return;
    const { camera, run } = game;
    const t = run.elapsed;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i += 1) {
      const seedX = (i * 137.5) % 1.0;
      const baseX = ((i * 83 + 40) % 44) - 2;
      const baseY = 12 + ((i * 53) % 26);
      const x = (baseX + Math.sin(t * 0.6 + i * 1.7) * 1.6 - camera.x) * TILE;
      const y = (baseY + Math.cos(t * 0.5 + i * 2.1) * 0.9 - camera.y) * TILE;
      if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
      const a = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3 + i * 2.4));
      ctx.globalAlpha = a;
      const sprite = glowSprite('rgba(255,241,160,1)', 20);
      ctx.drawImage(sprite, x - 15, y - 15, 30, 30);
      ctx.fillStyle = '#fff8c4';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawPlayer(game) {
    const { player, camera, run } = game;
    const px = (player.x + player.w / 2 - camera.x) * TILE;
    const foot = (player.y + player.h - camera.y) * TILE;
    const h = player.h * TILE;
    const dir = player.facing;
    const moving = Math.abs(player.vx) > 0.1;
    const bob = moving ? Math.sin(player.walk * 2) * 2 : Math.sin(run.elapsed * 2) * 0.7;
    ctx.save();
    ctx.translate(px, foot);
    ctx.scale(dir, 1);

    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const leg = moving ? Math.sin(player.walk * 2) * 4 : 0;
    ctx.fillStyle = '#4a3a30';
    ctx.fillRect(-8, -14, 6, 14 + leg * 0.2);
    ctx.fillRect(2, -14, 6, 14 - leg * 0.2);
    ctx.fillStyle = '#2f2a2a';
    ctx.fillRect(-10, -4 + leg * 0.2, 9, 4);
    ctx.fillRect(1, -4 - leg * 0.2, 9, 4);

    // cloak body
    ctx.fillStyle = '#2f7f78';
    ctx.beginPath();
    ctx.moveTo(-11, -h * 0.36 + bob);
    ctx.quadraticCurveTo(-14, -h * 0.1, -10, -8);
    ctx.lineTo(10, -8);
    ctx.quadraticCurveTo(14, -h * 0.1, 11, -h * 0.36 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3d9a8e';
    ctx.fillRect(-9, -h * 0.34 + bob, 18, 6);
    ctx.fillStyle = '#d8b06a';
    ctx.fillRect(-11, -h * 0.22, 22, 4);
    ctx.fillStyle = '#e6c07a';
    ctx.fillRect(4, -h * 0.2, 4, 4);

    // seed satchel
    ctx.fillStyle = '#8a5c3d';
    ctx.fillRect(-15, -h * 0.3, 7, 9);
    ctx.fillStyle = '#c9a24b';
    ctx.fillRect(-14, -h * 0.3 + 2, 5, 2);

    // head and leaf cap
    ctx.fillStyle = '#e9b98f';
    ctx.beginPath();
    ctx.arc(0, -h * 0.48 + bob, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b2f2a';
    ctx.beginPath();
    ctx.arc(-2, -h * 0.5 + bob, 9.5, Math.PI * 0.9, Math.PI * 1.55);
    ctx.fill();
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(4, -h * 0.47 + bob, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e9a4a';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.58 + bob, 15, 6, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6fc25a';
    ctx.beginPath();
    ctx.ellipse(6, -h * 0.62 + bob, 8, 3.4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd86b';
    ctx.beginPath();
    ctx.arc(-6, -h * 0.6 + bob, 2, 0, Math.PI * 2);
    ctx.fill();

    // arm and little trowel when mining
    ctx.strokeStyle = '#e9b98f';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -h * 0.3 + bob);
    ctx.lineTo(15, -h * 0.22 + bob + (run.mining.total > 0 ? Math.sin(run.elapsed * 18) * 4 : 0));
    ctx.stroke();
    ctx.restore();
  }

  function drawMining(game, mouseTile) {
    const { run, camera } = game;
    if (!mouseTile) return;
    const tx = mouseTile.x;
    const ty = mouseTile.y;
    const px = Math.round((tx - camera.x) * TILE);
    const py = Math.round((ty - camera.y) * TILE);
    const active = run.mining.total > 0 && run.mining.x === tx && run.mining.y === ty;
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = active ? '#ffe184' : 'rgba(255,255,255,0.65)';
    ctx.setLineDash(active ? [] : [5, 4]);
    ctx.strokeRect(px + 1.5, py + 1.5, TILE - 3, TILE - 3);
    ctx.setLineDash([]);
    if (active) {
      const p = Math.min(1, run.mining.progress / run.mining.total);
      ctx.strokeStyle = '#ffd86b';
      ctx.beginPath();
      ctx.arc(px + TILE / 2, py + TILE / 2, TILE * 0.7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(30,20,15,0.75)';
      ctx.lineWidth = 1.5;
      const cracks = 2 + Math.floor(p * 4);
      for (let i = 0; i < cracks; i += 1) {
        const a = i * 1.9;
        ctx.beginPath();
        ctx.moveTo(px + TILE / 2, py + TILE / 2);
        ctx.lineTo(px + TILE / 2 + Math.cos(a) * TILE * 0.4 * p, py + TILE / 2 + Math.sin(a) * TILE * 0.45 * p);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawParticles(game) {
    const { camera } = game;
    for (const p of game.run.particles) {
      const x = (p.x - camera.x) * TILE;
      const y = (p.y - camera.y) * TILE;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max));
      ctx.fillStyle = p.color;
      ctx.fillRect(x, y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawNightTint(game) {
    const dark = game.darkness();
    if (dark <= 0.01) return;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(10,18,52,${dark * 0.62})`);
    g.addColorStop(1, `rgba(8,12,34,${dark * 0.4})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function panel(x, y, w, h, alpha = 0.72) {
    ctx.fillStyle = `rgba(17,28,32,${alpha})`;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,160,0.28)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, 14);
    ctx.stroke();
  }

  function text(str, x, y, size, color, align = 'left', font = FONT, weight = 'bold') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawHud(game, mouseTile) {
    const { run } = game;

    // score and seeds
    panel(18, 18, 286, 106);
    text('SCORE', 34, 40, 12, '#9fd7c2');
    text(String(run.score), 34, 66, 30, '#fff3cf');
    text(`grown blocks harvested: ${run.harvested}`, 34, 92, 13, '#c9ddcf', 'left', FONT, 'normal');
    text(`seeds  ${run.seeds.bloom} bloom · ${run.seeds.glow} glow · ${run.seeds.star} star`, 34, 111, 12, '#e4efd5', 'left', FONT, 'normal');

    // heartbloom goal
    const hw = 380;
    const hx = W / 2 - hw / 2;
    panel(hx, 18, hw, 86);
    text('THE HEARTBLOOM', W / 2, 38, 13, '#ffd86b', 'center');
    if (game.growth.heartMature) {
      text('BLOOMED — the isles are awake', W / 2, 66, 17, '#fff3cf', 'center');
    } else if (game.growth.heartPlanted) {
      const p = game.growth.heartProgress;
      const stage = p >= 1 ? 'Bloom' : p > 0.46 ? 'Sapling' : p > 0.18 ? 'Sprout' : 'Seed';
      text(`${stage} · ${Math.floor(p * 100)}%`, W / 2, 62, 15, '#e9f5df', 'center');
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, hx + 28, 78, hw - 56, 10, 5);
      ctx.fill();
      const g = ctx.createLinearGradient(hx + 28, 0, hx + hw - 28, 0);
      g.addColorStop(0, '#ffb3c7');
      g.addColorStop(1, '#ffe184');
      ctx.fillStyle = g;
      roundRect(ctx, hx + 28, 78, Math.max(6, (hw - 56) * p), 10, 5);
      ctx.fill();
    } else {
      text('Plant the golden Heartseed on the hilltop shrine (press E there)', W / 2, 64, 12.5, '#e9f5df', 'center', FONT, 'normal');
    }

    // day and night dial
    panel(W - 244, 18, 226, 106);
    const cx = W - 196;
    const cy = 70;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fillStyle = game.nightFactor() ? '#17244a' : '#7fc8e8';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,235,190,0.45)';
    ctx.stroke();
    const ang = game.run.dayTime * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = game.nightFactor() ? '#e8f0ff' : '#ffe184';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * 21, cy + Math.sin(ang) * 21, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text(`DAY ${1 + Math.floor(game.run.elapsed / 150)}`, W - 150, 46, 14, '#fff3cf');
    text(game.dayPhaseName(), W - 150, 68, 17, game.nightFactor() ? '#bcd6ff' : '#ffe9a8');
    text(game.nightFactor() ? 'glowseeds grow fast' : 'seeds grow steady', W - 150, 88, 11, '#c9ddcf', 'left', FONT, 'normal');

    // message toast
    if (run.messageTime > 0 && run.message) {
      const alpha = Math.min(1, run.messageTime * 2);
      ctx.globalAlpha = alpha;
      ctx.font = `bold 15px ${FONT}`;
      const width = Math.min(680, ctx.measureText(run.message).width + 42);
      ctx.fillStyle = 'rgba(17,28,32,0.8)';
      roundRect(ctx, W / 2 - width / 2, 122, width, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#fff3cf';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(run.message, W / 2, 140);
      ctx.globalAlpha = 1;
    }

    // hotbar
    const slots = 6;
    const sw = 84;
    const gap = 8;
    const total = slots * sw + (slots - 1) * gap;
    const bx = W / 2 - total / 2;
    const by = H - 104;
    for (let i = 0; i < slots; i += 1) {
      const x = bx + i * (sw + gap);
      const selected = run.slot === i;
      ctx.fillStyle = selected ? 'rgba(255,226,160,0.24)' : 'rgba(17,28,32,0.72)';
      roundRect(ctx, x, by, sw, 78, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffe184' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = selected ? 2.5 : 1.2;
      roundRect(ctx, x + 1, by + 1, sw - 2, 76, 10);
      ctx.stroke();
      text(String(i + 1), x + 10, by + 12, 11, selected ? '#ffe184' : '#9db4ad');
      if (i < 3) {
        const block = [SOIL, STONE, SAND][i];
        const tex = textures[block][0];
        ctx.drawImage(tex, x + 24, by + 20, 36, 36);
        const count = [run.inv.soil, run.inv.stone, run.inv.sand][i];
        text(String(count), x + sw - 12, by + 52, 14, '#fff3cf', 'right');
      } else {
        const seedKind = ['bloom', 'glow', 'star'][i - 3];
        drawSeedIcon(ctx, x + 42, by + 36, 16, seedKind);
        text(String(run.seeds[seedKind]), x + sw - 12, by + 52, 14, '#fff3cf', 'right');
      }
      text(['Soil', 'Stone', 'Sand', 'Bloom', 'Glow', 'Star'][i], x + sw / 2, by + 67, 10.5, '#c9ddcf', 'center', FONT, 'normal');
    }

    // controls reminder and heartseed badge
    text('A/D move · Space jump · click to mine · right-click to place · E plant · H help', 22, H - 22, 12, 'rgba(235,245,225,0.72)', 'left', FONT, 'normal');
    if (run.heartseed > 0) {
      drawSeedIcon(ctx, W - 42, H - 34, 13, 'heart', true);
      text('Heartseed', W - 60, H - 22, 12, '#ffd86b', 'right');
    }

    // shrine direction hint until the heartseed is planted
    if (!game.growth.heartPlanted && Math.abs(game.player.x - SHRINE_X) > 18) {
      const right = SHRINE_X > game.player.x;
      text(right ? 'shrine →' : '← shrine', right ? W - 26 : 26, 156, 12, 'rgba(255,232,170,0.8)', right ? 'right' : 'left');
    }
    if (game.audioMuted) text('sound off (M)', W - 26, 156, 11, '#c9ddcf', 'right', FONT, 'normal');
  }

  function drawTitle(game) {
    ctx.fillStyle = 'rgba(8,15,22,0.62)';
    ctx.fillRect(0, 0, W, H);
    const x = 300;
    const y = 66;
    const w = 680;
    const h = 568;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 30;
    ctx.fillStyle = 'rgba(18,34,35,0.9)';
    roundRect(ctx, x, y, w, h, 22);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,220,150,0.5)';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 22);
    ctx.stroke();

    // vine flourishes
    ctx.strokeStyle = '#5c9b6b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 26);
    ctx.bezierCurveTo(x + 95, y + 8, x + 120, y + 56, x + 188, y + 32);
    ctx.moveTo(x + w - 30, y + 40);
    ctx.bezierCurveTo(x + w - 100, y + 16, x + w - 130, y + 62, x + w - 200, y + 34);
    ctx.stroke();
    for (let i = 0; i < 7; i += 1) {
      const fx = x + 50 + i * 94;
      drawSeedIcon(ctx, fx, y + 24 + (i % 2) * 12, 8, ['bloom', 'glow', 'star'][i % 3]);
    }

    text('BLOOMFALL', W / 2, y + 118, 66, '#ffe7a8', 'center', SERIF, 'bold');
    text('ISLES', W / 2, y + 168, 40, '#a8e6c4', 'center', SERIF, 'bold');
    text('Seeds grow into blocks. Plant the Heartbloom.', W / 2, y + 214, 17, '#e9f5df', 'center', FONT, 'normal');

    const lines = [
      ['A / D or ← →', 'walk the island'],
      ['W / Space', 'jump'],
      ['Left click', 'mine soil, stone, wood, crystal'],
      ['Right click', 'place the selected block'],
      ['1 – 6', 'pick a block or seed'],
      ['E', 'plant a seed in the soil you face'],
      ['H', 'help and the twist'],
    ];
    let ly = y + 256;
    for (const [key, desc] of lines) {
      text(key, x + 88, ly, 13.5, '#ffd98a');
      text(desc, x + 250, ly, 13.5, '#dcebdd', 'left', FONT, 'normal');
      ly += 25;
    }

    const btn = START_BUTTON;
    const hovered = game.hoverStart;
    ctx.fillStyle = hovered ? '#ffe9a8' : '#ffd86b';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 14);
    ctx.fill();
    ctx.fillStyle = '#22332f';
    ctx.font = `bold 24px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('START GROWING', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
    text('Dig for seed pods · glow at night · the shrine waits on the hill', W / 2, y + h - 24, 12, '#a9c7b6', 'center', FONT, 'normal');
  }

  function drawHelp(game) {
    ctx.fillStyle = 'rgba(6,12,18,0.72)';
    ctx.fillRect(0, 0, W, H);
    const x = 280;
    const y = 78;
    const w = 720;
    const h = 552;
    ctx.fillStyle = 'rgba(18,34,35,0.96)';
    roundRect(ctx, x, y, w, h, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,0.5)';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 20);
    ctx.stroke();
    text('HOW TO GROW', W / 2, y + 44, 26, '#ffe7a8', 'center', SERIF, 'bold');
    const rows = [
      ['A / D  ·  ← →', 'walk'],
      ['W  ·  Space', 'jump'],
      ['Left click (hold)', 'mine a block; soil and stone hide seed pods'],
      ['Right click', 'place soil, stone or sand in an empty cell'],
      ['1 – 6', 'pick soil, stone, sand, bloomseed, glowseed or starseed'],
      ['E', 'plant the selected seed in the soil you face'],
      ['H  ·  Esc', 'close this page'],
    ];
    let ry = y + 92;
    for (const [key, desc] of rows) {
      text(key, x + 54, ry, 14, '#ffd98a');
      text(desc, x + 268, ry, 13.5, '#dcebdd', 'left', FONT, 'normal');
      ry += 27;
    }
    const tips = [
      'THE TWIST — a planted seed is not a decoration: it becomes a block.',
      'Sprout → sapling → bloom. A grown block can be mined for points.',
      'Glowseeds (and the Heartseed) grow much faster at night.',
      'Glowcrystals light the dark; fireflies come out to visit them.',
      'GOAL — carry the one golden Heartseed to the shrine on the hilltop,',
      'plant it in the shrine soil, and grow the Heartbloom to win.',
      'Falling off the island or into the great pit only sets you back at camp.',
    ];
    let ty = y + 312;
    for (let i = 0; i < tips.length; i += 1) {
      text(tips[i], x + 54, ty, i === 0 ? 14.5 : 13.5, i === 0 ? '#ffd86b' : '#cfe3d4', 'left', FONT, i === 0 ? 'bold' : 'normal');
      ty += 25;
    }
    text('press H to return to the isles', W / 2, y + h - 28, 12, '#9fc0b0', 'center', FONT, 'normal');
  }

  function drawWin(game) {
    ctx.fillStyle = 'rgba(8,16,22,0.66)';
    ctx.fillRect(0, 0, W, H);

    // The Heartbloom tree stands to the right of the result panel, so the win screen shows
    // the thing the player grew rather than hiding it behind a box.
    const cx = 930;
    const groundY = 574;
    ctx.fillStyle = 'rgba(20,32,30,0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 6, 220, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7d5a34';
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, groundY);
    ctx.quadraticCurveTo(cx - 18, groundY - 110, cx + 14, groundY - 236);
    ctx.stroke();
    ctx.strokeStyle = '#9b7448';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx + 2, groundY - 150);
    ctx.lineTo(cx - 72, groundY - 230);
    ctx.moveTo(cx + 8, groundY - 190);
    ctx.lineTo(cx + 86, groundY - 266);
    ctx.stroke();
    const petals = ['#ffcf5a', '#ff9dc0', '#fff1a8', '#ffb36b', '#ff8fb8'];
    const canopy = [[cx - 60, 330, 66], [cx + 52, 314, 72], [cx + 140, 360, 58], [cx + 10, 286, 82], [cx - 130, 366, 48]];
    for (const [bx, by, br] of canopy) {
      ctx.fillStyle = 'rgba(70,110,82,0.85)';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 22; i += 1) {
        const a = i * 2.399;
        const r = (i / 22) * br * 0.95;
        ctx.fillStyle = petals[(i + bx) % petals.length];
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.ellipse(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.72, 8, 5.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx + 10, 292, 15, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 16; i += 1) {
      const a = game.run.elapsed * 0.6 + i * 1.9;
      const r = 120 + (i % 5) * 34;
      const px = cx + Math.cos(a) * r;
      const py = 322 + Math.sin(a) * r * 0.55;
      ctx.fillStyle = i % 2 ? 'rgba(255,241,168,0.8)' : 'rgba(255,157,192,0.7)';
      ctx.beginPath();
      ctx.arc(px, py, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    const x = 78;
    const y = 84;
    const w = 470;
    const h = 548;
    ctx.fillStyle = 'rgba(18,34,35,0.95)';
    roundRect(ctx, x, y, w, h, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,0.65)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, x + 1.25, y + 1.25, w - 2.5, h - 2.5, 22);
    ctx.stroke();

    text('THE HEARTBLOOM', x + w / 2, y + 54, 18, '#a8e6c4', 'center');
    text('BLOOMS', x + w / 2, y + 108, 54, '#ffe7a8', 'center', SERIF, 'bold');
    text('The hilltop shrine is awake, and every', x + w / 2, y + 152, 13.5, '#dcebdd', 'center', FONT, 'normal');
    text('seed on the isles has somewhere to grow.', x + w / 2, y + 171, 13.5, '#dcebdd', 'center', FONT, 'normal');

    const stats = [
      ['SCORE', String(game.run.score)],
      ['TIME', formatTime(game.run.time)],
      ['HARVESTED', `${game.run.harvested} grown blocks`],
      ['FALLS', String(game.run.respawns)],
    ];
    let sy = y + 226;
    for (const [label, value] of stats) {
      text(label, x + 46, sy, 12, '#9fd7c2');
      text(value, x + w - 46, sy, 20, '#fff3cf', 'right');
      sy += 44;
    }
    text(`best score ${game.run.best}`, x + w / 2, y + 398, 12, '#b5cdbd', 'center', FONT, 'normal');

    const btn = RESTART_BUTTON;
    ctx.fillStyle = '#ffd86b';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 14);
    ctx.fill();
    ctx.fillStyle = '#22332f';
    ctx.font = `bold 20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GROW AGAIN', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
    text('or press Enter / R', x + w / 2, y + h - 22, 11.5, '#a9c7b6', 'center', FONT, 'normal');
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function draw(game, input = { mouse: null, target: null, hoverStart: false }) {
    game.hoverStart = Boolean(input.hoverStart);
    const time = game.run.elapsed;
    drawSky(game, time);
    drawDistantIsles(game, game.camera.x, game.camera.y);
    drawWorld(game);
    drawGlowBlocks(game);
    drawGrowth(game);
    drawPlayer(game);
    drawParticles(game);
    drawNightTint(game);
    drawFireflies(game);
    drawMining(game, input.target);

    if (game.run.mode === MODE_PLAY) drawHud(game, input.target);
    if (game.run.help) drawHelp(game);
    if (game.run.mode === MODE_TITLE) drawTitle(game);
    if (game.run.mode === MODE_WON) drawWin(game);
  }

  return {
    draw,
    ctx,
    startButton: START_BUTTON,
    restartButton: RESTART_BUTTON,
    formatTime,
  };
}

