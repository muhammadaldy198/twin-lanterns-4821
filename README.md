# Twin Lanterns — Spot the Difference
[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muhammadaldy198/twin-lanterns-4821/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muhammadaldy198/twin-lanterns-4821/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

**Twin Lanterns: Night Market Twins** is an original spot-the-difference game for desktop browsers.
Each level is a dense hand-drawn-style illustration painted with canvas vector shapes and shown twice
side by side. The right-hand copy has planted differences: missing and extra props, colour and shade
changes, moved props, flipped signs and flags, changed counts, broken stripe patterns and size changes.
It is pure HTML, CSS and ES modules. There are no libraries, image files, fonts or network requests, and
all sound is synthesized with WebAudio.

![cover](screenshots/1-cover.jpg)

## How to play

- Find what changed between the two pictures. Click the spot on **either** picture.
- A correct find draws a gold ring and a check badge on **both** pictures, plays a chime and grows your streak.
- A wrong click shakes the frame, shows a red ✕ and costs **10 seconds**. It also resets the streak.
- The big **N LEFT** counter, the pips and the chips under the pictures track your progress.
- When the clock drops under 30 seconds, the timer bar turns red and pulses and the frame glows red.
- **Hint** (3 per level, costs 50 points) puts a pulsing ring around one unfound difference. It stays
  until you find that difference, and pressing it again while a hint is showing costs nothing.
- Hold **Shift** or the **right mouse button** to use the twin magnifier. It shows a zoom lens on both
  pictures at the same spot.
- Clearing a level earns 1 to 3 stars based on time left, mistakes and hints. Stars and best scores are
  saved in localStorage, and each level unlocks the next.

## Levels

| # | Scene | Differences | Feel |
|---|-------|-------------|------|
| 1 | Night Market | 5 | Bold: lantern colour, missing cat, flipped sign |
| 2 | Harbor at Dusk | 7 | Easy: gull count, lighthouse stripe, moved crab |
| 3 | Forest Camp | 8 | Medium: sleeping owl, log count, sapling |
| 4 | Bakery Window | 10 | Tricky: prices, door number, awning pattern |
| 5 | Observatory Roof | 11 | Hard: telescope angle, constellation, mug shade |
| 6 | Festival Finale | 12 | Subtle: clock hour, pennant shade, popcorn stripes |

## Controls

| Input | Action |
|-------|--------|
| Left click | Mark a difference |
| Arrows / WASD | Move the keyboard crosshair (it crosses between pictures) |
| Enter / Space | Mark at the crosshair (confirms dialogs on overlays) |
| Tab | Jump the crosshair to the other picture |
| Shift or right mouse (hold) | Twin magnifier |
| H | Hint |
| P / Esc | Pause (the pictures are covered while paused) |
| M | Mute |

## Files

- `game/index.html`, `game/style.css`: page shell, HUD markup and styles
- `game/src/main.js`: boot and game state machine
- `game/src/level-catalog.js`: level order, timers and hit tolerance
- `game/src/scene-props.js`: shared drawing kit (lanterns, birds, crates, signs, trees, people)
- `game/src/scenes-*.js`: one scene per level, each exporting `drawScene(ctx, w, h, variant)` and `DIFFERENCES`
- `game/src/render-panels.js`: panels, found markers, hint pulse, miss marks, crosshair, magnifier
- `game/src/input-marking.js`: mouse and keyboard input, hit testing
- `game/src/hud-counter.js`: counter, pips, timer bar, score, streak, score pops
- `game/src/audio-chimes.js`: synthesized sound
- `game/src/level-progress.js`: scoring, stars and saved progress
- `game/src/menu-screen.js`, `game/src/overlay-screens.js`: level map and modal cards
- `main.ts`: hand-in program (copies `game/` and `screenshots/`, writes `dossier.json`)
- `take-screenshots.mjs`, `tools/`: screenshot script, static server and smoke test

## Run locally

```sh
npx --yes http-server game   # or any static server, then open the printed URL
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
NODE_PATH=/path/to/node_modules node tools/smoke-test.mjs   # needs playwright
```

MIT licensed.
