/** The g, ml / oz, cups switch. Pages that show amounts re-render through `units.onChange`. */
import { units } from '../lib/slug-lists';

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-units]');

function render(): void {
  const current = units.get();
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset['units'] === current));
}
for (const button of buttons) {
  button.addEventListener('click', () => units.set(button.dataset['units'] === 'us' ? 'us' : 'metric'));
}
units.onChange(render);
render();
