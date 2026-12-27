/** The how-to on the home page. Shown once before the recipes, and any time from "How to use it". */
import { introSeen } from '../lib/slug-lists';

const dialog = document.querySelector<HTMLDialogElement>('[data-intro]');
const steps = [...document.querySelectorAll<HTMLElement>('[data-intro-step]')];
const progress = document.querySelector<HTMLElement>('[data-intro-progress]');
const meter = document.querySelector<HTMLElement>('[data-intro-meter]');
const back = document.querySelector<HTMLButtonElement>('[data-intro-back]');
const next = document.querySelector<HTMLButtonElement>('[data-intro-next]');
const done = document.querySelector<HTMLAnchorElement>('[data-intro-done]');

let current = 0;
/** Opened on the way to the recipes, so skipping carries on there. */
let onTheWay = false;

function show(index: number): void {
  dialog?.toggleAttribute('data-back', index < current);
  current = Math.min(Math.max(index, 0), steps.length - 1);
  const last = current === steps.length - 1;
  steps.forEach((step, i) => (step.hidden = i !== current));
  if (progress) progress.textContent = `${current + 1} of ${steps.length}`;
  meter?.style.setProperty('--done', String((current + 1) / steps.length));
  if (back) back.disabled = current === 0;
  if (next) next.hidden = last;
  if (done) done.hidden = !last;
  steps[current]?.querySelector('h2')?.focus({ preventScroll: true });
}

function open(toRecipes: boolean): void {
  if (!dialog || dialog.open) return;
  onTheWay = toRecipes;
  introSeen.set(true);
  for (const image of dialog.querySelectorAll('img')) image.loading = 'eager'; // Ready before Next is tapped.
  dialog.showModal();
  show(0);
}

document.querySelector('[data-intro-open]')?.addEventListener('click', (event) => {
  event.preventDefault();
  open(false);
});
document.querySelector('[data-intro-first]')?.addEventListener('click', (event) => {
  const { ctrlKey, metaKey, shiftKey } = event as MouseEvent;
  if (introSeen.get() || ctrlKey || metaKey || shiftKey) return;
  event.preventDefault();
  open(true);
});
back?.addEventListener('click', () => show(current - 1));
next?.addEventListener('click', () => show(current + 1));
document.querySelector('[data-intro-skip]')?.addEventListener('click', () => {
  if (onTheWay && done) location.assign(done.href);
  else dialog?.close();
});
dialog?.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowRight') show(current + 1);
  else if (event.key === 'ArrowLeft') show(current - 1);
});

// The footer links here as /#how from every page.
const openFromHash = (): void => {
  if (location.hash !== '#how') return;
  history.replaceState(history.state, '', location.pathname + location.search);
  open(false);
};
window.addEventListener('hashchange', openFromHash);
openFromHash();
// Coming back from the recipes should show the home page, not the last step.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) dialog?.close();
});
