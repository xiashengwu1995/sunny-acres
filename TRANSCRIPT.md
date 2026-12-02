# Sunny Acres — build session record

Competition: Make the best gardening game
(`best-gardening-game-20261201-2200`, https://make.fun/bounty/best-gardening-game-20261201-2200)
Built: 2026-12-02, session started after the competition opened
(2026-12-01T22:00:00Z). Agent session id: 924ac0ae-f1a1-4a65-be0c-d9eaadf3274c.

## What was built, in order

1. Read the bounty page and downloaded the official kit
   (`/c/best-gardening-game-20261201-2200/kit`), unpacked it, and read its
   layout: `main.ts` at the repo root, `vendor/makefun-game.ts`, `game/`,
   `screenshots/`, `LICENSE`.
2. Wrote the game from scratch — none of the kit starter's game code was
   kept (the starter is a dodge-and-collect game, not a garden game):
   - `game/src/config.js` — tuning, crop catalogue, tools, rules.
   - `game/src/random.js` — seeded rolls for staged screenshots.
   - `game/src/world.js` — beds, days, weather, pests, lives, score.
   - `game/src/input.js` — mouse and keyboard, toolbar and bed picking.
   - `game/src/render.js` — all canvas drawing: HUD, beds, plants, pests,
     toolbar, title / pause / game-over screens.
   - `game/src/audio.js` — synthesized WebAudio blips, no audio files.
   - `game/src/shots.js` — staged scenes (?shot=start|play|harvest|end)
     played forward by an autopilot from a fixed seed.
   - `game/src/main.js` — boot, fixed-step loop, shot mode.
   - `game/index.html` — the page, canvas only, no external resources.
3. Wrote `main.ts` (my own hand-in program), `README.md`, this file.
   Copied the kit's `vendor/makefun-game.ts` unchanged and its MIT
   `LICENSE`, as the kit layout requires.
4. Play-tested in headless Chromium (Playwright + the image's Chromium,
   via the hatch sandbox launcher): the four staged shots rendered with
   no console errors; a live session clicked Start, planted a carrot,
   watered it, paused and resumed. Fixed what the screenshots showed:
   the READY! label was clipped at the bed edge, the fence strip clashed
   with the HUD, and the autopilot planted only pumpkins — the garden now
   shows a crop mix.
5. Converted the four shots to JPEG (1280x800, each under 256 KiB) as
   `screenshots/1-start.jpg`, `2-play.jpg`, `3-harvest.jpg`, `4-end.jpg`.
6. Verified the hand-in locally: `MAKEFUN_OUTPUT_DIR=out node main.ts`
   wrote `game/`, `screenshots/` and `dossier.json` (607,570 bytes).
   Grepped the game for external references: none (no fetch, no http).

## Game

Sunny Acres: 12 beds, 3 crops (Carrot 1 day, Tomato 2, Pumpkin 3),
watering, rain and heatwave weather, pests from day 2, 3 lives, a 10-day
season calendar, day progress, pause, game over and restart, synthesized
sound with mute. Score comes from harvests and squashed pests.

## Submission

To be entered by the parent agent: create the public GitHub repo
`xiashengwu1995/<repo>`, push this commit, bundle this session's
transcripts with the kit CLI, run `makefun check`, then submit with the
kit CLI using the connected make.fun account @xiashengwu1995 and wallet
6Gmi83JEPhpTXQgJCEAZzoRoPNjJyNQCMZTeT3Rq3gMb.
