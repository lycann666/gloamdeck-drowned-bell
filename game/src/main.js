// main.js — boot and screen manager: owns the run state, routes every click/key to the
// engine, and moves between title, map, combat and the reward/shop/rest/event rooms.
import { makeRng } from './rng.js';
import { STARTER_DECK, cardData, rewardChoices, CARD_POOL } from './card-pool.js';
import { pickEncounter } from './enemy-roster.js';
import { RELIC_POOL, RELICS_BY_ID, POTION_POOL, POTIONS_BY_ID } from './relic-pool.js';
import { generateMap } from './run-map.js';
import { createCombat, playCard, endTurn, usePotion } from './combat-engine.js';
import { hudHtml } from './hud.js';
import { combatHtml, cardHtml } from './render-combat.js';
import { mapHtml } from './render-map.js';
import { titleHtml, rewardHtml, shopHtml, restHtml, eventHtml, treasureHtml, endHtml, EVENTS } from './render-rewards.js';
import { spawnFloats, flyCard, spawnBubbles } from './fx.js';
import { audio } from './audio-synth.js';
import { bindKeyboard } from './input.js';
import { setupShot } from './shots.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);

const app = {
  screen: 'title', run: null, combat: null, modal: null, message: '', banner: '',
  selectedCard: null, selectedPotion: null, muted: false, transitioning: false,
  reward: null, shop: null, rest: null, event: null, treasure: null,
  seedLabel: params.get('seed') || String(Math.floor(100000 + Math.random() * 900000)),

  createRun(seedLabel) {
    const rng = makeRng(seedLabel);
    this.seedLabel = seedLabel;
    this.run = {
      rng, seed: seedLabel, hp: 84, maxHp: 84, gold: 99, floor: 1,
      deck: STARTER_DECK.map((id) => ({ id, up: false })),
      relics: [], relicFlags: new Set(), potions: ['ember-flask'],
      map: generateMap(rng), currentNodeId: null, path: [], removals: 0, seenEvents: [],
      stats: { battlesWon: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    };
    this.combat = null; this.modal = null; this.message = ''; this.banner = '';
    this.selectedCard = this.selectedPotion = null; this.transitioning = false;
    return this.run;
  },
  addRelic(id) {
    const run = this.run;
    if (!id || run.relics.includes(id)) return false;
    run.relics.push(id);
    run.relicFlags.add(RELICS_BY_ID[id].flag);
    if (id === 'coral-heart') { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
    return true;
  },
  randomRelic() {
    const unowned = RELIC_POOL.filter((r) => !this.run.relics.includes(r.id));
    return unowned.length ? this.run.rng.pick(unowned).id : null;
  },
  gainGold(amount) {
    this.run.gold = Math.max(0, this.run.gold + amount);
    if (amount > 0) this.run.stats.goldEarned += amount;
  },
  gainPotion(id) {
    if (this.run.potions.length >= 3) return false;
    this.run.potions.push(id); return true;
  },

  // ---- room flow ----
  enterNode(id) {
    const run = this.run, node = run.map.nodes[id];
    node.visited = true;
    run.currentNodeId = id; run.floor = node.floor; run.path.push(id);
    this.message = ''; this.banner = '';
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') this.startCombat(node.type);
    else if (node.type === 'shop') { this.prepareShop(); this.screen = 'shop'; }
    else if (node.type === 'rest') { this.rest = { healAmount: Math.ceil(run.maxHp * 0.3), done: false, message: '' }; this.screen = 'rest'; }
    else if (node.type === 'event') {
      const fresh = EVENTS.filter((e) => !run.seenEvents.includes(e.id));
      const def = run.rng.pick(fresh.length ? fresh : EVENTS);
      run.seenEvents.push(def.id);
      this.event = { def, outcome: null }; this.screen = 'event';
    } else if (node.type === 'treasure') {
      const gold = run.rng.int(55, 105); this.gainGold(gold);
      const relicId = this.randomRelic();
      const potionId = !relicId && run.potions.length < 3 ? run.rng.pick(POTION_POOL).id : null;
      if (relicId) this.addRelic(relicId);
      if (potionId) this.gainPotion(potionId);
      this.treasure = { gold, relicId, potionId }; this.screen = 'treasure'; audio.sfx('coin');
    }
    this.render();
  },
  startCombat(nodeType) {
    const run = this.run;
    const enemyIds = pickEncounter(run.rng, run.floor, nodeType);
    this.combat = createCombat(run, enemyIds, run.rng, nodeType);
    this.screen = 'combat';
    this.banner = nodeType === 'boss' ? 'VESPER, THE DROWNED BELL' : nodeType === 'elite' ? 'ELITE' : '';
    if (this.banner) setTimeout(() => { this.banner = ''; if (this.screen === 'combat') this.render(); }, 1600);
  },
  prepareShop() {
    const run = this.run, rng = run.rng;
    const discount = run.relicFlags.has('shopDiscount') ? 0.8 : 1;
    const price = (base) => Math.round(base * discount);
    this.shop = {
      cards: rewardChoices(rng, 5).map((inst) => ({
        inst, sold: false,
        price: price(cardData(inst).rarity === 'rare' ? rng.int(130, 165) : cardData(inst).rarity === 'uncommon' ? rng.int(68, 92) : rng.int(42, 60)),
      })),
      relic: { id: this.randomRelic() ?? 'coral-heart', price: price(rng.int(140, 175)), sold: false },
      potion: { id: rng.pick(POTION_POOL).id, price: price(50), sold: false },
      removePrice: price(75 + run.removals * 25), removed: false,
    };
  },
  finishCombat() {
    const run = this.run, combat = this.combat;
    run.hp = combat.player.hp;
    this.banner = '';
    if (!combat.won) { this.screen = 'gameover'; audio.sfx('lose'); this.render(); return; }
    run.stats.battlesWon++;
    run.hp = Math.min(run.maxHp, run.hp + 6 + (run.relicFlags.has('healAfter') ? 3 : 0)); // second breath
    if (combat.nodeType === 'boss') { this.screen = 'victory'; audio.sfx('win'); this.render(); return; }
    const elite = combat.nodeType === 'elite';
    let gold = elite ? run.rng.int(45, 70) : run.rng.int(18, 32);
    if (run.relicFlags.has('goldBonus')) gold = Math.round(gold * 1.25);
    this.gainGold(gold);
    const relicId = elite ? this.randomRelic() : null;
    if (relicId) this.addRelic(relicId);
    let potionId = null;
    if (run.rng.chance(0.35) && run.potions.length < 3) { potionId = run.rng.pick(POTION_POOL).id; this.gainPotion(potionId); }
    this.reward = { gold, elite, relicId, potionId, choices: rewardChoices(run.rng, 3, elite) };
    this.screen = 'reward'; audio.sfx('coin');
    this.render();
  },
  scheduleCombatEnd() {
    this.transitioning = true;
    this.banner = this.combat.won ? 'VICTORY' : 'YOU DROWN';
    this.render();
    setTimeout(() => { this.transitioning = false; this.finishCombat(); }, 1150);
  },
  leaveRoom() {
    this.message = '';
    this.screen = this.run.hp <= 0 ? 'gameover' : 'map';
    this.render();
  },

  // ---- combat actions ----
  syncFromCombat(events) {
    this.run.hp = this.combat.player.hp;
    for (const ev of events) if (ev.type === 'damage' && ev.who !== 'player') this.run.stats.damageDealt += ev.amount;
  },
  clickCard(index) {
    if (this.screen !== 'combat' || this.transitioning || this.modal) return;
    const inst = this.combat.hand[index];
    if (!inst) return;
    const card = cardData(inst);
    audio.ensure();
    if (card.fx.unplayable) { this.message = `${card.name} is unplayable — it exhausts at end of turn.`; this.render(); return; }
    if (card.cost > this.combat.energy) { this.message = `Not enough Energy for ${card.name} (needs ${card.cost}).`; this.render(); return; }
    this.selectedPotion = null;
    if (card.target === 'enemy') {
      const living = this.combat.enemies.map((e, i) => i).filter((i) => this.combat.enemies[i].hp > 0);
      if (living.length === 1) this.playCardAt(index, living[0]);
      else { this.selectedCard = this.selectedCard === index ? null : index; this.message = ''; audio.sfx('select'); this.render(); }
    } else this.playCardAt(index, null);
  },
  clickEnemy(index) {
    if (this.transitioning) return;
    if (this.selectedCard != null) this.playCardAt(this.selectedCard, index);
    else if (this.selectedPotion != null) this.usePotionAt(this.selectedPotion, index);
    else {
      const enemy = this.combat.enemies[index];
      if (enemy?.hp > 0) { this.message = `${enemy.name}: ${enemy.blurb}`; this.render(); }
    }
  },
  playCardAt(index, target) {
    const inst = this.combat.hand[index];
    const cardEls = root.querySelectorAll('.hand .card');
    const fromRect = cardEls[index]?.getBoundingClientRect();
    const anchor = target != null ? root.querySelector(`[data-anchor="enemy-${target}"]`) : root.querySelector('[data-anchor="player"]');
    const toRect = anchor?.getBoundingClientRect();
    const result = playCard(this.combat, index, target);
    if (!result.ok) { this.message = result.error; this.render(); return; }
    this.selectedCard = null; this.message = '';
    this.run.stats.cardsPlayed++;
    this.syncFromCombat(result.events);
    audio.sfx('play');
    if (result.events.some((e) => e.type === 'damage' && e.who !== 'player' && e.amount > 0)) setTimeout(() => audio.sfx('hit'), 180);
    if (result.events.some((e) => e.type === 'block')) setTimeout(() => audio.sfx('block'), 180);
    this.render();
    flyCard(root, cardHtml(inst), fromRect, toRect);
    setTimeout(() => spawnFloats(root, result.events), 190);
    if (this.combat.over) setTimeout(() => this.scheduleCombatEnd(), 650);
  },
  endTurn() {
    if (this.screen !== 'combat' || this.transitioning || this.modal) return;
    this.selectedCard = this.selectedPotion = null; this.message = '';
    const events = endTurn(this.combat);
    this.syncFromCombat(events);
    audio.sfx(events.some((e) => e.type === 'damage' && e.who === 'player' && e.amount > 0) ? 'hurt' : 'turn');
    this.render();
    spawnFloats(root, events);
    if (this.combat.over) setTimeout(() => this.scheduleCombatEnd(), 800);
  },
  clickPotion(index) {
    const id = this.run.potions[index];
    if (!id || this.transitioning) return;
    const potion = POTIONS_BY_ID[id];
    if (this.screen !== 'combat') {
      if (id === 'tide-tonic') {
        this.run.potions.splice(index, 1);
        this.run.hp = Math.min(this.run.maxHp, this.run.hp + 12);
        this.message = 'Tide Tonic: healed 12 HP.'; audio.sfx('potion');
      } else this.message = `${potion.name} can only be used in combat.`;
      this.render(); return;
    }
    if (potion.target === 'enemy') {
      const living = this.combat.enemies.map((e, i) => i).filter((i) => this.combat.enemies[i].hp > 0);
      if (living.length === 1) this.usePotionAt(index, living[0]);
      else { this.selectedPotion = this.selectedPotion === index ? null : index; this.selectedCard = null; this.render(); }
    } else this.usePotionAt(index, null);
  },
  usePotionAt(index, target) {
    const id = this.run.potions[index];
    this.run.potions.splice(index, 1);
    this.selectedPotion = null;
    const events = usePotion(this.combat, id, target);
    this.syncFromCombat(events);
    audio.sfx('potion');
    this.render();
    spawnFloats(root, events);
    if (this.combat.over) setTimeout(() => this.scheduleCombatEnd(), 650);
  },

  // ---- modals, misc ----
  openPile(name) {
    if (!this.run) return;
    const piles = {
      deck: ['Your Deck', this.run.deck, null],
      draw: ['Draw Pile (shuffled)', [...(this.combat?.drawPile ?? [])].sort((a, b) => cardData(a).name.localeCompare(cardData(b).name)), null],
      discard: ['Discard Pile', this.combat?.discardPile ?? [], null],
      exhaust: ['Exhausted', this.combat?.exhaustPile ?? [], null],
    };
    const [title, cards, mode] = piles[name] ?? piles.deck;
    this.modal = { title, cards, mode };
    this.render();
  },
  cancelSelection() {
    if (this.modal) { this.modal = null; this.render(); }
    else if (this.selectedCard != null || this.selectedPotion != null) {
      this.selectedCard = this.selectedPotion = null; this.message = ''; this.render();
    }
  },
  toggleMute() { this.muted = !this.muted; audio.muted = this.muted; this.render(); },
  primaryAction() {
    if (this.screen === 'title') { this.screen = 'map'; this.render(); }
    else if (this.screen === 'victory' || this.screen === 'gameover') this.restart(true);
  },
  restart(newSeed) {
    this.createRun(newSeed ? String(Math.floor(100000 + Math.random() * 900000)) : this.seedLabel);
    this.screen = 'map';
    this.render();
  },
  applyEventChoice(index) {
    const run = this.run, choice = this.event.def.choices[index], fx = choice.effect;
    const notes = [];
    if (fx.gold) { this.gainGold(fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
    if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`healed ${fx.heal} HP`); }
    if (fx.damage) { run.hp = Math.max(0, run.hp - fx.damage); notes.push(`took ${fx.damage} damage`); }
    if (fx.maxHp) { run.maxHp += fx.maxHp; notes.push(`+${fx.maxHp} Max HP`); }
    if (fx.relic) { const id = this.randomRelic(); if (id && this.addRelic(id)) notes.push(`gained ${RELICS_BY_ID[id].name}`); }
    if (fx.potion) { const id = run.rng.pick(POTION_POOL).id; notes.push(this.gainPotion(id) ? `gained ${POTIONS_BY_ID[id].name}` : 'potion slots full'); }
    if (fx.upgradeRandom) {
      const upgradable = run.deck.filter((c) => !c.up);
      if (upgradable.length) { const c = run.rng.pick(upgradable); c.up = true; notes.push(`upgraded ${cardData(c).name}`); }
    }
    if (fx.addRare) {
      const rare = run.rng.pick(CARD_POOL.filter((c) => c.rarity === 'rare'));
      run.deck.push({ id: rare.id, up: false }); notes.push(`added ${rare.name} to your deck`);
    }
    if (fx.curse) { run.deck.push({ id: 'waterlogged', up: false }); notes.push('a Waterlogged curse joins your deck'); }
    if (fx.removeRandom && run.deck.length > 5) {
      const [removed] = run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
      notes.push(`removed ${cardData(removed).name} from your deck`);
    }
    this.event.outcome = notes.length ? `You ${notes.join(', ')}.` : 'You leave the gloam undisturbed.';
    if (fx.gold > 0 || fx.relic) audio.sfx('coin');
    this.render();
  },

  // ---- rendering ----
  modalHtml() {
    if (!this.modal) return '';
    const { title, cards, mode } = this.modal;
    const prompt = mode === 'upgrade' ? 'Choose a card to upgrade permanently.'
      : mode === 'remove' ? 'Choose a card for the hag to eat.' : `${cards.length} cards`;
    return `<div class="modal-backdrop" data-action="modal-close">
      <div class="modal" role="dialog" aria-label="${title}">
        <div class="modal-head"><h2>${title}</h2><span>${prompt}</span>
        <button class="ghost-btn" data-action="modal-close">Close (Esc)</button></div>
        <div class="modal-cards">${cards.map((inst, i) =>
          cardHtml(inst, mode ? { action: 'modal-card', dataAttrs: `data-i="${i}"` } : {})).join('')
          || '<p class="room-prompt">Empty.</p>'}</div>
      </div></div>`;
  },
  render() {
    const screens = {
      title: () => titleHtml(this), map: () => mapHtml(this), combat: () => combatHtml(this),
      reward: () => rewardHtml(this), shop: () => shopHtml(this), rest: () => restHtml(this),
      event: () => eventHtml(this), treasure: () => treasureHtml(this),
      victory: () => endHtml(this, true), gameover: () => endHtml(this, false),
    };
    root.innerHTML = (this.screen === 'title' ? '' : hudHtml(this)) + screens[this.screen]() + this.modalHtml();
    spawnBubbles(root);
  },
};

root.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action, i = Number(el.dataset.i);
  const run = app.run;
  switch (action) {
    case 'begin': audio.ensure(); audio.sfx('turn'); app.screen = 'map'; app.render(); break;
    case 'node': audio.sfx('select'); app.enterNode(el.dataset.id); break;
    case 'card': app.clickCard(i); break;
    case 'enemy': app.clickEnemy(i); break;
    case 'end-turn': app.endTurn(); break;
    case 'potion': app.clickPotion(i); break;
    case 'deck': app.openPile('deck'); break;
    case 'pile': app.openPile(el.dataset.pile); break;
    case 'mute': app.toggleMute(); break;
    case 'modal-close': if (event.target === el || el.tagName === 'BUTTON') { app.modal = null; app.render(); } break;
    case 'modal-card': {
      const inst = app.modal.cards[i];
      if (app.modal.mode === 'upgrade') {
        inst.up = true;
        app.rest.done = true;
        app.rest.message = `${cardData(inst).name} rings clearer now. The deck is sharper for it.`;
        audio.sfx('coin');
      } else if (app.modal.mode === 'remove') {
        run.deck.splice(run.deck.indexOf(inst), 1);
        run.removals++; app.shop.removed = true;
        app.gainGold(-app.shop.removePrice);
        app.message = `The hag eats ${cardData(inst).name}. It is gone for good.`;
        audio.sfx('potion');
      }
      app.modal = null; app.render(); break;
    }
    case 'reward-card':
      run.deck.push(app.reward.choices[i]); audio.sfx('coin'); app.leaveRoom(); break;
    case 'reward-skip': app.leaveRoom(); break;
    case 'leave-room': app.leaveRoom(); break;
    case 'shop-card': {
      const item = app.shop.cards[i];
      if (run.gold < item.price) { app.message = 'Not enough gold for that card.'; }
      else { app.gainGold(-item.price); item.sold = true; run.deck.push(item.inst); app.message = `${cardData(item.inst).name} joins your deck.`; audio.sfx('coin'); }
      app.render(); break;
    }
    case 'shop-relic': {
      const item = app.shop.relic;
      if (run.gold < item.price) app.message = 'Not enough gold for that relic.';
      else if (run.relics.includes(item.id)) app.message = 'You already carry that relic.';
      else { app.gainGold(-item.price); item.sold = true; app.addRelic(item.id); app.message = `${RELICS_BY_ID[item.id].name} is yours.`; audio.sfx('coin'); }
      app.render(); break;
    }
    case 'shop-potion': {
      const item = app.shop.potion;
      if (run.gold < item.price) app.message = 'Not enough gold for that potion.';
      else if (run.potions.length >= 3) app.message = 'Your potion slots are full (3).';
      else { app.gainGold(-item.price); item.sold = true; app.gainPotion(item.id); app.message = `${POTIONS_BY_ID[item.id].name} tucked into your belt.`; audio.sfx('coin'); }
      app.render(); break;
    }
    case 'shop-remove':
      if (run.gold < app.shop.removePrice) { app.message = 'Not enough gold for a removal.'; app.render(); }
      else { app.modal = { title: 'Card Removal', cards: run.deck, mode: 'remove' }; app.render(); }
      break;
    case 'rest-heal':
      run.hp = Math.min(run.maxHp, run.hp + app.rest.healAmount);
      app.rest.done = true;
      app.rest.message = `You mend nets, dry your coat, and heal ${app.rest.healAmount} HP.`;
      audio.sfx('potion'); app.render(); break;
    case 'rest-upgrade': {
      const upgradable = run.deck.filter((c) => !c.up);
      if (!upgradable.length) { app.rest.done = true; app.rest.message = 'Every card already rings true. You rest instead.'; app.render(); }
      else { app.modal = { title: 'Upgrade a Card', cards: upgradable, mode: 'upgrade' }; app.render(); }
      break;
    }
    case 'event-choice': app.applyEventChoice(i); break;
    case 'restart-same': app.restart(false); break;
    case 'restart-new': app.restart(true); break;
  }
});

app.createRun(app.seedLabel);
bindKeyboard(app);
const shot = params.get('shot');
if (shot) setupShot(app, shot);
else app.render();
