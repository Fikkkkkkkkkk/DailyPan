import { saved } from '../lib/slug-lists';

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-bookmark]');
// One in the header, one in the phone tab bar.
const badges = document.querySelectorAll<HTMLElement>('[data-saved-count]');
const known = new Set(badges[0]?.dataset['slugs']?.split(' '));

function render(): void {
  const slugs = new Set(saved.get());
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(slugs.has(button.dataset['bookmark'] ?? '')));
  }
  // Ignore bookmarks for recipes that no longer exist.
  const count = [...slugs].filter((slug) => known.has(slug)).length;
  for (const badge of badges) {
    badge.textContent = String(count);
    badge.parentElement?.setAttribute('aria-label', `Saved, ${count} ${count === 1 ? 'recipe' : 'recipes'}`);
    badge.hidden = count === 0;
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => saved.toggle(button.dataset['bookmark'] ?? ''));
}
saved.onChange(render);
render();
