// Movement on foot and in the lantern cart, with water/building collision.
import { WORLD, BUILDINGS, isWater, distToRoad } from './world.js';

export function createPlayer(x, y) {
  return { x, y, vx: 0, vy: 0, dir: 1, moving: false, speedNow: 0, driving: false };
}
export function createCart(x, y) { return { x, y, angle: -0.4 }; }

function blocked(x, y) {
  if (x < 24 || y < 24 || x > WORLD.w - 24 || y > WORLD.h - 24) return true;
  if (isWater(x, y)) return true;
  return BUILDINGS.some((b) => Math.hypot(x - b.x, y - b.y) < b.r * 0.82);
}

// input: {x, y} in -1..1, sprint boolean. dt in seconds.
export function movePlayer(p, cart, input, sprint, dt) {
  const len = Math.hypot(input.x, input.y) || 1;
  const ix = input.x / len, iy = input.y / len;
  const onRoad = distToRoad(p.x, p.y) < 42;
  let speed = p.driving ? (onRoad ? 430 : 265) : sprint ? 285 : 185;
  if (!p.driving && !onRoad) speed *= 0.92;
  p.moving = input.x !== 0 || input.y !== 0;
  p.speedNow = p.moving ? speed : 0;
  if (!p.moving) return;
  if (ix !== 0) p.dir = Math.sign(ix);
  const nx = p.x + ix * speed * dt, ny = p.y + iy * speed * dt;
  if (!blocked(nx, p.y)) p.x = nx;
  if (!blocked(p.x, ny)) p.y = ny;
  if (p.driving) {
    cart.x = p.x; cart.y = p.y;
    cart.angle = Math.atan2(iy, ix);
  }
}

// E key: hop in when close, step out beside the cart otherwise.
export function toggleCart(p, cart) {
  if (p.driving) {
    p.driving = false;
    p.x = cart.x + 44; p.y = cart.y + 30;
    if (blocked(p.x, p.y)) { p.x = cart.x - 44; p.y = cart.y - 30; }
    return 'You step out of the lantern cart.';
  }
  if (Math.hypot(p.x - cart.x, p.y - cart.y) < 78) {
    p.driving = true; p.x = cart.x; p.y = cart.y;
    return 'Driving the lantern cart — roads are fastest! 🛺';
  }
  return null;
}
