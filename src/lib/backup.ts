/** Backup file contents: `{ app, version, lists }`, where every list is an array of strings. */
export type Lists = Record<string, string[]>;

export const toBackup = (lists: Lists): string => JSON.stringify({ app: 'DailyPan', version: 1, lists }, null, 2);

/** Reads a backup file. `null` when it is not one. Unknown lists and non-text entries are dropped. */
export function readBackup(text: string, names: string[]): Lists | null {
  try {
    const file = JSON.parse(text) as { app?: unknown; lists?: Record<string, unknown> } | null;
    if (file?.app !== 'DailyPan' || typeof file.lists !== 'object') return null;
    const { lists } = file;
    return Object.fromEntries(
      names.map((name) => {
        const list = lists[name];
        return [name, Array.isArray(list) ? list.filter((entry): entry is string => typeof entry === 'string') : []];
      }),
    );
  } catch {
    return null;
  }
}

/** Adds a backup to what is here already. Nothing here is lost: two different notes on a recipe are both kept. */
export function merge(name: string, current: string[], backup: string[]): string[] {
  if (name !== 'notes' && name !== 'shopping') return [...new Set([...current, ...backup])];
  // One entry per recipe: `slug@value`.
  const split = (entry: string): [string, string] => [entry.slice(0, entry.indexOf('@')), entry.slice(entry.indexOf('@') + 1)];
  const merged = new Map(current.map(split));
  for (const [slug, value] of backup.map(split)) {
    const here = merged.get(slug);
    if (here === undefined) merged.set(slug, value);
    else if (name === 'notes' && !here.includes(value)) merged.set(slug, `${here}\n${value}`);
  }
  return [...merged].map(([slug, value]) => `${slug}@${value}`);
}
