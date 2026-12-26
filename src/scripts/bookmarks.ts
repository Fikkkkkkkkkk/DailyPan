import { saved } from '../lib/slug-lists';

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-bookmark]');

function render(): void {
  const slugs = new Set(saved.get());
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(slugs.has(button.dataset['bookmark'] ?? '')));
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => saved.toggle(button.dataset['bookmark'] ?? ''));
}
saved.onChange(render);
render();
