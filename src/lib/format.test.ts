import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatClock, formatMinutes, formatQuantity, gearLabels } from './format.ts';

test('scales and formats quantities', () => {
  assert.equal(formatQuantity(1.5, 'tbsp', 3), '4 ½ tbsp');
  assert.equal(formatQuantity(0.333, 'cup', 3), '1 cup');
  assert.equal(formatQuantity(0.333, 'cup', 2), '⅔ cup');
  assert.equal(formatQuantity(0.125, 'tsp', 3), '⅜ tsp');
  assert.equal(formatQuantity(1, 'leaf', 2), '2 leaves');
  assert.equal(formatQuantity(1.5, 'kg', 3), '4.5 kg');
  assert.equal(formatQuantity(3, ''), '3');
  assert.equal(formatQuantity(null, '', 3), 'to taste');
});

test('formats times', () => {
  assert.equal(formatClock(185), '3:05');
  assert.equal(formatClock(3600), '1:00:00');
  assert.equal(formatMinutes(115), '1 h 55 min');
});

test('mentions the oven only when one is needed', () => {
  assert.deepEqual(gearLabels(['one-pan', 'no-oven']), ['One pan']);
  assert.deepEqual(gearLabels(['no-oven']), ['No oven']);
  assert.deepEqual(gearLabels([]), ['Needs oven']);
});
