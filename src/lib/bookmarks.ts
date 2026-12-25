const KEY = 'saved-recipes';

/** Fires on `window` after any bookmark change, including from another tab. */
export const BOOKMARKS_CHANGED = 'bookmarks:changed';

// Used only when storage is blocked, so toggles still work until the page closes.
let fallback: string[] = [];

export function getBookmarks(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === 'string') : [];
  } catch {
    return fallback;
  }
}

export function toggleBookmark(slug: string): void {
  const saved = getBookmarks();
  const next = saved.includes(slug) ? saved.filter((item) => item !== slug) : [...saved, slug];
  fallback = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked or full: `fallback` covers this page view.
  }
  window.dispatchEvent(new Event(BOOKMARKS_CHANGED));
}

export function onBookmarksChanged(callback: () => void): void {
  window.addEventListener(BOOKMARKS_CHANGED, callback);
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) callback();
  });
  // Pages restored by the back button keep their old DOM.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) callback();
  });
}
