# Harbour Lights Soccer

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/nayr66/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/nayr66/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete soccer game that runs in a desktop browser from static files, offline.
Under harbour floodlights the teal Cobalt Herons face the orange Ember Foxes:
seven a side, two halves, ninety minutes on the clock, and a match that ends
with a full-time panel of possession, shots, pass accuracy and tackles.

Shape the move rather than chase the ball — teammates make wide runs, the
passing lane to the best option is drawn live, two players press together when
you lose it, sprinting drains stamina, and a charged shot rises (too much
power sends it over). Posts clang, keepers dive, the crowd swells when the
ball crosses the line, and throw-ins, corners and goal kicks restart play.

## Play

Serve the game folder with any static server, or use the bundled one:

```
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

- **WASD / arrows** move the highlighted Heron, **SHIFT** sprints (stamina!)
- **SPACE** passes to the best lane, **L** slides a through ball
- **Hold K or mouse**, release to shoot — aim with the mouse, mind the power
- **E** presses / tackles, **Q** switches player, **T** toggles 2-3-1 / 3-2-1
- **P** pauses, **M** mutes, **ENTER** kicks off, **R** rematches at full time

## Structure

The game's own source lives in `game/src/`, one file per job:

- `config.js` — pitch, goals, kits, formations and every fixed number
- `pitch-art.js` — floodlit stadium, crowd, mown pitch, marked areas, both goals
- `players-art.js` — readable kits, running legs, names, numbers, stamina bars
- `ball-physics.js` — a ball that travels, rises on a shot and bounces off posts
- `team-ai.js` — formations shifting with the ball, runs, pressing, diving keeper
- `match-rules.js` — clock, halves, goals, throw-ins, corners, goal kicks, full time
- `input-controls.js` — keyboard and mouse folded into plain callbacks
- `audio-crowd.js` — whistle, boot, post and crowd swell, synthesised live
- `hud-scoreboard.js` — score, clock, momentum, stats, commentary, full-time panel
- `effects.js` — confetti, kicked-up grass and the goal banner
- `shots.js` — deterministic screenshot scenes (`?shot=cover` and friends)
- `main.js` — boot, the match loop, possession, passing, pressing, shooting

`main.ts` at the root hands the game in: it copies `game/` and `screenshots/`
to the output and writes the dossier with the vendored make.fun library.

The cover screenshot catches the move at 67:24 — Rune on the ball, the lane
to Kova drawn open, both goals and both teams in frame.

## License

MIT — see LICENSE.
