import type { Equipment } from './recipe-schema';

const FRACTIONS: [number, string][] = [
  [0, ''], [1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 8, '⅜'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾'], [1, ''],
];
const METRIC = new Set(['g', 'kg', 'ml', 'litre']);
const PLURALS: Record<string, string> = {
  cup: 'cups', clove: 'cloves', slice: 'slices', stick: 'sticks', sprig: 'sprigs', tin: 'tins',
  pouch: 'pouches', leaf: 'leaves', handful: 'handfuls', bunch: 'bunches', pinch: 'pinches', litre: 'litres', packet: 'packets',
};

/** Scale and format a quantity: (1.5, "tbsp", 3) -> "4 ½ tbsp". `null` -> "to taste". */
export function formatQuantity(amount: number | null, unit: string, scale = 1): string {
  if (amount === null) return 'to taste';
  const total = amount * scale;
  const label = total > 1 ? (PLURALS[unit] ?? unit) : unit;
  return `${formatNumber(total, METRIC.has(unit))} ${label}`.trim();
}

function formatNumber(value: number, metric: boolean): string {
  if (!metric) {
    const whole = Math.floor(value);
    const match = FRACTIONS.find(([fraction]) => Math.abs(value - whole - fraction) < 0.02);
    if (match) {
      const base = match[0] === 1 ? whole + 1 : whole;
      return [base || '', match[1]].filter(Boolean).join(' ');
    }
  }
  return String(Number(value.toFixed(2)));
}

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

/** Gear worth showing: an oven is only mentioned when the recipe needs one. */
export function gearLabels(equipment: Equipment[]): string[] {
  const gear = equipment.filter((item) => item !== 'no-oven').map((item) => EQUIPMENT_LABELS[item]);
  return equipment.includes('no-oven') ? (gear.length ? gear : ['No oven']) : [...gear, 'Needs oven'];
}
