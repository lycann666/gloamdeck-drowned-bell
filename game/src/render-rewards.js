// render-rewards.js — every non-combat room: title, card rewards, shop, rest site,
// story events, treasure, and the victory / game-over reckoning.
import { cardHtml } from './render-combat.js';
import { creatureSvg, icon } from './art.js';
import { RELICS_BY_ID, POTIONS_BY_ID } from './relic-pool.js';

export const EVENTS = [
  { id: 'sunken-shrine', title: 'The Sunken Shrine', art: 'cantor',
    text: 'A shrine to the harbour saint, still lit by candles that burn underwater. The offering bowl holds a pearl the size of a fist.',
    choices: [
      { label: 'Take the pearl', detail: 'Gain 90 gold. Something notices.', effect: { gold: 90, damage: 6 } },
      { label: 'Pray at the shrine', detail: 'Heal 14 HP.', effect: { heal: 14 } },
      { label: 'Leave it be', detail: 'Nothing happens.', effect: {} }] },
  { id: 'drowned-library', title: 'The Drowned Library', art: 'choirist',
    text: 'Books swell like sponges, but one lectern holds a dry grimoire of tide-magic, chained open at a useful page.',
    choices: [
      { label: 'Study the grimoire', detail: 'Upgrade a random card.', effect: { upgradeRandom: true } },
      { label: 'Tear out a page', detail: 'Add a random rare card to your deck.', effect: { addRare: true } },
      { label: 'Swim on', detail: 'Nothing happens.', effect: {} }] },
  { id: 'wrecked-vault', title: 'The Wrecked Vault', art: 'golem',
    text: 'A bank vault rests on the tower stairs, door ajar, gold coins drifting out like slow snow.',
    choices: [
      { label: 'Scoop up coins', detail: 'Gain 70 gold.', effect: { gold: 70 } },
      { label: 'Force the inner safe', detail: 'Gain a relic, take 10 damage.', effect: { relic: true, damage: 10 } },
      { label: 'Leave it', detail: 'Nothing happens.', effect: {} }] },
  { id: 'eel-nursery', title: 'The Eel Nursery', art: 'mother',
    text: 'Hundreds of glass eels coil around a warm vent. Their mother watches you with something almost like respect.',
    choices: [
      { label: 'Trade a trinket', detail: 'Pay 40 gold, gain a potion and heal 8.', effect: { gold: -40, potion: true, heal: 8 } },
      { label: 'Rest by the vent', detail: 'Heal 10 HP.', effect: { heal: 10 } },
      { label: 'Back away slowly', detail: 'Nothing happens.', effect: {} }] },
  { id: 'bell-foundry', title: 'The Bell Foundry', art: 'sexton',
    text: 'The old foundry still glows. A half-cast bell could be finished — or melted into something you can carry.',
    choices: [
      { label: 'Finish the bell', detail: '+6 Max HP and heal 6.', effect: { maxHp: 6, heal: 6 } },
      { label: 'Melt it down', detail: 'Remove a random card from your deck.', effect: { removeRandom: true } },
      { label: 'Ring it once', detail: 'Upgrade a random card, take 5 damage.', effect: { upgradeRandom: true, damage: 5 } }] },
  { id: 'gloam-market', title: 'A Gloam Market Stall', art: 'hag',
    text: 'A hag sells bottled weather from a stall of driftwood. "First taste is free, bellkeeper. The rest costs."',
    choices: [
      { label: 'Drink the storm', detail: 'Add a random rare card. Add a Waterlogged curse.', effect: { addRare: true, curse: true } },
      { label: 'Buy bottled calm', detail: 'Pay 35 gold, heal 16 HP.', effect: { gold: -35, heal: 16 } },
      { label: 'Decline politely', detail: 'Nothing happens.', effect: {} }] },
];

