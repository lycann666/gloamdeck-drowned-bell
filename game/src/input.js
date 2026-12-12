// input.js — keyboard controls: 1–9 play/select a hand card, E/Space ends the turn,
// D views the deck, M mutes, Esc cancels a selection or closes a modal.
export function bindKeyboard(app) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') { app.cancelSelection(); return; }
    if (key === 'm') { app.toggleMute(); return; }
    if (app.modal) return;
    if (key === 'd') { app.openPile('deck'); return; }
    if (app.screen !== 'combat') {
      if (key === ' ' || key === 'enter') app.primaryAction();
      return;
    }
    if (key >= '1' && key <= '9') app.clickCard(Number(key) - 1);
    else if (key === 'e' || key === ' ') { event.preventDefault(); app.endTurn(); }
  });
}
