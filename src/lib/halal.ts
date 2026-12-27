import { baseName } from './ingredients.ts';
import type { RecipeData } from './recipe-schema.ts';

const PORK = /pork|bacon|\bham\b|gammon|pancetta|prosciutto|chorizo|salami|pepperoni|sausage|black pudding|\blard\b|gelatine?/i;
/** Wine vinegar is fine: it is no longer wine. */
const ALCOHOL = /\b(wine|sherry|sake|mirin|beer|cider|rum|brandy|vodka)\b(?! vinegar)/i;
const MEAT = /chicken|beef|sirloin|steak|lamb|mutton|goat|turkey|duck|\bmince\b/i;

export type Halal = 'yes' | 'meat' | 'no';
export const HALAL_LABELS: Record<Halal, string> = { yes: 'Halal', meat: 'Halal with halal meat', no: 'Not halal' };

/** Goes by the ingredient list only. `because` names what makes a dish not halal, or the meat to buy halal. */
export function halal({ ingredients }: Pick<RecipeData, 'ingredients'>): { status: Halal; because: string[] } {
  const names = [...new Set(ingredients.map(({ name }) => baseName(name)))];
  const forbidden = names.filter((name) => PORK.test(name) || ALCOHOL.test(name));
  if (forbidden.length) return { status: 'no', because: forbidden };
  const meat = names.filter((name) => MEAT.test(name));
  return { status: meat.length ? 'meat' : 'yes', because: meat };
}
