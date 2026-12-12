// enemy-roster.js — the gloam's inhabitants: HP, original SVG-art kind and move patterns.
// Moves: {kind:'attack',dmg,hits} {kind:'block',amount} {kind:'buff',strength}
// {kind:'debuff',weak|vuln} {kind:'soggy'} adds Waterlogged, {kind:'summon'} calls help.
const E = (id, name, kind, hp, tier, moves, blurb) => ({ id, name, kind, hp, tier, moves, blurb });

export const ENEMY_ROSTER = [
  E('gloam-hag', 'Gloam Hag', 'hag', [28, 36], 'normal', [
    { kind: 'attack', dmg: 6, w: 3 }, { kind: 'debuff', weak: 2, w: 2 },
    { kind: 'attack', dmg: 3, hits: 2, w: 2 }, { kind: 'soggy', w: 1 }],
    'She drowns sailors in lullabies.'),
  E('crab-knight', 'Crab Knight', 'crab', [44, 52], 'normal', [
    { kind: 'attack', dmg: 10, w: 3 }, { kind: 'block', amount: 10, w: 2 },
    { kind: 'buff', strength: 2, w: 1 }, { kind: 'attack', dmg: 5, hits: 2, w: 2 }],
    'Sworn to a king who sank in 1741.'),
  E('bell-wraith', 'Bell Wraith', 'wraith', [32, 40], 'normal', [
    { kind: 'attack', dmg: 8, w: 3 }, { kind: 'debuff', vuln: 2, w: 2 }, { kind: 'attack', dmg: 4, hits: 3, w: 1 }],
    'It rings only for the already-dead.'),
  E('glass-eel', 'Glass Eel', 'eel', [34, 42], 'normal', [
    { kind: 'attack', dmg: 7, w: 3 }, { kind: 'attack', dmg: 3, hits: 3, w: 2 }, { kind: 'buff', strength: 1, w: 1 }],
    'You see the bite before you feel it.'),
  E('lantern-angler', 'Lantern Angler', 'angler', [40, 50], 'normal', [
    { kind: 'attack', dmg: 8, w: 3 }, { kind: 'debuff', weak: 1, vuln: 1, w: 2 }, { kind: 'block', amount: 9, w: 1 }],
    'Follow the light, it whispers.'),
  E('barnacle-golem', 'Barnacle Golem', 'golem', [56, 68], 'normal', [
    { kind: 'attack', dmg: 12, w: 2 }, { kind: 'block', amount: 14, w: 2 }, { kind: 'buff', strength: 3, w: 1 }],
    'A harbour wall that learned to walk.'),
  E('drowned-choirist', 'Drowned Choirist', 'choirist', [34, 42], 'normal', [
    { kind: 'attack', dmg: 5, hits: 2, w: 3 }, { kind: 'soggy', w: 2 }, { kind: 'debuff', vuln: 1, w: 2 }],
    'Still singing the third verse. Forever.'),
  E('rust-sexton', 'Rust Sexton', 'sexton', [40, 48], 'normal', [
    { kind: 'attack', dmg: 11, w: 3 }, { kind: 'buff', strength: 2, w: 2 }, { kind: 'block', amount: 10, w: 1 }],
    'He buries bells, not bodies.'),
  E('kelp-revenant', 'Kelp Revenant', 'kelp', [38, 46], 'normal', [
    { kind: 'attack', dmg: 9, w: 3 }, { kind: 'debuff', weak: 2, w: 2 }, { kind: 'attack', dmg: 13, w: 1 }],
    'The tide gave him back, wrong.'),
  E('pearl-leech', 'Pearl Leech', 'leech', [30, 38], 'normal', [
    { kind: 'attack', dmg: 7, w: 3 }, { kind: 'soggy', w: 2 }, { kind: 'buff', strength: 2, w: 1 }],
    'It trades pearls for warmth.'),
  // ---- elites ----
  E('admiral-of-wrecks', 'Admiral of Wrecks', 'admiral', [100, 112], 'elite', [
    { kind: 'attack', dmg: 14, w: 3 }, { kind: 'attack', dmg: 6, hits: 3, w: 2 },
    { kind: 'buff', strength: 3, w: 1 }, { kind: 'block', amount: 18, w: 1 }],
    'His fleet is the reef itself.'),
  E('mother-of-eels', 'Mother of Eels', 'mother', [88, 100], 'elite', [
    { kind: 'attack', dmg: 5, hits: 3, w: 3 }, { kind: 'summon', w: 2 },
    { kind: 'debuff', weak: 2, w: 2 }, { kind: 'attack', dmg: 16, w: 2 }],
    'Every eel in the harbour is hers.'),
  E('sunken-cantor', 'The Sunken Cantor', 'cantor', [94, 106], 'elite', [
    { kind: 'attack', dmg: 12, w: 3 }, { kind: 'soggy', w: 2 },
    { kind: 'debuff', vuln: 2, w: 2 }, { kind: 'buff', strength: 2, w: 1 }],
    'His hymn pulls the water down.'),
  // ---- the boss at the bottom of the inverted tower ----
  E('vesper', 'Vesper, the Drowned Bell', 'vesper', [205, 205], 'boss', [
    { kind: 'attack', dmg: 16, w: 3 }, { kind: 'attack', dmg: 7, hits: 3, w: 2 },
    { kind: 'summon', w: 1 }, { kind: 'debuff', weak: 2, vuln: 1, w: 2 },
    { kind: 'buff', strength: 3, w: 1 }, { kind: 'block', amount: 22, w: 1 }],
    'Ring her once, and the city breathes again.'),
];
export const ENEMIES_BY_ID = Object.fromEntries(ENEMY_ROSTER.map((e) => [e.id, e]));

/** Pick an encounter for a floor: 1–3 foes, scaled gently as the dive deepens. */
export function pickEncounter(rng, floor, nodeType) {
  if (nodeType === 'boss') return ['vesper'];
  const normals = ENEMY_ROSTER.filter((e) => e.tier === 'normal');
  if (nodeType === 'elite') {
    const elite = rng.pick(ENEMY_ROSTER.filter((e) => e.tier === 'elite'));
    return floor >= 9 && rng.chance(0.6) ? [elite.id, rng.pick(normals).id] : [elite.id];
  }
  const count = floor <= 1 ? 1 : floor <= 3 ? rng.int(1, 2) : floor <= 7 ? rng.weighted([{ w: 4, n: 2 }, { w: 1, n: 3 }]).n : rng.weighted([{ w: 3, n: 2 }, { w: 2, n: 3 }]).n;
  const ids = [];
  while (ids.length < count) { const id = rng.pick(normals).id; if (ids.filter((x) => x === id).length < 2) ids.push(id); }
  return ids;
}
