[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/xiashengwu1995/sunny-acres/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/xiashengwu1995/sunny-acres/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunny Acres — a gardening game

A complete, original gardening game that runs offline in a desktop browser
from its own files. Plant seeds, water them, pick ripe crops for coins, and
squash the pests that try to eat your garden.

Entry for the make.fun bounty: https://make.fun/bounty/best-gardening-game-20261201-2200

## How to play

- **Plant**: pick a seed (Carrot, Tomato or Pumpkin) and click an empty bed.
- **Water**: watered crops grow when the day ends. Rain waters for free.
- **Harvest**: ripe crops pay coins. A ripe crop left for 2 days withers.
- **Pests**: aphids arrive from day 2. Click one to squash it (+2 score);
  one left overnight eats the crop, and a ripe crop eaten costs a life.
- **Lives**: you have 3. Losing one happens only when a ripe crop withers
  or a pest eats a ripe crop.
- **Days and seasons**: each day lasts 24 seconds; a season is 10 days.
  Every new season pays a bonus. Pests get more frequent as days pass,
  and heatwaves dry the soil out.

## Controls

Mouse: click beds, tools and seed cards. Keyboard: `1/2/3` seeds,
`W` water, `H` harvest, `X` shovel, `P` pause, `M` mute, `R` restart
after game over. The watering can in hand follows the mouse.

## Files

- `game/index.html` — the page; `game/src/` holds the game in one module
  per job: `config.js` (tuning and crops), `world.js` (garden rules),
  `input.js` (mouse and keyboard), `render.js` (all drawing),
  `audio.js` (synthesized sounds), `shots.js` (screenshot scenes),
  `main.js` (boot and loop), `random.js` (seeded rolls).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 1-start (title), 2-play (mid-game), 3-harvest
  (a later day), 4-end (game over), all real renders of this code.

Serve it with any static server, e.g. `python3 -m http.server 8080
--directory game`, and open http://localhost:8080. No network requests,
no libraries, no save: the best score lasts this visit only.

Screenshots can be staged deterministically with
`?shot=start|play|harvest|end&seed=N`.
