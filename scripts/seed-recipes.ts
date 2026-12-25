/**
 * Generates src/content/recipes/*.json.
 *
 *   npm run seed             create missing recipes, leave existing files alone
 *   npm run seed -- --force  regenerate everything (overwrites manual edits)
 *
 * TheMealDB supplies the title, cuisine, photo, source link and raw measures.
 * scripts/seed-data.ts supplies the beginner metadata, rewritten steps and
 * corrections for gaps in the source data.
 */
import { access, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { recipeSchema, type Ingredient, type RecipeData } from '../src/lib/recipe-schema.ts';
import { curatedMeals, handcraftedRecipes, type CuratedMeal } from './seed-data.ts';

const API = 'https://www.themealdb.com/api/json/v1/1/';
const OUT_DIR = join(import.meta.dirname, '../src/content/recipes');
const force = process.argv.includes('--force');

type Meal = Record<string, string | null>;

async function fetchMeal(id: string): Promise<Meal> {
  const res = await fetch(`${API}lookup.php?i=${id}`, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`TheMealDB ${id}: HTTP ${res.status}`);
  const body = (await res.json()) as { meals: Meal[] | null };
  const meal = body.meals?.[0];
  if (!meal) throw new Error(`TheMealDB ${id}: meal not found`);
  return meal;
}

const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };

const UNITS: Record<string, string> = {
  tbsp: 'tbsp', tbs: 'tbsp', tblsp: 'tbsp', tbls: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp',
  tsp: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp',
  cup: 'cup', cups: 'cup', g: 'g', kg: 'kg', ml: 'ml', oz: 'oz', lb: 'lb', pound: 'lb',
  clove: 'clove', cloves: 'clove', bunch: 'bunch', handful: 'handful', pinch: 'pinch',
  can: 'tin', tin: 'tin', strips: 'slice', leaves: 'leaf', stick: 'stick', sticks: 'stick',
};

/** "1 ½ tbsp" -> 1.5 tbsp, "6oz/180g" -> 180 g, "1 lb" -> 450 g, "To taste" -> null. */
function parseMeasure(raw: string): { amount: number | null; unit: string; note: string } {
  let text = raw.trim().toLowerCase();
  const metric = /\/\s*(\d+\s*(?:g|ml))\b/.exec(text);
  if (metric?.[1]) text = metric[1];

  const match = /^(\d+\/\d+|\d*\.?\d+)?\s*([½¼¾⅓⅔])?\s*(.*)$/.exec(text);
  const [, num, glyph, rest = ''] = match ?? [];
  let amount: number | null = null;
  if (num) {
    const [top = '0', bottom] = num.split('/');
    amount = bottom ? Number(top) / Number(bottom) : Number(top);
  }
  if (glyph) amount = (amount ?? 0) + (FRACTIONS[glyph] ?? 0);

  const [first = '', ...others] = rest.split(/\s+/);
  let unit = UNITS[first] ?? '';
  const note = unit ? others.join(' ') : rest;
  if (amount === null && ['bunch', 'handful', 'pinch'].includes(unit)) amount = 1;

  // One system for weights: grams.
  if (amount !== null && unit === 'lb') [amount, unit] = [amount * 450, 'g'];
  if (amount !== null && unit === 'oz') [amount, unit] = [Math.round((amount * 28.35) / 5) * 5, 'g'];

  return { amount: amount === null ? null : Number(amount.toFixed(3)), unit, note: amount === null ? '' : note };
}

function buildIngredients(meal: Meal, curated: CuratedMeal): Ingredient[] {
  const fixes = new Map(Object.entries(curated.fix ?? {}));
  const drop = new Set(curated.drop ?? []);
  const seen = new Set<string>();
  const out: Ingredient[] = [];

  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]?.trim().toLowerCase();
    if (!name) continue;
    seen.add(name);
    if (drop.has(name)) continue;
    const { amount, unit, note } = parseMeasure(meal[`strMeasure${i}`] ?? '');
    out.push({ name: note ? `${name}, ${note}` : name, amount, unit, ...fixes.get(name) });
  }

  // A correction that no longer matches means the source changed: fail loudly.
  for (const key of [...fixes.keys(), ...drop]) {
    if (!seen.has(key)) throw new Error(`${curated.slug}: no source ingredient named "${key}"`);
  }
  return [...out, ...(curated.add ?? [])];
}

async function buildRecipe(curated: CuratedMeal): Promise<RecipeData> {
  const meal = await fetchMeal(curated.id);
  const { id, fix, drop, add, title, cuisine, ...meta } = curated;
  return {
    title: title ?? meal['strMeal']?.trim() ?? '',
    cuisine: cuisine ?? meal['strArea'] ?? '',
    image: meal['strMealThumb'] ?? '',
    ...meta,
    ingredients: buildIngredients(meal, curated),
    source: { name: 'TheMealDB', url: `https://www.themealdb.com/meal/${id}` },
  };
}

async function save(recipe: RecipeData): Promise<void> {
  const parsed = recipeSchema.parse(recipe);
  await writeFile(join(OUT_DIR, `${parsed.slug}.json`), `${JSON.stringify(parsed, null, 2)}\n`);
  console.log(`  wrote ${parsed.slug}`);
}

async function isMissing(slug: string): Promise<boolean> {
  if (force) return true;
  return access(join(OUT_DIR, `${slug}.json`)).then(() => false, () => true);
}

await mkdir(OUT_DIR, { recursive: true });
let failures = 0;

for (const recipe of handcraftedRecipes) {
  if (await isMissing(recipe.slug)) await save(recipe);
}
// Sequential on purpose: it's a free public API.
for (const curated of curatedMeals) {
  if (!(await isMissing(curated.slug))) continue;
  try {
    await save(await buildRecipe(curated));
  } catch (error) {
    failures++;
    console.error(`  FAILED ${curated.slug}:`, error instanceof Error ? error.message : error);
  }
}

console.log(failures ? `Done with ${failures} failure(s).` : 'Done.');
process.exitCode = failures ? 1 : 0;
