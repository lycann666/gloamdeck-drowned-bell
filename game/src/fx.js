// fx.js — juice: floating damage numbers, hit flashes, screen shake, bubbles, card flight.
export function spawnFloats(root, events, frozen = false) {
  const layer = root.querySelector('#fx-layer');
  if (!layer) return;
  let delay = 0;
  for (const ev of events) {
    let text = null, cls = '';
    if (ev.type === 'damage') { text = ev.amount > 0 ? `-${ev.amount}` : 'Blocked'; cls = ev.who === 'player' ? 'hurt' : 'dmg'; if (ev.rot) cls += ' rot'; }
    else if (ev.type === 'block') { text = `+${ev.amount} Block`; cls = 'block'; }
    else if (ev.type === 'heal') { text = `+${ev.amount} HP`; cls = 'heal'; }
    else if (ev.type === 'status') { text = ev.label; cls = 'status'; }
    else if (ev.type === 'energy') { text = `+${ev.amount} Energy`; cls = 'energy'; }
    else if (ev.type === 'soggy') { text = 'Waterlogged!'; cls = 'status'; }
    else if (ev.type === 'power') { text = ev.label; cls = 'status'; }
    if (!text) continue;
    const anchorName = ev.who === 'player' || ev.who == null ? 'player' : `enemy-${ev.who}`;
    const anchor = root.querySelector(`[data-anchor="${anchorName}"]`);
    if (!anchor) continue;
    const stage = layer.getBoundingClientRect(), rect = anchor.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = `float-num ${cls}${frozen ? ' frozen' : ''}`;
    el.textContent = text;
    el.style.left = `${rect.left - stage.left + rect.width / 2 + (frozen ? 54 : (Math.random() * 70 - 18))}px`;
    el.style.top = `${rect.top - stage.top + 42}px`;
    el.style.animationDelay = `${frozen ? 0 : delay}ms`;
    layer.appendChild(el);
    if (ev.type === 'damage' && ev.amount > 0) {
      anchor.classList.remove('hit-flash'); void anchor.offsetWidth; anchor.classList.add('hit-flash');
    }
    if (ev.big) { root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); }
    delay += 110;
    if (!frozen) setTimeout(() => el.remove(), 1500 + delay);
  }
}

/** A ghost of the played card flies from the hand to its target. */
export function flyCard(root, cardHtml, fromRect, toRect) {
  if (!fromRect || !toRect) return;
  const layer = root.querySelector('#fx-layer');
  if (!layer) return;
  const stage = layer.getBoundingClientRect();
  const ghost = document.createElement('div');
  ghost.className = 'card-ghost';
  ghost.innerHTML = cardHtml;
  ghost.style.left = `${fromRect.left - stage.left}px`;
  ghost.style.top = `${fromRect.top - stage.top}px`;
  ghost.style.width = `${fromRect.width}px`;
  layer.appendChild(ghost);
  const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
  const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
    { transform: `translate(${dx}px,${dy}px) rotate(9deg) scale(.55)`, opacity: 0 },
  ], { duration: 340, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => ghost.remove();
}

export function spawnBubbles(root, count = 26) {
  const layer = root.querySelector('.bubbles');
  if (!layer || layer.childElementCount) return;
  for (let i = 0; i < count; i++) {
    const b = document.createElement('span');
    const size = 3 + Math.random() * 9;
    b.style.width = b.style.height = `${size}px`;
    b.style.left = `${Math.random() * 100}%`;
    b.style.animationDuration = `${7 + Math.random() * 9}s`;
    b.style.animationDelay = `${-Math.random() * 12}s`;
    layer.appendChild(b);
  }
}
