/** Servings, units and the shopping list button on a recipe page. */
import { formatQuantity, formatTemperature } from '../lib/format';
import { shopping, units } from '../lib/slug-lists';

const MAX = 20;
const amounts = document.querySelectorAll<HTMLElement>('[data-amount]');
const temperatures = document.querySelectorAll<HTMLElement>('[data-celsius]');
const output = document.querySelector<HTMLElement>('[data-servings]');
const steppers = document.querySelectorAll<HTMLButtonElement>('[data-servings-step]');
const note = document.querySelector<HTMLElement>('[data-scale-note]');
const shop = document.querySelector<HTMLButtonElement>('[data-shop]');
const shopLabel = document.querySelector<HTMLElement>('[data-shop-label]');
const shopLink = document.querySelector<HTMLElement>('[data-shop-link]');
const slug = shop?.dataset['shop'] ?? '';
const written = Number(output?.dataset['servings']) || 1;

let servings = written;

function render(): void {
  // Open at the servings on the shopping list, so the two never disagree.
  const listed = shopping.get().get(slug);
  if (listed) servings = listed;
  const system = units.get();
  for (const el of amounts) {
    el.textContent = formatQuantity(Number(el.dataset['amount']), el.dataset['unit'] ?? '', servings / written, system);
  }
  for (const el of temperatures) el.textContent = formatTemperature(Number(el.dataset['celsius']), system);
  if (output) output.textContent = `${servings} ${servings === 1 ? 'serving' : 'servings'}`;
  for (const button of steppers) {
    const next = servings + Number(button.dataset['servingsStep']);
    button.disabled = next < 1 || next > MAX;
  }
  if (note) note.hidden = servings === written;
  shop?.setAttribute('aria-pressed', String(Boolean(listed)));
  if (shopLabel) shopLabel.textContent = listed ? 'On your shopping list' : 'Add to shopping list';
  if (shopLink) shopLink.hidden = !listed;
}

for (const button of steppers) {
  button.addEventListener('click', () => {
    servings += Number(button.dataset['servingsStep']);
    if (shopping.get().has(slug)) shopping.setRecipe(slug, servings);
    else render();
  });
}
shop?.addEventListener('click', () => shopping.setRecipe(slug, shopping.get().has(slug) ? 0 : servings));
document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
shopping.onChange(render);
units.onChange(render);
render();
