/** Your notes on a recipe. The same note shows on the recipe and on the finish screen. */
import { notes } from '../lib/slug-lists';

const fields = document.querySelectorAll<HTMLTextAreaElement>('[data-note]');
const print = document.querySelector<HTMLElement>('[data-note-print]');

function render(): void {
  for (const field of fields) {
    const text = notes.get(field.dataset['note'] ?? '');
    if (document.activeElement !== field) field.value = text;
    if (print) {
      print.textContent = text && `Your notes: ${text}`;
      print.hidden = !text;
    }
  }
}
for (const field of fields) {
  field.addEventListener('input', () => notes.set(field.dataset['note'] ?? '', field.value));
}
notes.onChange(render);
render();
