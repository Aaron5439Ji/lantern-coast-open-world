[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Aaron5439Ji/lantern-coast-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Aaron5439Ji/lantern-coast-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

# Lantern Coast — an open-world crossing

A top-down open world you cross on foot or by driving a little lantern cart.
One hand-placed 2600×1700 map: a harbor town with market stalls, a lighthouse
on the point, a windmill on the hill, a mountain shrine, a forest camp and
Sunfield Farm, joined by roads and a bridge over the river. Wander freely,
follow the dashed route line and minimap, gather shells, watch clouds drift
and the day tint slowly shift — or follow the quest chain.

Entry for the [Best Open World Game](https://make.fun/bounty/best-open-world-game-20261224-0000)
bounty on make.fun. Fully offline, no external resources; open `game/index.html`.

## Controls

- **WASD / arrow keys** — walk (or drive)
- **Shift** — sprint
- **E** — get in / out of the lantern cart (faster, roads are fastest)
- **Click** — set a waypoint; a dashed route line leads you there
- **M** — large map overlay

## Quests

1. Pick up the lantern oil at the Harbor Town market.
2. Deliver it to the Lantern Lighthouse.
3. Collect 3 wind chimes — at the windmill, the mountain shrine and the forest camp.
4. Bring them to the Sunfield Farm festival, then roam free.

Collectible shells hide along the beach, townsfolk wander the harbor, and
gentle WebAudio chimes mark every pickup.

## Build

`node main.ts` copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR`
(or `/output`) and writes `dossier.json`.
