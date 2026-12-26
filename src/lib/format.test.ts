import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatClock, formatMinutes, formatQuantity, formatTemperature, gearLabels } from './format.ts';

test('scales and formats quantities', () => {
  assert.equal(formatQuantity(1.5, 'tbsp', 3), '4 ½ tbsp');
  assert.equal(formatQuantity(0.333, 'cup', 3), '1 cup');
  assert.equal(formatQuantity(0.333, 'cup', 2), '⅔ cup');
  assert.equal(formatQuantity(0.125, 'tsp', 3), '¼ tsp');
  assert.equal(formatQuantity(1, 'leaf', 2), '2 leaves');
  assert.equal(formatQuantity(1.5, 'kg', 3), '4.5 kg');
  assert.equal(formatQuantity(3, ''), '3');
  assert.equal(formatQuantity(null, '', 3), 'to taste');
});

test('rounds odd servings to amounts people can measure', () => {
  assert.equal(formatQuantity(225, 'g', 0.75), '170 g');
  assert.equal(formatQuantity(1, 'tsp', 1 / 8), '⅛ tsp');
  assert.equal(formatQuantity(3, 'clove', 0.5), '1 ½ cloves');
  assert.equal(formatQuantity(1, 'cup', 7 / 4), '1 ¾ cups');
  assert.equal(formatQuantity(1, 'clove', 1 / 4), '½ clove');
  assert.equal(formatQuantity(1, 'pinch', 1 / 4), '1 pinch');
  assert.equal(formatQuantity(1, 'tbsp', 1 / 4), '¾ tsp');
  assert.equal(formatQuantity(1, 'litre', 1 / 4), '250 ml');
});

test('converts to US units', () => {
  assert.equal(formatQuantity(225, 'g', 1, 'us'), '8 oz');
  assert.equal(formatQuantity(900, 'g', 1, 'us'), '2 lb');
  assert.equal(formatQuantity(1, 'litre', 1, 'us'), '4 ¼ cups');
  assert.equal(formatQuantity(100, 'ml', 1, 'us'), '6 ¾ tbsp');
  assert.equal(formatQuantity(175, 'g', 1, 'us'), '6 oz');
  assert.equal(formatQuantity(2, 'tbsp', 1, 'us'), '2 tbsp');
  assert.equal(formatTemperature(180, 'us'), '350°F');
  assert.equal(formatTemperature(200, 'us'), '400°F');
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
