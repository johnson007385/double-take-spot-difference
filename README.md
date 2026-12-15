# Double Take

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/johnson007385/double-take-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/johnson007385/double-take-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entered in the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

A spot-the-difference game with five hand-drawn scenes. Two pictures look
identical — they are not. Find every difference before the clock runs out.

## How to play

- Click or tap either picture where you think it differs from its twin.
  A correct guess rings the spot on **both** panels, chimes, and scores —
  chain finds quickly to build a streak multiplier.
- A wrong guess flashes a red X, costs one of your 3 lives, and burns
  5 seconds. Lose all lives or run out of time and the level ends.
- The **Hint** button (3 per level) pulses a soft circle around one
  difference you have not found yet.
- Levels: Harbor at Dawn (5 differences), The Bakery Stall (6),
  Forest Campsite (7), Rooftop Garden (8), Night Train Station (10).
  Later differences are subtler — a lamp gone dark, one bird fewer,
  a clock showing a different hour.
- Finish a level to earn up to 3 stars (time left + lives kept).
  Score carries across the campaign; your best score is remembered.
- Keyboard: arrow keys move the magnifier cursor, Enter/Space guesses,
  `H` hints, `P` or Esc pauses. Hovering a panel shows a zoom lens.
  Sound is generated with WebAudio and can be muted.

## How to run

```sh
node serve.ts          # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

No build step, no dependencies, no network: plain HTML, CSS, and ES modules.
Every scene is procedural inline SVG drawn by the game's own code, so the
two panels are rendered from one scene definition and are truly
near-identical except for the designed differences.

## Structure

- `game/index.html` — page shell: title screen, play screen, overlays.
- `game/style.css` — all styling, HUD, animations, focus states.
- `game/src/svg-painters.js` — small SVG shape helpers and shared props
  (clouds, birds, trees, lamps, crates…).
- `game/src/scenes-harbor-bakery.js` — levels 1–2 scene painters + differences.
- `game/src/scenes-forest-rooftop.js` — levels 3–4 scene painters + differences.
- `game/src/scenes-night-station.js` — level 5 scene painter + differences.
- `game/src/scene-registry.js` — the ordered level list the game plays.
- `game/src/game-state.js` — pure rules: guesses, lives, timer, streaks,
  hints, stars. No DOM, so it is unit-testable in Node.
- `game/src/hud.js` — counter, timer bar, lives, dots, score popups.
- `game/src/audio-tones.js` — WebAudio find/wrong/win tones, mutable.
- `game/src/shot-staging.js` — deterministic `?shot=` scenes for screenshots.
- `game/src/main.js` — wiring: screens, input, magnifier lens, keyboard.
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`.
- `serve.ts` — tiny static server for `game/` on port 8080.
- `shots.json` — the four screenshot scenes (`?shot=cover|title|hard|win`).
