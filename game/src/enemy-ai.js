// enemy-ai.js — chooses and describes enemy intents: the badge you plan your turn around.
export function chooseIntent(rng, enemy) {
  let move = rng.weighted(enemy.moves);
  // Avoid dull repeats: a second debuff/soggy/summon in a row gets one re-roll.
  if (enemy.lastMoveKind === move.kind && move.kind !== 'attack') move = rng.weighted(enemy.moves);
  enemy.lastMoveKind = move.kind;
  return { ...move };
}

/** Total incoming damage of an intent, after Strength/Weak — what the badge shows. */
export function intentDamage(enemy) {
  const m = enemy.intent;
  if (!m || m.kind !== 'attack') return 0;
  let per = m.dmg + enemy.strength + (enemy.dmgBonus || 0);
  if (enemy.weak > 0) per = Math.floor(per * 0.75);
  return Math.max(0, per) * (m.hits || 1);
}
export function intentPerHit(enemy) {
  const m = enemy.intent;
  if (!m || m.kind !== 'attack') return 0;
  let per = m.dmg + enemy.strength + (enemy.dmgBonus || 0);
  if (enemy.weak > 0) per = Math.floor(per * 0.75);
  return Math.max(0, per);
}
/** {icon, text, label} for the intent badge rendered above each enemy. */
export function describeIntent(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: 'question', text: '?', label: 'Unknown' };
  switch (m.kind) {
    case 'attack': {
      const per = intentPerHit(enemy);
      return { icon: 'sword', text: m.hits > 1 ? `${per}×${m.hits}` : `${per}`, label: 'Attacking' };
    }
    case 'block': return { icon: 'shield', text: `${m.amount}`, label: 'Guarding' };
    case 'buff': return { icon: 'buff', text: `+${m.strength}`, label: 'Growing stronger' };
    case 'debuff': return { icon: 'debuff', text: m.weak && m.vuln ? 'Weak+Vuln' : m.weak ? `Weak ${m.weak}` : `Vuln ${m.vuln}`, label: 'Cursing you' };
    case 'soggy': return { icon: 'drop', text: 'Soggy', label: 'Adding Waterlogged' };
    case 'summon': return { icon: 'summon', text: 'Call', label: 'Calling for help' };
    default: return { icon: 'question', text: '?', label: 'Unknown' };
  }
}
