// Pieces the recipe screens share: the warning badges of a card, the calorie panel with the split, the facts.

import { Badge, MacroSplit, type NutritionFactsRow } from '@mfp/ui';
import { calorieSplit, type Macros, type RecipeDetail, type RecipeSummary } from '../../../domain/recipe.ts';
import { allergenName, grams, kcal, lower, num, nutrientName, NUTRIENT_ORDER, nutrientParent, nutrientUnit, percent } from './format.ts';
import { t } from './texts.ts';

/** RF-ALI-RESTRICAO-005 C02: "Contém leite · Guilherme" when the user excludes it, "Contém ovo" otherwise. */
export function AllergenBadges({ allergens, excluded, member }: { readonly allergens: readonly string[]; readonly excluded: readonly string[]; readonly member: string }) {
  if (allergens.length === 0) return null;
  return (
    <div className="mfp-nutri-chips">
      {allergens.map((a) => (
        <Badge key={a} tone="warning">
          {excluded.includes(a) ? t.recipes.containsFor(lower(allergenName(a)), member) : t.nutrition.contains(lower(allergenName(a)))}
        </Badge>
      ))}
    </div>
  );
}

/** "4 porções · 40 min · 620 kcal por porção". */
export function summaryNote(r: Pick<RecipeSummary, 'servings' | 'prepMinutes' | 'perServing'>, prep: (m: number) => string): string {
  return [r.servings ? t.recipes.servingsCount(String(r.servings)) : null, r.prepMinutes ? prep(r.prepMinutes) : null, t.nutrition.kcalPerServing(kcal(r.perServing.kcal))].filter(Boolean).join(' · ');
}

export const macroLine = (m: Macros) => t.recipes.macroLine(num(m.proteinG, 0), num(m.carbsG, 0), num(m.fatG, 0));

export function SplitOf({ values }: { readonly values: Macros }) {
  const s = calorieSplit(values);
  if (s.carbs + s.protein + s.fat === 0) return null;
  return (
    <MacroSplit
      label={t.nutrition.splitLabel(String(s.carbs), String(s.protein), String(s.fat))}
      rows={[
        { kind: 'carbs', label: t.nutrition.carbs, percent: s.carbs, percentText: percent(s.carbs), amount: `${grams(values.carbsG)} g` },
        { kind: 'protein', label: t.nutrition.protein, percent: s.protein, percentText: percent(s.protein), amount: `${grams(values.proteinG)} g` },
        { kind: 'fat', label: t.nutrition.fat, percent: s.fat, percentText: percent(s.fat), amount: `${grams(values.fatG)} g` },
      ]}
    />
  );
}

const CORE = ['carbohydrate', 'protein', 'fat'] as const;

/** RF-ALI-RECEITA-009 C02: the facts of one serving; a nutrient some ingredient lacks gets "*". */
export function factsRows(recipe: Pick<RecipeDetail, 'perServing' | 'nutrientsPerServing' | 'partialNutrients'>): NutritionFactsRow[] {
  const informed = recipe.nutrientsPerServing ?? {};
  const partial = new Set(recipe.partialNutrients ?? []);
  const label = (id: string) => (partial.has(id) ? `${nutrientName(id)} *` : nutrientName(id));
  const value = (id: string, n: number) => `${num(n)} ${nutrientUnit(id)}`;
  const ids = Object.keys(informed).sort((a, b) => NUTRIENT_ORDER.indexOf(a) - NUTRIENT_ORDER.indexOf(b));
  const children = (parent: string) => ids.filter((id) => nutrientParent(id) === parent).map((id): NutritionFactsRow => ({ id, label: label(id), value: value(id, informed[id]!), level: 'child' }));
  const core = { carbohydrate: recipe.perServing.carbsG, protein: recipe.perServing.proteinG, fat: recipe.perServing.fatG };
  const rows: NutritionFactsRow[] = [{ id: 'energy', label: t.nutrition.calories, value: `${kcal(recipe.perServing.kcal)} kcal`, level: 'core' }];
  for (const id of CORE) rows.push({ id, label: nutrientName(id), value: value(id, core[id]), level: 'core' }, ...children(id));
  for (const id of ids) if (nutrientParent(id) === null && !(CORE as readonly string[]).includes(id) && id !== 'energy') rows.push({ id, label: label(id), value: value(id, informed[id]!) });
  return rows;
}
