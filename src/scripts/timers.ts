import { formatClock } from '../lib/format';
import { roll } from './roll';

type Status = 'idle' | 'running' | 'paused' | 'done';

interface Timer {
  step: number;
  duration: number;
  status: Status;
  /** Milliseconds left while idle or paused. */
  remaining: number;
  /** Epoch ms at which a running timer ends. Survives background-tab throttling. */
  endsAt: number;
  toggle: HTMLButtonElement;
  reset: HTMLButtonElement | null;
  label: HTMLElement | null;
  action: HTMLElement | null;
}

const live = document.querySelector<HTMLElement>('[data-timer-live]');
const strip = document.querySelector<HTMLElement>('[data-timer-strip]');
let audio: AudioContext | undefined;
let interval: number | undefined;

const timers = [...document.querySelectorAll<HTMLElement>('[data-timer]')].flatMap((root): Timer[] => {
  const toggle = root.querySelector<HTMLButtonElement>('[data-timer-toggle]');
  if (!toggle) return [];
  const duration = Number(root.dataset['timer']) * 1000;
  return [{
    step: Number(root.dataset['timerStep']),
    duration,
    status: 'idle',
    remaining: duration,
    endsAt: 0,
    toggle,
    reset: root.querySelector<HTMLButtonElement>('[data-timer-reset]'),
    label: root.querySelector<HTMLElement>('[data-timer-label]'),
    action: root.querySelector<HTMLElement>('[data-timer-action]'),
  }];
});

const secondsLeft = (timer: Timer): number =>
  Math.max(0, Math.ceil((timer.status === 'running' ? timer.endsAt - Date.now() : timer.remaining) / 1000));

const ACTIONS: Record<Status, string> = { idle: 'Start', running: 'Pause', paused: 'Resume', done: 'Reset' };

function render(timer: Timer): void {
  const clock = formatClock(secondsLeft(timer));
  timer.toggle.dataset['status'] = timer.status;
  timer.toggle.setAttribute('aria-label', `${ACTIONS[timer.status]} step ${timer.step} timer, ${clock} left`);
  roll(timer.label, timer.status === 'done' ? 'Done!' : clock);
  timer.toggle.toggleAttribute('data-ending', timer.status === 'running' && secondsLeft(timer) <= 10);
  if (timer.action) timer.action.textContent = ACTIONS[timer.status];
  timer.toggle.style.setProperty('--spent', String(1 - (secondsLeft(timer) * 1000) / timer.duration));
  if (timer.reset) timer.reset.hidden = timer.status === 'idle' || timer.status === 'done';
}

/** Cook Mode shows one step at a time, so list every active timer in its top bar. */
function renderStrip(): void {
  if (!strip) return;
  const active = timers.filter((timer) => timer.status === 'running' || timer.status === 'done');
  strip.hidden = active.length === 0;
  while (strip.children.length > active.length) strip.lastElementChild?.remove();
  active.forEach((timer, index) => {
    let button = strip.children[index] as HTMLButtonElement | undefined;
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className =
        'min-h-11 shrink-0 rounded-ui border border-line px-3.5 font-semibold tabular-nums hover:border-ink data-[status=done]:border-accent data-[status=done]:bg-accent data-[status=done]:text-page';
      strip.append(button);
    }
    button.dataset['gotoStep'] = String(timer.step);
    button.dataset['status'] = timer.status;
    button.textContent = `Step ${timer.step}: ${timer.status === 'done' ? 'Done!' : formatClock(secondsLeft(timer))}`;
  });
}

function chime(): void {
  if (!audio) return;
  const start = audio.currentTime;
  [659, 784, 1047, 659, 784, 1047].forEach((frequency, index) => {
    if (!audio) return;
    const at = start + index * 0.22 + (index > 2 ? 0.35 : 0);
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.35, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.55);
  });
}

function tick(): void {
  const now = Date.now();
  for (const timer of timers) {
    if (timer.status !== 'running') continue;
    if (timer.endsAt <= now) {
      timer.status = 'done';
      timer.remaining = 0;
      chime();
      if (live) live.textContent = `Step ${timer.step} timer is done.`;
    }
    render(timer);
  }
  renderStrip();
  if (!timers.some((timer) => timer.status === 'running')) {
    window.clearInterval(interval);
    interval = undefined;
  }
}

function start(timer: Timer): void {
  // Browsers only allow sound that was unlocked by a tap, so do it here.
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    // No Web Audio: the timer still works, silently.
  }
  timer.endsAt = Date.now() + timer.remaining;
  timer.status = 'running';
  if (live) live.textContent = '';
  interval ??= window.setInterval(tick, 250);
}

function reset(timer: Timer): void {
  timer.status = 'idle';
  timer.remaining = timer.duration;
}

for (const timer of timers) {
  timer.toggle.addEventListener('click', () => {
    if (timer.status === 'running') {
      timer.remaining = Math.max(0, timer.endsAt - Date.now());
      timer.status = 'paused';
    } else if (timer.status === 'done') {
      reset(timer);
    } else {
      start(timer);
    }
    render(timer);
    renderStrip();
  });
  timer.reset?.addEventListener('click', () => {
    reset(timer);
    render(timer);
    renderStrip();
    timer.toggle.focus(); // The reset button hides itself.
  });
}

window.addEventListener('beforeunload', (event) => {
  if (timers.some((timer) => timer.status === 'running')) event.preventDefault();
});
