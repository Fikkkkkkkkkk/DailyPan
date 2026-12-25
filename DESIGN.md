# DESIGN.md — UI & Kitchen-First Experience Spec

## 1. Design Philosophy
- **Kitchen-First Usability:** Users are often standing in a small kitchen with wet or messy hands, glancing at a phone propped against a bowl. Prioritize high contrast, generous tap targets (minimum `44px × 44px`), and scannable layouts over decorative clutter.
- **Warm & Approachable, Not Corporate:** Use warm paper-like surfaces and appetizing spice/herb accents instead of cold pure-white SaaS grays.
- **Zero Layout Shift & Instant Speed:** Reserve image aspect ratios (`aspect-[4/3]`), use system/lightweight fonts, and avoid heavy animations so pages feel instant on mobile data.

---

## 2. Color Palette (Tailwind Tokens)
- **Background Primary:** `#FAF8F5` (`stone-50` / warm oat milk) — reduces screen glare in bright kitchens.
- **Surface / Card:** `#FFFFFF` with `1px` border `#E7E5E4` (`stone-200`).
- **Text Primary:** `#1C1917` (`stone-900`) — high legibility for step instructions.
- **Text Secondary:** `#57534E` (`stone-600`) — prep times, units, and subtle metadata.
- **Primary Accent (Terracotta / Chili):** `#C2410C` (`orange-700`, hover `#9A3412`) — primary actions, active filters, "Start Cook Mode".
- **Secondary Accent (Herb / Pandan Green):** `#15803D` (`green-700`) — checked ingredients, completed steps, budget-friendly badges.
- **Warning / Timer Active:** `#D97706` (`amber-600`) — running step timers and beginner safety tips.

---

## 3. Typography & Hierarchy
- **Font Stack:** Clean geometric sans-serif (`Plus Jakarta Sans` or system UI stack) paired with tabular numbers (`tabular-nums`) for ingredient quantities, prep times, and countdown timers.
- **Page Title (Recipe Name):** `1.75rem`–`2.25rem` (`text-3xl font-bold tracking-tight`).
- **Section Headings:** `1.25rem` (`text-xl font-semibold`).
- **Standard Body / Ingredients:** `1rem` (`text-base leading-relaxed`).
- **Cook Mode Step Text:** `1.25rem`–`1.375rem` (`text-xl leading-relaxed`) so users can read steps from arm's length without scrolling constantly.

---

## 4. Key Screen Layouts & Components

### A. Navigation Header (Minimal)
- Sticky top bar (`h-14`), subtle backdrop blur, max-width `1120px`.
- Left: App name + simple warm icon.
- Right: Only 2 links — **Explore** (`/`) and **Saved** (`/saved` with live `localStorage` count badge).

### B. Discovery & Filter Bar (`/`)
- **Hero Strip (Compact):** One-line value prop (*"Simple, budget-friendly meals from around the world—made for your first kitchen."*) + search input.
- **Filter Controls (Horizontal scroll on mobile):**
  1. **Region Pills:** `All`, `Southeast Asian`, `East Asian`, `Mediterranean`, `Western`.
  2. **Gear Filter:** `One-Pan`, `Rice Cooker`, `No Oven`, `Single Pot`.
  3. **"What's in my kitchen?" Quick Chips:** Common staples (`Eggs`, `Rice`, `Garlic`, `Chicken`, `Noodles`, `Soy Sauce`, `Tomatoes`) that filter matching recipes live.
- **Recipe Card Grid:** `1 col` mobile → `2 cols` tablet → `3 cols` desktop (`gap-6`).
  - Card anatomy: `4:3` dish photo + top-left **Region badge** + top-right **Bookmark button** → Dish Title → Compact meta row (`20m` • `$` • `One-Pan`).

### C. Recipe Detail & Cook Mode (`/recipes/[slug]`)
- **Header:** Title, Region & Cuisine tags, total time, budget tier, and primary CTA button: **"Enter Cook Mode"**.
- **2-Column Split on Desktop (Stacked on Mobile):**
  - **Left Column (Ingredients):** Sticky portion scaler (`1x`, `2x`, `3x`) updating amounts with `tabular-nums`, plus tappable checkboxes that strike through prepped items.
  - **Right Column (Steps):** Numbered cards with bold action verbs, highlighted **Beginner Tip** callout boxes (soft amber tint), and interactive **Timer Pills** (e.g., `⏱ 3:00` → click to start/pause/reset with subtle visual pulse + Web Audio chime when done).
- **Cook Mode Overlay / Toggle:** Hides site navigation and sidebars, enlarges step text, and provides `Previous Step` / `Next Step` bottom thumb buttons.

---

## 5. Micro-Interactions & States
- **Empty Filter State:** Friendly message (*"No exact matches for that combo"*) with a single **"Reset all filters"** button.
- **Saved State (`/saved`):** Clean grid of bookmarked dishes; if empty, show a helpful prompt linking back to quick starter recipes.
- **Accessibility:** Visible focus rings (`focus-visible:ring-2 ring-orange-600`), semantic `<button>` elements for all toggles/timers, and `aria-live` updates when timers finish.
