# DESIGN.md: DailyPan look and layout

## 1. Principles
- **Look like a good cookbook.** Photos, type and white space do the work. No drawings, textures, gradients, shadows, coloured card backgrounds or decorative icons.
- **Two devices, two jobs.** Phones are for cooking at the stove: one thing at a time, buttons at thumb height. Desktops are for browsing and choosing: filters, photos and ingredients stay visible side by side.
- **Encourage plainly.** State true, useful things: how many steps, what is timed, how many dishes this person has cooked. No exclamation marks or slogans.
- **Readable at arm's length.** Tap targets are at least 44px, text is never smaller than 14px, and text has at least 4.5:1 contrast.
- **Nothing jumps.** Image boxes reserve their space, the font has a metric-matched fallback, and nothing animates except a running timer.

## 2. Colour
Tokens live in `src/styles/global.css`. The interface is black on white; food photos supply the colour.

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#1c1c1a` | Text, selected options, running timers |
| `muted` | `#5c5c57` | Secondary text |
| `line` | `#dcdcd6` | Hairlines and control borders |
| `wash` | `#f4f4f1` | Image placeholders, the featured dish |
| `accent` | `#b32d1a` | The main action on a page, current page, timer ring, progress |
| `leaf` | `#2c6a3d` | Finished timers, cooked dishes |

Do not add a second accent.

## 3. Type and shape
- Libre Franklin throughout, with `tabular-nums` for amounts and timers. Bold for titles, semibold for names and labels, regular for everything else.
- Recipe name: 30px on phones, 48px on desktop. Cook Mode step: 24px on phones, 32px on desktop. Body: 16px. Sentence case everywhere.
- Corners are 5px (`rounded-ui`). Only the Cook Mode timer is round.
- Separate things with space first, then a hairline. Avoid boxes inside boxes.

## 4. Screens

### Navigation
- Desktop and tablet: Recipes and Saved in the top bar.
- Phone: the same two links in a bottom tab bar. Recipe pages swap it for the Start cooking bar and move the links to the top.
- Saved shows a live count.

### Home (`/`)
- Opens with "What's in your kitchen?" and the ingredient filters. Search, equipment and cuisine come second.
- Desktop: filters are tick boxes in a left column that stays while the photo grid scrolls.
- Phone: ingredients are chips, and the rest sits behind More filters, which shows how many are on. Recipes are a compact list.
- The featured dish suggests what to cook next: a short series of beginner dishes, then the quickest one not yet cooked. It counts the dishes cooked so far.
- No results: say so and offer one button that clears all filters.

### Recipe (`/recipes/[slug]`)
- Photo, name, step count, facts and Start cooking.
- Desktop: ingredients stay in view on the left while the method scrolls on the right.
- Phone: full-width photo, then ingredients, then method. Start cooking stays at the bottom of the screen.
- Ingredients have 1x, 2x and 3x portions and tick boxes that strike through.
- Steps bold their first verb and may carry a tip and a timer.

### Cook Mode
- Site navigation disappears. A thin line under the top bar shows progress.
- The current step is the largest text on screen, with its timer as a round countdown.
- Desktop: all steps on the left (click to jump), current step in the middle, ingredients on the right.
- Phone: one step, with ingredients further down the page. Back and Next stay at the bottom.
- Timers running on other steps show in the top bar.
- The last button is "I cooked it". It opens a finish screen and marks the dish as cooked on this device. "I didn't cook it" undoes that.

### Saved (`/saved`)
- The same cards. When empty, suggest three easy first recipes.

## 5. Accessibility
- Visible focus outline on every control.
- Real `<button>` elements for toggles and timers, with `aria-pressed` or `aria-expanded`.
- Finished timers are announced through a live region as well as a chime.
- Respect `prefers-reduced-motion`.
