// Turns the rows of the recipe spreadsheet into items of the base recipe catalog (RF-ALI-RECEITA-011,
// RN-ALI-RECEITA-013): each ingredient becomes a food of the base food catalog in grams or milliliters, the meals come
// from the planning sheets, and a recipe with any ingredient that has no match stays out, in the list for review.
// Only the generic name, the servings and the ingredients with quantities go in (DEC-521).
import type { Row, Sheet } from './planilha.ts';

export interface CatalogFood {
  readonly foodId: string;
  readonly name: string;
  readonly state: 'solid' | 'liquid';
  readonly measures: ReadonlyArray<{ readonly name: string; readonly baseAmount: number }>;
}

export interface IngredientMatch {
  readonly nomes: ReadonlyArray<string>;
  readonly foodId: string;
  readonly medidas?: Readonly<Partial<Record<Unit, number>>>;
}

export interface Matches {
  /** Not bought nor eaten as a food, so never an ingredient of the recipe (water). */
  readonly semCompra: ReadonlyArray<string>;
  readonly ingredientes: ReadonlyArray<IngredientMatch>;
}

export interface Dish {
  readonly id: string;
  readonly 'pt-BR': string;
  readonly 'en-US': string;
  readonly planilha: ReadonlyArray<string>;
  readonly rendimento?: number;
}

export interface BaseRecipeIngredient {
  readonly foodId: string;
  readonly measureId: 'gram' | 'milliliter';
  readonly quantity: number;
}

/** Item of the artifact, in the names shape of the base foods (`name` in en-US, `names` for the other languages). */
export interface BaseRecipe {
  readonly recipeId: string;
  readonly name: string;
  readonly names: { readonly 'pt-BR': string };
  readonly servings: number;
  readonly meals: ReadonlyArray<string>;
  readonly ingredients: ReadonlyArray<BaseRecipeIngredient>;
  /** Address of the original recipe: internal, never shown in the app nor to the assistant (DEC-521). */
  readonly sourceUrl: string | null;
  readonly active: true;
  readonly origin: 'carga';
}

export interface Review {
  readonly recipe: string;
  readonly reason: string;
}

export interface Result {
  readonly recipes: BaseRecipe[];
  /** Recipes that did not enter, with everything that is missing in each. */
  readonly review: Review[];
  /** Ingredients left out of recipes that entered: no quantity ("a gosto"), optional, or water. */
  readonly omitted: Review[];
}

export type Unit = 'g' | 'mL' | 'litro' | 'xicara' | 'colher-sopa' | 'colher-cha' | 'dente' | 'unidade' | 'maco' | 'ramo' | 'talo' | 'lata' | 'pitada' | 'fio';

export interface ParsedIngredient {
  readonly name: string;
  readonly amounts: ReadonlyArray<{ readonly quantity: number; readonly unit: Unit }>;
  /** Weight or volume the spreadsheet itself writes, in g or mL. */
  readonly stated: number | null;
}

export const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const FRACTIONS: Readonly<Record<string, string>> = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅛': '1/8' };
const NUMBER = String.raw`(?:\d+ )?\d+/\d+|\d+(?:[.,]\d+)?`;
const QUANTITY = new RegExp(String.raw`^(${NUMBER})(?:\s*(?:a|-|–)\s*(${NUMBER}))?\s*`);

/** "1½" -> "1 1/2", so every quantity reads the same way. */
const plainFractions = (text: string): string => text.replace(/(\d)? ?([½⅓⅔¼¾⅛])/g, (_, whole: string | undefined, f: string) => `${whole ?? ''} ${FRACTIONS[f]}`);

const toNumber = (text: string): number =>
  text
    .split(' ')
    .map((part) => {
      const [top, bottom] = part.replace(',', '.').split('/').map(Number);
      return bottom ? (top ?? 0) / bottom : (top ?? 0);
    })
    .reduce((a, b) => a + b, 0);

