/** Light and dark mode. Follows the device until someone chooses; Layout.astro applies the choice before the first paint. */
import { theme } from '../lib/slug-lists';

const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const device = matchMedia('(prefers-color-scheme: dark)');

function render(): void {
  const dark = theme.get() ? theme.get() === 'dark' : device.matches;
  document.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
  button?.setAttribute('aria-pressed', String(dark));
  // The browser's own bar on phones matches the page.
  if (bar) bar.content = getComputedStyle(document.body).backgroundColor;
}

button?.addEventListener('click', () => theme.set(document.documentElement.dataset['theme'] === 'dark' ? 'light' : 'dark'));
device.addEventListener('change', render);
theme.onChange(render);
render();
