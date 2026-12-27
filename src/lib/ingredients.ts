import type { Ingredient, RecipeData } from './recipe-schema.ts';
import { formatQuantity, roundWeight, type Units } from './format.ts';

export const AISLES = [
  'Fruit and vegetables', 'Meat and fish', 'Dairy and eggs', 'Rice, pasta and bread', 'Tins, sauces and jars', 'Spices, oils and baking',
] as const;
export type Aisle = (typeof AISLES)[number];

export interface Quantity {
  amount: number | null;
  unit: string;
}

/** Different spellings of one thing to buy. Left: name after `baseName`. Right: name on the shopping list. */
const SAME: Record<string, string> = {
  egg: 'eggs', 'egg white': 'eggs', cucumbers: 'cucumber', tomato: 'tomatoes', 'egg yolks': 'eggs', onion: 'onions', 'red onion': 'red onions', shallot: 'shallots', 'spring onion': 'spring onions',
  carrot: 'carrots', 'red peppers': 'red pepper', 'floury potatoes': 'potatoes', 'raw beetroot': 'beetroot', potato: 'potatoes', leek: 'leeks', lemon: 'lemons', lime: 'limes', avocado: 'avocados', aubergine: 'aubergines',
  'fresh ginger': 'ginger', 'ginger juice': 'ginger', 'fresh coriander': 'coriander', 'basil leaves': 'basil', 'sage leaves': 'sage',
  'tarragon leaves': 'tarragon', 'red chilli': 'red chillies', 'green chilli': 'green chillies', 'head of broccoli': 'broccoli',
  'baby spinach': 'spinach', 'cabbage': 'cabbage', 'butter beans': 'tinned butter beans', 'knobs of butter': 'butter', 'butter or ghee': 'butter',
  'ground black pepper': 'black pepper', pepper: 'black pepper', 'chilli flakes': 'chilli flakes', 'red chilli flakes': 'chilli flakes',
  'smoked paprika': 'smoked paprika', 'sweet smoked paprika': 'smoked paprika', harissa: 'harissa paste', cornflour: 'cornflour',
  oil: 'vegetable oil', 'olive or vegetable oil': 'vegetable oil', 'peanut or vegetable oil': 'vegetable oil',
  'rapeseed or vegetable oil': 'vegetable oil', 'sunflower oil': 'vegetable oil', 'extra virgin olive oil': 'olive oil',
  'raw peeled king prawns': 'raw peeled prawns', 'raw peeled tiger prawns': 'raw peeled prawns', 'skinless salmon fillets': 'salmon fillets',
  salmon: 'salmon fillets', 'chicken breast': 'chicken breasts', 'chicken breast or thigh': 'chicken breasts',
  'chicken thigh': 'boneless chicken thighs', bacon: 'bacon', 'smoked bacon': 'bacon', 'toasted sesame seeds': 'sesame seeds', 'bacon or pancetta': 'bacon', 'hot chicken stock': 'chicken stock',
  'hot vegetable stock': 'vegetable stock', 'vegetable stock cube': 'vegetable stock cubes', 'udon noodles': 'udon noodles',
  'ready-to-use udon noodles': 'udon noodles', 'pecorino or Parmesan': 'Parmesan', 'beef fillet or sirloin': 'beef steak',
  'beef sirloin': 'beef steak', 'chicken stock or dashi': 'chicken stock', 'beef stock or dashi': 'beef stock', 'sirloin steak': 'beef steak', 'Thai basil or basil leaves': 'Thai basil',
};
/** Shops sell whole ones, so chopped amounts become a rough count: [unit to buy, how many per spoon or cup]. */
const WHOLE: Record<string, { unit: string; per: Record<string, number> }> = {
  garlic: { unit: 'clove', per: { tsp: 1, tbsp: 3 } },
  onions: { unit: '', per: { cup: 1 } },
  shallots: { unit: '', per: { tbsp: 1 / 3 } },
  'spring onions': { unit: '', per: { tbsp: 0.5, cup: 4 } },
};
const TAP_WATER = new Set(['water', 'boiling water']);

