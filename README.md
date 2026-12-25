# DailyPan

Simple, budget-friendly meals from around the world, made for your first kitchen.

DailyPan is a fast, mobile-first recipe site for young adults learning to cook. Recipes come with plain-language steps, beginner tips and built-in timers, and need no account.

## Features

- **Find something to cook:** filter 34 recipes by region, gear or what's already in your kitchen, or search by name and ingredient.
- **Portion scaling:** switch ingredient amounts between 1x, 2x and 3x, and tick items off as you prep.
- **Cook Mode:** one large step at a time, with big buttons and a screen that stays awake where the browser supports it.
- **Step timers:** start, pause and reset, with a chime at the end. Several can run at once.
- **Dishes you've cooked:** finish a recipe to mark it as cooked. The home page keeps count and suggests what to try next.
- **Saved recipes:** bookmarks stay in your browser. Nothing is sent to a server.

## Getting started

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:4321.

| Command | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Preview the built site |
| `npm test` | Run the unit tests |
| `npm run seed` | Create any missing starter recipes |

The build is plain static files, so it can be hosted on any static host.

## Built with

[Astro](https://astro.build), TypeScript and [Tailwind CSS](https://tailwindcss.com).

- [DESIGN.md](DESIGN.md) covers the visual and interaction design.
- [CLAUDE.md](CLAUDE.md) covers the code structure, recipe schema and conventions.

## Adding a recipe

Add a JSON file to `src/content/recipes/`, using an existing one as a template. The build checks it against the schema and points out anything missing.

## Credits

Most recipe data comes from [TheMealDB](https://www.themealdb.com). Steps were rewritten for beginners and some ingredient lists corrected. Its photos load from its servers and belong to their respective owners. The other photos are from [Wikimedia Commons](https://commons.wikimedia.org), credited on each recipe page.
