// shots.js — ?shot=cover|map|reward|boss builds a real mid-run state through the same
// engine the game uses (seeded run, real combat), then freezes the damage numbers so
// screenshots show the game exactly as it plays.
import { createCombat } from './combat-engine.js';
import { spawnFloats } from './fx.js';

const cards = (...specs) => specs.map(([id, up]) => ({ id, up: !!up }));

function growDeck(app, extra) {
  app.run.deck.push(...cards(...extra));
}
function walkPath(app, uptoFloor) {
  const run = app.run;
  let node = run.map.floors[0][1] ?? run.map.floors[0][0];
  run.path = [];
  while (true) {
    node.visited = true;
    run.path.push(node.id);
    run.currentNodeId = node.id;
    run.floor = node.floor;
    if (node.floor >= uptoFloor) break;
    node = run.map.nodes[node.edges[0]];
  }
}
function stageCombat(app, enemyIds, setup) {
  const run = app.run;
  app.combat = createCombat(run, enemyIds, run.rng, run.floor >= 15 ? 'boss' : 'battle');
  app.screen = 'combat';
  setup(app.combat);
  run.hp = app.combat.player.hp;
  app.render();
}

export function setupShot(app, name) {
  const run = app.run;
  if (name === 'map') {
    growDeck(app, [['brine-lash'], ['rot-bloom'], ['crescent-net'], ['ballast'], ['tide-spark'], ['echo-toll']]);
    ['brass-compass', 'barnacle-charm', 'gilded-hook'].forEach((id) => app.addRelic(id));
    run.gold = 168; run.hp = 54; run.potions = ['ember-flask', 'tide-tonic'];
    walkPath(app, 6);
    app.screen = 'map';
    app.render();
    return;
  }
  if (name === 'reward') {
    growDeck(app, [['brine-lash'], ['rot-bloom'], ['crescent-net'], ['ballast'], ['surge-stance'], ['riptide']]);
    ['brass-compass', 'rot-vial'].forEach((id) => app.addRelic(id));
    app.addRelic('tide-pearl');
    run.gold = 212; run.hp = 47; run.floor = 8; run.potions = ['ember-flask', 'surge-draught'];
    app.reward = {
      gold: 64, elite: true, relicId: 'tide-pearl', potionId: 'surge-draught',
      choices: cards(['ninth-wave'], ['drowned-choir'], ['chain-of-anchors']),
    };
    app.screen = 'reward';
    app.render();
    return;
  }
  if (name === 'boss') {
    growDeck(app, [['ninth-wave', 1], ['leviathan-bell'], ['salt-cathedral'], ['surge-stance', 1],
      ['rot-bloom', 1], ['deep-current'], ['grave-bell-toll'], ['pressure-veil', 1], ['echo-toll'], ['ballast', 1]]);
    ['brass-compass', 'tide-pearl', 'bell-clapper', 'rot-vial', 'lantern-oil'].forEach((id) => app.addRelic(id));
    run.maxHp = 82; run.hp = 64; run.gold = 96;
    run.potions = ['ember-flask', 'tide-tonic', 'rot-phial'];
    walkPath(app, 15);
    app.banner = 'VESPER, THE DROWNED BELL';
    stageCombat(app, ['vesper', 'bell-wraith'], (combat) => {
      combat.hand = cards(['grave-bell-toll'], ['ninth-wave', 1], ['salt-cathedral'], ['rot-bloom', 1], ['tidecaller-verse']);
      combat.drawPile = cards(['tolling-strike'], ['salt-guard'], ['echo-toll'], ['ballast'], ['brine-lash'], ['undertow'], ['deep-current'], ['pressure-veil', 1], ['surge-stance', 1]);
      combat.discardPile = cards(['gaff-hook'], ['kelp-snare'], ['foam-step'], ['crescent-net'], ['listening-shell']);
      combat.energy = 3; combat.turn = 4;
      combat.player.hp = 64; combat.player.maxHp = 82; combat.player.block = 12; combat.player.strength = 2;
      const [vesper, wraith] = combat.enemies;
      vesper.dmgBonus = 0; wraith.dmgBonus = 0;
      vesper.hp = 152; vesper.maxHp = 205; vesper.rot = 4; vesper.vuln = 1;
      vesper.intent = { kind: 'attack', dmg: 16, hits: 1 };
      wraith.hp = 29; wraith.intent = { kind: 'attack', dmg: 10, hits: 1 };
      app.message = 'Vesper intends 16 damage — Grave-Bell Toll answers for 26. Ring her down.';
    });
    spawnFloats(document.getElementById('app'),
      [{ type: 'damage', who: 0, amount: 17 }, { type: 'block', who: 'player', amount: 12 }], true);
    return;
  }
  // cover (default): a mid-dive fight where every system is on screen at once
  growDeck(app, [['rot-bloom'], ['crescent-net'], ['ballast'], ['tide-spark'], ['echo-toll'], ['gaff-hook'], ['kelp-snare'], ['siphon-reef']]);
  ['brass-compass', 'barnacle-charm', 'rot-vial', 'gilded-hook'].forEach((id) => app.addRelic(id));
  run.gold = 143; run.hp = 58; run.potions = ['ember-flask', 'iron-brine'];
  walkPath(app, 7);
  stageCombat(app, ['crab-knight', 'gloam-hag', 'glass-eel'], (combat) => {
    combat.hand = cards(['brine-lash'], ['undertow'], ['salt-guard', 1], ['rot-bloom'], ['tolling-strike', 1]);
    combat.drawPile = cards(['gaff-hook'], ['kelp-snare'], ['ballast'], ['echo-toll'], ['tolling-strike'],
      ['salt-guard'], ['crescent-net'], ['siphon-reef'], ['tide-spark'], ['undertow'], ['salt-guard'], ['tolling-strike']);
    combat.discardPile = cards(['foam-step'], ['listening-shell'], ['tolling-strike'], ['salt-guard'], ['bilge-splash'], ['mist-veil']);
    combat.exhaustPile = cards(['tide-spark']);
    combat.energy = 3; combat.turn = 3;
    combat.player.hp = 58; combat.player.block = 9; combat.player.strength = 1;
    const [crab, hag, eel] = combat.enemies;
    crab.hp = 31; crab.maxHp = 50; crab.vuln = 2; crab.rot = 3; crab.intent = { kind: 'attack', dmg: 10, hits: 1 };
    hag.hp = 35; hag.maxHp = 40; hag.intent = { kind: 'debuff', weak: 2 };
    eel.hp = 19; eel.maxHp = 33; eel.weak = 1; eel.intent = { kind: 'attack', dmg: 6, hits: 1 };
    app.message = 'The Crab Knight is Vulnerable — Brine Lash, then Undertow combo. 14 damage incoming: Salt Guard+ covers it.';
  });
  spawnFloats(document.getElementById('app'),
    [{ type: 'damage', who: 0, amount: 14 }, { type: 'block', who: 'player', amount: 9 },
], true);
}
