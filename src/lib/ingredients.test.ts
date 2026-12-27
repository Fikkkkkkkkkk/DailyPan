import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cost } from './cost.ts';
import { halal } from './halal.ts';
import { ingredientIcon } from './ingredient-icons.ts';
import { addUp, contains, inOrderOfUse, shopItem, stepIngredients } from './ingredients.ts';
import type { RecipeData } from './recipe-schema.ts';

const folder = new URL('../content/recipes/', import.meta.url);
const recipes = readdirSync(folder).map((file) => JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as RecipeData);

test('adds up amounts across units', () => {
  assert.equal(addUp([{ amount: 2, unit: 'tsp' }, { amount: 1, unit: 'tbsp' }]), '1 tbsp + 2 tsp');
  assert.equal(addUp([{ amount: 0.8, unit: 'kg' }, { amount: 400, unit: 'g' }]), '1.2 kg');
  assert.equal(addUp([{ amount: 2, unit: 'clove' }, { amount: 1, unit: 'tsp' }, { amount: 3, unit: 'clove' }]), '5 cloves + 1 tsp');
  assert.equal(addUp([{ amount: 1.5, unit: '' }]), '2');
  assert.equal(addUp([{ amount: null, unit: '' }]), '');
});

test('names the same thing once on the shopping list', () => {
  const label = (name: string): string | undefined => shopItem({ name, amount: 1, unit: '' })?.label;
  assert.equal(label('small onion, chopped'), 'onions');
  assert.equal(label('onions, sliced into rings'), 'onions');
  assert.equal(label('boiling water'), undefined);
  assert.equal(shopItem({ name: 'garlic, finely chopped', amount: 2, unit: 'tbsp' })?.amount, 6); // Cloves.
  assert.deepEqual(shopItem({ name: 'chopped tomatoes (400 g tin)', amount: 2, unit: '' }), {
    label: 'tinned chopped tomatoes', aisle: 'Tins, sauces and jars', amount: 800, unit: 'g',
  });
});

test('lists each ingredient at the step that uses it', () => {
  const lomein = recipes.find(({ slug }) => slug === 'beef-lo-mein');
  assert.ok(lomein);
  const steps = stepIngredients(lomein).map((uses) => uses.map(({ ingredient, part }) => (part ? '~' : '') + ingredient.name));
  assert.deepEqual(steps[1], ['fresh egg noodles']); // Not the "cold water" for rinsing.
  assert.deepEqual(steps[3], ['~vegetable oil']); // Plain "oil" is not the sesame oil.
});

test('no recipe has an ingredient that its steps never mention', () => {
  const missed = recipes.flatMap((recipe) => {
    const used = new Set(stepIngredients(recipe).flatMap((uses) => uses.map(({ ingredient }) => ingredient)));
    return recipe.ingredients.filter((item) => !used.has(item) && !item.name.endsWith('to serve')).map((item) => `${recipe.slug}: ${item.name}`);
  });
  assert.deepEqual(missed, []);
});

test('optional ingredients can be skipped', () => {
  for (const recipe of recipes) {
    const shown = new Set(stepIngredients(recipe).flat().map(({ ingredient }) => ingredient));
    for (const item of recipe.ingredients.filter(({ optional }) => optional)) assert.ok(shown.has(item), `${recipe.slug}: ${item.name} is not marked in any step`);
    // Raw rice needs its own step or tip, worded so it can be skipped.
    if (recipe.ingredients.some(({ name, optional }) => optional && /(jasmine|basmati) rice/.test(name))) {
      assert.match(recipe.steps.map(({ instruction, beginnerTip }) => `${instruction} ${beginnerTip}`).join(' '), /if you are serving it|Serving rice\?/, recipe.slug);
    }
  }
});

