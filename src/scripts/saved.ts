import { saved } from '../lib/slug-lists';

const cards = document.querySelectorAll<HTMLElement>('[data-card]');
const grid = document.querySelector<HTMLElement>('[data-saved-grid]');
const empty = document.querySelector<HTMLElement>('[data-saved-empty]');

function render(): void {
  const slugs = new Set(saved.get());
  let visible = 0;
  for (const card of cards) {
    const show = slugs.has(card.dataset['card'] ?? '');
    card.hidden = !show;
    if (show) visible++;
  }
  if (grid) grid.hidden = visible === 0;
  if (empty) empty.hidden = visible > 0;
}

saved.onChange(render);
render();