function relicLine(id) {
  const r = RELICS_BY_ID[id];
  return `<div class="loot-line">${icon(r.icon)}<div><b>${r.name}</b><small>${r.text}</small></div></div>`;
}
function potionLine(id) {
  const p = POTIONS_BY_ID[id];
  return `<div class="loot-line"><span style="color:${p.color}">${icon('flask')}</span><div><b>${p.name}</b><small>${p.text}</small></div></div>`;
}

export function titleHtml(app) {
  return `<section class="title-screen">
    <div class="title-bell">${creatureSvg('vesper')}</div>
    <div class="title-copy">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER IN A DROWNED CITY</div>
      <h1>GLOAMDECK</h1>
      <div class="title-sub">— The Drowned Bell —</div>
      <p>You are the bellkeeper of a harbour that sank. Dive the inverted tower, fifteen
      floors of gloam and teeth, building a deck of tide-magic as you go. Ring Vesper,
      the Drowned Bell, and the city breathes again. Die, and the water keeps your cards.</p>
      <button class="big-btn" data-action="begin">Begin the Dive</button>
      <div class="title-seed">Seed <b>${app.seedLabel}</b> · add <code>?seed=anything</code> to the address for a different dive</div>
      <div class="howto">
        <div>${icon('swords')}<b>Read the intents</b><span>Badges above enemies show exactly what they will do. Plan around them.</span></div>
        <div>${icon('energy')}<b>Spend 3 Energy</b><span>Click cards to play them, or press 1–9. E ends your turn.</span></div>
        <div>${icon('deck')}<b>Build the deck</b><span>Win cards, relics and potions. Combos beat raw damage.</span></div>
        <div>${icon('bell')}<b>Choose the route</b><span>Elites pay in relics. Rest sites heal or upgrade. The boss waits below.</span></div>
      </div>
    </div>
  </section>`;
}

export function rewardHtml(app) {
  const reward = app.reward;
  return `<section class="room-screen">
    <div class="room-banner">${reward.elite ? 'ELITE SLAIN' : 'VICTORY'}</div>
    <h2>The gloam recedes… for now</h2>
    <div class="loot-row">
      <div class="loot-line">${icon('coin')}<div><b>+${reward.gold} gold</b><small>Salvaged from the wreck</small></div></div>
      ${reward.relicId ? relicLine(reward.relicId) : ''}
      ${reward.potionId ? potionLine(reward.potionId) : ''}
    </div>
    <p class="room-prompt">Choose <b>one card</b> to add to your deck — or skip to keep it lean.</p>
    <div class="choice-cards">${reward.choices.map((inst, i) =>
      cardHtml(inst, { action: 'reward-card', dataAttrs: `data-i="${i}"` })).join('')}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — take no card</button>
  </section>`;
}

export function shopHtml(app) {
  const shop = app.shop, run = app.run;
  const priceTag = (price, sold) => sold ? '<span class="price sold">SOLD</span>'
    : `<span class="price ${run.gold < price ? 'cant' : ''}">${icon('coin', 'icon mini')} ${price}</span>`;
  return `<section class="room-screen shop">
    <div class="room-banner small">THE SALVAGE MARKET</div>
    <h2>"Everything washed up, bellkeeper. Everything for sale."</h2>
    <div class="shop-cards">${shop.cards.map((item, i) => `
      <div class="shop-item">${cardHtml(item.inst, { action: item.sold ? '' : 'shop-card', dataAttrs: `data-i="${i}"` })}
      ${priceTag(item.price, item.sold)}</div>`).join('')}</div>
    <div class="shop-row">
      <button class="shop-box" data-action="shop-relic" ${shop.relic.sold ? 'disabled' : ''}>
        ${relicLine(shop.relic.id)}${priceTag(shop.relic.price, shop.relic.sold)}</button>
      <button class="shop-box" data-action="shop-potion" ${shop.potion.sold ? 'disabled' : ''}>
        ${potionLine(shop.potion.id)}${priceTag(shop.potion.price, shop.potion.sold)}</button>
      <button class="shop-box" data-action="shop-remove" ${shop.removed ? 'disabled' : ''}>
        <div class="loot-line">${icon('rot')}<div><b>Card Removal</b><small>The hag eats one card from your deck</small></div></div>
        ${priceTag(shop.removePrice, shop.removed)}</button>
    </div>
    ${app.message ? `<div class="room-message">${app.message}</div>` : ''}
    <button class="big-btn" data-action="leave-room">Leave the market</button>
  </section>`;
}

