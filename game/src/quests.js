// Quest chain: oil -> lighthouse -> three chimes -> farm festival -> free roam.
import { QUEST_POINTS } from './world.js';

export function createQuest() {
  return { stage: 0, chimes: [false, false, false], done: false };
}

export function objective(q) {
  if (q.stage === 0) return { ...QUEST_POINTS.oil, text: 'Pick up the lantern oil at the Harbor Town market.' };
  if (q.stage === 1) return { ...QUEST_POINTS.lighthouse, text: 'Deliver the lantern oil to the Lantern Lighthouse.' };
  if (q.stage === 2) {
    const i = q.chimes.findIndex((c) => !c);
    const got = q.chimes.filter(Boolean).length;
    return { ...QUEST_POINTS.chimes[i], text: `Collect the wind chimes (${got}/3): windmill, shrine and forest camp.` };
  }
  if (q.stage === 3) return { ...QUEST_POINTS.farm, text: 'Bring the chimes to the Sunfield Farm festival!' };
  return null;
}

const near = (p, t, r = 58) => Math.hypot(p.x - t.x, p.y - t.y) < r;

// Returns an event string when the player reaches the current objective.
export function updateQuest(q, player) {
  const obj = objective(q);
  if (!obj || !near(player, obj)) return null;
  if (q.stage === 0) { q.stage = 1; return 'You picked up the lantern oil. 🏮'; }
  if (q.stage === 1) { q.stage = 2; return 'The lighthouse glows again! Now find 3 wind chimes.'; }
  if (q.stage === 2) {
    const i = q.chimes.findIndex((c) => !c);
    q.chimes[i] = true;
    if (q.chimes.every(Boolean)) { q.stage = 3; return 'All 3 chimes collected! Head to Sunfield Farm.'; }
    return `Wind chime collected (${q.chimes.filter(Boolean).length}/3). 🎐`;
  }
  if (q.stage === 3) { q.stage = 4; q.done = true; return 'festival'; }
  return null;
}

export function questTitle(q) {
  return ['A Light for the Coast', 'A Light for the Coast', 'Three Wind Chimes',
    'The Farm Festival', 'Free Roam'][q.stage];
}
export function questText(q) {
  const obj = objective(q);
  return obj ? obj.text : 'The coast is lit and singing. Roam free, gather shells, enjoy the day.';
}
