// All drawing: terrain, roads, landmarks, entities, route line and minimap.
import {
  WORLD, LANDMARKS, ROADS, RIVER, BRIDGE, BUILDINGS, TREES, ROCKS, FLOWERS,
  coastX,
} from './world.js';

const C = {
  grass: '#8fc97a', grass2: '#7fb96e', forest: '#5f9e63', hill: '#a8b878',
  sand: '#f2ddab', water: '#3d8fa8', water2: '#57aec4', road: '#e3c493',
  roadEdge: '#c8a76e', trunk: '#7a5230', leaf: '#3e7d46', leaf2: '#57a05a',
  roof: '#c95f4a', wall: '#fff3da', wood: '#a06a3c', stone: '#9aa3a8',
};
const inView = (cam, w, h, x, y, m = 90) =>
  x > cam.x - m && x < cam.x + w + m && y > cam.y - m && y < cam.y + h + m;

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}
function shadow(ctx, x, y, rx, ry) { ellipse(ctx, x + 6, y + 8, rx, ry, 'rgba(40,60,40,.25)'); }

function drawTerrain(ctx, cam, w, h, t) {
  ctx.fillStyle = C.grass; ctx.fillRect(cam.x, cam.y, w, h);
  // Mown patches, forest floor and northern hills.
  for (let i = 0; i < 26; i++) {
    const x = (i * 613) % WORLD.w, y = (i * 389) % WORLD.h;
    if (inView(cam, w, h, x, y, 320)) ellipse(ctx, x, y, 240, 130, i % 2 ? C.grass2 : '#99d184');
  }
  ellipse(ctx, 2050, 950, 620, 560, C.forest);
  ellipse(ctx, 2150, 300, 560, 330, C.hill);
  ellipse(ctx, 1500, 430, 420, 280, C.hill);
  // Farm fields.
  const fields = ['#d9b95c', '#a9c95e', '#c98d4e', '#8fbf6a'];
  fields.forEach((f, i) => {
    ctx.fillStyle = f;
    ctx.fillRect(880 + (i % 2) * 300, 1210 + Math.floor(i / 2) * 190, 280, 170);
    ctx.strokeStyle = 'rgba(90,70,30,.35)'; ctx.lineWidth = 2;
    for (let r = 1; r < 6; r++) {
      ctx.beginPath();
      ctx.moveTo(880 + (i % 2) * 300, 1210 + Math.floor(i / 2) * 190 + r * 28);
      ctx.lineTo(1160 + (i % 2) * 300, 1210 + Math.floor(i / 2) * 190 + r * 28);
      ctx.stroke();
    }
  });
  // Beach then sea (west + south), with animated sparkle.
  ctx.fillStyle = C.sand; ctx.beginPath(); ctx.moveTo(cam.x, cam.y + h);
  for (let y = cam.y + h; y >= cam.y - 40; y -= 40) ctx.lineTo(coastX(y) + 85, y);
  ctx.lineTo(cam.x, cam.y - 40); ctx.closePath(); ctx.fill();
  ctx.fillRect(cam.x, 1470, Math.min(w, 1900 - cam.x), h);
  ctx.fillStyle = C.water; ctx.beginPath(); ctx.moveTo(cam.x, cam.y + h);
  for (let y = cam.y + h; y >= cam.y - 40; y -= 40) ctx.lineTo(coastX(y), y);
  ctx.lineTo(cam.x, cam.y - 40); ctx.closePath(); ctx.fill();
  ctx.fillRect(cam.x, 1560, Math.min(w, 1900 - cam.x), h);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let y = cam.y + h; y >= cam.y - 40; y -= 24) {
    const x = coastX(y) + Math.sin(t * 1.6 + y / 60) * 7;
    y === cam.y + h ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 197 + Math.sin(t * 2 + i) * 14) % 420;
    const y = (i * 149) % WORLD.h;
    if (inView(cam, w, h, x, y, 10) && x < coastX(y)) ctx.fillRect(x, y, 9, 2);
  }
  // River.
  ctx.strokeStyle = C.water2; ctx.lineWidth = 62; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 5; ctx.setLineDash([26, 34]);
  ctx.lineDashOffset = -t * 60; ctx.beginPath();
  RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.setLineDash([]);
  // Harbor dock + boats.
  ctx.fillStyle = C.wood; ctx.fillRect(300, 1150, 190, 26);
  for (const [x, y, a] of [[210, 1215, 0.4], [150, 1080, -0.3], [230, 1320, 0.9]]) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.4 + x) * 4); ctx.rotate(a);
    ctx.fillStyle = '#8a5a34'; ctx.beginPath();
    ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.lineTo(26, 20); ctx.lineTo(-26, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6e0'; ctx.beginPath();
    ctx.moveTo(0, -52); ctx.lineTo(0, -4); ctx.lineTo(30, -4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawRoads(ctx) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [width, color] of [[46, C.roadEdge], [38, C.road]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }
  // Bridge planks over the river.
  ctx.save(); ctx.translate(BRIDGE.x, BRIDGE.y); ctx.rotate(-0.62);
  ctx.fillStyle = '#b07f4a'; ctx.fillRect(-86, -30, 172, 60);
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3;
  for (let x = -80; x <= 80; x += 16) { ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x, 30); ctx.stroke(); }
  ctx.fillStyle = '#7a5230'; ctx.fillRect(-86, -36, 172, 7); ctx.fillRect(-86, 29, 172, 7);
  ctx.restore();
  // Town plaza.
  ellipse(ctx, 620, 1085, 150, 105, '#ecd3a0');
  ellipse(ctx, 620, 1085, 52, 36, '#dfc08a');
}

