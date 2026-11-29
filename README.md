# Ember Clash

[![Competition](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/kerong83367-wq/makefun-fighting-game-03/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/kerong83367-wq/makefun-fighting-game-03/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

**Ember Clash** is a complete two-player fighting game that runs offline in a
desktop browser from static files. Two original fighters — **Ember**, the
Spark Brawler, and **Rime**, the Frost Duelist — battle on a volcanic arena
at dusk. Best of 3 rounds, 60 seconds per round, first to 2 round wins takes
the match.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Press **Enter** to fight.

| | Ember (Player 1) | Rime (Player 2) |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (or hold away) | ↓ (or hold away) |
| Jab (fast, short) | F | K |
| Round Kick (slow, long) | G | L |
| Special projectile | H — Ember Bolt | M — Frost Shard |

Specials cost 30 meter; meter builds when you land hits. Blocking stops all
but 1 chip damage. Hits freeze the action for a few frames (hitstop), shake
the screen, and burst into sparks.

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's `buildDossier`
  (Node 22, standard library only).
- `game/index.html` — the page; loads `game/src/main.js` as a module.
- `game/src/config.js` — all tunable numbers and the fighters' identities.
- `game/src/input.js` — keyboard state, per-player held / just-pressed sets.
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files.
- `game/src/fighters.js` — one fighter's state machine and movement.
- `game/src/combat.js` — hit resolution, projectiles, sparks, floating text.
- `game/src/render.js` — everything drawn: stage, fighters, HUD, screens.
- `game/src/main.js` — game loop and match state machine.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 4 real renders of the game taken in Chromium.

## Verify it yourself

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/game/`, `out/screenshots/` and `out/dossier.json`, and runs
twice with identical bytes.

## License

MIT — see [LICENSE](LICENSE).

---

Referral code: `q46y8vkq`
