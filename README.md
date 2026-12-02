# BACKWORDS — the word that reads both ways

[![Bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yylunpdo/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yylunpdo/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game for the [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty on make.fun. It runs in a desktop browser from static files, with no install and no network.

## The twist

Every word hides a second word inside it, backwards. A word appears — **STOP** — and you type the word it becomes when read backwards: **POTS**. **LIVE** becomes **EVIL**. **DESSERTS** becomes **STRESSED**. These are semordnilaps: real words that turn into different real words when reversed. And sometimes a word reads the same both ways — **LEVEL**, **MADAM**, **RACECAR** — a mirror bonus round that pays double, where the answer is the word itself.

## How to play

- 10 rounds, 20 seconds each, 3 lives. A word appears on a card; type the word it becomes when read backwards, then press Enter.
- A fast answer scores more: 100 points, plus up to 100 for time left, plus a streak bonus (+10 per round in a row, up to +50). Mirror bonus rounds pay double.
- A wrong guess costs 10 points — try again on the same word. The clock running out costs a life.
- **H** spends 25 points to reveal the answer's first letter. **S** skips a round for 50 points. **P** pauses.
- The run ends after 10 rounds or when the lives run out. The end screen shows the score, accuracy, best streak, and a rank title — from Letter Looker up to Mirror Master.

## Controls

Type letters · Enter to answer · H hint · S skip · P pause · mouse buttons work too.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

`?seed=N` fixes the word order; `?shot=start|play|end&seed=1` stages a screenshot scene. The hand-in program is `main.ts` (Node 22, standard library only): it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

## Files

- `game/index.html` — the page, one canvas.
- `game/src/config.js` — rounds, clock, lives, scoring, palette.
- `game/src/words.js` — the semordnilap word list and rank titles.
- `game/src/random.js` — the seeded random generator.
- `game/src/world.js` — the game itself: rounds, scoring, lives, hints.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/render.js` — everything the player sees.
- `game/src/shots.js` — the three screenshot scenes.
- `game/src/main.js` — boot and the one loop.
- `main.ts` — the hand-in program. `serve.ts` — a local static server. `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit.
