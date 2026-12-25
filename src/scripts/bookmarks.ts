import { getBookmarks, onBookmarksChanged, toggleBookmark } from '../lib/bookmarks';

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-bookmark]');
const badge = document.querySelector<HTMLElement>('[data-saved-count]');
const known = new Set(badge?.dataset['slugs']?.split(' '));

function render(): void {
  const saved = new Set(getBookmarks());
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(saved.has(button.dataset['bookmark'] ?? '')));
  }
  if (badge) {
    // Ignore bookmarks for recipes that no longer exist.
    const count = [...saved].filter((slug) => known.has(slug)).length;
    badge.textContent = String(count);
    badge.parentElement?.setAttribute('aria-label', `Saved, ${count} ${count === 1 ? 'recipe' : 'recipes'}`);
    badge.hidden = count === 0;
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => toggleBookmark(button.dataset['bookmark'] ?? ''));
}
onBookmarksChanged(render);
render();
