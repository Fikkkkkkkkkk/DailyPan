import { merge, readBackup, toBackup } from '../lib/backup';
import { backupLists } from '../lib/slug-lists';

const status = document.querySelector<HTMLElement>('[data-backup-status]');
const file = document.querySelector<HTMLInputElement>('[data-backup-file]');
const say = (text: string): void => {
  if (status) status.textContent = text;
};

document.querySelector('[data-backup-save]')?.addEventListener('click', () => {
  const lists = Object.fromEntries(Object.entries(backupLists).map(([name, list]) => [name, list.get()]));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([toBackup(lists)], { type: 'application/json' }));
  link.download = `dailypan-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  say('Copy downloaded. Keep the file somewhere safe.');
});

document.querySelector('[data-backup-open]')?.addEventListener('click', () => file?.click());
file?.addEventListener('change', async () => {
  const chosen = file.files?.[0];
  file.value = ''; // Lets the same file be chosen again.
  if (!chosen) return;
  const lists = readBackup(await chosen.text(), Object.keys(backupLists));
  if (!lists) {
    say("That file isn't a DailyPan copy. Nothing was changed.");
    return;
  }
  for (const [name, list] of Object.entries(backupLists)) list.replace(merge(name, list.get(), lists[name] ?? []));
  say('Restored. Everything you already had here is still here.');
});
