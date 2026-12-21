# 🚪 NINE DOORS DOWN — Flood-Clock Escape Room: 9 Chambers, 27 Locks, 18 Tools, 6 Cipher Dials

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun rank](https://make.fun/badge/best-escape-room-game-20261221-1600/rank/zeroxfive05/nine-doors-down-escape-room.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun reward](https://make.fun/badge/best-escape-room-game-20261221-1600/reward/zeroxfive05/nine-doors-down-escape-room.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

**The twist: the FLOOD CLOCK.** You are locked in a drowned brass vault and the
water is rising on a 12-minute clock. There is no pause in the flood — but
**every lock you open visibly rewinds the clock (+20s) and drops the
waterline**, and **every wrong answer surges the water up (−25s)**. Escaping
is not just solving nine rooms; it is buying back air, lock by lock, while
the sea pushes in.

![Cover](screenshots/1-cover.jpg)
![Mirror shaft action](screenshots/2-action.jpg)
![Vault progress](screenshots/3-progress.jpg)
![Victory](screenshots/4-victory.jpg)

## Scope, in numbers

- **9 chambers**, each a different puzzle kind, chained door to door:
  1. **The Archive** — 3-tumbler keypad from an archive plaque
  2. **The Signal Room** — 6-symbol harbour-code sequence pads
  3. **The Pump Room** — search hotspots, use inventory tools in manual order
  4. **The Cipher Vault** — 3 Caesar cipher dials (shift back 3)
  5. **The Valve Gallery** — 4 pressure valves, lowest → highest psi
  6. **The Ballast Hall** — balance exactly 27 kg on the counterweight scale
  7. **The Mirror Shaft** — rotate 3 mirrors to bend a light beam to the sensor
  8. **The Captain's Cabin** — 6-tile anagram from the captain's note
  9. **The Ninth Door** — 3 seal dials combining the archive digit, the first
     signal symbol and the cipher password from earlier chambers
- **27 locks** (3 per chamber), **18 tools** collected across the run,
  **6 cipher dials** (3 cipher + 3 seals), **4 floodgates** (+45s air each),
  **12 achievements**, **6 upgrades** (choose 1 of 3 between chambers:
  air pocket, slow flood, free hints, salvage, steady hands, deep rewind —
  all with real mechanical effects).
- Every puzzle is **fair**: the clue that solves it is printed on its own
  chamber wall, and the journal (**J**) records cleared clues. No blind
  guessing, no pixel hunting.
- **Hint system** (30s of air, or free with the upgrade), score, pause,
  restart, win/lose screens, 9-door minimap, inventory bar, WebAudio synth
  lock/surge/win sounds with mute. Deterministic seed via `?seed=`.

## How to play

Open `game/index.html` in any browser (works from `file://`, fully offline,
zero network requests), or serve the folder with any static server.

- **Mouse / touch:** click or tap tumblers, pads, valves, mirrors, tiles,
  hotspots and seal dials.
- **Keyboard:** digits set the selected keypad tumbler, arrows turn the
  selected dial, **Enter** engages a seal, **Tab** switches dial,
  **H** hint, **J** journal, **P** pause, **M** mute.
- Watch the **FLOOD CLOCK** and **WATER %** in the HUD. Locks rewind time;
  mistakes surge the water. Reach 0:00 and the vault drowns you.

## Architecture

Plain HTML/CSS/JS classic scripts (file://-safe), no dependencies, no build step, no network:

- `game/index.html` — page shell and the brass/teal/amber visual system
- `game/src/data.js` — 9 chambers, 18 tools, 12 achievements, 6 upgrades
- `game/src/engine.js` — state, Flood Clock, all 9 puzzle rules, upgrades,
  achievements, deterministic `?shot=` staging, `window.__game` QA snapshot
- `game/src/render.js` — giant door scene, rising water, HUD, puzzle panels,
  cover/upgrade/progress/victory overlays
- `game/src/audio.js` — WebAudio synth effects (no audio files)
- `main.ts` — Node 22 stdlib entrypoint: copies `game/` + `screenshots/` to
  `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.bin` with the
  vendored make.fun library (caps: text 1,572,864 B, ≤4 screenshots ≤262,144 B)

## QA evidence (real input, headless Chromium via CDP)

- **Input canary** (real mouse click, touch tap, keyboard, negative canary):
  clicking the keypad tumbler to the plaque digit opens lock 1/27 and rewinds
  the clock; a click on dead scene area changes no locks; touch tap and
  keyboard digit paths verified on the same verb. 0 console errors,
  0 non-local network requests.
- **Solution sweep:** a scripted real-click run solves all 9 chambers
  end-to-end (27/27 locks, victory), plus wrong-answer surge, timer-loss and
  restart-reset paths.
- **Screenshots:** 4 deterministic stages (`?shot=cover|action|progress|victory
  &seed=20261221`) at 1280×800, each JPEG under 240 KB, visually inspected.
- **Determinism:** `main.ts` run twice into different output dirs produces
  byte-identical `dossier.bin` (sha256 compared).

Exact numbers from the final QA run are in the entry message. MIT licensed.
