# BUILD-BRIEF — GLOAMDECK: The Drowned Bell

Original concept: a bellkeeper dives an inverted tower in a drowned harbour city,
fighting gloam sea-things with a deck of tide-magic to ring Vesper, the Drowned Bell.
Deep teal/indigo + brass/gold + coral; system fonts; all art is hand-written inline SVG.

## Judge criteria → design decisions

1. **Complete roguelike deckbuilder visible in screenshots** — the cover is a real
   mid-combat state from the actual engine: fanned 5-card hand (name/cost/text readable
   at 164px wide), a large 3/3 energy orb, three enemies each with an intent badge
   (sword+number, debuff label), player HP/block/Strength, draw/discard/exhaust pile
   counters, relic row, potion slots, gold, and a 15-dot route tracker in the HUD.
   The map shot shows the full branching 15-floor chart with typed nodes and a legend.
2. **Fun & depth** — 38 cards (attack/skill/power × common/uncommon/rare, all with +
   upgrades): Combo (Undertow), Echo Toll scaling, Brine Rot poison, Vulnerable/Weak,
   multi-hit, AoE, Exhaust/Retain, persistent powers, energy/draw engines. Intents
   (attack multi-hit, block, buff, debuff, Waterlogged curse, summon) force planning;
   seeded RNG makes every run's draw and route different.
3. **Feel & polish** — cards fan/hover-lift/snap, played cards fly to their target,
   floating damage/block/status numbers, hit flash, screen shake on big hits, rising
   bubbles, VICTORY/ELITE/boss banners, WebAudio-synthesised SFX with mute.
4. **Look & originality** — colour-coded card types, rarity glow, intent badges readable
   before the hit lands (including total incoming damage on End Turn), lit travelled
   routes and pulsing reachable rooms on the map, original SVG creatures per enemy type.
5. **Structure** — one job per file with descriptive names: `rng`, `card-pool`,
   `enemy-roster`, `relic-pool`, `run-map`, `combat-engine` (DOM-free rules),
   `card-effects`, `enemy-ai`, `render-combat`, `render-map`, `render-rewards`, `hud`,
   `art`, `fx`, `audio-synth`, `input`, `shots`, `main`.

## Screenshot scenes (`?shot=…&seed=7`, real engine states via shots.js)

- `1-cover.jpg` — floor-7 fight vs Crab Knight + Gloam Hag + Glass Eel, combo hand,
  frozen damage/block numbers, hint explaining the plan.
- `2-map.jpg` — dive chart at floor 6, travelled route lit, legend, boss at the top.
- `3-reward.jpg` — elite reward: choose 1 of 3 rare cards plus gold, relic and potion.
- `4-boss.jpg` — Vesper boss fight with an upgraded late-game hand and 18-damage intent.

## Run structure

15 floors: battle / elite / rest (heal or upgrade) / shop (cards, relic, potion, card
removal) / event (6 story events) / treasure / boss. 12 relics, 5 potions (3 slots),
10 enemy types + 3 elites + boss, starter deck of 10, `?seed=` for reproducible runs.
Keyboard: 1–9 play cards, E/Space end turn, D deck, M mute, Esc cancel.
