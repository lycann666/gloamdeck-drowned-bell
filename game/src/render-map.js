// render-map.js — the branching dive chart: 15 floors from harbour steps to Vesper,
// with travelled routes lit, reachable rooms pulsing and a legend for every node type.
import { NODE_META, FLOORS, availableNodes } from './run-map.js';
import { icon, creatureSvg } from './art.js';

const nodeY = (floor) => 94 - ((floor - 1) / (FLOORS - 1)) * 88; // percent from top

export function mapHtml(app) {
  const run = app.run, map = run.map;
  const available = new Set(availableNodes(map, run.currentNodeId));
  const pathSet = new Set(run.path);
  let edges = '';
  for (const node of Object.values(map.nodes)) {
    for (const targetId of node.edges) {
      const target = map.nodes[targetId];
      const travelled = pathSet.has(node.id) && pathSet.has(targetId);
      const open = node.id === run.currentNodeId && available.has(targetId);
      edges += `<line x1="${node.x * 100}" y1="${nodeY(node.floor)}" x2="${target.x * 100}" y2="${nodeY(target.floor)}"
        class="edge${travelled ? ' travelled' : ''}${open ? ' open' : ''}"/>`;
    }
  }
  const nodes = Object.values(map.nodes).map((node) => {
    const meta = NODE_META[node.type];
    const state = node.id === run.currentNodeId ? 'current'
      : available.has(node.id) ? 'available'
      : node.visited ? 'visited' : 'locked';
    const tag = state === 'available' ? 'button' : 'div';
    return `<${tag} class="map-node ${node.type} ${state}" style="left:${node.x * 100}%;top:${nodeY(node.floor)}%"
      ${state === 'available' ? `data-action="node" data-id="${node.id}"` : ''}
      title="Floor ${node.floor}: ${meta.label}${state === 'available' ? ' — click to dive' : ''}">
      ${icon(meta.glyph)}<span>${node.type === 'boss' ? 'VESPER' : meta.label}</span>
    </${tag}>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([type, meta]) =>
    `<div class="legend-row"><span class="legend-dot ${type}">${icon(meta.glyph, 'icon mini')}</span>${meta.label}</div>`).join('');
  return `<section class="map-screen">
    <aside class="map-side">
      <h2>The Inverted Tower</h2>
      <p class="map-flavour">The harbour drowned, the bell sank, and the gloam moved in.
      Dive fifteen floors down the tower that points at the seabed. Choose your route —
      every room is a wager of health against power.</p>
      <div class="map-status">
        <div>${icon('heart')} <b>${run.hp}/${run.maxHp}</b> HP</div>
        <div>${icon('coin')} <b>${run.gold}</b> gold</div>
        <div>${icon('deck')} <b>${run.deck.length}</b> cards</div>
        <div>${icon('anchor')} Floor <b>${run.floor}/${FLOORS}</b></div>
      </div>
      <h3>Chart legend</h3>
      <div class="legend">${legend}</div>
      <p class="map-hint">${run.currentNodeId ? 'Glowing rooms are within reach. Click one to dive.' : 'Choose a glowing room on floor 1 to begin the dive.'}</p>
    </aside>
    <div class="map-chart">
      <div class="map-boss-art">${creatureSvg('vesper')}</div>
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
      <div class="map-depth top">THE DROWNED BELL</div>
      <div class="map-depth bottom">HARBOUR STEPS</div>
    </div>
  </section>`;
}
