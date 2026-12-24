// Lantern Coast: game loop, input, camera, HUD, audio and screenshot scenes.
import { START, CART_START, SHELLS, landmark } from './world.js';
import { createPlayer, createCart, movePlayer, toggleCart } from './player.js';
import { createQuest, objective, updateQuest, questTitle, questText } from './quests.js';
import { drawWorld, drawMinimap } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);

const state = {
  time: 0,
  player: createPlayer(START.x, START.y),
  cart: createCart(CART_START.x, CART_START.y),
  quest: createQuest(),
  objective: null,
  waypoint: null,
  shells: SHELLS.map((s) => ({ ...s, taken: false })),
  shellCount: 0,
  showMap: false,
  clouds: Array.from({ length: 14 }, (_, i) => ({
    x: i * 230, y: 120 + (i * 173) % 1450, s: 0.8 + (i % 4) * 0.25, speed: 13 + (i % 5) * 4,
  })),
  birds: Array.from({ length: 9 }, (_, i) => ({
    x: i * 340, y: 180 + (i * 211) % 1100, speed: 46 + (i % 4) * 12, phase: i * 1.7,
  })),
  npcs: [
    ['#c95f4a', '#37424e'], ['#57a05a', '#e8b64c'], ['#7a5aa8', '#fff3da'],
    ['#d98cb3', '#37424e'], ['#4a90c4', '#c95f4a'], ['#e0a458', '#5e8f6e'],
  ].map(([shirt, hat], i) => ({
    x: 520 + i * 45, y: 1040 + (i % 3) * 70, dir: 1, phase: i * 2.1,
    shirt, hat, tx: 620, ty: 1080, wait: i,
  })),
};
const cam = { x: 0, y: 0 };
const keys = new Set();
let toastTimer = 0;
let audio = null;

function toast(msg, seconds = 3.4) {
  el('toast').textContent = msg;
  el('toast').style.opacity = 1;
  toastTimer = seconds;
}
function chime(notes) {
  if (!audio) return;
  notes.forEach((freq, i) => {
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.16, audio.currentTime + i * 0.13);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + i * 0.13 + 0.7);
    osc.connect(gain).connect(audio.destination);
    osc.start(audio.currentTime + i * 0.13);
    osc.stop(audio.currentTime + i * 0.13 + 0.75);
  });
}
function startAudio() {
  if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; } }
  if (audio && audio.state === 'suspended') audio.resume();
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