test('every ingredient has an icon', () => {
  const names = recipes.flatMap(({ ingredients }) => ingredients.map((item) => shopItem(item)?.label ?? item.name));
  assert.deepEqual(names.filter((name) => ingredientIcon(name) === 'other'), []);
  // Products are not mistaken for the plain food they are named after.
  assert.equal(ingredientIcon('chicken stock'), 'jug');
  assert.equal(ingredientIcon('fish sauce'), 'bottle');
  assert.equal(ingredientIcon('flour tortillas'), 'flatbread');
});

test('lists the gear the steps use', () => {
  const words = { oven: /\bheat the oven/i, grill: /\bgrill\b/i, blender: /\bblend\b/i, 'rice-cooker': /rice cooker|start the rice|cook the rice/i, pan: /\b(frying|wide|non-stick) pan\b|\bwok\b/i };
  for (const { slug, equipment, steps } of recipes) {
    const text = steps.map((step) => `${step.instruction} ${step.beginnerTip?.includes('No rice cooker?') ? 'rice cooker' : ''}`).join(' ');
    for (const [item, pattern] of Object.entries(words)) {
      if (pattern.test(text)) assert.ok((equipment as string[]).includes(item), `${slug} uses a ${item}`);
      else if (item !== 'pan') assert.ok(!(equipment as string[]).includes(item), `${slug} does not use a ${item}`);
    }
  }
});

test('labels dishes halal from their ingredients', () => {
  const check = (...names: string[]) => halal({ ingredients: names.map((name) => ({ name, amount: 1, unit: '' })) });
  assert.deepEqual(check('eggs', 'red wine vinegar', 'fish sauce', 'raw peeled prawns'), { status: 'yes', because: [] });
  assert.deepEqual(check('rice', 'chicken stock'), { status: 'meat', because: ['chicken stock'] });
  assert.deepEqual(check('beef sirloin, sliced', 'mirin'), { status: 'no', because: ['mirin'] });
  for (const name of ['large pork sausages', 'smoked bacon', 'chorizo, sliced', 'dry white wine', 'sake or mirin', 'dry sherry']) assert.equal(check(name).status, 'no', name);
  // Anything "Leave out pork" hides must never be called halal.
  for (const recipe of recipes) if (contains(recipe).includes('pork')) assert.equal(halal(recipe).status, 'no', recipe.slug);
});

test('scores cost from cheap to expensive', () => {
  const score = (slug: string): number => cost(recipes.find((recipe) => recipe.slug === slug)!);
  assert.equal(score('aglio-e-olio'), 1);
  assert.equal(score('baked-salmon-fennel-tomatoes'), 5);
  assert.deepEqual([...new Set(recipes.map(cost))].sort(), [1, 2, 3, 4, 5]);
});

test('orders ingredients by when they are needed, and keeps them all', () => {
  for (const recipe of recipes) {
    const ordered = inOrderOfUse(recipe);
    assert.equal(ordered.length, recipe.ingredients.length);
    assert.deepEqual(new Set(ordered), new Set(recipe.ingredients));
  }
});

test('finds what people leave out, including inside sauces', () => {
  const kinds = (...names: string[]): string[] => contains({ ingredients: names.map((name) => ({ name, amount: 1, unit: '' })) });
  assert.deepEqual(kinds('oyster sauce'), ['seafood']);
  assert.deepEqual(kinds('chicken stock'), ['chicken']);
  assert.deepEqual(kinds('coconut milk', 'butternut squash', 'butter beans (400 g tin), drained'), []);
  assert.deepEqual(kinds('smooth peanut butter', 'tinned water chestnuts, drained'), ['nuts']);
  assert.deepEqual(kinds('small knobs of butter', 'aubergine'), ['dairy']);
  assert.deepEqual(kinds('double cream'), ['dairy']);
  assert.deepEqual(kinds('coconut cream'), []);
  assert.deepEqual(kinds('mayonnaise', 'halloumi, sliced', 'smoked haddock fillets'), ['seafood', 'eggs', 'dairy']);
  assert.deepEqual(kinds('kimchi, chopped'), ['seafood']); // Usually made with fish sauce or shrimp.
});
