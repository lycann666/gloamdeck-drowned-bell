// card-pool.js — every card in GLOAMDECK: cost, type, rarity, rules text and effect data.
// Effects are plain data; card-effects.js interprets them, so balance lives here alone.
// fx keys: dmg, hits, aoe, block, draw, energy, vuln, weak, rot, strength, heal, exhaust,
// retain, comboDmg (extra damage if another card was played this turn), echoDmg (damage
// per card already played this turn), intentDmg (extra vs an enemy about to attack),
// power {kind, amount} for persistent powers.
const C = (id, name, cost, type, rarity, target, motif, text, fx, upText, upFx, upCost) =>
  ({ id, name, cost, type, rarity, target, motif, text, fx, upText, upFx, upCost });

export const CARD_POOL = [
  // ---- commons: the working tools of the dive ----
  C('tolling-strike', 'Tolling Strike', 1, 'attack', 'common', 'enemy', 'bell',
    'Deal 7 damage.', { dmg: 7 }, 'Deal 10 damage.', { dmg: 10 }),
  C('salt-guard', 'Salt Guard', 1, 'skill', 'common', 'self', 'shield',
    'Gain 6 Block.', { block: 6 }, 'Gain 9 Block.', { block: 9 }),
  C('lantern-jab', 'Lantern Jab', 0, 'attack', 'common', 'enemy', 'lantern',
    'Deal 3 damage. Draw 1 card.', { dmg: 3, draw: 1 }, 'Deal 5 damage. Draw 1 card.', { dmg: 5, draw: 1 }),
  C('brine-lash', 'Brine Lash', 1, 'attack', 'common', 'enemy', 'wave',
    'Deal 5 damage. Apply 2 Vulnerable.', { dmg: 5, vuln: 2 }, 'Deal 7 damage. Apply 3 Vulnerable.', { dmg: 7, vuln: 3 }),
  C('kelp-snare', 'Kelp Snare', 1, 'skill', 'common', 'enemy', 'kelp',
    'Apply 2 Weak. Gain 3 Block.', { weak: 2, block: 3 }, 'Apply 3 Weak. Gain 5 Block.', { weak: 3, block: 5 }),
  C('undertow', 'Undertow', 1, 'attack', 'common', 'enemy', 'wave',
    'Deal 6 damage. Combo: +6 if a card was played this turn.', { dmg: 6, comboDmg: 6 },
    'Deal 8 damage. Combo: +8 if a card was played this turn.', { dmg: 8, comboDmg: 8 }),
  C('foam-step', 'Foam Step', 0, 'skill', 'common', 'self', 'foam',
    'Gain 3 Block. Draw 1 card. Exhaust.', { block: 3, draw: 1, exhaust: true },
    'Gain 5 Block. Draw 1 card.', { block: 5, draw: 1 }),
  C('gaff-hook', 'Gaff Hook', 1, 'attack', 'common', 'enemy', 'hook',
    'Deal 7 damage.', { dmg: 7 }, 'Deal 10 damage.', { dmg: 10 }),
  C('bilge-splash', 'Bilge Splash', 1, 'attack', 'common', 'all', 'splash',
    'Deal 4 damage to ALL enemies.', { dmg: 4, aoe: true }, 'Deal 6 damage to ALL enemies.', { dmg: 6, aoe: true }),
  C('ballast', 'Ballast', 2, 'skill', 'common', 'self', 'anchor',
    'Gain 11 Block.', { block: 11 }, 'Gain 15 Block.', { block: 15 }),
  C('rusted-harpoon', 'Rusted Harpoon', 2, 'attack', 'common', 'enemy', 'harpoon',
    'Deal 12 damage.', { dmg: 12 }, 'Deal 16 damage.', { dmg: 16 }),
  C('listening-shell', 'Listening Shell', 1, 'skill', 'common', 'self', 'shell',
    'Draw 2 cards.', { draw: 2 }, 'Draw 2 cards.', { draw: 2 }, 0),
  C('mist-veil', 'Mist Veil', 0, 'skill', 'common', 'enemy', 'mist',
    'Apply 1 Weak. Draw 1 card. Exhaust.', { weak: 1, draw: 1, exhaust: true },
    'Apply 2 Weak. Draw 1 card. Exhaust.', { weak: 2, draw: 1, exhaust: true }),
  // ---- uncommons: the combos start here ----
  C('tide-spark', 'Tide Spark', 0, 'skill', 'uncommon', 'self', 'spark',
    'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true }, 'Gain 2 Energy. Exhaust.', { energy: 2, exhaust: true }),
  C('borrowed-breath', 'Borrowed Breath', 1, 'skill', 'uncommon', 'self', 'foam',
    'Heal 4 HP. Draw 1 card. Exhaust.', { heal: 4, draw: 1, exhaust: true },
    'Heal 7 HP. Draw 1 card. Exhaust.', { heal: 7, draw: 1, exhaust: true }),
  C('rot-bloom', 'Rot Bloom', 1, 'skill', 'uncommon', 'enemy', 'rot',
    'Apply 4 Brine Rot.', { rot: 4 }, 'Apply 6 Brine Rot.', { rot: 6 }),
  C('drowning-chime', 'Drowning Chime', 2, 'attack', 'uncommon', 'enemy', 'bell',
    'Deal 8 damage. Apply 3 Brine Rot.', { dmg: 8, rot: 3 }, 'Deal 11 damage. Apply 4 Brine Rot.', { dmg: 11, rot: 4 }),
  C('crescent-net', 'Crescent Net', 1, 'attack', 'uncommon', 'enemy', 'net',
    'Deal 4 damage twice.', { dmg: 4, hits: 2 }, 'Deal 6 damage twice.', { dmg: 6, hits: 2 }),
  C('bell-guard', 'Bell Guard', 2, 'skill', 'uncommon', 'self', 'bell',
    'Gain 8 Block and 1 Tide Surge (Strength).', { block: 8, strength: 1 },
    'Gain 11 Block and 1 Tide Surge (Strength).', { block: 11, strength: 1 }),
  C('surge-stance', 'Surge Stance', 1, 'power', 'uncommon', 'self', 'wave',
    'Power: gain 2 Tide Surge (Strength).', { power: { kind: 'strength', amount: 2 } },
    'Power: gain 3 Tide Surge (Strength).', { power: { kind: 'strength', amount: 3 } }),
  C('undertow-rite', 'Undertow Rite', 2, 'power', 'uncommon', 'self', 'shell',
    'Power: at the start of your turn, draw 1 extra card.', { power: { kind: 'drawStart', amount: 1 } },
    'Power: at the start of your turn, draw 1 extra card.', { power: { kind: 'drawStart', amount: 1 } }, 1),
  C('barnacle-mantle', 'Barnacle Mantle', 1, 'power', 'uncommon', 'self', 'barnacle',
    'Power: whenever you are attacked, deal 3 damage back.', { power: { kind: 'thorns', amount: 3 } },
    'Power: whenever you are attacked, deal 5 damage back.', { power: { kind: 'thorns', amount: 5 } }),
  C('echo-toll', 'Echo Toll', 1, 'attack', 'uncommon', 'enemy', 'bell',
    'Deal 3 damage, +3 for each card played this turn.', { dmg: 3, echoDmg: 3 },
    'Deal 5 damage, +3 for each card played this turn.', { dmg: 5, echoDmg: 3 }),
  C('riptide', 'Riptide', 2, 'attack', 'uncommon', 'all', 'wave',
    'Deal 7 damage and 1 Weak to ALL enemies.', { dmg: 7, weak: 1, aoe: true },
    'Deal 10 damage and 1 Weak to ALL enemies.', { dmg: 10, weak: 1, aoe: true }),
  C('anchor-drop', 'Anchor Drop', 3, 'attack', 'uncommon', 'enemy', 'anchor',
    'Deal 20 damage.', { dmg: 20 }, 'Deal 28 damage.', { dmg: 28 }),
  C('glass-eel-fang', 'Glass-Eel Fang', 1, 'attack', 'uncommon', 'enemy', 'eel',
    'Deal 5 damage. Draw 1 card.', { dmg: 5, draw: 1 }, 'Deal 8 damage. Draw 1 card.', { dmg: 8, draw: 1 }),
  C('pressure-veil', 'Pressure Veil', 1, 'skill', 'uncommon', 'self', 'mist',
    'Gain 7 Block. Retain.', { block: 7, retain: true }, 'Gain 10 Block. Retain.', { block: 10, retain: true }),
  C('siphon-reef', 'Siphon Reef', 1, 'attack', 'uncommon', 'enemy', 'rot',
    'Deal 6 damage. Heal 3 HP.', { dmg: 6, heal: 3 }, 'Deal 9 damage. Heal 4 HP.', { dmg: 9, heal: 4 }),
  // ---- rares: run-defining bells ----
  C('deep-current', 'Deep Current', 2, 'skill', 'rare', 'self', 'wave',
    'Draw 3 cards. Gain 1 Energy.', { draw: 3, energy: 1 }, 'Draw 3 cards. Gain 1 Energy.', { draw: 3, energy: 1 }, 1),
  C('leviathan-bell', 'Leviathan Bell', 3, 'attack', 'rare', 'all', 'bell',
    'Deal 14 damage and 2 Vulnerable to ALL enemies.', { dmg: 14, vuln: 2, aoe: true },
    'Deal 18 damage and 3 Vulnerable to ALL enemies.', { dmg: 18, vuln: 3, aoe: true }),
  C('ninth-wave', 'The Ninth Wave', 2, 'attack', 'rare', 'enemy', 'wave',
    'Deal 6 damage 3 times.', { dmg: 6, hits: 3 }, 'Deal 8 damage 3 times.', { dmg: 8, hits: 3 }),
  C('drowned-choir', 'Drowned Choir', 2, 'power', 'rare', 'self', 'choir',
    'Power: at the start of your turn, apply 2 Brine Rot to ALL enemies.', { power: { kind: 'rotStart', amount: 2 } },
    'Power: at the start of your turn, apply 3 Brine Rot to ALL enemies.', { power: { kind: 'rotStart', amount: 3 } }),
  C('heart-of-brass', 'Heart of Brass', 3, 'power', 'rare', 'self', 'heart',
    'Power: gain 1 extra Energy every turn.', { power: { kind: 'energyStart', amount: 1 } },
    'Power: gain 1 extra Energy every turn.', { power: { kind: 'energyStart', amount: 1 } }, 2),
  C('salt-cathedral', 'Salt Cathedral', 2, 'skill', 'rare', 'self', 'cathedral',
    'Gain 18 Block. Heal 3 HP.', { block: 18, heal: 3 }, 'Gain 24 Block. Heal 5 HP.', { block: 24, heal: 5 }),
  C('pearlshot', 'Pearlshot', 0, 'attack', 'rare', 'enemy', 'pearl',
    'Deal 8 damage. Exhaust.', { dmg: 8, exhaust: true }, 'Deal 12 damage. Exhaust.', { dmg: 12, exhaust: true }),
  C('chain-of-anchors', 'Chain of Anchors', 2, 'attack', 'rare', 'enemy', 'anchor',
    'Deal 10 damage. Apply 2 Weak and 2 Vulnerable.', { dmg: 10, weak: 2, vuln: 2 },
    'Deal 14 damage. Apply 3 Weak and 3 Vulnerable.', { dmg: 14, weak: 3, vuln: 3 }),
  C('tidecaller-verse', 'Tidecaller Verse', 1, 'skill', 'rare', 'self', 'choir',
    'Gain 2 Energy. Draw 1 card. Exhaust.', { energy: 2, draw: 1, exhaust: true },
    'Gain 2 Energy. Draw 1 card. Exhaust.', { energy: 2, draw: 1, exhaust: true }, 0),
  C('grave-bell-toll', 'Grave-Bell Toll', 2, 'attack', 'rare', 'enemy', 'bell',
    'Deal 13 damage. +13 if the enemy intends to attack.', { dmg: 13, intentDmg: 13 },
    'Deal 17 damage. +17 if the enemy intends to attack.', { dmg: 17, intentDmg: 17 }),
  // ---- status curse the gloam saddles you with ----
  C('waterlogged', 'Waterlogged', 1, 'skill', 'common', 'self', 'splash',
    'Unplayable. Soggy, heavy, useless. Exhausts at end of turn.', { unplayable: true },
    'Unplayable.', { unplayable: true }),
];

export const CARDS_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'tolling-strike', 'tolling-strike', 'tolling-strike', 'tolling-strike',
  'salt-guard', 'salt-guard', 'salt-guard', 'salt-guard',
  'brine-lash', 'undertow',
];
/** Resolve a deck instance {id, up} into displayable card data. */
export function cardData(inst) {
  const base = CARDS_BY_ID[inst.id];
  if (!inst.up) return { ...base, up: false };
  return { ...base, name: base.name + '+', cost: base.upCost ?? base.cost, text: base.upText, fx: base.upFx, up: true };
}
export function rewardChoices(rng, count = 3, elite = false) {
  const pool = CARD_POOL.filter((c) => c.id !== 'waterlogged');
  const out = [];
  while (out.length < count) {
    const roll = rng.next();
    const rarity = roll < (elite ? 0.22 : 0.07) ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const card = rng.pick(pool.filter((c) => c.rarity === rarity));
    if (!out.some((o) => o.id === card.id)) out.push({ id: card.id, up: false });
  }
  return out;
}
