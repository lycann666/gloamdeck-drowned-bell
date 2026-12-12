// render-combat.js — the battle screen: fanned hand, energy orb, enemies with intent
// badges, piles and the End Turn button. Pure HTML strings; main.js binds the clicks.
import { cardData } from './card-pool.js';
import { describeIntent, intentDamage } from './enemy-ai.js';
import { incomingDamage } from './combat-engine.js';
import { creatureSvg, motifSvg, icon } from './art.js';

const TYPE_HUE = { attack: '#8a3423', skill: '#14586a', power: '#4a3670' };
export function cardKeywords(card) {
  const words = [];
  if (card.fx.exhaust) words.push('Exhaust');
  if (card.fx.retain) words.push('Retain');
  if (card.fx.comboDmg || card.fx.echoDmg) words.push('Combo');
  if (card.target === 'all') words.push('All enemies');
  return words.join(' · ');
}
/** One playable card. opts: {key, selected, unaffordable, action, dataAttrs, small} */
export function cardHtml(inst, opts = {}) {
  const card = cardData(inst);
  const cls = ['card', card.type, card.rarity, card.up ? 'upgraded' : '',
    opts.selected ? 'selected' : '', opts.unaffordable ? 'unaffordable' : '',
    card.fx.unplayable ? 'unplayable' : '', opts.small ? 'small' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" ${opts.dataAttrs ?? ''} role="button" tabindex="0"` : '';
  return `<div class="${cls}" ${attrs} title="${card.name} — ${card.text}">
    <div class="card-cost" title="Energy cost">${card.cost}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-art">${motifSvg(card.motif, TYPE_HUE[card.type])}</div>
    <div class="card-type">${card.rarity} ${card.type}${cardKeywords(card) ? ` · ${cardKeywords(card)}` : ''}</div>
    <div class="card-text">${card.text}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}

function statusChips(unit, isPlayer = false) {
  const chips = [];
  if (unit.block > 0) chips.push(`<span class="chip block">${icon('shield', 'icon mini')}${unit.block}</span>`);
  if (unit.strength) chips.push(`<span class="chip buff" title="Strength: attacks deal more damage">${icon('buff', 'icon mini')}Str ${unit.strength}</span>`);
  if (unit.vuln > 0) chips.push(`<span class="chip vuln" title="Vulnerable: takes 50% more damage">${icon('debuff', 'icon mini')}Vuln ${unit.vuln}</span>`);
  if (unit.weak > 0) chips.push(`<span class="chip weak" title="Weak: deals 25% less damage">${icon('debuff', 'icon mini')}Weak ${unit.weak}</span>`);
  if (unit.rot > 0) chips.push(`<span class="chip rot" title="Brine Rot: takes this much damage each turn">${icon('rot', 'icon mini')}Rot ${unit.rot}</span>`);
  if (isPlayer && unit.thorns) chips.push(`<span class="chip buff" title="Thorns">${icon('barnacle', 'icon mini')}Thorns ${unit.thorns}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}
function hpBar(unit) {
  const pct = Math.max(0, Math.round((unit.hp / unit.maxHp) * 100));
  return `<div class="unit-hp"><div class="unit-hp-fill" style="width:${pct}%"></div>
    <span>${icon('heart', 'icon mini')} ${unit.hp}/${unit.maxHp}</span></div>`;
}

export function combatHtml(app) {
  const state = app.combat, run = app.run;
  const targeting = app.selectedCard != null || app.selectedPotion != null;
  const enemies = state.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return `<div class="enemy dead" data-anchor="enemy-${i}"><div class="corpse">${creatureSvg(enemy.kind)}</div><div class="enemy-name">${enemy.name}</div><div class="slain">SLAIN</div></div>`;
    const intent = describeIntent(enemy);
    const danger = intentDamage(enemy);
    return `<div class="enemy ${enemy.tier}${targeting ? ' targetable' : ''}" data-action="enemy" data-i="${i}"
        data-anchor="enemy-${i}" title="${enemy.name} — ${enemy.blurb}">
      <div class="intent ${enemy.intent.kind}" title="Intent: ${intent.label}${danger ? ` for ${danger} total damage` : ''}">
        ${icon(intent.icon)}<b>${intent.text}</b><small>${intent.label}</small>
      </div>
      <div class="enemy-art">${creatureSvg(enemy.kind)}</div>
      <div class="enemy-name">${enemy.name}${enemy.tier !== 'normal' ? ` <span class="tier">${enemy.tier.toUpperCase()}</span>` : ''}</div>
      ${hpBar(enemy)}${statusChips(enemy)}
    </div>`;
  }).join('');
  const hand = state.hand.map((inst, i) => {
    const card = cardData(inst);
    const mid = (state.hand.length - 1) / 2;
    const rot = (i - mid) * 2.6, lift = Math.abs(i - mid) * 6;
    return `<div class="hand-slot" style="--rot:${rot}deg;--lift:${lift}px;z-index:${i + 1}">
      ${cardHtml(inst, { key: i + 1, action: 'card', dataAttrs: `data-i="${i}"`,
        selected: app.selectedCard === i, unaffordable: card.cost > state.energy || card.fx.unplayable })}
    </div>`;
  }).join('');
  const incoming = incomingDamage(state);
  const powers = state.player.powers.length
    ? `<div class="powers">${state.player.powers.map((p) => `<span class="chip power" title="Active power">${icon('bell', 'icon mini')}${p.name}</span>`).join('')}</div>` : '';
  const hint = app.message
    || (app.selectedCard != null ? 'Choose an enemy to strike — Esc to cancel.'
      : app.selectedPotion != null ? 'Choose a target for the potion — Esc to cancel.'
      : run.floor === 1 && state.turn === 1
        ? 'Click a card to play it. Sword badges show incoming damage — block or kill before you End Turn.'
        : '');
  return `<section class="combat ${state.nodeType}">
    <div class="stage-bg"><div class="arch a1"></div><div class="arch a2"></div><div class="arch a3"></div>
      <div class="great-bell">${creatureSvg('vesper')}</div><div class="bubbles"></div><div class="waterline"></div></div>
    ${app.banner ? `<div class="banner">${app.banner}</div>` : ''}
    <div class="stage">
      <div class="player-zone" data-anchor="player">
        <div class="player-art">${creatureSvg('keeper')}</div>
        <div class="enemy-name">The Bellkeeper</div>
        ${hpBar(state.player)}${statusChips(state.player, true)}${powers}
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-bottom">
      <div class="energy-orb" title="Energy: spend it to play cards">
        ${icon('energy', 'icon energy-icon')}<b>${state.energy}<small>/${state.maxEnergy}</small></b><span>ENERGY</span>
      </div>
      <button class="pile draw-pile" data-action="pile" data-pile="draw" title="Draw pile — click to view">
        ${icon('deck')}<b>${state.drawPile.length}</b><span>Draw</span></button>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="pile-stack">
        <button class="pile" data-action="pile" data-pile="discard" title="Discard pile — click to view">
          ${icon('deck')}<b>${state.discardPile.length}</b><span>Discard</span></button>
        <button class="pile exhaust" data-action="pile" data-pile="exhaust" title="Exhausted cards">
          ${icon('rot')}<b>${state.exhaustPile.length}</b><span>Exhaust</span></button>
      </div>
      <button class="end-turn" data-action="end-turn" title="End your turn (E)">
        <span>END TURN</span>
        <small>${incoming > 0 ? `${icon('sword', 'icon mini')} Incoming ${incoming}` : 'No incoming damage'}</small>
      </button>
    </div>
    ${hint ? `<div class="combat-hint">${hint}</div>` : ''}
    <div id="fx-layer"></div>
  </section>`;
}
