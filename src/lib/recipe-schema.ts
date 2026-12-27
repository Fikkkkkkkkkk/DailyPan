import { z } from 'astro/zod';

/** Shared by the content collection and the seed script, so both enforce the same shape. */
export const REGIONS = ['Southeast Asian', 'East Asian', 'South Asian', 'Mediterranean', 'Western'] as const;
/** Shown in this order. */
export const EQUIPMENT = ['pan', 'pot', 'rice-cooker', 'oven', 'grill', 'roasting-tin', 'baking-tray', 'baking-dish', 'blender', 'microwave', 'toaster'] as const;

/** The only names allowed in `stapleIngredients`. Add here before using a new one. */
export const STAPLES = [
  'eggs', 'rice', 'garlic', 'chicken', 'noodles', 'soy sauce', 'tomatoes',
  'onion', 'pasta', 'potatoes', 'beef', 'pork', 'seafood', 'beans', 'cheese', 'chilli',
] as const;

export const recipeSchema = z.strictObject({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  region: z.enum(REGIONS),
  cuisine: z.string().min(1),
  /** Photo URL from TheMealDB or Wikimedia Commons. */
  image: z.url(),
  /** Required for Wikimedia photos: most licences there demand visible credit. */
  imageCredit: z.strictObject({ author: z.string(), license: z.string(), url: z.url() }).optional(),
  prepMinutes: z.number().int().nonnegative(),
  cookMinutes: z.number().int().nonnegative(),
  servings: z.number().int().positive(),
  equipment: z.array(z.enum(EQUIPMENT)),
  stapleIngredients: z.array(z.enum(STAPLES)).min(1),
  ingredients: z
    .array(
      z.strictObject({
        name: z.string().min(1),
        /** Amount at 1x. `null` means "to taste" and is never scaled. */
        amount: z.number().positive().nullable(),
        /** Singular unit ("clove", "g"), or "" for countable things. */
        unit: z.string(),
        optional: z.boolean().optional(),
      }),
    )
    .min(1),
  steps: z
    .array(
      z.strictObject({
        /** Starts with an action verb: the UI bolds the first word. */
        instruction: z.string().min(1),
        timerSeconds: z.number().int().positive().optional(),
        beginnerTip: z.string().min(1).optional(),
      }),
    )
    .min(1),
  source: z.strictObject({ name: z.string(), url: z.url() }).optional(),
});

export type RecipeData = z.infer<typeof recipeSchema>;
export type Ingredient = RecipeData['ingredients'][number];
export type Step = RecipeData['steps'][number];
export type Equipment = (typeof EQUIPMENT)[number];
export type Staple = (typeof STAPLES)[number];
