// The little gardener: an AABB that walks, jumps and falls through the tile world. Every
// collision is resolved axis by axis against the tiles it overlaps.
import { PLAYER } from './config.js';

export function createPlayer(world) {
  const player = {
    x: world.spawn.x,
    y: world.spawn.y,
    vx: 0,
    vy: 0,
    w: PLAYER.width,
    h: PLAYER.height,
    grounded: false,
    facing: 1,
    walk: 0,
    jumpHeld: false,
  };
  return player;
}

export function respawn(player, world) {
  player.x = world.spawn.x + 0.15;
  player.y = world.spawn.y - 0.2;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
}

function solidAt(world, tx, ty) {
  return world.isSolid(tx, ty);
}

export function updatePlayer(player, controls, world, dt) {
  const speed = PLAYER.speed;
  const dir = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
  player.vx = dir * speed;
  if (dir !== 0) player.facing = dir;

  if (controls.jump) {
    if (player.grounded && !player.jumpHeld) {
      player.vy = -PLAYER.jump;
      player.grounded = false;
    }
    player.jumpHeld = true;
  } else {
    player.jumpHeld = false;
  }

  // Horizontal sweep, then vertical, so sliding along a wall still works.
  let nx = player.x + player.vx * dt;
  if (player.vx > 0) {
    const edge = nx + player.w;
    for (let ty = Math.floor(player.y + 0.02); ty <= Math.floor(player.y + player.h - 0.02); ty += 1) {
      if (solidAt(world, Math.floor(edge), ty)) {
        nx = Math.floor(edge) - player.w - 0.001;
        break;
      }
    }
  } else if (player.vx < 0) {
    const edge = nx;
    for (let ty = Math.floor(player.y + 0.02); ty <= Math.floor(player.y + player.h - 0.02); ty += 1) {
      if (solidAt(world, Math.floor(edge), ty)) {
        nx = Math.floor(edge) + 1 + 0.001;
        break;
      }
    }
  }
  player.x = nx;

  player.vy = Math.min(PLAYER.gravity * 2.2, player.vy + PLAYER.gravity * dt);
  let ny = player.y + player.vy * dt;
  player.grounded = false;
  if (player.vy > 0) {
    const foot = ny + player.h;
    for (let tx = Math.floor(player.x + 0.02); tx <= Math.floor(player.x + player.w - 0.02); tx += 1) {
      if (solidAt(world, tx, Math.floor(foot))) {
        ny = Math.floor(foot) - player.h - 0.001;
        player.vy = 0;
        player.grounded = true;
        break;
      }
    }
  } else if (player.vy < 0) {
    const head = ny;
    for (let tx = Math.floor(player.x + 0.02); tx <= Math.floor(player.x + player.w - 0.02); tx += 1) {
      if (solidAt(world, tx, Math.floor(head))) {
        ny = Math.floor(head) + 1 + 0.001;
        player.vy = 0;
        break;
      }
    }
  }
  player.y = ny;
  player.walk += Math.abs(player.vx) * dt * 4;
  return player;
}

/** True when the body overlaps the tile cell, used to stop placing blocks inside the player. */
export function overlapsTile(player, tx, ty) {
  return tx + 1 > player.x && tx < player.x + player.w && ty + 1 > player.y && ty < player.y + player.h;
}

/** How far a body cell can reach to mine or place. */
export function withinReach(player, tx, ty) {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  return Math.hypot(tx + 0.5 - px, ty + 0.5 - py) <= PLAYER.reach;
}
