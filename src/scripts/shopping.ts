import { addUp, type Quantity } from '../lib/ingredients';
import { shopping, ticked, units } from '../lib/slug-lists';

const find = <T extends HTMLElement>(selector: string): T | null => document.querySelector<T>(selector);
const full = find('[data-shop-full]');
const empty = find('[data-shop-empty]');
const left = find('[data-shop-left]');
const share = find<HTMLButtonElement>('[data-shop-share]');
const undo = find<HTMLButtonElement>('[data-shop-undo]');
const planned = [...document.querySelectorAll<HTMLElement>('[data-planned]')];
const titles = new Map(planned.map((row) => [row.dataset['planned'] ?? '', row.dataset['title'] ?? '']));

interface Item {
  row: HTMLElement;
  label: string;
  parts: (Quantity & { slug: string; optional?: true })[];
  box: HTMLInputElement | null;
  /** Total for the current list, "" when only "to taste". */
  amount: string;
  /** Remembers a tick. Always metric, so switching units keeps it. */
  key: string;
}
const aisles = [...document.querySelectorAll<HTMLElement>('[data-aisle]')].map((section) => ({
  section,
  items: [...section.querySelectorAll<HTMLElement>('[data-item]')].map((row): Item => ({
    row,
    label: row.dataset['item'] ?? '',
    parts: JSON.parse(row.dataset['parts'] ?? '[]') as Item['parts'],
    box: row.querySelector('input'),
    amount: '',
    key: '',
  })),
}));

const setText = (row: HTMLElement, selector: string, text: string): void => {
  const el = row.querySelector(selector);
  if (el) el.textContent = text;
};
const written = new Map(planned.map((row) => [row.dataset['planned'] ?? '', Number(row.dataset['servings']) || 1]));

function render(): void {
  const plan = shopping.get();
  const done = new Set(ticked.get());
  let recipes = 0;
  for (const row of planned) {
    const servings = plan.get(row.dataset['planned'] ?? '');
    row.hidden = !servings;
    if (!servings) continue;
    recipes++;
    setText(row, '[data-planned-serves]', `${servings} ${servings === 1 ? 'serving' : 'servings'}`);
  }

  let total = 0;
  let bought = 0;
  for (const { section, items } of aisles) {
    let any = false;
    for (const item of items) {
      const parts = item.parts.filter(({ slug }) => plan.has(slug));
      item.row.hidden = parts.length === 0;
      if (!parts.length) continue;
      any = true;
      const needed = parts.map(({ slug, amount, unit }) => ({
        unit,
        amount: amount && (amount * (plan.get(slug) ?? 1)) / (written.get(slug) ?? 1),
      }));
      item.amount = addUp(needed, units.get());
      item.key = `${item.label}|${addUp(needed)}`;
      setText(item.row, '[data-item-amount]', item.amount);
      const uses = [...new Set(parts.map(({ slug }) => titles.get(slug)))].join(', ');
      setText(item.row, '[data-item-for]', parts.every(({ optional }) => optional) ? `Optional, for ${uses}` : `For ${uses}`);
      const checked = done.has(item.key);
      if (item.box) item.box.checked = checked;
      total++;
      if (checked) bought++;
    }
    section.hidden = !any;
  }

  if (full) full.hidden = recipes === 0;
  if (empty) empty.hidden = recipes > 0;
  if (left) left.textContent = bought === total ? "That's everything" : `${total - bought} of ${total} still to get`;
}

for (const item of aisles.flatMap(({ items }) => items)) {
  item.box?.addEventListener('change', () => ticked.set(item.key, item.box?.checked ?? false));
}

document.addEventListener('click', (event) => {
  const slug = (event.target as Element).closest<HTMLElement>('[data-unplan]')?.dataset['unplan'];
  if (slug) shopping.setRecipe(slug, 0);
});

let cleared: { plan: Map<string, number>; done: string[] } | undefined;
find('[data-shop-clear]')?.addEventListener('click', () => {
  cleared = { plan: shopping.get(), done: ticked.get() };
  shopping.set(new Map());
  ticked.replace([]);
  if (undo) {
    undo.hidden = false;
    undo.focus(); // The clicked button is gone.
  }
});
undo?.addEventListener('click', () => {
  if (!cleared) return;
  ticked.replace(cleared.done);
  shopping.set(cleared.plan);
  undo.hidden = true;
});

/** The items still to get, as plain text for a message or a note. */
function asText(): string {
  return aisles
    .flatMap(({ section, items }) => {
      const lines = items
        .filter(({ row, box }) => !row.hidden && !box?.checked)
        .map(({ label, amount }) => `- ${label.charAt(0).toUpperCase()}${label.slice(1)}${amount && `, ${amount}`}`);
      return lines.length ? [[section.dataset['aisle'], ...lines].join('\n')] : [];
    })
    .join('\n\n');
}

let restore: number | undefined;
// Phones open their share sheet. Computers copy, which is what people expect there.
const canShare = 'share' in navigator && matchMedia('(pointer: coarse)').matches;
if (share && !canShare) share.textContent = 'Copy list';
share?.addEventListener('click', async () => {
  const text = asText();
  if (canShare) {
    await navigator.share({ title: 'Shopping list', text }).catch(() => undefined); // Closed without sharing.
    return;
  }
  share.textContent = await navigator.clipboard.writeText(text).then(() => 'Copied', () => "Couldn't copy");
  window.clearTimeout(restore);
  restore = window.setTimeout(() => (share.textContent = 'Copy list'), 2000);
});

find('[data-shop-print]')?.addEventListener('click', () => window.print());
shopping.onChange(render);
units.onChange(render);
ticked.onChange(render);
render();