const UNITS: ReadonlyArray<readonly [RegExp, Unit, number]> = [
  [/^g\b/, 'g', 1],
  [/^ml\b/, 'mL', 1],
  [/^lb\b/, 'g', 453.6],
  [/^oz\b/, 'g', 28.35],
  [/^litros?\b/, 'litro', 1],
  [/^xicaras?(?: \(cha\))?/, 'xicara', 1],
  [/^colher(?:es)? \(?sopa\)?/, 'colher-sopa', 1],
  [/^colher(?:es)? \(?cha\)?/, 'colher-cha', 1],
  [/^dentes?\b/, 'dente', 1],
  [/^unidades?\b/, 'unidade', 1],
  [/^macos?\b/, 'maco', 1],
  [/^ramos?\b/, 'ramo', 1],
  [/^talos?\b/, 'talo', 1],
  [/^latas?\b/, 'lata', 1],
  [/^pitadas?\b/, 'pitada', 1],
  [/^fios?\b/, 'fio', 1],
];

interface Amount {
  readonly quantity: number;
  readonly unit: Unit;
  readonly rest: string;
}

/** Reads "2 xícaras (chá) de arroz" (already normalized) into 2, cup and "arroz"; a range counts as its middle. */
function readAmount(text: string): Amount | null {
  const m = QUANTITY.exec(text);
  if (!m?.[1]) return null;
  const quantity = m[2] ? (toNumber(m[1]) + toNumber(m[2])) / 2 : toNumber(m[1]);
  let rest = text.slice(m[0].length).replace(/^de /, '');
  for (const [pattern, unit, factor] of UNITS) {
    const found = pattern.exec(rest);
    if (!found) continue;
    rest = rest.slice(found[0].length).trim().replace(/^d[ea] /, '');
    // "400g a 500g": the unit sits on both ends of the range.
    const upper = /^a (\d+(?:[.,]\d+)?) ?g\b/.exec(rest);
    if (unit === 'g' && upper?.[1]) return { quantity: (quantity * factor + toNumber(upper[1])) / 2, unit, rest: rest.slice(upper[0].length).trim() };
    return { quantity: quantity * factor, unit, rest };
  }
  return { quantity, unit: 'unidade', rest };
}

const statedWeight = (text: string): number | null => {
  const m = /\(?~?(\d+(?:[.,]\d+)?) ?(g|ml)\b/.exec(text);
  return m?.[1] ? toNumber(m[1]) : null;
};

/** Parts of a dish written inside the list ("Molho Caesar: ..."), not ingredients ("Molho inglês: ..."). */
const SECTION = /^(?:molho(?: caesar| grego)?|croutons(?: \([^)]*\))?): /;

/** Commas separate the ingredients inside a section when a quantity follows them. */
const splitList = (cell: string): string[] =>
  normalize(plainFractions(cell).replace(/~\s*/g, '~'))
    .split(';')
    .flatMap((part) => {
      const text = part.trim();
      const section = SECTION.exec(text);
      return section ? text.slice(section[0].length).split(/, (?=\d)(?![^(]*\))/) : [text];
    })
    .map((t) => t.trim())
    .filter((t) => t !== '');

const withoutParentheses = (text: string): string =>
  text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^d[ea] /, '');

export type Parsed = ParsedIngredient | { readonly omitted: string; readonly why: string };

/** One ingredient as the spreadsheet writes it: "Nome: quantidade" or "quantidade de nome". */
export function parseIngredient(source: string): Parsed {
  const text = source.replace(/\((?:opcional)[^)]*:[^)]*\)/g, '').trim();
  if (/\bopcional\b/.test(text)) return { omitted: source, why: 'opcional' };
  // "caldo de 1/2 limao", "raspas de 1 limao", "raspas e caldo de 1 limao": the fruit's juice or zest.
  const citrus = new RegExp(String.raw`^(raspas e caldo|caldo|raspas) de (${NUMBER}) limao`).exec(text);
  if (citrus?.[2]) return { name: citrus[1] === 'raspas' ? 'raspas de limao' : 'suco de limao', amounts: [{ quantity: toNumber(citrus[2]), unit: 'unidade' }], stated: null };

  const direct = readAmount(text);
  if (direct) {
    const amounts = [{ quantity: direct.quantity, unit: direct.unit }];
    let rest = direct.rest;
    while (rest.startsWith('+ ')) {
      const more = readAmount(rest.slice(2));
      if (!more) break;
      amounts.push({ quantity: more.quantity, unit: more.unit });
      rest = more.rest;
    }
    return { name: rest, amounts, stated: statedWeight(rest) };
  }
  const colon = text.lastIndexOf(': ');
  const amount = colon > 0 ? readAmount(text.slice(colon + 2)) : null;
  if (!amount) return { omitted: source, why: 'sem quantidade' };
  return { name: text.slice(0, colon), amounts: [{ quantity: amount.quantity, unit: amount.unit }], stated: statedWeight(amount.rest) };
}

