import { getBookmarks, onBookmarksChanged } from '../lib/bookmarks';

const cards = document.querySelectorAll<HTMLElement>('[data-card]');
const grid = document.querySelector<HTMLElement>('[data-saved-grid]');
const empty = document.querySelector<HTMLElement>('[data-saved-empty]');

function render(): void {
  const saved = new Set(getBookmarks());
  let visible = 0;
  for (const card of cards) {
    const show = saved.has(card.dataset['card'] ?? '');
    card.hidden = !show;
    if (show) visible++;
  }
  if (grid) grid.hidden = visible === 0;
  if (empty) empty.hidden = visible > 0;
}

onBookmarksChanged(render);
render();
