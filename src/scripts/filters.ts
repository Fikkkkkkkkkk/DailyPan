/** Home page filters. State lives in the URL so Back and shared links keep the selection. */
const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')];
const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const search = document.querySelector<HTMLInputElement>('[data-search-input]');
const count = document.querySelector<HTMLElement>('[data-result-count]');
const empty = document.querySelector<HTMLElement>('[data-empty]');
const toggle = document.querySelector<HTMLButtonElement>('[data-filters-toggle]');
const toggleCount = document.querySelector<HTMLElement>('[data-filters-count]');
const panel = document.querySelector<HTMLElement>('[data-filters-panel]');
const resets = document.querySelectorAll<HTMLButtonElement>('[data-reset]');

const list = (value: string | null | undefined): string[] => value?.split(',').filter(Boolean) ?? [];

const params = new URLSearchParams(location.search);
const state = {
  region: params.get('region') ?? '',
  gear: new Set(list(params.get('gear'))),
  have: new Set(list(params.get('have'))),
};
// Drop values that no chip can switch off again.
const isChip = (filter: string, value: string): boolean =>
  chips.some((chip) => chip.dataset['filter'] === filter && chip.dataset['value'] === value);
if (!isChip('region', state.region)) state.region = '';
for (const key of ['gear', 'have'] as const) {
  for (const value of state[key]) if (!isChip(key, value)) state[key].delete(value);
}
if (search && params.has('q')) search.value = params.get('q') ?? '';

function isActive(chip: HTMLButtonElement): boolean {
  const { filter, value = '' } = chip.dataset;
  if (filter === 'region') return state.region === value;
  return filter === 'gear' ? state.gear.has(value) : state.have.has(value);
}

function render(): void {
  const query = search?.value.trim() ?? '';
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  let visible = 0;

  for (const card of cards) {
    const { region, equipment, staples, search: text = '' } = card.dataset;
    const gear = list(equipment);
    const contains = list(staples);
    const show =
      (!state.region || region === state.region) &&
      [...state.gear].every((item) => gear.includes(item)) &&
      [...state.have].every((item) => contains.includes(item)) &&
      words.every((word) => text.includes(word));
    card.hidden = !show;
    if (show) visible++;
  }

  for (const chip of chips) chip.setAttribute('aria-pressed', String(isActive(chip)));
  if (count) count.textContent = `${visible} ${visible === 1 ? 'dish' : 'dishes'} you can cook`;
  if (empty) empty.hidden = visible > 0;
  // The panel may be closed on phones, so say how many of its filters are on.
  const inPanel = state.gear.size + (state.region ? 1 : 0);
  if (toggleCount) toggleCount.textContent = inPanel ? ` (${inPanel})` : '';

  const next = new URLSearchParams();
  if (query) next.set('q', query);
  if (state.region) next.set('region', state.region);
  if (state.gear.size) next.set('gear', [...state.gear].join(','));
  if (state.have.size) next.set('have', [...state.have].join(','));
  const filtered = next.size > 0;
  // The empty state has its own reset button, so only ever show one.
  for (const reset of resets) reset.hidden = !filtered || (visible === 0 && !empty?.contains(reset));
  history.replaceState(history.state, '', filtered ? `?${next}` : location.pathname);
}

for (const chip of chips) {
  chip.addEventListener('click', () => {
    const { filter, value = '' } = chip.dataset;
    if (filter === 'region') {
      state.region = value;
    } else {
      const set = filter === 'gear' ? state.gear : state.have;
      if (!set.delete(value)) set.add(value);
    }
    render();
  });
}

for (const reset of resets) {
  reset.addEventListener('click', () => {
    state.region = '';
    state.gear.clear();
    state.have.clear();
    if (search) {
      search.value = '';
      search.focus(); // The clicked button is about to disappear.
    }
    render();
  });
}

toggle?.addEventListener('click', () => {
  const open = panel?.toggleAttribute('data-open') ?? false;
  toggle.setAttribute('aria-expanded', String(open));
});
search?.addEventListener('input', render);
render();
