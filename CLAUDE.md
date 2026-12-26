# DailyPan

Static recipe site for young adults learning to cook. Astro 7, strict TypeScript, Tailwind CSS v4. No backend, no accounts, no UI framework.

`DESIGN.md` is the source of truth for UI decisions. Read it before changing anything visual.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Dev server at http://localhost:4321 |
| `npm run build` | Type-check, then build to `dist/`. Must pass with zero errors. |
| `npm test` | Unit tests (`node --test`, no framework) |
| `npm run seed` | Create missing recipe files. Never touches existing ones. |
| `npm run seed -- --force` | Regenerate every seeded recipe, **overwriting manual edits** |

## Structure

```
scripts/seed-recipes.ts   Fetches TheMealDB, merges curation, validates, writes JSON
scripts/seed-data.ts      Curated metadata, steps, source corrections, handcrafted recipes
src/content.config.ts     Collection definition
src/content/recipes/      One JSON file per recipe
src/lib/                  Schema, formatting, ingredient matching and browser storage (no DOM queries)
src/scripts/              Browser code, one file per feature
src/components/, layouts/, pages/
```

## Recipe schema

Defined in `src/lib/recipe-schema.ts`, shared by the site and the seed script. Unknown keys are rejected.

- `region`, `equipment`, `budgetTier` and `stapleIngredients` only accept the values listed there. Extend the constant first.
- `equipment`: `no-oven` means no oven is needed. Leaving it out makes the UI show "Needs oven". `pot` means everything happens in one pot.
- `ingredients[].amount` is for 1x. Use `null` for "to taste". `unit` is singular (`clove`), or `""` for countable items. Plurals live in `src/lib/format.ts`.
- `steps[].instruction` starts with an action verb, because the UI bolds the first word. Avoid quantities in steps: only the ingredient list is scaled.
- `image` is a TheMealDB photo URL, or a Wikimedia Commons one (960px thumbnail) with `imageCredit` filled in. Photos only, no drawings.

To add a recipe, add a JSON file whose name matches its `slug`. To import one from TheMealDB, add an entry to `scripts/seed-data.ts`, then run `npm run seed`. Seeded recipes should also be changed in `scripts/seed-data.ts`, or `--force` will undo the edit.

## Conventions

- Render everything at build time. Client scripts only toggle attributes and text on existing HTML.
- Scripts find elements by `data-*` attributes, never by class. State lives in `aria-pressed`, `hidden` and `data-status`, and CSS styles from those.
- Cook Mode restyles the same step cards through `<html data-cooking>` and the `cooking:` variant. Do not render a second copy of the steps: timers would lose their state. The desktop step list is navigation only.
- Timers store an end time instead of counting ticks, so throttled background tabs stay accurate.
- `localStorage` access goes through `src/lib/slug-lists.ts` (saved and cooked recipes, notes, units, shopping list). Add any new list worth keeping to `backupLists` there, so it is included in backups.
- `src/lib/ingredients.ts` matches ingredients to steps and to shopping items from their wording. `npm test` fails if a recipe has an ingredient its steps never mention: name it in the step, or extend the rules there. After adding recipes, read the amounts under each step and the item names on `/shopping`.
- Cooking words are explained in `src/lib/glossary.ts`, and `contains()` in `src/lib/ingredients.ts` decides what "Leave out" hides. Check both after adding recipes: a new meat, fish, dairy or nut ingredient may need adding.
- Write oven temperatures as `180°C`, so they convert.
- Hide screen-only controls with `print:hidden`.
- Colours come from the theme tokens in `src/styles/global.css`. One accent, no textures: see `DESIGN.md`.
- Phone layout is the default; `sm:` adds the top navigation, `lg:` the side-by-side columns. Check both when changing UI.
- Tap targets are at least 44px. Toggles are real `<button>`s.
- Files the seed script or tests import need explicit `.ts` import extensions, since Node runs them directly.

## Gotchas

- Astro 6+ rejects `src/content/config.ts`. The config must be `src/content.config.ts`.
- TheMealDB data has gaps (missing ingredients, scrambled steps). Check new imports by hand.
