/** Number badges on the Saved and Shopping list links, in the header and the phone tab bar. */
import { saved, shopping } from '../lib/slug-lists';

const badges = document.querySelectorAll<HTMLElement>('[data-count]');
const known = new Set(document.body.dataset['slugs']?.split(' '));

function render(): void {
  // Ignore recipes that no longer exist.
  const count = (slugs: Iterable<string>): number => [...slugs].filter((slug) => known.has(slug)).length;
  const counts: Record<string, number> = { saved: count(saved.get()), shopping: count(shopping.get().keys()) };
  for (const badge of badges) {
    const total = counts[badge.dataset['count'] ?? ''] ?? 0;
    const link = badge.parentElement;
    badge.textContent = String(total);
    badge.hidden = total === 0;
    const label = link?.querySelector('[data-label]')?.textContent ?? '';
    link?.setAttribute('aria-label', `${label}, ${total} ${total === 1 ? 'recipe' : 'recipes'}`);
  }
}

saved.onChange(render);
shopping.onChange(render);
render();
