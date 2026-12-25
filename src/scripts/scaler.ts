import { formatQuantity } from '../lib/format';

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-scale]');
const amounts = document.querySelectorAll<HTMLElement>('[data-amount]');
const servings = document.querySelector<HTMLElement>('[data-servings]');
const note = document.querySelector<HTMLElement>('[data-scale-note]');

function setScale(scale: number): void {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(Number(button.dataset['scale']) === scale));
  }
  for (const el of amounts) {
    el.textContent = formatQuantity(Number(el.dataset['amount']), el.dataset['unit'] ?? '', scale);
  }
  if (servings) servings.textContent = String(Number(servings.dataset['servings']) * scale);
  if (note) note.hidden = scale === 1;
}

for (const button of buttons) {
  button.addEventListener('click', () => setScale(Number(button.dataset['scale'])));
}
