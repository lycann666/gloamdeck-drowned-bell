// hud.js — the always-visible top bar: HP, gold, floor, route tracker, deck, relics, potions.
import { icon } from './art.js';
import { RELICS_BY_ID, POTIONS_BY_ID } from './relic-pool.js';
import { FLOORS } from './run-map.js';

export function routeTracker(run) {
  let dots = '';
  for (let floor = 1; floor <= FLOORS; floor++) {
    const cls = floor < run.floor ? 'done' : floor === run.floor ? 'here' : '';
    dots += floor === FLOORS
      ? `<span class="route-dot boss ${cls}" title="Floor 15: Vesper, the Drowned Bell">${icon('bell', 'icon tiny')}</span>`
      : `<span class="route-dot ${cls}" title="Floor ${floor}"></span>`;
  }
  return `<div class="route" aria-label="Route: floor ${run.floor} of ${FLOORS}">${dots}</div>`;
}

export function hudHtml(app) {
  const run = app.run;
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) => {
    const r = RELICS_BY_ID[id];
    return `<span class="relic" title="${r.name} — ${r.text}">${icon(r.icon)}</span>`;
  }).join('') || '<span class="relic empty" title="No relics yet">·</span>';
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return `<span class="potion-slot empty" title="Empty potion slot"></span>`;
    const p = POTIONS_BY_ID[id];
    const selected = app.selectedPotion === i ? ' selected' : '';
    return `<button class="potion-slot${selected}" data-action="potion" data-i="${i}"
      title="${p.name} — ${p.text}" style="--potion:${p.color}">${icon('flask')}</button>`;
  }).join('');
  return `<header class="hud">
    <div class="hud-brand">${icon('bell')}<span>GLOAMDECK</span></div>
    <div class="hud-hp" title="Health">
      ${icon('heart')}<div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div>
      <span>${run.hp}/${run.maxHp}</span></div>
    </div>
    <div class="hud-stat" title="Gold">${icon('coin')}<b>${run.gold}</b></div>
    <div class="hud-stat" title="Floor">${icon('anchor')}<b>Floor ${run.floor}/${FLOORS}</b></div>
    ${routeTracker(run)}
    <div class="hud-relics" aria-label="Relics">${relics}</div>
    <div class="hud-potions" aria-label="Potions">${potions}</div>
    <button class="hud-btn" data-action="deck" title="View your deck (D)">${icon('deck')}<b>${run.deck.length}</b></button>
    <button class="hud-btn" data-action="mute" title="Sound on/off (M)">${app.muted ? 'Muted' : 'Sound'}</button>
  </header>`;
}
