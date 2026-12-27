import { cooked, cookLog } from '../lib/slug-lists';
import { roll } from './roll';

/** Shows the recipe's own step cards one at a time. Styling hangs off <html data-cooking>. */
const root = document.documentElement;
const steps = [...document.querySelectorAll<HTMLElement>('[data-step]')];
const enterButton = document.querySelector<HTMLButtonElement>('[data-cook-enter]');
const exitButton = document.querySelector<HTMLButtonElement>('[data-cook-exit]');
const prevButton = document.querySelector<HTMLButtonElement>('[data-cook-prev]');
const nextButton = document.querySelector<HTMLButtonElement>('[data-cook-next]');
const progress = document.querySelector<HTMLElement>('[data-cook-progress]');
const outline = document.querySelectorAll<HTMLElement>('nav [data-goto-step]');

const meter = document.querySelector<HTMLElement>('[data-cook-meter]');
const body = document.querySelector<HTMLElement>('[data-cook-body]');
const foot = document.querySelector<HTMLElement>('[data-cook-foot]');
const done = document.querySelector<HTMLElement>('[data-cook-done]');
const doneCount = document.querySelector<HTMLElement>('[data-cook-done-count]');
const slug = nextButton?.dataset['slug'] ?? '';

let current = 0;
let wakeLock: WakeLockSentinel | undefined;

const isCooking = (): boolean => 'cooking' in root.dataset;

/** Keep the phone screen on. Unsupported or refused (low battery) is fine. */
async function keepAwake(): Promise<void> {
  if (!('wakeLock' in navigator)) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (isCooking()) wakeLock = lock;
    else await lock.release();
  } catch {
    // Not critical.
  }
}

function cheer(index: number): string {
  const left = steps.length - 1 - index;
  if (left === 0) return ', last one';
  return index >= steps.length / 2 ? ', past halfway' : '';
}

function showDone(visible: boolean): void {
  if (body) body.hidden = visible;
  if (foot) foot.hidden = visible;
  if (done) done.hidden = !visible;
}

function showStep(index: number): void {
  showDone(false);
  root.toggleAttribute('data-back', index < current); // Steps slide in from the side they are on.
  current = Math.min(Math.max(index, 0), steps.length - 1);
  steps.forEach((step, i) => {
    step.toggleAttribute('data-current', i === current);
    step.toggleAttribute('data-complete', i < current);
  });
  outline.forEach((button, i) => {
    if (i === current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  roll(progress, `Step ${current + 1} of ${steps.length}${cheer(current)}`);
  meter?.style.setProperty('--done', String((current + 1) / steps.length));
  if (prevButton) prevButton.disabled = current === 0;
  if (nextButton) nextButton.textContent = current === steps.length - 1 ? 'I cooked it' : 'Next step';
  window.scrollTo(0, 0);
  steps[current]?.focus({ preventScroll: true });
}

function open(): void {
  root.dataset['cooking'] = '';
  showStep(current);
  void keepAwake();
}

function close(): void {
  delete root.dataset['cooking'];
  showDone(false);
  for (const step of steps) step.removeAttribute('data-current');
  void wakeLock?.release();
  wakeLock = undefined;
  enterButton?.focus();
}

// Cook Mode is a history entry, so the phone's Back button leaves it, not the recipe.
enterButton?.addEventListener('click', () => {
  history.pushState({ cooking: true }, '');
  open();
});
const leave = (): void => history.back();
exitButton?.addEventListener('click', leave);
window.addEventListener('popstate', (event) => {
  const cooking = Boolean((event.state as { cooking?: boolean } | null)?.cooking);
  if (cooking && !isCooking()) open();
  else if (!cooking && isCooking()) close();
});

let cookedBefore = false;

function finish(): void {
  cookedBefore = cooked.get().includes(slug);
  cooked.set(slug, true);
  cookLog.add(slug);
  const count = cooked.get().length;
  if (doneCount) {
    doneCount.textContent =
      count === 1 ? "That's your first dish. Enjoy it while it's hot." : `That makes ${count} dishes you've cooked yourself. Enjoy it while it's hot.`;
  }
  current = 0;
  for (const step of steps) step.removeAttribute('data-complete');
  if (progress) progress.textContent = 'Finished';
  showDone(true);
  window.scrollTo(0, 0);
  done?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  // Coming back to this page later should open the recipe, not Cook Mode.
  history.replaceState(null, '');
}

prevButton?.addEventListener('click', () => showStep(current - 1));
nextButton?.addEventListener('click', () => {
  if (current < steps.length - 1) {
    showStep(current + 1);
    return;
  }
  finish();
});
document.querySelector('[data-cook-undo]')?.addEventListener('click', () => {
  cookLog.undo(slug);
  if (!cookedBefore) cooked.set(slug, false);
  leave();
});
// Buttons in the step list and in the running-timers strip.
document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-goto-step]');
  if (button) showStep(Number(button.dataset['gotoStep']) - 1);
});

document.addEventListener('keydown', (event) => {
  if (!isCooking() || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') leave();
  if (done && !done.hidden) return;
  if (event.key === 'ArrowRight') showStep(current + 1);
  else if (event.key === 'ArrowLeft') showStep(current - 1);
});

// The browser drops the wake lock whenever the page is hidden.
document.addEventListener('visibilitychange', () => {
  if (isCooking() && document.visibilityState === 'visible') void keepAwake();
});

// Reloading mid-recipe lands back in Cook Mode.
if ((history.state as { cooking?: boolean } | null)?.cooking) open();
