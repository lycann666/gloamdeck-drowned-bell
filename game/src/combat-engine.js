// combat-engine.js — DOM-free turn-based combat rules: energy, piles, block, statuses,
// intents and death. Rendering never mutates this state; every action returns events
// ({type:'damage'|'block'|'heal'|...}) that fx.js turns into floating numbers and shakes.
import { cardData } from './card-pool.js';
import { ENEMIES_BY_ID } from './enemy-roster.js';
import { chooseIntent, intentPerHit } from './enemy-ai.js';
import { applyCardEffects } from './card-effects.js';

export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES_BY_ID[id];
  const scale = def.tier === 'normal' ? 1 + (floor - 1) * 0.02 : 1 + Math.max(0, floor - 6) * 0.02;
  const maxHp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  const enemy = {
    id, name: def.name, kind: def.kind, tier: def.tier, blurb: def.blurb, moves: def.moves,
    hp: maxHp, maxHp, block: 0, strength: 0, weak: 0, vuln: 0, rot: 0,
    dmgBonus: floor >= 12 ? 1 : 0, intent: null, lastMoveKind: null,
  };
  enemy.intent = chooseIntent(rng, enemy);
  return enemy;
}

export function createCombat(run, enemyIds, rng, nodeType) {
  const has = (flag) => run.relicFlags?.has(flag);
  const state = {
    rng, nodeType, floor: run.floor, turn: 1, over: false, won: false,
    player: {
      hp: run.hp, maxHp: run.maxHp, block: has('startBlock') ? 6 : 0,
      strength: has('startStrength') ? 1 : 0, weak: 0, vuln: 0, thorns: 0, powers: [],
    },
    enemies: enemyIds.map((id) => spawnEnemy(rng, id, run.floor)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3 + (has('firstTurnEnergy') ? 1 : 0), maxEnergy: 3,
    cardsPlayedThisTurn: 0, comboDrawUsed: false, log: [],
    relicFlags: run.relicFlags ?? new Set(),
  };
  if (has('startRot')) for (const e of state.enemies) e.rot += 2;
  drawCards(state, 5 + (has('firstTurnDraw') ? 1 : 0), []);
  return state;
}

export function drawCards(state, count, events) {
  for (let n = 0; n < count; n++) {
    if (state.hand.length >= 10) return;
    if (!state.drawPile.length) {
      if (!state.discardPile.length) return;
      state.drawPile = state.rng.shuffle(state.discardPile);
      state.discardPile = [];
      events.push({ type: 'shuffle' });
    }
    state.hand.push(state.drawPile.pop());
  }
  if (count) events.push({ type: 'draw', amount: count });
}

function primitives(state, events) {
  const ctx = {
    pushEvent: (e) => events.push(e),
    drawCards: (n) => drawCards(state, n, events),
    gainBlock(amount) {
      const total = amount + (state.relicFlags.has('blockBonus') ? 2 : 0);
      state.player.block += total;
      events.push({ type: 'block', who: 'player', amount: total });
    },
    healPlayer(amount) {
      const healed = Math.min(amount, state.player.maxHp - state.player.hp);
      state.player.hp += healed;
      if (healed) events.push({ type: 'heal', who: 'player', amount: healed });
    },
    applyStatus(i, kind, amount) {
      state.enemies[i][kind] += amount;
      const label = { vuln: 'Vulnerable', weak: 'Weak', rot: 'Brine Rot' }[kind];
      events.push({ type: 'status', who: i, label: `${label} ${amount}` });
    },
    addPower(card, power) {
      state.player.powers.push({ ...power, name: card.name });
      if (power.kind === 'strength') state.player.strength += power.amount;
      if (power.kind === 'thorns') state.player.thorns += power.amount;
      events.push({ type: 'power', label: card.name });
    },
    hitEnemy(i, raw, card) {
      const enemy = state.enemies[i];
      let dmg = raw;
      if (state.player.weak > 0 && card?.type === 'attack') dmg = Math.floor(dmg * 0.75);
      if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
      dmg = Math.max(0, dmg);
      const blocked = Math.min(enemy.block, dmg);
      enemy.block -= blocked;
      const dealt = dmg - blocked;
      enemy.hp = Math.max(0, enemy.hp - dealt);
      events.push({ type: 'damage', who: i, amount: dealt, blocked, killed: enemy.hp === 0 });
      checkVictory(state, events);
    },
  };
  return ctx;
}

function checkVictory(state, events) {
  if (!state.over && state.enemies.every((e) => e.hp <= 0)) {
    state.over = true; state.won = true;
    events.push({ type: 'victory' });
  }
}
function hurtPlayer(state, raw, events, sourceIndex) {
  let dmg = raw;
  if (state.player.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(state.player.block, dmg);
  state.player.block -= blocked;
  const dealt = dmg - blocked;
  state.player.hp = Math.max(0, state.player.hp - dealt);
  events.push({ type: 'damage', who: 'player', amount: dealt, blocked, big: dealt >= 12 });
  if (state.player.thorns > 0 && sourceIndex != null && state.enemies[sourceIndex]?.hp > 0) {
    const e = state.enemies[sourceIndex];
    e.hp = Math.max(0, e.hp - state.player.thorns);
    events.push({ type: 'damage', who: sourceIndex, amount: state.player.thorns, blocked: 0, thorns: true, killed: e.hp === 0 });
    checkVictory(state, events);
  }
  if (state.player.hp <= 0 && !state.over) { state.over = true; state.won = false; events.push({ type: 'defeat' }); }
}

/** Play hand[index] at enemies[targetIndex]. Returns {ok, events, error}. */
export function playCard(state, index, targetIndex) {
  const inst = state.hand[index];
  if (!inst || state.over) return { ok: false, events: [], error: 'No card there.' };
  const card = cardData(inst);
  if (card.fx.unplayable) return { ok: false, events: [], error: `${card.name} is unplayable.` };
  if (card.cost > state.energy) return { ok: false, events: [], error: 'Not enough Energy.' };
  if (card.target === 'enemy' && !(state.enemies[targetIndex]?.hp > 0))
    return { ok: false, events: [], error: 'Choose a living enemy.' };
  const events = [{ type: 'play', card, index, target: targetIndex }];
  state.energy -= card.cost;
  state.hand.splice(index, 1);
  applyCardEffects(state, card, targetIndex, primitives(state, events));
  state.cardsPlayedThisTurn++;
  if (state.cardsPlayedThisTurn === 3 && state.relicFlags.has('comboDraw') && !state.comboDrawUsed) {
    state.comboDrawUsed = true; drawCards(state, 1, events);
  }
  if (card.type === 'power' || card.fx.exhaust) state.exhaustPile.push(inst);
  else state.discardPile.push(inst);
  state.log.push(`Played ${card.name}`);
  return { ok: true, events };
}

export function usePotion(state, potionId, targetIndex) {
  const events = [{ type: 'potion', potionId }];
  const ctx = primitives(state, events);
  if (potionId === 'ember-flask') ctx.hitEnemy(targetIndex, 12, null);
  else if (potionId === 'tide-tonic') ctx.healPlayer(12);
  else if (potionId === 'surge-draught') { state.energy += 2; drawCards(state, 1, events); }
  else if (potionId === 'iron-brine') ctx.gainBlock(12);
  else if (potionId === 'rot-phial') state.enemies.forEach((e, i) => { if (e.hp > 0) ctx.applyStatus(i, 'rot', 6); });
  return events;
}

/** End the player turn: enemies act on their intents, then a fresh turn begins. */
export function endTurn(state) {
  if (state.over) return [];
  const events = [{ type: 'enemyTurn' }];
  const kept = [];
  for (const inst of state.hand) {
    const card = cardData(inst);
    if (card.fx.unplayable) state.exhaustPile.push(inst);
    else if (card.fx.retain) kept.push(inst);
    else state.discardPile.push(inst);
  }
  state.hand = kept;
  for (let i = 0; i < state.enemies.length; i++) {
    const enemy = state.enemies[i];
    if (enemy.hp <= 0 || state.over) continue;
    if (enemy.rot > 0) { // Brine Rot bites before it acts, then fades by one.
      enemy.hp = Math.max(0, enemy.hp - enemy.rot);
      events.push({ type: 'damage', who: i, amount: enemy.rot, blocked: 0, rot: true, killed: enemy.hp === 0 });
      enemy.rot -= 1;
      checkVictory(state, events);
      if (enemy.hp <= 0 || state.over) continue;
    }
    enemy.block = 0;
    const move = enemy.intent;
    events.push({ type: 'enemyAct', who: i, move: move.kind });
    if (move.kind === 'attack') {
      for (let h = 0; h < (move.hits || 1) && !state.over; h++) hurtPlayer(state, intentPerHit(enemy), events, i);
    } else if (move.kind === 'block') {
      enemy.block += move.amount;
      events.push({ type: 'block', who: i, amount: move.amount });
    } else if (move.kind === 'buff') {
      enemy.strength += move.strength;
      events.push({ type: 'status', who: i, label: `Strength +${move.strength}` });
    } else if (move.kind === 'debuff') {
      if (move.weak) { state.player.weak += move.weak; events.push({ type: 'status', who: 'player', label: `Weak ${move.weak}` }); }
      if (move.vuln) { state.player.vuln += move.vuln; events.push({ type: 'status', who: 'player', label: `Vulnerable ${move.vuln}` }); }
    } else if (move.kind === 'soggy') {
      state.discardPile.push({ id: 'waterlogged', up: false });
      events.push({ type: 'soggy', who: i });
    } else if (move.kind === 'summon' && state.enemies.filter((e) => e.hp > 0).length < 3) {
      const minion = spawnEnemy(state.rng, 'glass-eel', state.floor);
      state.enemies.push(minion);
      events.push({ type: 'summon', who: state.enemies.length - 1 });
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.hp > 0) enemy.intent = chooseIntent(state.rng, enemy);
  }
  if (state.player.weak > 0) state.player.weak--;
  if (state.player.vuln > 0) state.player.vuln--;
  if (state.over) return events;
  // ---- new player turn ----
  state.turn++;
  state.cardsPlayedThisTurn = 0;
  state.comboDrawUsed = false;
  const powerSum = (kind) => state.player.powers.filter((p) => p.kind === kind).reduce((s, p) => s + p.amount, 0);
  state.energy = state.maxEnergy + powerSum('energyStart');
  state.player.block = state.relicFlags.has('blockPerTurn') ? 3 : 0;
  const rotAll = powerSum('rotStart');
  if (rotAll) state.enemies.forEach((e, i) => { if (e.hp > 0) primitives(state, events).applyStatus(i, 'rot', rotAll); });
  drawCards(state, 5 + powerSum('drawStart'), events);
  events.push({ type: 'playerTurn', turn: state.turn });
  return events;
}

export const livingEnemies = (state) => state.enemies.filter((e) => e.hp > 0);
export const incomingDamage = (state) =>
  state.enemies.reduce((sum, e) => sum + (e.hp > 0 && e.intent?.kind === 'attack'
    ? intentPerHit(e) * (e.intent.hits || 1) : 0), 0);
