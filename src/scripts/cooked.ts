/** "You've cooked this" labels on every page, and the next dish to try on the recipe list. */
import { cooked, cookLog } from '../lib/slug-lists';
import { url } from '../lib/url';

const labels = document.querySelectorAll<HTMLElement>('[data-cooked]');
const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')];
const next = document.querySelector<HTMLElement>('[data-next]');
const message = document.querySelector<HTMLElement>('[data-next-message]');
const link = document.querySelector<HTMLAnchorElement>('[data-next-link]');
const image = document.querySelector<HTMLImageElement>('[data-next-image]');
const facts = document.querySelector<HTMLElement>('[data-next-facts]');

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

function render(): void {
  const slugs = new Set(cooked.get());
  for (const label of labels) {
    const slug = label.dataset['cooked'] ?? '';
    label.hidden = !slugs.has(slug);
    const times = cookLog.get(slug);
    const last = times.at(-1);
    const text = label.querySelector('[data-cooked-text]');
    if (text && last) text.textContent = `Cooked ${times.length === 1 ? 'once' : `${times.length} times`}, last on ${day.format(last)}`;
  }
  if (!next || !message || !link || !image || !facts) return;

  const count = cards.filter((card) => slugs.has(card.dataset['card'] ?? '')).length;
  const uncooked = cards.filter((card) => !slugs.has(card.dataset['card'] ?? ''));
  const ladder = next.dataset['ladder']?.split(' ') ?? [];
  const suggested = ladder.find((slug) => uncooked.some((card) => card.dataset['card'] === slug));
  // Cards are sorted quickest first, so the fallback is the quickest dish still to try.
  const card = uncooked.find((item) => item.dataset['card'] === suggested) ?? uncooked[0];
  next.hidden = !card;
  if (!card) return;
  const slug = card.dataset['card'] ?? '';
  link.href = url(`/recipes/${slug}`);
  link.textContent = card.querySelector('h2')?.textContent?.trim() ?? '';
  facts.textContent = [card.querySelector('[data-time]'), card.querySelector('[data-facts]')].map((el) => el?.textContent?.trim()).filter(Boolean).join(', ');
  const nextLabels = [...card.querySelectorAll('[data-cost], [data-halal]')].map((el) => el.cloneNode(true));
  document.querySelector('[data-next-labels]')?.replaceChildren(...nextLabels);
  const src = card.dataset['image'] ?? '';
  if (image.src !== src) image.src = src;
  message.textContent =
    count === 0 ? 'A good first dish' : `You've cooked ${count} ${count === 1 ? 'dish' : 'dishes'}. Next, try`;
}

cooked.onChange(render);
cookLog.onChange(render);
render();
