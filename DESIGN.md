# DESIGN.md: DailyPan look and layout

DailyPan looks like a good food magazine: serif headings, large photos, plenty of white space, thin lines and one dark green accent. Tools such as filters stay quiet until needed. It is not modelled on any one app. Never use another app's name, logo, photos, text or fonts.

## 1. What users of other recipe apps say
From public reviews and articles about Allrecipes, NYT Cooking, BBC Good Food, Cookpad, Mealime, Paprika, Samsung Food, Kitchen Stories, Budget Bytes, Yummly, SideChef, SuperCook, Tasty and Mob, read in December 2026. Check new ideas against them.

| People say | Said about | So DailyPan |
| --- | --- | --- |
| Paywalls, sign-in trouble and ads are the worst part | Most of them | Is free, with no account and no ads |
| Saved recipes and notes vanished | Allrecipes, BBC Good Food, Budget Bytes, SuperCook, Yummly | Saves everything to a file you keep, and restoring never overwrites |
| I want my own notes and cooking dates | Paprika, Samsung Food, Allrecipes | Has notes on every recipe, and shows how often and when you cooked it |
| I can't print it | BBC Good Food, NYT Cooking, Mealime | Prints recipes on plain paper without photos, and the shopping list too |
| Only 2, 4 or 6 servings | Mealime | Goes from 1 to 20, rounded to what you can measure |
| Wrong units for my country | Cookpad, NYT Cooking | Switches between metric and US units, oven temperatures included |
| "Leave out" filters get ignored | Yummly | Leaves out meat, seafood, eggs, dairy or nuts, checking sauces too |
| Ingredients are out of order | Kitchen Stories | Lists them in the order the method needs them |
| Cooking words confuse beginners | Studies of new cooks | Explains underlined words on tap |
| Amounts belong inside each step | Mob, studies of new cooks | Shows them under every step, scaled with the servings |
| Shopping lists show duplicates and mixed units | Mob | Adds amounts together and sorts them by aisle |
| Stories before the recipe waste time | Recipe blogs | Starts every recipe with the photo, facts and ingredients |
| "One ingredient away" is the best pantry feature | SuperCook | Puts the closest dishes first and names what is missing |

## 2. Principles
- **Food first.** Photos and type do the work. No textures, gradients or shadows, and no drawings of dishes.
- **Icons help you scan.** Ingredients, gear and measures have small green line icons in one style, always beside their name. Similar ingredients share an icon.
- **Two devices, two jobs.** Phones are for cooking: one thing at a time, buttons at thumb height. Desktops are for browsing and choosing.
- **Encourage plainly.** State true, useful things. No exclamation marks or slogans.
- **Readable at arm's length.** Tap targets are at least 44px, text is at least 14px (number badges 12px), and text has at least 4.5:1 contrast.
- **Nothing jumps.** Image boxes reserve their space, the font has a metric-matched fallback, and content never shifts on its own.
- **Motion explains, then stops.** Everything finishes within a quarter of a second and nothing loops except a running timer. Pages cross-fade while the bars stay put, and a dish's photo grows from its card into its recipe. Countdown digits roll as they change while the ring or line drains, and the last 10 seconds turn green in Cook Mode. Cook Mode steps slide in from the side they are on. Word explanations, filters and the finish screen fade in. No bounces, scroll effects or staggered lists.

## 3. Colour
Tokens live in `src/styles/global.css`. The values below are for light mode. Dark mode swaps the same tokens there, so always use a token (`bg-page`, never `bg-white`). It follows the device until someone uses the button in the header. Print is always light.

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#1d1d1b` | Text, running timers |
| `muted` | `#62625c` | Secondary text |
| `line` | `#e2e2dd` | Hairlines and control borders |
| `wash` | `#f5f5f3` | Search field, image placeholders |
| `accent` | `#24523d` | Main action, links, selected filters, step numbers, finished timers, cooked dishes |

Do not add a second accent.