function drawBuilding(ctx, b, t) {
  shadow(ctx, b.x, b.y, b.r, b.r * 0.5);
  if (b.kind === 'house' || b.kind === 'barn') {
    const w = b.r * 1.7, h = b.r * 1.25;
    ctx.fillStyle = b.kind === 'barn' ? '#b0503c' : C.wall;
    ctx.strokeStyle = 'rgba(80,55,30,.6)'; ctx.lineWidth = 2;
    ctx.fillRect(b.x - w / 2, b.y - h / 2, w, h); ctx.strokeRect(b.x - w / 2, b.y - h / 2, w, h);
    ctx.fillStyle = b.kind === 'barn' ? '#7d3a2c' : C.roof; ctx.beginPath();
    ctx.moveTo(b.x - w / 2 - 8, b.y - h / 2); ctx.lineTo(b.x, b.y - h / 2 - 34);
    ctx.lineTo(b.x + w / 2 + 8, b.y - h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6b4423'; ctx.fillRect(b.x - 9, b.y + h / 2 - 30, 18, 30);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(b.x - w / 2 + 10, b.y - 8, 15, 15); ctx.fillRect(b.x + w / 2 - 25, b.y - 8, 15, 15);
  } else if (b.kind === 'stall') {
    ctx.fillStyle = C.wood; ctx.fillRect(b.x - 30, b.y - 8, 60, 30);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fff3da' : '#d96a55';
      ctx.fillRect(b.x - 36 + i * 15, b.y - 34, 15, 26);
    }
    ctx.fillStyle = '#f4b942';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(b.x - 20 + i * 13, b.y + 4, 6, 0, 7); ctx.fill(); }
  } else if (b.kind === 'tent') {
    ctx.fillStyle = '#5e8f6e'; ctx.beginPath();
    ctx.moveTo(b.x - 38, b.y + 24); ctx.lineTo(b.x, b.y - 34); ctx.lineTo(b.x + 38, b.y + 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d5c46'; ctx.beginPath();
    ctx.moveTo(b.x - 13, b.y + 24); ctx.lineTo(b.x, b.y - 8); ctx.lineTo(b.x + 13, b.y + 24);
    ctx.closePath(); ctx.fill();
  } else if (b.kind === 'lighthouse') {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#e4574d' : '#fff6e6';
      const wTop = 30 - i * 3, wBot = 34 - i * 3, y = b.y + 44 - i * 38;
      ctx.beginPath();
      ctx.moveTo(b.x - wBot, y); ctx.lineTo(b.x - wTop, y - 38);
      ctx.lineTo(b.x + wTop, y - 38); ctx.lineTo(b.x + wBot, y); ctx.closePath(); ctx.fill();
    }
    const glow = 0.55 + 0.3 * Math.sin(t * 2);
    const g = ctx.createRadialGradient(b.x, b.y - 118, 4, b.x, b.y - 118, 95);
    g.addColorStop(0, `rgba(255,220,120,${glow})`); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y - 118, 95, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(b.x, b.y - 118, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#37424e'; ctx.beginPath();
    ctx.moveTo(b.x - 20, b.y - 130); ctx.lineTo(b.x, b.y - 156); ctx.lineTo(b.x + 20, b.y - 130);
    ctx.closePath(); ctx.fill();
  } else if (b.kind === 'windmill') {
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath();
    ctx.moveTo(b.x - 36, b.y + 52); ctx.lineTo(b.x - 20, b.y - 62);
    ctx.lineTo(b.x + 20, b.y - 62); ctx.lineTo(b.x + 36, b.y + 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.roof; ctx.beginPath();
    ctx.moveTo(b.x - 28, b.y - 60); ctx.lineTo(b.x, b.y - 96); ctx.lineTo(b.x + 28, b.y - 60);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(b.x, b.y - 66); ctx.rotate(t * 0.55);
    ctx.fillStyle = 'rgba(255,250,235,.92)'; ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -82); ctx.lineTo(30, -82); ctx.lineTo(8, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (b.kind === 'shrine') {
    ctx.fillStyle = C.stone; ctx.fillRect(b.x - 52, b.y + 18, 104, 20);
    ctx.fillRect(b.x - 38, b.y - 2, 76, 20);
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(b.x - 40, b.y - 66, 11, 66); ctx.fillRect(b.x + 29, b.y - 66, 11, 66);
    ctx.fillRect(b.x - 58, b.y - 82, 116, 13); ctx.fillRect(b.x - 46, b.y - 58, 92, 9);
    ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(b.x, b.y - 34, 9, 0, 7); ctx.fill();
  }
}

function drawNature(ctx, cam, w, h, t) {
  for (const f of FLOWERS) {
    if (!inView(cam, w, h, f.x, f.y, 20)) continue;
    ctx.fillStyle = ['#ff8fab', '#ffd166', '#ffffff', '#c39bd3'][Math.floor(f.v * 4)];
    ctx.beginPath(); ctx.arc(f.x, f.y, 4 * f.s, 0, 7); ctx.fill();
  }
  for (const r of ROCKS) {
    if (!inView(cam, w, h, r.x, r.y, 50)) continue;
    shadow(ctx, r.x, r.y, 20 * r.s, 10 * r.s);
    ctx.fillStyle = C.stone; ctx.beginPath();
    ctx.ellipse(r.x, r.y, 19 * r.s, 14 * r.s, r.v, 0, 7); ctx.fill();
    ctx.fillStyle = '#b7bfc4'; ctx.beginPath();
    ctx.ellipse(r.x - 5 * r.s, r.y - 5 * r.s, 10 * r.s, 7 * r.s, r.v, 0, 7); ctx.fill();
  }
  const sorted = TREES.filter((tr) => inView(cam, w, h, tr.x, tr.y, 80))
    .sort((a, b) => a.y - b.y);
  for (const tr of sorted) {
    shadow(ctx, tr.x, tr.y, 24 * tr.s, 11 * tr.s);
    ctx.fillStyle = C.trunk; ctx.fillRect(tr.x - 4 * tr.s, tr.y - 16 * tr.s, 8 * tr.s, 20 * tr.s);
    const sway = Math.sin(t * 1.2 + tr.x / 90) * 2;
    ctx.fillStyle = tr.v > 0.5 ? C.leaf : C.leaf2;
    ctx.beginPath(); ctx.arc(tr.x + sway, tr.y - 34 * tr.s, 25 * tr.s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(tr.x - 16 * tr.s + sway, tr.y - 20 * tr.s, 17 * tr.s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(tr.x + 16 * tr.s + sway, tr.y - 20 * tr.s, 17 * tr.s, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,220,.35)';
    ctx.beginPath(); ctx.arc(tr.x - 8 * tr.s + sway, tr.y - 44 * tr.s, 10 * tr.s, 0, 7); ctx.fill();
  }
}

export function drawPerson(ctx, x, y, dir, t, moving, shirt, hat) {
  shadow(ctx, x, y, 15, 7);
  const bob = moving ? Math.abs(Math.sin(t * 9)) * 3 : 0;
  const step = moving ? Math.sin(t * 9) * 7 : 0;
  ctx.strokeStyle = '#4a3a5a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 14 - bob); ctx.lineTo(x + step, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 14 - bob); ctx.lineTo(x - step, y); ctx.stroke();
  ctx.fillStyle = shirt;
  ctx.beginPath(); ctx.ellipse(x, y - 26 - bob, 12, 15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = shirt; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 32 - bob); ctx.lineTo(x + dir * 14, y - 18 - bob - step * 0.5); ctx.stroke();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 48 - bob, 10, 0, 7); ctx.fill();
  ctx.fillStyle = hat; ctx.beginPath(); ctx.ellipse(x, y - 55 - bob, 15, 5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 56 - bob, 9, Math.PI, 0); ctx.fill();
}

function drawCart(ctx, cart, t, occupied) {
  shadow(ctx, cart.x, cart.y, 42, 18);
  ctx.save(); ctx.translate(cart.x, cart.y); ctx.rotate(cart.angle);
  ctx.fillStyle = '#b8543f';
  ctx.beginPath(); ctx.roundRect(-40, -24, 80, 48, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(70,35,20,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f6d9a0'; ctx.beginPath(); ctx.roundRect(-16, -18, 40, 36, 9); ctx.fill();
  ctx.fillStyle = '#37424e';
  for (const [x, y] of [[-26, -26], [26, -26], [-26, 26], [26, 26]]) {
    ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9d9d9'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#37424e';
  }
  // Lanterns front and back.
  for (const y of [-17, 17]) {
    const g = ctx.createRadialGradient(44, y, 2, 44, y, 30);
    g.addColorStop(0, 'rgba(255,214,110,.95)'); g.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(44, y, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd66e'; ctx.beginPath(); ctx.arc(44, y, 7, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (occupied) drawPerson(ctx, cart.x, cart.y - 6, 1, t, false, '#2e7d9e', '#e8b64c');
}

function drawMarker(ctx, x, y, t, color = '#ffd166') {
  const bob = Math.sin(t * 3) * 6;
  const g = ctx.createRadialGradient(x, y, 2, x, y, 52);
  g.addColorStop(0, 'rgba(255,209,102,.55)'); g.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 24 + Math.sin(t * 3) * 4, 0, 7); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - 52 + bob); ctx.lineTo(x - 13, y - 78 + bob); ctx.lineTo(x + 13, y - 78 + bob);
  ctx.closePath(); ctx.fill();
  ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('!', x, y - 84 + bob);
}

export function drawWorld(ctx, state, cam, w, h) {
  const t = state.time;
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, cam, w, h, t);
  drawRoads(ctx);
  // Shells.
  for (const s of state.shells) {
    if (s.taken || !inView(cam, w, h, s.x, s.y, 30)) continue;
    ctx.font = '20px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('🐚', s.x, s.y + Math.sin(t * 2 + s.id) * 2);
  }
  drawNature(ctx, cam, w, h, t);
  // Festival bunting at the farm once chimes are in (or in the festival scene).
  if (state.quest.stage >= 3) {
    for (let row = 0; row < 3; row++) {
      const y0 = 1285 + row * 70;
      ctx.strokeStyle = 'rgba(90,60,30,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(930, y0);
      ctx.quadraticCurveTo(1080, y0 + 42, 1230, y0); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const u = i / 11, x = 930 + u * 300;
        const y = y0 + Math.sin(u * Math.PI) * 30 + Math.sin(t * 3 + i) * 2;
        ctx.fillStyle = ['#e4574d', '#ffd166', '#57a05a', '#4a90c4'][i % 4];
        ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 20);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  const ents = [...BUILDINGS.map((b) => ({ y: b.y, draw: () => drawBuilding(ctx, b, t) })),
    ...state.npcs.map((n) => ({
      y: n.y,
      draw: () => drawPerson(ctx, n.x, n.y, n.dir, t + n.phase, true, n.shirt, n.hat),
    })),
    { y: state.cart.y, draw: () => drawCart(ctx, state.cart, t, state.player.driving) }];
  if (!state.player.driving) {
    ents.push({
      y: state.player.y,
      draw: () => drawPerson(ctx, state.player.x, state.player.y, state.player.dir, t,
        state.player.moving, '#2e7d9e', '#e8b64c'),
    });
  }
  ents.sort((a, b) => a.y - b.y).forEach((e) => e.draw());
  // Landmark labels.
  ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    if (!inView(cam, w, h, l.x, l.y, 160)) continue;
    const labelY = l.y - (l.kind === 'lighthouse' ? 185 : l.kind === 'windmill' ? 150 : 105);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(30,45,40,.75)';
    ctx.strokeText(l.name, l.x, labelY);
    ctx.fillStyle = '#fff8e7'; ctx.fillText(l.name, l.x, labelY);
  }
  // Route line to waypoint or objective.
  const target = state.waypoint || state.objective;
  if (target) {
    ctx.strokeStyle = 'rgba(255,240,200,.95)'; ctx.lineWidth = 4;
    ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 70;
    ctx.beginPath(); ctx.moveTo(state.player.x, state.player.y);
    ctx.lineTo(target.x, target.y); ctx.stroke(); ctx.setLineDash([]);
    if (state.waypoint) {
      ctx.font = '26px Georgia'; ctx.fillText('📍', target.x, target.y - 8);
    }
  }
  if (state.objective) drawMarker(ctx, state.objective.x, state.objective.y, t);
  // Clouds with soft shadows, and birds.
  for (const c of state.clouds) {
    const x = ((c.x + t * c.speed) % (WORLD.w + 500)) - 250;
    if (!inView(cam, w, h, x, c.y, 260)) continue;
    ellipse(ctx, x + 46, c.y + 92, 130 * c.s, 34 * c.s, 'rgba(40,70,60,.16)');
    ctx.fillStyle = 'rgba(255,255,255,.52)';
    for (const [dx, dy, r] of [[-70, 8, 44], [0, -14, 60], [72, 8, 46], [10, 14, 52]]) {
      ctx.beginPath(); ctx.arc(x + dx * c.s, c.y + dy * c.s, r * c.s, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(40,55,70,.8)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (const b of state.birds) {
    const x = ((b.x + t * b.speed) % (WORLD.w + 300)) - 150;
    const y = b.y + Math.sin(t * 1.3 + b.phase) * 18;
    if (!inView(cam, w, h, x, y, 60)) continue;
    const flap = Math.sin(t * 9 + b.phase) * 7;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - flap); ctx.quadraticCurveTo(x, y + 4, x, y);
    ctx.quadraticCurveTo(x, y + 4, x + 13, y - flap); ctx.stroke();
  }
  ctx.restore();
  // Slow day tint: warm dawn -> bright noon -> amber dusk, looping gently.
  const day = (Math.sin(t / 55) + 1) / 2;
  ctx.fillStyle = `rgba(255,${Math.round(150 + day * 70)},80,${(1 - day) * 0.13})`;
  ctx.fillRect(0, 0, w, h);
}

export function drawMinimap(ctx, state, w, h, big = false) {
  const mw = big ? Math.min(w - 120, 980) : 264;
  const mh = mw * WORLD.h / WORLD.w;
  const mx = big ? (w - mw) / 2 : w - mw - 14;
  const my = big ? (h - mh) / 2 : h - mh - 14;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  ctx.save();
  ctx.fillStyle = 'rgba(38,52,64,.82)';
  ctx.beginPath(); ctx.roundRect(mx - 8, my - 8, mw + 16, mh + 16, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.clip();
  ctx.fillStyle = C.grass; ctx.fillRect(mx, my, mw, mh);
  ctx.fillStyle = C.forest; ctx.beginPath();
  ctx.ellipse(mx + 2050 * sx, my + 950 * sy, 620 * sx, 560 * sy, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.sand; ctx.beginPath(); ctx.moveTo(mx, my + mh);
  for (let y = WORLD.h; y >= 0; y -= 80) ctx.lineTo(mx + (coastX(y) + 85) * sx, my + y * sy);
  ctx.lineTo(mx, my); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.water; ctx.beginPath(); ctx.moveTo(mx, my + mh);
  for (let y = WORLD.h; y >= 0; y -= 80) ctx.lineTo(mx + coastX(y) * sx, my + y * sy);
  ctx.lineTo(mx, my); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx, my + 1560 * sy, 1900 * sx, mh);
  ctx.strokeStyle = C.water2; ctx.lineWidth = Math.max(2, 40 * sx); ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(mx + x * sx, my + y * sy)
    : ctx.moveTo(mx + x * sx, my + y * sy)));
  ctx.stroke();
  ctx.strokeStyle = C.road; ctx.lineWidth = Math.max(1.6, 30 * sx);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i ? ctx.lineTo(mx + x * sx, my + y * sy)
      : ctx.moveTo(mx + x * sx, my + y * sy)));
    ctx.stroke();
  }
  ctx.font = `${big ? 17 : 12}px Georgia`; ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    ctx.fillStyle = '#fff3da';
    ctx.beginPath(); ctx.arc(mx + l.x * sx, my + l.y * sy, big ? 6 : 4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(40,50,40,.8)'; ctx.lineWidth = 1; ctx.stroke();
    if (big) {
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,45,40,.8)';
      ctx.strokeText(l.name, mx + l.x * sx, my + l.y * sy - 12);
      ctx.fillStyle = '#fff8e7'; ctx.fillText(l.name, mx + l.x * sx, my + l.y * sy - 12);
    }
  }
  if (state.objective) {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(mx + state.objective.x * sx, my + state.objective.y * sy,
      (big ? 9 : 6) + Math.sin(state.time * 4) * 2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a00'; ctx.stroke();
  }
  if (state.waypoint) {
    ctx.fillStyle = '#ff6b9d';
    ctx.beginPath(); ctx.arc(mx + state.waypoint.x * sx, my + state.waypoint.y * sy, 5, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(mx + state.player.x * sx, my + state.player.y * sy, big ? 8 : 5.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2e7d9e'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
  if (big) {
    ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff8e7';
    ctx.fillText('Lantern Coast — press M to close', w / 2, my - 22);
  }
}
