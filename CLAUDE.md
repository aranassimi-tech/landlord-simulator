# Landlord Simulator

A mobile-first pixel-art browser game about running an apartment building. It is a plain static site in `game/`, with no build step and no server.
The full design and roadmap are in `docs/game-design.md`. Read the Roadmap section first. V1–V5 are done; V5 (ground-floor businesses) launched on 14 Dec 2026. Weather and disasters come next.

## Working with the owner
- The owner plays on a phone. Check every UI change at 390×800.
- When anything is unclear, ask with a multiple-choice question form before building.
- Keep the UI streamlined and icon-based, with tap-to-drill-down. Don't add helper or explanatory text in the UI; players learn through the tutorials (tours) instead.
- After a feature lands, update the roadmap in `docs/game-design.md`.
- After every change or fix, add an entry to `game/changes.js` (newest first): the build number it ships as (commit count on main after the push), the date, and short lines that start with Added, Fixed, Changed or Removed (no icons). Players see it, grouped by build, when they tap the version text.
- After every change or fix, commit, push the work branch and merge it to `main` (`git push origin <branch>:main`); the owner has approved this. Pushing to main publishes the live site.

## Running
- Play: `cd game && python3 -m http.server 8765`, then open http://localhost:8765.
- Saves go to localStorage keys `ll_slot1..3`, `ll_chars` and `ll_settings`. When the game runs as a claude.ai artifact, `initDb()` also mirrors them to the artifact db. Standalone, that part is skipped.

## Architecture (`game/`)
- Scripts load in this order: data, logic, events, social, rules, upgrades, households, seasons, loans, stories, achievements, progression, lots, v3x, v4, biz, bizown, bizplay, reshape, basement, art, facade, bizart, changes, ui. The list lives in `index.html`.
- Game logic sits on the global `LL` (`L`); drawing sits on `LL.art` (`A`). `ui.js` handles DOM, HUD, sheets, modals and the main loop.
- Later modules extend earlier functions by wrapping them: `const old = L.x; L.x = function (...) { ...old... }`. Wrapped chains include tick, endMonth, happyParts, makeListings, buy, moveTo, magnet, letter, acceptApplicant, moveTenant, moveOut and choicePreview. Keep this pattern and don't break the chains.
- Events:
  - Raise one with `L._ev(S, kind, title, text, labels, data)`.
  - `L.EV_EXTRA[kind](S, d)` builds the choices, using `L.storyKit` (C, next, all, nbs, has, job, P, pick, mood, pay, ts, sens).
  - Story chains are added with `L.addStories(defs)`.
  - `L.choicePreview` gives each tenant's reaction (-1, 0 or 1).
- Pop-ups (achievement, challenge, level, dream) go through `S.achPop` and are shown by `pump()`. XP orbs go through `S.xpPop`.
- Time: one day is `DAY_MS` = 10000 units, scaled by the day-length setting. The main loop pauses for modals, the coach, and open sheets (unless bgRun is on).
- Settings: `SET_DEF` and `settings()` / `setSetting()` in `ui.js`. Events whose kind is in `MINOR` go to the mailbox when "Important only" is chosen.
- Debug hooks: `window.__app` (app state; `__app.S` is the save) and `window.__dbg` (settings, SND, MUS).

## Testing (`tools/`)
- `tools/sim/*.js` are Node simulations that load the game scripts headlessly:
  - `audit.js`: invariants. It should print `errs 0` and `{}`.
  - `play.js`: 16 games. Expect no errors and no bankruptcies.
  - `evscan.js`: checks event text and labels.
  - `v4sim.js`: families, dreams, meetings and inspections.
  - `hag.js`: haggling statistics.
  - `mksave.js`: writes a realistic late-game save to `/tmp/save.json`.
  - `bizsim.js`: V5 businesses: income, health, closures and events by type and area.
  - `ownsim.js`: V5 businesses you run yourself: profit, fame, stars, staff and rush hours.
  - `rsim.js`: games with random combines and splits; checks that apartment numbers stay valid (`bad 0`).
  - `v5save.js`: writes `game/v5test.json`, a V5 play-test save (not shipped; the title-screen button for it was removed at launch).
- `tools/tests/t*.py` are Playwright browser tests.
  - Needs `pip install playwright && playwright install chromium`.
  - Run them from `tools/tests`, one at a time; each starts its own server on port 8765.
  - Before running, create `rv/`, `v3/` and `v4/` there for screenshots.
  - t44, t47 and t52 need a save at `game/_save.json`: run `node ../sim/mksave.js && cp /tmp/save.json ../../game/_save.json`. Delete it before deploying.
  - t51 and t52 cover every setting.

## Deploying
The publish workflow stamps `LL_VER` into `index.html` and writes `game/version.txt`; at startup `ui.js` compares the two and reloads once with a fresh page if a phone kept an old `index.html`.
The `game/` folder can go to Netlify Drop, Cloudflare Pages or GitHub Pages as it is. Don't ship `_save.json`.
