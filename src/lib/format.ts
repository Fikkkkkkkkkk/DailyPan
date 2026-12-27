import type { Equipment } from './recipe-schema';

const SYMBOLS: Record<number, string> = {
  0: '', 0.125: '⅛', 0.25: '¼', 0.333: '⅓', 0.5: '½', 0.667: '⅔', 0.75: '¾', 1: '',
};
const HALVES = [0, 0.5, 1];
const QUARTERS = [0, 0.25, 0.5, 0.75, 1];
const CUPS = [0, 0.25, 0.333, 0.5, 0.667, 0.75, 1];
const PINCHES = [0, 1];
const METRIC = new Set(['g', 'kg', 'ml', 'litre']);
const PLURALS: Record<string, string> = {
  cup: 'cups', clove: 'cloves', slice: 'slices', stick: 'sticks', sprig: 'sprigs', tin: 'tins',
  pouch: 'pouches', leaf: 'leaves', handful: 'handfuls', bunch: 'bunches', pinch: 'pinches', litre: 'litres', packet: 'packets',
};

export type Units = 'metric' | 'us';

/** Weights and volumes in US units. Spoons, cups and countable units are the same in both. */
function toUs(amount: number, unit: string): [number, string] {
  if (unit === 'g') return amount >= 450 ? [amount / 453.6, 'lb'] : [amount / 28.35, 'oz'];
  if (unit !== 'ml') return [amount, unit];
  // 100 ml is nowhere near a cup measure, so small volumes that fit none go in spoons.
  const cups = amount / 240;
  return cups > 0.45 || CUPS.some((size) => size && Math.abs(cups / size - 1) < 0.05) ? [cups, 'cup'] : [amount / 15, 'tbsp'];
}

/** A scaled amount in the unit people would reach for: 0.25 litre is 250 ml, ¼ tbsp is ¾ tsp. */
function inBestUnit(amount: number, unit: string): [number, string] {
  if (unit === 'kg' && amount < 1) return [amount * 1000, 'g'];
  if (unit === 'litre' && amount < 1) return [amount * 1000, 'ml'];
  if (unit === 'cup' && amount < 0.24) return [amount * 16, 'tbsp'];
  if (unit === 'tbsp' && amount < 0.99 && Math.abs(amount - 0.5) > 0.01) return [amount * 3, 'tsp'];
  return [amount, unit];
}

/** Scale and format a quantity: (1.5, "tbsp", 3) -> "4 ½ tbsp". `null` -> "to taste". */
export function formatQuantity(amount: number | null, unit: string, scale = 1, units: Units = 'metric'): string {
  if (amount === null) return 'to taste';
  const grams = unit === 'kg' ? 'g' : unit === 'litre' ? 'ml' : '';
  const [total, name] =
    units === 'us' ? toUs(amount * scale * (grams ? 1000 : 1), grams || unit) : inBestUnit(amount * scale, unit);
  // Recipes say "225 g"; a scaled 168.75 g is easier to weigh as 170 g.
  const rounded = scale !== 1 && (name === 'g' || name === 'ml') ? roundWeight(total) : total;
  const text = METRIC.has(name) ? String(Number(rounded.toFixed(2))) : formatFraction(rounded, name);
  const isPlural = !/^([⅛¼⅓½⅔¾]|1)$/.test(text) && total > 0.9;
  return `${text} ${isPlural ? (PLURALS[name] ?? name) : name}`.trim();
}

/** Steps of 5, or of 1 for small amounts. */
export const roundWeight = (value: number): number =>
  value < 20 ? Math.max(1, Math.round(value)) : Math.round(value / 5) * 5;

/** Nearest amount a spoon, cup, scale or knife can measure. */
function formatFraction(value: number, unit: string): string {
  if (unit === 'tsp' && value < 0.19) return '⅛';
  const steps =
    unit === 'cup' ? CUPS
    : unit === 'pinch' ? PINCHES
    : unit === 'tsp' || unit === 'tbsp' || unit === 'lb' ? QUARTERS
    // Below one, a quarter of an onion still makes sense. A quarter of a garlic clove does not.
    : (unit === '' && value < 1) || (unit === 'oz' && value < 4) ? QUARTERS
    : HALVES;
  const whole = Math.floor(value);
  const rest = value - whole;
  const nearest = steps.reduce((best, next) => (Math.abs(rest - next) < Math.abs(rest - best) ? next : best));
  const base = nearest === 1 ? whole + 1 : whole;
  // Never round an ingredient away.
  return [base || '', SYMBOLS[nearest]].filter(Boolean).join(' ') || SYMBOLS[steps[1] ?? 1] || '1';
}

/** Oven temperatures, to the nearest mark on a US oven dial: 180 -> "350°F". */
export const formatTemperature = (celsius: number, units: Units): string =>
  units === 'us' ? `${Math.round((celsius * 1.8 + 32) / 25) * 25}°F` : `${celsius}°C`;

/** 185 -> "3:05", 3600 -> "1:00:00". */
export function formatClock(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
}

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  'one-pan': 'One pan',
  'rice-cooker': 'Rice cooker',
  'no-oven': 'No oven',
  pot: 'One pot',
};

/** Gear worth showing, with the name of its icon: an oven is only mentioned when the recipe needs one. */
export function gear(equipment: Equipment[]): { icon: Equipment | 'oven'; label: string }[] {
  const items = equipment.filter((item) => item !== 'no-oven').map((icon) => ({ icon, label: EQUIPMENT_LABELS[icon] }));
  if (!equipment.includes('no-oven')) return [...items, { icon: 'oven', label: 'Needs oven' }];
  return items.length ? items : [{ icon: 'no-oven', label: EQUIPMENT_LABELS['no-oven'] }];
}
export const gearLabels = (equipment: Equipment[]): string[] => gear(equipment).map(({ label }) => label);
