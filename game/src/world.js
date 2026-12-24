// Lantern Coast world data: one hand-placed map, 2600 x 1700 units.
export const WORLD = { w: 2600, h: 1700 };

export const LANDMARKS = [
  { id: 'harbor', name: 'Harbor Town', x: 620, y: 1080, kind: 'town' },
  { id: 'lighthouse', name: 'Lantern Lighthouse', x: 300, y: 760, kind: 'lighthouse' },
  { id: 'windmill', name: 'Windmill Hill', x: 1480, y: 500, kind: 'windmill' },
  { id: 'shrine', name: 'Mountain Shrine', x: 2200, y: 360, kind: 'shrine' },
  { id: 'camp', name: 'Forest Camp', x: 1920, y: 1080, kind: 'camp' },
  { id: 'farm', name: 'Sunfield Farm', x: 1080, y: 1360, kind: 'farm' },
];
export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

// Roads connect every landmark; the river is crossed on the bridge segment.
export const ROADS = [
  [[620, 1080], [470, 950], [330, 800]],                       // harbor -> lighthouse
  [[620, 1080], [850, 1220], [1080, 1360]],                   // harbor -> farm
  [[1080, 1360], [1500, 1300], [1920, 1080]],                 // farm -> camp
  [[620, 1080], [900, 900], [1180, 720], [1480, 500]],        // harbor -> windmill (bridge)
  [[1480, 500], [1850, 420], [2200, 360]],                    // windmill -> shrine
  [[1480, 500], [1700, 800], [1920, 1080]],                   // windmill -> camp
  [[1920, 1080], [2080, 720], [2200, 360]],                   // camp -> shrine
];
export const BRIDGE = { x: 1180, y: 720 };
export const RIVER = [[1330, -20], [1260, 300], [1180, 720], [1120, 1100], [1050, 1720]];

// Coastline: water west of a wavy line, plus a southern shore.
export function coastX(y) { return 250 + 90 * Math.sin(y / 260) + 40 * Math.sin(y / 97); }
export function isWater(x, y) {
  if (x < coastX(y) - 10) return true;
  if (y > 1560 + 50 * Math.sin(x / 340) && x < 1900) return true;
  return distToPolyline(x, y, RIVER) < 34 && Math.hypot(x - BRIDGE.x, y - BRIDGE.y) > 78;
}
export function isBeach(x, y) {
  return !isWater(x, y) && (x < coastX(y) + 85 || (y > 1470 && x < 1900));
}
export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
export function distToPolyline(x, y, line) {
  let d = 1e9;
  for (let i = 0; i + 1 < line.length; i++) d = Math.min(d, distToSegment(x, y, ...line[i], ...line[i + 1]));
  return d;
}
export function distToRoad(x, y) {
  let d = 1e9;
  for (const road of ROADS) d = Math.min(d, distToPolyline(x, y, road));
  return d;
}

// Buildings double as collision circles: houses, stalls, barn, lighthouse base.
export const BUILDINGS = [];
function addBuilding(x, y, r, kind, label = '') { BUILDINGS.push({ x, y, r, kind, label }); }
for (const [x, y] of [[520, 990], [700, 985], [760, 1100], [520, 1180], [680, 1210], [790, 980], [450, 1090]])
  addBuilding(x, y, 42, 'house');
for (const [x, y] of [[590, 1060], [660, 1050], [625, 1140]]) addBuilding(x, y, 26, 'stall');
addBuilding(300, 740, 34, 'lighthouse');
addBuilding(1480, 470, 36, 'windmill');
addBuilding(2200, 330, 34, 'shrine');
addBuilding(1040, 1310, 48, 'barn');
addBuilding(1160, 1420, 38, 'house');
for (const [x, y] of [[1860, 1030], [1980, 1130], [1900, 1160]]) addBuilding(x, y, 28, 'tent');

// Deterministic scatter so every visit (and screenshot) sees the same coast.
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const rand = rng(20261224);
function scatter(count, test) {
  const out = [];
  let guard = count * 40;
  while (out.length < count && guard-- > 0) {
    const x = 60 + rand() * (WORLD.w - 120), y = 60 + rand() * (WORLD.h - 120);
    if (test(x, y)) out.push({ x, y, s: 0.75 + rand() * 0.7, v: rand() });
  }
  return out;
}
const clearOf = (x, y, d) => !isWater(x, y) && !isBeach(x, y) && distToRoad(x, y) > d &&
  LANDMARKS.every((l) => Math.hypot(x - l.x, y - l.y) > 150);
export const TREES = scatter(340, (x, y) =>
  clearOf(x, y, 46) && (x > 1550 || y < 620 || rand() < 0.35));
export const ROCKS = scatter(90, (x, y) => clearOf(x, y, 34));
export const FLOWERS = scatter(260, (x, y) => clearOf(x, y, 22));
export const SHELLS = scatter(24, (x, y) => isBeach(x, y) && distToRoad(x, y) > 30)
  .map((s, i) => ({ ...s, id: i }));

export const QUEST_POINTS = {
  oil: { x: 625, y: 1095, label: 'Lantern oil' },
  lighthouse: { x: 345, y: 800, label: 'Lighthouse door' },
  chimes: [
    { x: 1430, y: 560, label: 'Windmill chime' },
    { x: 2140, y: 420, label: 'Shrine chime' },
    { x: 1975, y: 1035, label: 'Camp chime' },
  ],
  farm: { x: 1080, y: 1360, label: 'Farm festival' },
};
export const START = { x: 620, y: 1120 };
export const CART_START = { x: 700, y: 1145 };