/** First match wins. Anything unmatched is a tin, sauce or jar. */
const AISLE_RULES: [RegExp, Aisle][] = [
  [/^tinned|stock|sauce|passata|purée|coconut|peanut butter|olives|paste|salsa|mustard|ketchup|mayonnaise|sriracha|\bbeans in\b|treacle|syrup|honey|vinegar|mirin|sake|sherry|kecap|\bwine$|capers|sun-dried|kimchi|gochujang|pickled/i, 'Tins, sauces and jars'],
  [/\boil$|salt|^(black|white) pepper$|paprika|cumin|turmeric|cinnamon|^ground|allspice|oregano|seasoning|chilli (flakes|powder)|cayenne|garam|onion powder|sugar|flour$|bay leaves|sesame seeds|bouillon|peanuts|cashew|apricots|dried (red )?chillies|peppercorns|dried thyme|dried mint|curry powder|oats/i, 'Spices, oils and baking'],
  [/\b(rice|pasta|noodles|spaghetti|linguine|penne|farfalle|fettuccine|couscous|lentils|bread|breads|breadcrumbs|naan|buns|macaroni|tortillas|grains)\b/i, 'Rice, pasta and bread'],
  [/chicken|beef|pork|bacon|sausages|chorizo|pudding|prawns|salmon|fish|sea bass|haddock|\bcod\b/i, 'Meat and fish'],
  [/eggs|butter$|milk|cream|crème|yogurt|cheese|cheddar|feta|parmesan|mozzarella|gruyère|halloumi|paneer|tofu/i, 'Dairy and eggs'],
  [/./, 'Fruit and vegetables'],
];

/** "large onion, sliced (or a shallot)" -> "onion": no preparation, size or notes. */
export function baseName(name: string): string {
  return name
    .replace(/\s*\(.*?\)/g, '')
    .replace(/,.*$/, '')
    .replace(/^(large flat|long thin|thumb-sized piece of|large|medium|small|waxy) /, '')
    .trim();
}

/** What to buy for an ingredient, or `null` for tap water. */
export function shopItem({ name, amount, unit }: Ingredient): (Quantity & { label: string; aisle: Aisle }) | null {
  let label = baseName(name);
  if (TAP_WATER.has(label)) return null;
  label = SAME[label] ?? label;
  const tin = /\((\d+) g tin\)/.exec(name);
  if (tin) {
    if (!label.startsWith('tinned')) label = `tinned ${label}`;
    if (amount !== null) amount *= Number(tin[1]);
    unit = 'g';
  }
  const whole = WHOLE[label];
  const each = whole?.per[unit];
  if (whole && each && amount !== null) {
    amount *= each;
    unit = whole.unit;
  }
  const aisle = AISLE_RULES.find(([pattern]) => pattern.test(label))?.[1] ?? 'Fruit and vegetables';
  return { label, aisle, amount, unit };
}

const SMALLER: Record<string, [string, number]> = { kg: ['g', 1000], litre: ['ml', 1000], tbsp: ['tsp', 3] };

const MEASURED = new Set(['kg', 'litre', 'tbsp', 'tsp', 'cup']);
/** Nobody sells 1 ½ onions: things you count round up. */
const toBuy = (total: number, unit: string): number =>
  unit === 'g' || unit === 'ml' ? roundWeight(total) : MEASURED.has(unit) ? total : Math.ceil(total - 0.01);

/** Adds quantities up, merging units that convert: 2 tsp + 1 tbsp -> "1 tbsp + 2 tsp". `''` when only "to taste". */
export function addUp(quantities: Quantity[], units: Units = 'metric'): string {
  const totals = new Map<string, number>();
  for (const { amount, unit } of quantities) {
    if (amount === null) continue;
    const [base, factor] = SMALLER[unit] ?? [unit, 1];
    totals.set(base, (totals.get(base) ?? 0) + amount * factor);
  }
  return [...totals]
    .flatMap(([unit, total]): [string, number][] => {
      if (unit === 'g' && total >= 1000) return [['kg', total / 1000]];
      if (unit === 'ml' && total >= 1000) return [['litre', total / 1000]];
      if (unit !== 'tsp') return [[unit, total]];
      const spoons = Math.floor(total / 3 + 0.01);
      return [['tbsp', spoons], ['tsp', total - spoons * 3]];
    })
    .filter(([, total]) => total > 0.05)
    .map(([unit, total]) => formatQuantity(toBuy(total, unit), unit, 1, units))
    .join(' + ');
}

