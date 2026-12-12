// card-effects.js — interprets a card's effect data against combat primitives.
// combat-engine.js supplies ctx {hitEnemy, gainBlock, healPlayer, drawCards, applyStatus,
// addPower, pushEvent}; this file owns *what a card does*, the engine owns *the rules*.
export function applyCardEffects(state, card, targetIndex, ctx) {
  const fx = card.fx;
  const targets = fx.aoe
    ? state.enemies.map((e, i) => i).filter((i) => state.enemies[i].hp > 0)
    : [targetIndex];
  if (fx.dmg) {
    let base = fx.dmg + state.player.strength;
    if (fx.comboDmg && state.cardsPlayedThisTurn > 0) base += fx.comboDmg;
    if (fx.echoDmg) base += fx.echoDmg * state.cardsPlayedThisTurn;
    for (const i of targets) {
      const enemy = state.enemies[i];
      if (!enemy || enemy.hp <= 0) continue;
      let dmg = base;
      if (fx.intentDmg && enemy.intent?.kind === 'attack') dmg += fx.intentDmg;
      for (let h = 0; h < (fx.hits || 1) && enemy.hp > 0; h++) ctx.hitEnemy(i, dmg, card);
    }
  }
  for (const i of targets) {
    const enemy = state.enemies[i];
    if (!enemy || enemy.hp <= 0) continue;
    if (fx.vuln) ctx.applyStatus(i, 'vuln', fx.vuln);
    if (fx.weak) ctx.applyStatus(i, 'weak', fx.weak);
    if (fx.rot) ctx.applyStatus(i, 'rot', fx.rot);
  }
  if (fx.block) ctx.gainBlock(fx.block);
  if (fx.strength) { state.player.strength += fx.strength; ctx.pushEvent({ type: 'status', who: 'player', label: `Tide Surge +${fx.strength}` }); }
  if (fx.heal) ctx.healPlayer(fx.heal);
  if (fx.energy) { state.energy += fx.energy; ctx.pushEvent({ type: 'energy', amount: fx.energy }); }
  if (fx.power) ctx.addPower(card, fx.power);
  if (fx.draw) ctx.drawCards(fx.draw);
}
