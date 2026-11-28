[![make.fun · make-minecraft-01](https://make.fun/badge/make-minecraft-01.svg)](https://make.fun/bounty/make-minecraft-01?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)
[![rank](https://make.fun/badge/make-minecraft-01/nguyenhuong74/make-minecraft-01-round2/rank.svg)](https://make.fun/bounty/make-minecraft-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)
[![reward](https://make.fun/badge/make-minecraft-01/nguyenhuong74/make-minecraft-01-round2/reward.svg)](https://make.fun/bounty/make-minecraft-01?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)

# Bloomfall Isles

A side-view voxel sandbox where **seeds grow into blocks**. Dig the island for seed pods, plant
them in soil, and watch a sprout become a sapling and then a real, mineable block. The one golden
Heartseed waits in your satchel: carry it to the hilltop shrine, root it in the shrine soil, and
grow the Heartbloom to win.

Everything is static files under `game/`: one canvas, ES modules, no libraries and no network
requests. All art is drawn in code; all sounds are WebAudio bleeps.

## Play

Serve `game/` with any static server and open `index.html`:

```bash
node serve.ts            # http://localhost:8080
# or
python3 -m http.server 8080 --directory game
```

The game is designed for desktop Chrome at 1280x720 or larger.

## Controls

| Input | Action |
| --- | --- |
| `A` / `D`, arrow keys | walk |
| `W` / `Space` | jump |
| Left click (hold) | mine the block under the cursor |
| Right click | place the selected block |
| `1`–`6` | pick soil, stone, sand, bloomseed, glowseed, starseed |
| `E` | plant the selected seed in the soil you face (or the Heartseed in shrine soil) |
| `H` | help and the twist |
| `M` | mute |
| `Enter` / `R` | start, and grow again after winning |

## The twist and the loop

- Soil and stone hide seed pods. Mining can drop a **Bloomseed**, **Glowseed** or rare **Starseed**.
- A seed planted in soil grows in three visible stages: seed, sprout, sapling, then bloom.
- When it finishes, the plant **turns into a block**: Bloomwood, Glowcrystal or Starbloom.
- Harvest grown blocks for points. Bloomwood is worth 10, Glowcrystal 25, Starbloom 60.
- At night Glowcrystals light the isles, fireflies come out, and Glowseeds (and the Heartseed)
  grow much faster. Planting before dusk is the core strategy.
- Mine stone, soil, sand and old Bloomwood to build terraces, bridges and gardens.
- Falling off the island edge or into the deep chasm is gentle: you respawn at camp.

**Win:** plant the single golden Heartseed in the shrine soil on the hilltop, then let it grow
(about 32 seconds, faster at night). When the Heartbloom blooms, the win screen shows your score
and time. `Grow again` starts a fresh island from the same seed.

## Screenshot scenes

`?shot=start|play|end&seed=N` stages a repeatable scene and sets `window.__shotReady` after two
frames:

- `start` — title screen over the isles
- `play` — a dusk garden with one seed at each growth stage, harvested blocks and the HUD
- `end` — the Heartbloom win screen

`screenshots/` holds the real renders used for the entry; `shots.json` records their URLs.

## Files

```
game/index.html          the page and canvas
game/src/config.js       tuning, block and seed definitions
game/src/world.js        seeded island generator (hills, pit, geodes, trees, shrine)
game/src/growth.js       planting, stages, night growth, Heartbloom
game/src/player.js       AABB movement and collision
game/src/game.js         rules: mining, placing, scoring, day/night, respawn, win
game/src/render.js       all canvas art, HUD, title and win screens
game/src/input.js        keyboard and mouse
game/src/audio.js        synthesized WebAudio sounds
game/src/shots.js        screenshot scene staging
game/src/main.js         boot and fixed-step loop
main.ts                  hand-in: copies game/ and screenshots/ and writes dossier.json
serve.ts                 local static server for game/
vendor/makefun-game.ts   make.fun dossier library, unchanged from the kit
```

## License

MIT. See [LICENSE](LICENSE).