window.addEventListener('keydown', (e) => {
  startAudio();
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'e' && !e.repeat) {
    const msg = toggleCart(state.player, state.cart);
    if (msg) { toast(msg); chime([523, 659]); }
  }
  if (k === 'm' && !e.repeat) state.showMap = !state.showMap;
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('click', (e) => {
  startAudio();
  state.waypoint = { x: cam.x + e.clientX, y: cam.y + e.clientY };
  toast('Waypoint set — follow the dashed route. 📍', 2);
});

function inputVector() {
  return {
    x: (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0),
    y: (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0),
  };
}

function updateNpcs(dt) {
  for (const n of state.npcs) {
    n.wait -= dt;
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
    if (d < 12 && n.wait <= 0) {
      n.tx = 460 + Math.random() * 340; n.ty = 960 + Math.random() * 280;
      n.wait = 1 + Math.random() * 3;
    } else if (d >= 12) {
      n.x += dx / d * 42 * dt; n.y += dy / d * 42 * dt;
      n.dir = dx >= 0 ? 1 : -1;
    }
  }
}

function update(dt) {
  state.time += dt;
  movePlayer(state.player, state.cart, inputVector(), keys.has('shift'), dt);
  updateNpcs(dt);
  state.objective = objective(state.quest);
  const event = updateQuest(state.quest, state.player);
  if (event === 'festival') {
    el('banner').innerHTML = '🎐 The Farm Festival! 🎐<small>The chimes sing over Sunfield Farm. ' +
      'Quest complete — free roam unlocked.</small>';
    el('banner').style.display = 'block';
    chime([523, 659, 784, 1047]);
    setTimeout(() => { el('banner').style.display = 'none'; }, 9000);
  } else if (event) {
    toast(event, 4.2);
    chime([784, 1047]);
  }
  for (const s of state.shells) {
    if (!s.taken && Math.hypot(state.player.x - s.x, state.player.y - s.y) < 36) {
      s.taken = true; state.shellCount++;
      toast(`Shell collected (${state.shellCount}/${state.shells.length}) 🐚`, 2.2);
      chime([1319]);
    }
  }
  if (state.waypoint && Math.hypot(state.player.x - state.waypoint.x,
      state.player.y - state.waypoint.y) < 34) {
    state.waypoint = null;
    toast('Waypoint reached. 📍', 2);
  }
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) el('toast').style.opacity = 0;
  }
  // Smooth camera, clamped to the world (looks ahead toward movement).
  const look = state.player.moving ? 70 : 0;
  const tx = state.player.x + state.player.dir * look - canvas.width / 2;
  const ty = state.player.y - canvas.height / 2;
  if (!state.shot) {
    cam.x += (tx - cam.x) * Math.min(1, dt * 4.5);
    cam.y += (ty - cam.y) * Math.min(1, dt * 4.5);
  }
  cam.x = Math.max(0, Math.min(2600 - canvas.width, cam.x));
  cam.y = Math.max(0, Math.min(1700 - canvas.height, cam.y));
  // HUD.
  state.objective = objective(state.quest);
  el('quest-title').textContent = questTitle(state.quest);
  el('quest-text').textContent = questText(state.quest);
  el('quest-dist').textContent = state.objective
    ? `${state.objective.label} · ${Math.round(Math.hypot(state.player.x - state.objective.x,
        state.player.y - state.objective.y))} m away` : 'All quests complete ✨';
  el('mode').textContent = state.player.driving ? '🛺 Driving' : '🚶 On foot';
  el('speed').textContent = `${Math.round(state.player.speedNow / 12)} km/h`;
  el('shells').textContent = `${state.shellCount}/${state.shells.length}`;
}

// Screenshot scenes (?shot=1..4, ?shot=map): real renders, staged states.
function stageShot(n) {
  state.shot = n;
  const p = state.player;
  if (n === '1') {
    p.x = 600; p.y = 1125; p.dir = 1;
    toast('Welcome to Harbor Town! Pick up the lantern oil. 🏮', 99);
  } else if (n === '2') {
    state.quest.stage = 2; state.quest.chimes = [false, false, false];
    p.x = 1180; p.y = 725; p.driving = true; p.moving = true; p.speedNow = 430;
    state.cart.x = p.x; state.cart.y = p.y; state.cart.angle = -0.62;
  } else if (n === '3') {
    state.quest.stage = 1;
    p.x = 400; p.y = 845; p.dir = -1;
    state.cart.x = 455; state.cart.y = 880; state.cart.angle = -2.4;
    toast('Deliver the lantern oil to the lighthouse. 🏮', 99);
  } else if (n === '4') {
    state.quest.stage = 4; state.quest.chimes = [true, true, true]; state.quest.done = true;
    state.shellCount = 9;
    p.x = 1080; p.y = 1385; p.dir = 1;
    state.cart.x = 990; state.cart.y = 1415; state.cart.angle = 0.2;
    el('banner').innerHTML = '🎐 The Farm Festival! 🎐<small>The chimes sing over Sunfield Farm. ' +
      'Quest complete — free roam unlocked.</small>';
    el('banner').style.display = 'block';
  } else if (n === 'map') {
    state.showMap = true;
    p.x = landmark('harbor').x; p.y = landmark('harbor').y;
  } else return;
  state.objective = objective(state.quest);
  cam.x = Math.max(0, Math.min(2600 - canvas.width, p.x - canvas.width / 2));
  cam.y = Math.max(0, Math.min(1700 - canvas.height, p.y - canvas.height / 2));
  if (n === '1') { cam.x = 60; cam.y = 590; }
  if (n === '3') { cam.x = 0; cam.y = 470; }
  if (n === '4') { cam.x = 480; cam.y = 980; }
  state.time = 26;
}
stageShot(new URLSearchParams(location.search).get('shot'));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawWorld(ctx, state, cam, canvas.width, canvas.height);
  drawMinimap(ctx, state, canvas.width, canvas.height, state.showMap);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