export const parseIngredients = (cell: string): Parsed[] => splitList(cell).map(parseIngredient);

const startsWithName = (text: string, name: string): boolean => text.startsWith(name) && !/[\w-]/.test(text[name.length] ?? '');

/** The entry whose name is the longest start of the text. */
function longestStart<T>(text: string, entries: ReadonlyArray<T>, namesOf: (entry: T) => ReadonlyArray<string>): T | undefined {
  let best: T | undefined;
  let length = 0;
  for (const entry of entries) {
    for (const name of namesOf(entry)) {
      if (name.length > length && startsWithName(text, name)) {
        best = entry;
        length = name.length;
      }
    }
  }
  return best;
}

/** "queijo coalho ou muçarela ralado": the first alternative that has a match is the one used. */
const alternatives = (name: string): string[] => withoutParentheses(name).split(/ ou |\//).map((t) => t.trim());

/** Names of the household measures in the USDA portions of a food. */
const USDA_MEASURES: Readonly<Partial<Record<Unit, RegExp>>> = {
  xicara: /^cup\b/i,
  'colher-sopa': /^(tbsp|tablespoon)\b/i,
  'colher-cha': /^(tsp|teaspoon)\b/i,
};

function gramsPer(unit: Unit, match: IngredientMatch, food: CatalogFood): number | null {
  if (unit === 'g' || unit === 'mL') return 1;
  const written = match.medidas?.[unit];
  if (written) return written;
  const usda = USDA_MEASURES[unit];
  return (usda && food.measures.find((m) => usda.test(m.name))?.baseAmount) || null;
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

export const MEAL_GROUPS = { breakfast: ['breakfast'], main: ['lunch', 'dinner'] } as const;

const servingsOf = (text: string): number | null => {
  const m = new RegExp(String.raw`(${NUMBER})(?: a (${NUMBER}))? porc`).exec(normalize(text).replace('~', ''));
  if (!m?.[1]) return null;
  return Math.round(m[2] ? (toNumber(m[1]) + toNumber(m[2])) / 2 : toNumber(m[1]));
};

/** Data rows below the header that has `label`, each cell under its header. */
function table(sheet: Sheet, label: string): Row[] {
  const at = sheet.rows.findIndex((r) => Object.values(r).includes(label));
  const header = sheet.rows[at];
  if (!header) return [];
  return sheet.rows.slice(at + 1).map((r) => Object.fromEntries(Object.entries(r).map(([column, value]) => [header[column] ?? column, value])));
}

const NAME = 'Nome da Receita';
const YIELD = 'Rendimento / Quantidade Base';
const INGREDIENTS = 'Ingredientes e Quantidades (Receita Base)';
const LINK = 'Link de Preparo';
const MEAL = 'Refeição';

/** Meals of each dish in the planning sheets; a cell may list more than one dish ("Arroz branco (100 g) + Feijão caseiro"). */
function plannedMeals(sheets: ReadonlyArray<Sheet>, dishes: ReadonlyArray<Dish>): Map<string, Set<keyof typeof MEAL_GROUPS>> {
  const planned = new Map<string, Set<keyof typeof MEAL_GROUPS>>();
  for (const row of sheets.flatMap((s) => table(s, MEAL))) {
    const group = normalize(row[MEAL] ?? '').startsWith('cafe') ? 'breakfast' : 'main';
    for (const [column, value] of Object.entries(row)) {
      if (column === MEAL) continue;
      for (const part of normalize(value).split(' + ')) {
        const dish = longestStart(part, dishes, (d) => d.planilha);
        if (dish) planned.set(dish.id, (planned.get(dish.id) ?? new Set()).add(group));
      }
    }
  }
  return planned;
}

export function mapRecipes(sheets: ReadonlyArray<Sheet>, foods: ReadonlyMap<string, CatalogFood>, matches: Matches, dishes: ReadonlyArray<Dish>): Result {
  const recipes: BaseRecipe[] = [];
  const review: Review[] = [];
  const omitted: Review[] = [];
  const planned = plannedMeals(sheets, dishes);
  const seen = new Set<string>();
  for (const row of sheets.flatMap((s) => table(s, NAME))) {
    const written = row[NAME];
    if (!written || !row[INGREDIENTS]) continue;
    const dish = longestStart(normalize(written), dishes, (d) => d.planilha);
    if (!dish) {
      review.push({ recipe: written, reason: 'prato sem nome genérico em `pratos.json`' });
      continue;
    }
    // The same dish comes back in the sheets of the other months; the first one is the recipe.
    if (seen.has(dish.id)) continue;
    seen.add(dish.id);

    const name = dish['pt-BR'];
    const missing: string[] = [];
    const left: Review[] = [];
    const amounts = new Map<string, number>();
    for (const parsed of parseIngredients(row[INGREDIENTS])) {
      if ('omitted' in parsed) {
        left.push({ recipe: name, reason: `${parsed.omitted}: ${parsed.why}` });
        continue;
      }
      if (alternatives(parsed.name).slice(0, 1).some((n) => matches.semCompra.some((w) => startsWithName(n, w)))) {
        left.push({ recipe: name, reason: `${withoutParentheses(parsed.name)}: água não é um ingrediente de compra` });
        continue;
      }
      let match: IngredientMatch | undefined;
      for (const n of alternatives(parsed.name)) match ??= longestStart(n, matches.ingredientes, (i) => i.nomes);
      const food = match && foods.get(match.foodId);
      if (!match || !food) {
        missing.push(`${withoutParentheses(parsed.name)}: sem par no catálogo base`);
        continue;
      }
      let total: number | null = parsed.stated;
      if (total === null) {
        total = 0;
        for (const a of parsed.amounts) {
          const each = gramsPer(a.unit, match, food);
          total = each === null || total === null ? null : total + a.quantity * each;
        }
      }
      if (total === null) {
        missing.push(`${withoutParentheses(parsed.name)}: sem peso para a medida ${parsed.amounts.map((a) => a.unit).join(', ')}`);
        continue;
      }
      amounts.set(food.foodId, (amounts.get(food.foodId) ?? 0) + total);
    }
    const servings = dish.rendimento ?? servingsOf(row[YIELD] ?? '');
    if (!servings) missing.push('sem rendimento em porções');
    if (amounts.size === 0 && missing.length === 0) missing.push('sem ingredientes');
    if (missing.length > 0 || !servings) {
      for (const reason of missing) review.push({ recipe: name, reason });
      continue;
    }
    omitted.push(...left);
    const groups = planned.get(dish.id) ?? new Set(['main' as const]);
    recipes.push({
      recipeId: `receita-${dish.id}`,
      name: dish['en-US'],
      names: { 'pt-BR': name },
      servings,
      meals: (['breakfast', 'main'] as const).filter((g) => groups.has(g)).flatMap((g) => MEAL_GROUPS[g]).sort((a, b) => MEAL_ORDER.indexOf(a) - MEAL_ORDER.indexOf(b)),
      ingredients: [...amounts].map(([foodId, quantity]) => ({ foodId, measureId: foods.get(foodId)?.state === 'liquid' ? 'milliliter' : 'gram', quantity: Math.max(0.1, round1(quantity)) })),
      sourceUrl: /https?:\/\/\S+/.exec(row[LINK] ?? '')?.[0] ?? null,
      active: true,
      origin: 'carga',
    });
  }
  recipes.sort((a, b) => (a.recipeId < b.recipeId ? -1 : 1));
  return { recipes, review, omitted };
}

const MEAL_ORDER: ReadonlyArray<string> = ['breakfast', 'lunch', 'dinner'];
