# Drowned Avenue

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ST221/drowned-avenue/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ST221/drowned-avenue/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

The city flooded to the third floor. The fish moved in. You fish from a rooftop garden among
half-sunk towers, a stopped clock and a subway entrance, from dawn until the streetlights glow.

![Reeling a Signal Pike at dusk by the Clock Tower](screenshots/1-fight.jpg)

## Play

Serve `game/` with any static server (or `node serve.ts`) and open it in desktop Chrome. No network, no build step.

- **Hold Space or the mouse** to charge the cast, release to throw. Power decides how far, and far means deep.
- **Read the float.** Small dips are nibbles: strike on one and the fish is gone. Strike when it plunges, rings spread and the **!** shows.
- **Reel by holding.** Tension climbs while you reel. When the fish **runs**, ease off or the line snaps; leave it slack too long and it shakes the hook.
- **M** map (Rooftop Garden, Clock Tower, Subway Mouth), **T** tackle shop, **E** end the day.

## Features

- Three spots with their own depth and fish, and a day clock from 06:00 to midnight: sky, light, reflections and the bite table all change with the hour.
- Eight original species, each painted from code with its own shape, fins and pattern, from the Gutter Perch to the rare Mayor's Sturgeon (night, deep water, glowstick grub only).
- Rods change cast reach, line strength and reel speed; lures decide who bites.
- Fights with species-specific pull, bursts and stamina; a bending rod, a line that goes taut and red.
- Catch card with weight, coins and a NEW SPECIES stamp; a creel counter; an end-of-day ledger with every catch, the day's worth and the best fish, beside the tackle shop.
- Synthesised sounds (splash, nibble plink, take bell, reel clicks, snap, landing fanfare).

## Code

`game/src/`: `main.js` (loop and screens), `fishing.js` (cast, bite, reel rules), `spots.js` (spots, clock, bite tables), `species.js`, `gear.js`, `scene.js` (sky, city, water), `tackleArt.js` (line, float, hooked fish), `fishArt.js`, `hud.js`, `ledger.js` (ledger, shop, map), `audio.js`, `input.js`, `rng.js`, `shots.js` (seeded screenshot scenes, `?shot=fight|card|ledger|bite&seed=3`).

MIT licensed.
