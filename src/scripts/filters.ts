/** Recipe list filters. State lives in the URL so Back and shared links keep the selection. */
const grid = document.querySelector<HTMLElement>('[data-cards]');
const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')];
const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const search = document.querySelector<HTMLInputElement>('[data-search-input]');
const count = document.querySelector<HTMLElement>('[data-result-count]');
const empty = document.querySelector<HTMLElement>('[data-empty]');
const toggle = document.querySelector<HTMLButtonElement>('[data-filters-toggle]');
const toggleCount = document.querySelector<HTMLElement>('[data-filters-count]');
const panel = document.querySelector<HTMLElement>('[data-filters-panel]');
const more = document.querySelector<HTMLButtonElement>('[data-more]');
const resets = document.querySelectorAll<HTMLButtonElement>('[data-reset]');

const list = (value: string | null | undefined): string[] => value?.split(',').filter(Boolean) ?? [];

const params = new URLSearchParams(location.search);
const state = {
  region: params.get('region') ?? '',
  time: params.get('time') ?? '',
  gear: new Set(list(params.get('gear'))),
  have: new Set(list(params.get('have'))),
  without: new Set(list(params.get('without'))),
};
// Drop values that no chip can switch off again.
const isChip = (filter: string, value: string): boolean =>
  chips.some((chip) => chip.dataset['filter'] === filter && chip.dataset['value'] === value);
for (const key of ['region', 'time'] as const) if (!isChip(key, state[key])) state[key] = '';
for (const key of ['gear', 'have', 'without'] as const) {
  for (const value of state[key]) if (!isChip(key, value)) state[key].delete(value);
}
if (search && params.has('q')) search.value = params.get('q') ?? '';

const setFor = (filter?: string): Set<string> =>
  filter === 'gear' ? state.gear : filter === 'without' ? state.without : state.have;

function isActive(chip: HTMLButtonElement): boolean {
  const { filter, value = '' } = chip.dataset;
  if (filter === 'region' || filter === 'time') return state[filter] === value;
  return setFor(filter).has(value);
}

/** Dishes shown at a time on phones; CSS ignores it on wider screens. Kept in history, so Back returns to the same place. */
const PAGE = 12;
let limit = Number((history.state as { limit?: number } | null)?.limit) || PAGE;

/** "beef", "beef and onion", "beef, onion and rice". */
const join = (words: string[]): string => [words.slice(0, -1).join(', '), words.at(-1)].filter(Boolean).join(' and ');

function render(): void {
  const query = search?.value.trim() ?? '';
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown: { card: HTMLElement; missing: number }[] = [];

  for (const card of cards) {
    const { region, equipment, staples, minutes, search: text = '' } = card.dataset;
    const gear = list(equipment).filter((item) => isChip('gear', item));
    const contains = list(staples);
    const missing = contains.filter((item) => !state.have.has(item));
    const show =
      (!state.region || region === state.region) &&
      (!state.time || Number(minutes) <= Number(state.time)) &&
      (!state.gear.size || gear.every((item) => state.gear.has(item))) &&
      !list(card.dataset['contains']).some((item) => state.without.has(item)) &&
      (!state.have.size || missing.length < contains.length) &&
      words.every((word) => text.includes(word));
    card.hidden = !show;
    if (show) shown.push({ card, missing: missing.length });
    const match = card.querySelector<HTMLElement>('[data-match]');
    if (match) {
      match.hidden = !state.have.size;
      match.toggleAttribute('data-ready', missing.length === 0);
      match.textContent = missing.length ? `Also needs ${join(missing)}` : 'You have the main ingredients';
    }
  }
  const visible = shown.length;
  // Closest to cookable first. The sort is stable, so ties stay quickest first.
  if (state.have.size) shown.sort((a, b) => a.missing - b.missing);
  const order = state.have.size ? shown.map(({ card }) => card) : cards;
  if (order.some((card, index) => grid?.children[index] !== card)) grid?.prepend(...order);

  shown.forEach(({ card }, index) => card.toggleAttribute('data-extra', index >= limit));
  if (more) {
    more.hidden = visible <= limit;
    more.textContent = `Show ${Math.min(PAGE, visible - limit)} more`;
  }

  for (const chip of chips) chip.setAttribute('aria-pressed', String(isActive(chip)));
  if (count) count.textContent = `${visible} ${visible === 1 ? 'dish' : 'dishes'}`;
  if (empty) empty.hidden = visible > 0;
  // The panel may be closed, so say how many of its filters are on.
  const inPanel = state.gear.size + state.without.size + (state.region ? 1 : 0) + (state.time ? 1 : 0);
  if (toggleCount) toggleCount.textContent = inPanel ? ` (${inPanel})` : '';

  const next = new URLSearchParams();
  if (query) next.set('q', query);
  if (state.region) next.set('region', state.region);
  if (state.time) next.set('time', state.time);
  if (state.gear.size) next.set('gear', [...state.gear].join(','));
  if (state.without.size) next.set('without', [...state.without].join(','));
  if (state.have.size) next.set('have', [...state.have].join(','));
  const filtered = next.size > 0;
  // The empty state has its own reset button, so only ever show one.
  for (const reset of resets) reset.hidden = !filtered || (visible === 0 && !empty?.contains(reset));
  history.replaceState({ ...history.state, limit }, '', filtered ? `?${next}` : location.pathname);
}

for (const chip of chips) {
  chip.addEventListener('click', () => {
    const { filter, value = '' } = chip.dataset;
    if (filter === 'region' || filter === 'time') {
      state[filter] = value;
    } else {
      const set = setFor(filter);
      if (!set.delete(value)) set.add(value);
    }
    limit = PAGE;
    render();
  });
}

for (const reset of resets) {
  reset.addEventListener('click', () => {
    state.region = '';
    state.time = '';
    state.gear.clear();
    state.have.clear();
    state.without.clear();
    limit = PAGE;
    if (search) {
      search.value = '';
      search.focus(); // The clicked button is about to disappear.
    }
    render();
  });
}

more?.addEventListener('click', () => {
  // In the order shown, which the ingredient filter changes.
  const next = [...document.querySelectorAll<HTMLElement>('[data-card][data-extra]')].filter((card) => !card.hidden);
  limit += PAGE;
  render();
  // Keyboard and screen reader users carry on from the first new dish.
  next.find((card) => !card.hasAttribute('data-extra'))?.querySelector('a')?.focus({ preventScroll: true });
});

toggle?.addEventListener('click', () => {
  const open = panel?.toggleAttribute('data-open') ?? false;
  toggle.setAttribute('aria-expanded', String(open));
});
const results = document.querySelector<HTMLElement>('[data-results]');
/** The suggested dish sits above the results, so bring them into view for a search. */
const showResults = (): void => {
  if (results && results.getBoundingClientRect().top > innerHeight / 2) results.scrollIntoView();
};
search?.addEventListener('input', () => {
  limit = PAGE;
  render();
  if (search.value.trim()) showResults();
});
search?.form?.addEventListener('submit', (event) => {
  event.preventDefault(); // Already filtered while typing.
  search.blur(); // Puts the phone keyboard away.
});
render();
if (params.get('q')) showResults();
