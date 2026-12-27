import { shopItem } from './ingredients.ts';
import type { RecipeData } from './recipe-schema.ts';

/**
 * Rough supermarket prices, only good for comparing dishes with each other.
 * [name, price per 100 g or ml, price each]. First match wins.
 */
const PRICES: [RegExp, number, number][] = [
  [/stock|bouillon/i, 0.1, 0.2],
  [/beef steak|sirloin/i, 2.4, 5],
  [/prawns/i, 2.2, 0.4],
  [/mushrooms/i, 0.8, 0.15],
  [/salmon|sea bass|\bcod\b|haddock/i, 2.2, 3.5],
  [/tuna|pilchards|fish fillet|white fish/i, 1.3, 2.5],
  [/corned beef|beef/i, 1.2, 2],
  [/chicken drumsticks|bone-in/i, 0.5, 0.9],
  [/chicken/i, 0.9, 1.6],
  [/bacon|chorizo|pancetta|black pudding/i, 1.3, 0.3],
  [/sausages?$/i, 0.8, 0.5],
  [/pork/i, 0.8, 1.5],
  [/parmesan|pecorino|gruyère|stilton|halloumi/i, 1.7, 1],
  [/cheese|cheddar|feta|mozzarella|paneer/i, 1.1, 0.8],
  [/coconut|cream|crème/i, 0.5, 1],
  [/butter beans|beans in|kidney beans|black beans|chickpeas|lentils|tinned|passata/i, 0.25, 0.8],
  [/butter\b/i, 1, 0.2],
  [/cashew|peanuts|almonds|sesame paste/i, 1.4, 0.1],
  [/eggs/i, 0.5, 0.3],
  [/tofu|edamame/i, 0.7, 1.8],
  [/\b(rice|pasta|noodles|spaghetti|linguine|penne|farfalle|fettuccine|macaroni|couscous|grains)\b(?! (wine|vinegar))/i, 0.25, 0.5],
  [/bread|buns|tortillas|naan/i, 0.4, 0.2],
  [/\bwine\b|sherry|sake/i, 0.8, 0.8],
  [/\boil$/i, 0.6, 0.1],
  [/flour|sugar|potato|onion|carrot|cabbage|milk|oats/i, 0.18, 0.2],
  [/sauce|paste|ketchup|mayonnaise|mirin|vinegar|honey|syrup|kimchi|gochujang|salsa|olives|capers/i, 0.9, 0.2],
  [/broccoli|cauliflower|fennel|aubergine|squash|avocado/i, 0.4, 1],
  [/./, 0.45, 0.35],
];
const GRAMS: Record<string, number> = { g: 1, ml: 1, kg: 1000, litre: 1000, tsp: 5, tbsp: 15, cup: 240, handful: 15, bunch: 30, pinch: 1, leaf: 1, clove: 5, sprig: 2 };
/** Price per serving at which a dish moves up from 1 to 2, 3, 4 and 5. */
const STEPS = [0.9, 1.6, 2.4, 3.4];

/** Estimated price of one serving, leaving out optional ingredients. */
export function servingPrice({ ingredients, servings }: Pick<RecipeData, 'ingredients' | 'servings'>): number {
  const total = ingredients.reduce((sum, ingredient) => {
    const item = shopItem(ingredient);
    if (!item || item.amount === null || ingredient.optional) return sum;
    const [, per100 = 0, each = 0] = PRICES.find(([name]) => name.test(item.label)) ?? [];
    const grams = GRAMS[item.unit];
    return sum + (grams ? (item.amount * grams * per100) / 100 : item.amount * each);
  }, 0);
  return total / servings;
}

/** 1 (cheapest) to 5, worked out from the ingredients. */
export const cost = (recipe: Pick<RecipeData, 'ingredients' | 'servings'>): number =>
  1 + STEPS.filter((step) => servingPrice(recipe) >= step).length;
