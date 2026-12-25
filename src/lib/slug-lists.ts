/** Lists of recipe slugs kept in this browser. All localStorage access goes through here. */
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
    fallback = on ? [...others, slug] : others;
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

  return { get, set, toggle: (slug: string) => set(slug, !get().includes(slug)), onChange };
}

export const saved = slugList('saved-recipes');
export const cooked = slugList('cooked-recipes');