## 4. Type and shape
- Headings, dish names and Cook Mode steps: Source Serif 4, through the `title` utility (semibold). Never heavier.
- Everything else: Source Sans 3, regular, with semibold for names, amounts and buttons. Use `tabular-nums` for amounts and times. Sentence case everywhere.
- Body text is 17px and small text 15px, because Source Sans runs small.
- Recipe name: 36px on phones, 60px on desktop. Cook Mode step: 26px on phones, 36px on desktop.
- Corners are 3px (`rounded-ui`). Only number badges and the Cook Mode timer are round.
- Separate things with space first, then a hairline. No tinted boxes.

## 5. Screens

### Navigation
- The logo opens Home. The links are Recipes, Saved and Shopping list. Saved and Shopping list show live counts.
- Desktop: links and search in the header. Phone: a bottom tab bar, with search in the header on the recipe list.
- Recipe pages on phones swap the tab bar for Start cooking and show the links as icons at the top.

### Home (`/`)
- Introduces the app: what it is, good first dishes, and short answers to common questions. Counts are rounded down ("100+").
- How to use it is a short onboarding: four steps, one at a time, with Back, Next and Skip. It opens once on the first Browse recipes, and any time from How to use it or the footer. It never opens by itself.
- Browse recipes shows on the first screen on every device.
- The how-to pictures are real screenshots, shared with the README in `docs/screenshots/`. Phones show only the part that matters. Retake them when those screens change.

### Recipes (`/recipes`)
- Opens with one large photo of the suggested dish: a short series of beginner dishes, then the quickest one not yet cooked.
- "What's in your kitchen?" Any chosen ingredient counts. Dishes missing the fewest main ingredients come first, and each card says what it still needs.
- Gear names only what a recipe uses, never what it does without. The Gear you have filter shows dishes that need nothing else.
- Total time, Leave out, gear and cuisine open from one link, which shows how many are on.
- Square photo cards with the name, time, equipment, cost and halal label below: two columns on phones, three on tablets, four on desktop.
- Searching scrolls to the results.
- Phones: recipes must show on the first screen, so the top photo is shallow and the ingredients are one row that scrolls sideways. Only the search field and tab bar stay fixed. Dishes come 12 at a time, with a Show more button.

### Recipe (`/recipes/[slug]`)
- Name, facts, Start cooking, Save and Print beside a large photo. On phones the photo comes first.
- Cost is five dollar signs: green up to the score, grey after it. It is a rough price per serving worked out from the ingredients, so never show it as a real price.
- Every dish says Halal, Halal with halal meat, or Not halal, and the recipe page names the reason. It goes by the ingredient list, so never call it certified.
- How to measure opens a sheet explaining only the measures that recipe uses.
- Ingredients in order of use, with icons, units, servings, tick boxes and Add to shopping list. A listed recipe opens at the servings on the list, and changing them updates the list.
- Steps bold their first verb and show the amounts they use. "Some of" marks an ingredient that is split between steps, and "(optional)" one that can be left out.
- A dotted underline marks a cooking word with an explanation, once per recipe. It opens as a bottom sheet on phones and a card on desktop.
- Your notes come after the method, and again on the finish screen.
- On phones only the top bar and Start cooking stay fixed. Servings and units scroll with the page.

### Cook Mode
- Site navigation disappears. A line under the top bar shows progress.
- One step with its amounts, tip and a large round timer. Desktop adds all steps on the left and ingredients on the right.
- Timers running on other steps show in the top bar.
- "I cooked it" opens a finish screen and marks the dish as cooked. "I didn't cook it" undoes that.

### Shopping list (`/shopping`)
- The chosen recipes, then one combined list by aisle. Each item says which recipes need it.
- An item unticks itself when more of it is needed. Things you count round up to whole ones.
- Share opens the phone's share sheet. Computers copy the list as text. Clear can be undone.

### Saved (`/saved`)
- The same cards. When empty, suggest three easy first recipes.
- Keep a copy: download everything as a file, or restore from one.

## 6. Accessibility
- Visible focus outline on every control.
- Real `<button>` elements for toggles and timers, with `aria-pressed` or `aria-expanded`.
- Finished timers are announced through a live region as well as a chime.
- All motion is off under `prefers-reduced-motion`. New motion goes inside that media query in `global.css`.
