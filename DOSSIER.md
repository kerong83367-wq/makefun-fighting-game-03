# Ember Clash — DOSSIER

A two-player fighting game, built from scratch for the make.fun bounty
`best-two-player-fighting-game-20261129-1200`. Original characters, art,
names and sounds; no vendored engine, no network requests, no copied assets.

## The game

- **Fighters:** Ember (fire, orange, flame-spike hair, broad shoulders) vs
  Rime (frost, blue, hooded coat, ice trim). Distinct silhouettes and colors.
- **Stage:** a volcanic arena at dusk — gradient sky, low sun, volcano
  ridge, stone floor, two flickering braziers, drifting embers.
- **Rules:** best of 3 rounds, 60-second timer, first to 2 round wins takes
  the match. A round ends by K.O. or by higher health when time expires.
- **Moves:** jab (fast, short range, 6 dmg), round kick (slow, long range,
  12 dmg), special projectile (Ember Bolt / Frost Shard, 9 dmg, costs 30
  meter). Meter builds on landed hits. Blocking (hold away or down) stops
  all but 1 chip damage.
- **Feel:** hitstop freezes the action on every clean hit, screen shake,
  hit sparks, floating damage numbers, knockback, synthesized WebAudio
  effects (punch, kick, block, fireball, bell, K.O.).

## Controls

- Player 1 (Ember): A/D move, W jump, S block, F jab, G kick, H special.
- Player 2 (Rime): ←/→ move, ↑ jump, ↓ block, K jab, L kick, M special.
- Enter starts the match and restarts after the winner screen.

## Files

- `main.ts` — entrypoint; copies `game/` + `screenshots/` to the output
  dir and writes `dossier.json` via `buildDossier` (Node 22 stdlib only).
- `game/index.html`, `game/src/config.js`, `input.js`, `audio.js`,
  `fighters.js`, `combat.js`, `render.js`, `main.js` — one clear job each.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 4 real Chromium renders, 1280×720 JPEG.

## Verification (2026-11-29, Playwright + Chromium)

- Page loads with **zero console errors**.
- Title screen shows; Enter starts the match (phase `title` → `fight`).
- Both fighters walk: Ember x 260 → 368, Rime x 644 → 548.
- Live combat: 5 jabs drop Rime's HP 100 → 70 (5 × 6 damage).
- Special projectile fires and is visible in flight (1 live projectile).
- K.O. ends the round (phase `roundEnd`, winner banner shown).
- `MAKEFUN_OUTPUT_DIR=out node main.ts` run twice produces byte-identical
  output; `dossier.json` is schema `makefun/dossier/v1`, 454,211 bytes.
- Screenshots: 1-title.jpg (82,941 B), 2-fight.jpg (68,853 B),
  3-special.jpg (68,496 B), 4-ko.jpg (85,953 B) — all 1280×720, under the
  256 KiB cap.
