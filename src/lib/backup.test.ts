import assert from 'node:assert/strict';
import { test } from 'node:test';
import { merge, readBackup, toBackup } from './backup.ts';

test('reads its own backups and refuses other files', () => {
  assert.deepEqual(readBackup(toBackup({ saved: ['pad-thai'] }), ['saved', 'notes']), { saved: ['pad-thai'], notes: [] });
  assert.equal(readBackup('{"lists":{}}', ['saved']), null);
  assert.equal(readBackup('not json', ['saved']), null);
  assert.deepEqual(readBackup('{"app":"DailyPan","lists":{"saved":[1,"a"]}}', ['saved']), { saved: ['a'] });
});

test('restoring never loses what is already here', () => {
  assert.deepEqual(merge('saved', ['a', 'b'], ['b', 'c']), ['a', 'b', 'c']);
  assert.deepEqual(merge('notes', ['a@less salt'], ['a@use a wok', 'b@hi@home']), ['a@less salt\nuse a wok', 'b@hi@home']);
  assert.deepEqual(merge('notes', ['a@less salt'], ['a@less salt']), ['a@less salt']);
  assert.deepEqual(merge('shopping', ['a@2'], ['a@4', 'b@1']), ['a@2', 'b@1']);
});