/** Too general to identify an ingredient, unless it is the main word of its name ("rice" in "jasmine rice"). */
const VAGUE = new Set(
  'a and or of to with fresh dried hot cold raw large small medium red green yellow white black brown dark light ground whole plain sweet extra virgin boiling cooked peeled skinless boneless bone-in baby king tiger mixed tinned unsalted roasted frozen instant thai chinese greek italian english vegetable juice flat wide rice sour soured water smooth smoked chopped egg spring sesame butter fish chilli stock pepper'.split(' '),
);
/** Never enough on their own: "the sauce" in a method is rarely the soy sauce. */
const NEVER = new Set(['sauce', 'paste', 'powder', 'seasoning', 'flake', 'seed', 'cream', 'juice']);
/** Skipped when looking for the main word: "chicken" in "chicken breast". */
const CUTS = new Set(['fillet', 'thigh', 'breast', 'drumstick', 'steak', 'sirloin', 'bulb', 'leaf', 'cube', 'mix']);
/** One word in the method that stands for several ingredients. */
const GROUPS: Record<string, RegExp> = {
  season: /^(salt|(ground )?black pepper|pepper)$/, salted: /^salt$/, herb: /basil|coriander|parsley|chives|tarragon/,
  spice: /cumin|masala|turmeric|chilli powder/, pasta: /spaghetti|penne|linguine|fettuccine|pasta\)/, cheese: /Parmesan|Stilton|Cheddar|Gruyère/,
  toast: /^bread/, beef: /^beef (?!stock)|sirloin/, vegetable: /vegetables?( mix)?$/, beansprout: /^bean sprouts/,
};
const PORTION = /^(half|third|quarter|remaining|rest|last|most|some|little|knob)$/;

