// run-map.js — generates the branching 15-floor dive chart (pure data, no DOM).
// Floor 1 is the harbour steps; floor 15 is Vesper. Every node links down to the next floor.
export const FLOORS = 15;
export const NODE_META = {
  battle:   { label: 'Battle',   glyph: 'swords' },
  elite:    { label: 'Elite',    glyph: 'skull' },
  rest:     { label: 'Rest',     glyph: 'camp' },
  shop:     { label: 'Shop',     glyph: 'coin' },
  event:    { label: 'Event',    glyph: 'question' },
  treasure: { label: 'Treasure', glyph: 'chest' },
  boss:     { label: 'The Drowned Bell', glyph: 'bell' },
};

function nodeTypeFor(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === FLOORS) return 'boss';
  if (floor === FLOORS - 1) return 'rest';
  if (floor === 8) return rng.chance(0.5) ? 'treasure' : 'shop';
  const roll = rng.next();
  if (floor >= 4 && roll < 0.14) return 'elite';
  if (roll < 0.24) return 'rest';
  if (roll < 0.34) return 'shop';
  if (roll < 0.50) return 'event';
  if (roll < 0.56) return 'treasure';
  return 'battle';
}

export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    const width = floor === FLOORS ? 1 : floor === 1 ? 3 : rng.int(2, 4);
    const row = [];
    for (let col = 0; col < width; col++) {
      row.push({
        id: `f${floor}n${col}`, floor, col,
        x: width === 1 ? 0.5 : (width === 2 ? 0.3 : width === 3 ? 0.18 : 0.12)
          + (1 - 2 * (width === 2 ? 0.3 : width === 3 ? 0.18 : 0.12)) * col / (width - 1) + rng.next() * 0.03 - 0.015,
        type: nodeTypeFor(rng, floor), edges: [], visited: false,
      });
    }
    floors.push(row);
  }
  // Link each node to the 1–2 nearest nodes on the next floor; then guarantee every
  // node below has at least one incoming edge so no room is ever unreachable.
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of floors[f]) {
      const sorted = [...floors[f + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
    }
    for (const below of floors[f + 1]) {
      if (!floors[f].some((n) => n.edges.includes(below.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.x - below.x) - Math.abs(b.x - below.x))[0];
        nearest.edges.push(below.id);
      }
    }
  }
  const nodes = Object.fromEntries(floors.flat().map((n) => [n.id, n]));
  return { floors, nodes };
}

/** Node ids the player may dive to next from `currentId` (null = run start). */
export function availableNodes(map, currentId) {
  if (!currentId) return map.floors[0].map((n) => n.id);
  return map.nodes[currentId]?.edges ?? [];
}
