import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { recipeSchema } from './lib/recipe-schema';

const recipes = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/recipes' }),
  schema: recipeSchema,
});

export const collections = { recipes };