export function restHtml(app) {
  const rest = app.rest;
  return `<section class="room-screen">
    <div class="room-banner small">A DRY LANDING</div>
    <div class="room-art">${creatureSvg('keeper')}</div>
    <h2>Rest above the waterline</h2>
    ${rest.done ? `<p class="room-prompt">${rest.message}</p>
      <button class="big-btn" data-action="leave-room">Dive on</button>`
    : `<p class="room-prompt">The lantern is lit and the gloam keeps its distance. Choose one:</p>
      <div class="choice-row">
        <button class="choice-box" data-action="rest-heal">${icon('heart')}
          <b>Rest &amp; mend</b><span>Heal ${rest.healAmount} HP (30% of max)</span></button>
        <button class="choice-box" data-action="rest-upgrade">${icon('buff')}
          <b>Sharpen the deck</b><span>Upgrade one card permanently</span></button>
      </div>`}
  </section>`;
}

export function eventHtml(app) {
  const ev = app.event;
  return `<section class="room-screen">
    <div class="room-banner small">SOMETHING IN THE GLOAM</div>
    <div class="room-art">${creatureSvg(ev.def.art)}</div>
    <h2>${ev.def.title}</h2>
    <p class="event-text">${ev.outcome ?? ev.def.text}</p>
    ${ev.outcome
      ? `<button class="big-btn" data-action="leave-room">Dive on</button>`
      : `<div class="choice-row vertical">${ev.def.choices.map((choice, i) => `
          <button class="choice-box wide" data-action="event-choice" data-i="${i}">
            <b>${choice.label}</b><span>${choice.detail}</span></button>`).join('')}</div>`}
  </section>`;
}

export function treasureHtml(app) {
  const t = app.treasure;
  return `<section class="room-screen">
    <div class="room-banner">TREASURE</div>
    <h2>A captain's chest, still locked — until now</h2>
    <div class="loot-row">
      <div class="loot-line">${icon('coin')}<div><b>+${t.gold} gold</b><small>Doubloons and harbour scrip</small></div></div>
      ${t.relicId ? relicLine(t.relicId) : ''}
      ${t.potionId ? potionLine(t.potionId) : ''}
    </div>
    <button class="big-btn" data-action="leave-room">Pocket it and dive on</button>
  </section>`;
}

export function endHtml(app, won) {
  const run = app.run, s = run.stats;
  return `<section class="room-screen end ${won ? 'won' : 'lost'}">
    <div class="room-art big">${creatureSvg(won ? 'keeper' : 'vesper')}</div>
    <div class="room-banner">${won ? 'THE BELL RINGS' : 'THE WATER KEEPS YOU'}</div>
    <h2>${won ? 'Vesper tolls, and the harbour breathes again.' : `The dive ends on floor ${run.floor}.`}</h2>
    <div class="stats-grid">
      <div><b>${run.floor}/15</b><span>Floors dived</span></div>
      <div><b>${s.battlesWon}</b><span>Battles won</span></div>
      <div><b>${s.cardsPlayed}</b><span>Cards played</span></div>
      <div><b>${s.damageDealt}</b><span>Damage dealt</span></div>
      <div><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>Relics found</span></div>
      <div><b>${s.goldEarned}</b><span>Gold salvaged</span></div>
      <div><b>${run.hp}/${run.maxHp}</b><span>Health left</span></div>
    </div>
    <div class="choice-row">
      <button class="big-btn" data-action="restart-same">Dive again — same seed</button>
      <button class="ghost-btn" data-action="restart-new">New random dive</button>
    </div>
  </section>`;
}
