# Harborbound Duel

A complete card duel in the browser: you, the Harborwarden, against Captain Mire.
Spend harbor surge that grows every round, play cards from four suits
(⚓ Harbor, 🔥 Ember, 🌿 Thorn, 🌀 Gale), chain a second card of a suit for a
✦ +2 combo, shield against Mire's telegraphed intent, and sink her 26 ❤ hull
before she sinks yours. Title screen, a table with both hands, readable
cost/power/suit on every card, life totals, and win + loss screens.
Keyboard and mouse: click or press 1–5 to play, Space to end turn, R to
restart, M to mute. No network, no assets — pure HTML/CSS/JS under `game/`.

Entry for the make.fun bounty [Make the best card game](https://make.fun/c/best-card-game-20261218-0000).

Run: `node serve.ts`, then open http://localhost:8080 — or serve `game/` with
any static server. Hand-in program: `MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` to `out/` and writes `out/dossier.json`.

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/finobug/tidebound-duel-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/finobug/tidebound-duel-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
