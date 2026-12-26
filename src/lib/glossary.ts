/** Words a first-time cook may not know, in the method's own sense. Longest first where they overlap. */
const TERMS: [RegExp, string, string][] = [
  [/medium-low heat/i, 'Medium-low heat', 'About a third of the way up the dial. Food cooks gently with only a faint sizzle.'],
  [/medium-high heat/i, 'Medium-high heat', 'About two thirds of the way up the dial. Food sizzles straight away but does not smoke.'],
  [/medium heat/i, 'Medium heat', 'The middle of the dial. A piece of onion dropped in should sizzle steadily, not spit.'],
  [/low heat/i, 'Low heat', 'Near the bottom of the dial. Food softens slowly and hardly makes a sound.'],
  [/high heat/i, 'High heat', 'Near the top of the dial. The pan should be hot before food goes in. Stay with it, because food burns quickly.'],
  [/simmer/i, 'Simmer', 'Cook in liquid that is just below boiling. You should see small bubbles, not big rolling ones.'],
  [/\bsear\b/i, 'Sear', 'Brown the outside quickly in a very hot pan. Leave it still so a crust can form.'],
  [/marinat(e|ing)/i, 'Marinate', 'Leave food in a sauce or seasoning so it takes on flavour before cooking.'],
  [/stir-fry/i, 'Stir-fry', 'Cook small pieces over high heat and keep them moving the whole time.'],
  [/\bseason\b/i, 'Season', 'Add salt and pepper a pinch at a time. Taste cooked food between pinches.'],
  [/until fragrant/i, 'Until fragrant', 'Until you can clearly smell it, usually 30 to 60 seconds. Move on before it browns.'],
  [/\btoss(?=\b)/i, 'Toss', 'Lift and turn everything together until it is evenly coated or mixed.'],
  [/\bwhisk\b/i, 'Whisk', 'Beat quickly with a whisk or fork until smooth, with no lumps.'],
  [/\bwilts?(ed)?\b/i, 'Wilt', 'Leaves turn soft and shrink. It takes a minute or two in a hot pan.'],
  [/\bchar(red)?\b/i, 'Char', 'Let the surface blacken in spots over very high heat. It adds a smoky taste.'],
  [/\bzest\b/i, 'Zest', 'The thin coloured skin of a lemon or lime, grated off. Stop at the white part, which is bitter.'],
  [/\bknob\b/i, 'Knob', 'A small lump of butter, about 1 tablespoon.'],
  [/\bsplash\b/i, 'Splash', 'A quick pour, about 1 to 2 tablespoons.'],
  [/\bskim(ming)?\b/i, 'Skim', 'Lift foam or fat off the surface with a spoon and throw it away.'],
  [/\bhot grill\b/i, 'Grill', 'The heating element at the top of the oven. Some ovens call it the broiler.'],
  [/\bfold\b/i, 'Fold', 'Lift one side over the other gently, without pressing.'],
];

export type Part = { text: string } & ({ kind: 'text' } | { kind: 'temperature'; celsius: number } | { kind: 'term'; term: string; meaning: string });

/** Splits instructions into plain text, temperatures and explained words. Each word is explained once per recipe. */
export function explain(instructions: string[]): Part[][] {
  const seen = new Set<string>();
  return instructions.map((instruction) => {
    const marks: { at: number; part: Part }[] = [];
    for (const match of instruction.matchAll(/(\d+)°C/g)) {
      marks.push({ at: match.index, part: { kind: 'temperature', text: match[0], celsius: Number(match[1]) } });
    }
    for (const [pattern, term, meaning] of TERMS) {
      const match = pattern.exec(instruction);
      if (!match || seen.has(term)) continue;
      if (marks.some(({ at, part }) => match.index < at + part.text.length && at < match.index + match[0].length)) continue;
      seen.add(term);
      marks.push({ at: match.index, part: { kind: 'term', text: match[0], term, meaning } });
    }
    const parts: Part[] = [];
    let from = 0;
    for (const { at, part } of marks.sort((a, b) => a.at - b.at)) {
      if (at > from) parts.push({ kind: 'text', text: instruction.slice(from, at) });
      parts.push(part);
      from = at + part.text.length;
    }
    if (from < instruction.length) parts.push({ kind: 'text', text: instruction.slice(from) });
    return parts;
  });
}
