/** Shows the recipe's own step cards one at a time. Styling hangs off <html data-cooking>. */
const root = document.documentElement;
const steps = [...document.querySelectorAll<HTMLElement>('[data-step]')];
const enterButton = document.querySelector<HTMLButtonElement>('[data-cook-enter]');
const exitButton = document.querySelector<HTMLButtonElement>('[data-cook-exit]');
const prevButton = document.querySelector<HTMLButtonElement>('[data-cook-prev]');
const nextButton = document.querySelector<HTMLButtonElement>('[data-cook-next]');
const progress = document.querySelector<HTMLElement>('[data-cook-progress]');
const strip = document.querySelector<HTMLElement>('[data-timer-strip]');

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

function showStep(index: number): void {
  current = Math.min(Math.max(index, 0), steps.length - 1);
  steps.forEach((step, i) => {
    step.toggleAttribute('data-current', i === current);
    step.toggleAttribute('data-complete', i < current);
  });
  if (progress) progress.textContent = `Step ${current + 1} of ${steps.length}`;
  if (prevButton) prevButton.disabled = current === 0;
  if (nextButton) nextButton.textContent = current === steps.length - 1 ? 'Finish' : 'Next Step';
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

prevButton?.addEventListener('click', () => showStep(current - 1));
nextButton?.addEventListener('click', () => {
  if (current < steps.length - 1) {
    showStep(current + 1);
    return;
  }
  current = 0;
  for (const step of steps) step.removeAttribute('data-complete');
  leave();
});
strip?.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-goto-step]');
  if (button) showStep(Number(button.dataset['gotoStep']) - 1);
});

document.addEventListener('keydown', (event) => {
  if (!isCooking() || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') leave();
  else if (event.key === 'ArrowRight') showStep(current + 1);
  else if (event.key === 'ArrowLeft') showStep(current - 1);
});

// The browser drops the wake lock whenever the page is hidden.
document.addEventListener('visibilitychange', () => {
  if (isCooking() && document.visibilityState === 'visible') void keepAwake();
});

// Reloading mid-recipe lands back in Cook Mode.
if ((history.state as { cooking?: boolean } | null)?.cooking) open();
