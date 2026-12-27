# DailyPan

A recipe site for people who are just learning to cook. Every recipe has plain-language steps, the amounts you need at each step, and timers built in. It's free, works on phones and computers, and needs no account.

![DailyPan home page on a computer, introducing the app beside a large photo of a dish](docs/screenshots/home.webp)

There are 100+ recipes from around the world. Many take 30 minutes or less, and most don't need an oven.

## How it helps

<table>
  <tr>
    <td width="25%" valign="top">
      <img src="docs/screenshots/kitchen.webp" width="100%" alt="Phone screen with eggs and rice selected and matching dishes listed below">
      <br><b>Start with what you have</b><br>
      Pick your ingredients and see the dishes you're closest to making.
    </td>
    <td width="25%" valign="top">
      <img src="docs/screenshots/recipe.webp" width="100%" alt="Phone screen of a recipe method with amounts and a timer in each step">
      <br><b>Follow clear steps</b><br>
      Each step lists its own amounts, so there's no scrolling back.
    </td>
    <td width="25%" valign="top">
      <img src="docs/screenshots/cook-mode.webp" width="100%" alt="Phone screen of Cook Mode showing one large step and a running timer">
      <br><b>Cook hands-on</b><br>
      Cook Mode shows one large step at a time and keeps the screen awake where the browser allows it.
    </td>
    <td width="25%" valign="top">
      <img src="docs/screenshots/shopping.webp" width="100%" alt="Phone screen of a shopping list combining three recipes">
      <br><b>Shop once</b><br>
      Add several recipes and get one list, added up and sorted by aisle.
    </td>
  </tr>
</table>

## Features

**Choosing a dish**
- Search by dish or ingredient, and filter by time, equipment and cuisine.
- Leave out pork, beef, chicken, seafood, eggs, dairy or nuts.
- See whether a dish is halal, going by its ingredients. It's a guide, not a certificate.
- Compare dishes by cost, from 1 to 5. It's a rough guide worked out from the ingredients.

**Cooking**
- Change the servings from 1 to 20, in metric or US units.
- Switch between light and dark mode from any page.
- Open How to measure to see what a tablespoon, cup or pinch is.
- Tap an underlined word, such as "simmer", to see what it means.
- Run several timers at once, with a chime when each one ends.
- Read beginner tips, such as how to tell when chicken is cooked through.

**Keeping track**
- Save recipes, write notes and mark dishes as cooked.
- Print a recipe, or print, copy or share the shopping list.
- Download a backup to move everything to another device.

**Privacy:** saved recipes, notes and shopping lists stay in your browser. There is no account and no server storing them.

## Run it on your computer

DailyPan isn't hosted online yet. To try it, install [Node.js](https://nodejs.org) 22.23.4 or newer, then run:

```sh
git clone https://github.com/Fikkkkkkkkkk/DailyPan.git
cd DailyPan
npm install
npm run dev
```

Open http://localhost:4321. Choose "How to use it" on the home page for a quick tour.

## For developers

Built with [Astro](https://astro.build), strict TypeScript and [Tailwind CSS](https://tailwindcss.com). All pages are generated at build time, with small scripts for the interactive parts and no UI framework.

| Command | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Preview the built site |
| `npm test` | Run the unit tests |
| `npm run seed` | Create any missing starter recipes |

| Folder | Holds |
| --- | --- |
| [`src/content/recipes/`](src/content/recipes) | One JSON file per recipe |
| [`src/lib/`](src/lib) | Recipe schema, unit conversion, ingredient matching and browser storage |
| [`src/scripts/`](src/scripts) | Browser code, one file per feature |
| [`scripts/`](scripts) | Recipe import and curated recipe data |

[DESIGN.md](DESIGN.md) covers the visual and interaction design.

### Adding a recipe

Copy a file in `src/content/recipes/`, then change its contents. The file name must match the recipe's `slug`. The build checks it against the [recipe schema](src/lib/recipe-schema.ts) and reports anything missing. Run `npm test` as well: it catches ingredients that no step mentions.

## Credits

Most recipe data comes from [TheMealDB](https://www.themealdb.com). Steps were rewritten for beginners, and some ingredient lists were corrected. Its photos, including those in the screenshots above, belong to their respective owners. The other photos are from [Wikimedia Commons](https://commons.wikimedia.org) and are credited on each recipe page.