function singular(word: string): string {
  if (/(ss|us)$/.test(word) || word.length < 4) return word;
  return word.replace(/^chillies$/, 'chilli').replace(/^leaves$/, 'leaf').replace(/(o|ch|sh)es$/, '$1').replace(/s$/, '');
}
/** Lower-case singular words. Punctuation stays, so phrases never run across it. Peppers are not pepper. */
const toWords = (text: string): string[] =>
  (text.toLowerCase().replace(/\b((red|green|yellow|mixed) peppers?|peppers)\b/g, 'capsicum').match(/[\p{L}'-]+|[.,]/gu) ?? []).map(singular);

/** For each step, the ingredients it uses. `part` means only some of the listed amount goes in here. */
export function stepIngredients({ ingredients, steps }: Pick<RecipeData, 'ingredients' | 'steps'>): { ingredient: Ingredient; part: boolean }[][] {
  const phrases = ingredients.map(({ name }) => toWords(baseName(name).replace(/^.* or (?=.*oil$)/, '').replace(/ (in|or|such as) .*$/, '')));
  const mains = phrases.map((phrase) => phrase.findLast((word) => !CUTS.has(word)) ?? '');

  /** Ingredients that a run of words in the method refers to. */
  function lookUp(run: string[]): number[] {
    const text = run.join(' ');
    const having = (test: (phrase: string[], index: number) => boolean): number[] =>
      phrases.flatMap((phrase, index) => (test(phrase, index) ? [index] : []));
    const exact = having((phrase) => phrase.join(' ') === text);
    if (exact.length) return exact;
    const unique = (found: number[]): number[] => (found.length === 1 ? found : []);
    if (run.length > 1) return unique(having((phrase) => phrase.join(' ').endsWith(` ${text}`)));
    const group = GROUPS[text];
    if (group) return ingredients.flatMap(({ name }, index) => (group.test(name.replace(/,.*$/, '')) ? [index] : []));
    if (NEVER.has(text)) return [];
    let main = having((_, index) => mains[index] === text);
    // Plain "oil" is the cooking oil, not the sesame oil for flavour.
    if (text === 'oil' && main.length > 1) main = main.filter((index) => !phrases[index]?.includes('sesame'));
    if (main.length) return unique(main);
    return VAGUE.has(text) ? [] : unique(having((phrase) => phrase.includes(text)));
  }

  /** Per step: ingredient index -> whether the step takes only a portion of it. */
  const mentions = steps.map(({ instruction }) => {
    const words = toWords(instruction);
    const found = new Map<number, boolean>();
    for (let at = 0; at < words.length; ) {
      let length = 4;
      let indexes: number[] = [];
      // Longest name first, so "spring onion" is never read as "onion".
      while (length > 0 && !(indexes = at + length <= words.length ? lookUp(words.slice(at, at + length)) : []).length) length--;
      const before = words.slice(Math.max(0, at - 5), at);
      const clause = before.slice(before.findLastIndex((word) => /^([.,]|fry|cook)$/.test(word)) + 1);
      const tapWater = words[at] === 'water' && /(\bof|\bunder|\bof cold|\bunder cold|\bcloudy)$/.test(clause.join(' '));
      if (!tapWater) {
        for (const index of indexes) {
          const portion = ingredients[index]?.amount !== null && clause.some((word) => PORTION.test(word));
          found.set(index, (found.get(index) ?? false) || portion);
        }
      }
      at += Math.max(length, 1);
    }
    return found;
  });

  return mentions.map((found, step) =>
    ingredients.flatMap((ingredient, index) => {
      if (!found.has(index)) return [];
      const first = !mentions.slice(0, step).some((earlier) => earlier.has(index));
      const split = mentions.some((mention) => mention.get(index));
      return first || found.get(index) ? [{ ingredient, part: split }] : [];
    }),
  );
}

/** Ingredients in the order the method needs them. Ones no step mentions go last. */
export function inOrderOfUse(recipe: Pick<RecipeData, 'ingredients' | 'steps'>): Ingredient[] {
  const order = stepIngredients(recipe).map((uses) => uses.map(({ ingredient }) => ingredient));
  const firstUse = (item: Ingredient): number => {
    const step = order.findIndex((items) => items.includes(item));
    return step < 0 ? order.length : step;
  };
  return recipe.ingredients.toSorted((a, b) => firstUse(a) - firstUse(b));
}

/**
 * What people ask to leave out. Sauces and stocks count too: oyster sauce is seafood, and most
 * Worcestershire sauces, Thai curry pastes and kimchi contain fish or shrimp.
 */
const CONTAINS: Record<string, RegExp> = {
  pork: /pork|bacon|pancetta|chorizo|black pudding/i,
  beef: /beef|sirloin|steak/i,
  chicken: /chicken/i,
  seafood: /prawn|shrimp|salmon|fish|tuna|pilchard|sea bass|haddock|\bcod\b|dashi|kimchi|oyster|worcestershire|thai (red|green) curry paste/i,
  eggs: /\beggs?\b|egg yolk|mayonnaise/i,
  dairy: /\bmilk\b|butter\b|cheese|cheddar|parmesan|pecorino|mozzarella|feta|halloumi|paneer|yogurt|\bcream\b|ghee|gruyère|crème|stilton|naan/i,
  nuts: /\b(peanut|cashew|almond|walnut|hazelnut|pistachio)s?\b/i,
};
const NOT_DAIRY = /coconut (milk|cream)|peanut butter|butter beans/i;
export const LEAVE_OUT = Object.keys(CONTAINS);

export function contains({ ingredients }: Pick<RecipeData, 'ingredients'>): string[] {
  return LEAVE_OUT.filter((kind) =>
    ingredients.some(({ name }) => CONTAINS[kind]?.test(name) && !(kind === 'dairy' && NOT_DAIRY.test(name))),
  );
}
