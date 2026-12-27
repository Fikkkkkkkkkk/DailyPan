import type { Units } from './format';

/** Lists of strings, mostly recipe slugs, kept in this browser. All localStorage access goes through here. */
function slugList(key: string) {
  const event = `${key}:changed`;
  // Used only when storage is blocked, so changes still work until the page closes.
  let fallback: string[] = [];

  function get(): string[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === 'string') : [];
    } catch {
      return fallback;
    }
  }

  function set(slug: string, on: boolean): void {
    const others = get().filter((item) => item !== slug);
    replace(on ? [...others, slug] : others);
  }

  function replace(list: string[]): void {
    fallback = list;
    try {
      localStorage.setItem(key, JSON.stringify(fallback));
    } catch {
      // Storage blocked or full: `fallback` covers this page view.
    }
    window.dispatchEvent(new Event(event));
  }

  /** Runs `callback` after any change, including from another tab. */
  function onChange(callback: () => void): void {
    window.addEventListener(event, callback);
    window.addEventListener('storage', (change) => {
      if (change.key === key || change.key === null) callback();
    });
    // Pages restored by the back button keep their old DOM.
    window.addEventListener('pageshow', (change) => {
      if (change.persisted) callback();
    });
  }

  return { get, set, replace, toggle: (slug: string) => set(slug, !get().includes(slug)), onChange };
}

export const saved = slugList('saved-recipes');
export const cooked = slugList('cooked-recipes');

/** One `slug@time` entry each time a recipe is finished. */
const log = slugList('cook-log');
export const cookLog = {
  onChange: log.onChange,
  /** Times (ms) the recipe was cooked, oldest first. */
  get: (slug: string): number[] =>
    log.get().flatMap((entry) => (entry.startsWith(`${slug}@`) ? [Number(entry.slice(slug.length + 1))] : [])).sort((a, b) => a - b),
  add: (slug: string): void => log.replace([...log.get(), `${slug}@${Date.now()}`]),
  undo(slug: string): void {
    const last = `${slug}@${cookLog.get(slug).at(-1)}`;
    log.replace(log.get().filter((entry) => entry !== last));
  },
};

/** Notes are `slug@text`, one per recipe. */
const noteList = slugList('recipe-notes');
export const notes = {
  onChange: noteList.onChange,
  get: (slug: string): string => noteList.get().find((entry) => entry.startsWith(`${slug}@`))?.slice(slug.length + 1) ?? '',
  set(slug: string, text: string): void {
    const others = noteList.get().filter((entry) => !entry.startsWith(`${slug}@`));
    noteList.replace(text.trim() ? [...others, `${slug}@${text}`] : others);
  },
};

const unitChoice = slugList('units');
export const units = {
  onChange: unitChoice.onChange,
  get: (): Units => (unitChoice.get().includes('us') ? 'us' : 'metric'),
  set: (value: Units): void => unitChoice.replace([value]),
};

const themeChoice = slugList('theme');
/** `undefined` until someone chooses, so the device decides. Layout.astro reads the same key before the first paint. */
export const theme = {
  onChange: themeChoice.onChange,
  get: (): string | undefined => themeChoice.get()[0],
  set: (value: 'light' | 'dark'): void => themeChoice.replace([value]),
};

const intro = slugList('intro-seen');
/** Whether the how-to has been shown in this browser. */
export const introSeen = {
  get: (): boolean => intro.get().length > 0,
  set: (seen: boolean): void => intro.replace(seen ? ['yes'] : []),
};

/** Shopping list entries are `slug@servings`, for example `pad-thai@2`. */
const planned = slugList('shopping-plan');
/** Ticked entries are `item|amount`, so an item unticks itself when more of it is needed. */
export const ticked = slugList('shopping-ticked');

export const shopping = {
  onChange: planned.onChange,
  /** Recipe slug -> servings. */
  get: (): Map<string, number> =>
    new Map(
      planned.get().map((entry) => {
        const [slug = '', servings] = entry.split('@');
        return [slug, Number(servings) || 1];
      }),
    ),
  set(plan: Map<string, number>): void {
    planned.replace([...plan].map(([slug, servings]) => `${slug}@${servings}`));
  },
  /** `0` takes the recipe off the list. */
  setRecipe(slug: string, servings: number): void {
    const plan = shopping.get();
    if (servings) plan.set(slug, servings);
    else plan.delete(slug);
    shopping.set(plan);
  },
};

/** Everything worth keeping if this browser forgets it. */
export const backupLists: Record<string, ReturnType<typeof slugList>> = {
  saved, cooked, cookLog: log, notes: noteList, shopping: planned,
};
