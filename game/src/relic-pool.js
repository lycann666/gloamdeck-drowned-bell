// relic-pool.js — passive treasures and one-shot potions; flags are read by the engine.
export const RELIC_POOL = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', text: 'Draw 1 extra card on the first turn of combat.', flag: 'firstTurnDraw' },
  { id: 'coral-heart', name: 'Coral Heart', icon: 'heart', text: '+10 Max HP. Heal 10 now.', flag: 'maxHp' },
  { id: 'tide-pearl', name: 'Tide Pearl', icon: 'pearl', text: 'Gain 1 extra Energy on the first turn of combat.', flag: 'firstTurnEnergy' },
  { id: 'barnacle-charm', name: 'Barnacle Charm', icon: 'barnacle', text: 'Start each combat with 6 Block.', flag: 'startBlock' },
  { id: 'gilded-hook', name: 'Gilded Hook', icon: 'hook', text: 'Gain 25% more gold from battles.', flag: 'goldBonus' },
  { id: 'rot-vial', name: 'Vial of Rot', icon: 'rot', text: 'All enemies start combat with 2 Brine Rot.', flag: 'startRot' },
  { id: 'bell-clapper', name: 'Iron Clapper', icon: 'bell', text: 'Start each combat with 1 Tide Surge (Strength).', flag: 'startStrength' },
  { id: 'salt-purse', name: 'Salt Purse', icon: 'purse', text: 'Shop prices are 20% lower.', flag: 'shopDiscount' },
  { id: 'lantern-oil', name: 'Lantern Oil', icon: 'lantern', text: 'Heal 3 HP after each battle.', flag: 'healAfter' },
  { id: 'eelskin-boots', name: 'Eelskin Boots', icon: 'eel', text: 'Gain 3 Block at the start of every turn.', flag: 'blockPerTurn' },
  { id: 'choir-score', name: 'Choir Score', icon: 'choir', text: 'Whenever you play 3 cards in a turn, draw 1 card.', flag: 'comboDraw' },
  { id: 'anchor-locket', name: 'Anchor Locket', icon: 'anchor', text: 'Whenever you gain Block, gain 2 more.', flag: 'blockBonus' },
];
export const RELICS_BY_ID = Object.fromEntries(RELIC_POOL.map((r) => [r.id, r]));
export const POTION_POOL = [
  { id: 'ember-flask', name: 'Ember Flask', icon: 'flask', color: '#ff7a59', target: 'enemy', text: 'Deal 12 damage to an enemy.' },
  { id: 'tide-tonic', name: 'Tide Tonic', icon: 'flask', color: '#39d0c4', target: 'self', text: 'Heal 12 HP.' },
  { id: 'surge-draught', name: 'Surge Draught', icon: 'flask', color: '#ffd166', target: 'self', text: 'Gain 2 Energy and draw 1 card.' },
  { id: 'iron-brine', name: 'Iron Brine', icon: 'flask', color: '#9db8ff', target: 'self', text: 'Gain 12 Block.' },
  { id: 'rot-phial', name: 'Rot Phial', icon: 'flask', color: '#8ee06a', target: 'all', text: 'Apply 6 Brine Rot to ALL enemies.' },
];
export const POTIONS_BY_ID = Object.fromEntries(POTION_POOL.map((p) => [p.id, p]));
