// Pieces the recipe screens share: the warning badges of a card, the calorie panel with the split, the facts.

import { Badge, Banner, BannerIcon, MacroSplit, type NutritionFactsRow } from '@mfp/ui';
import type { ReactNode } from 'react';
import { calorieSplit, restrictionConflicts, type Macros, type MemberRestrictions, type RecipeDetail, type RecipeSummary } from '../../../domain/recipe.ts';
import { RESTRICTIONS } from '../../../domain/reference-names.generated.ts';
import { WARNING_PATH } from './icons.tsx';
import { allergenName, grams, kcal, lower, num, nutrientName, NUTRIENT_ORDER, nutrientParent, nutrientUnit, percent, restrictionName } from './format.ts';
import { t } from './texts.ts';

/** RF-ALI-RESTRICAO-005 C02: "Contém leite · Guilherme" when the user excludes it, "Contém ovo" otherwise. */
export function AllergenBadges({ allergens, excluded, member, lead }: { readonly allergens: readonly string[]; readonly excluded: readonly string[]; readonly member: string; readonly lead?: ReactNode }) {
  if (allergens.length === 0 && !lead) return null;
  return (
    <div className="mfp-nutri-chips">
      {lead}
      {allergens.map((a) => (
        <Badge key={a} tone="warning">
          {excluded.includes(a) ? t.recipes.containsFor(lower(allergenName(a)), member) : t.nutrition.contains(lower(allergenName(a)))}
        </Badge>
      ))}
    </div>
  );
}

/** "4 porções", or "1 porção" (DIV-2473). */
export const servingsText = (servings: number) => (servings === 1 ? `1 ${t.nutrition.serving}` : t.recipes.servingsCount(String(servings)));

/** "4 porções · 40 min · 620 kcal por porção". */
export function summaryNote(r: Pick<RecipeSummary, 'servings' | 'prepMinutes' | 'perServing'>, prep: (m: number) => string): string {
  return [r.servings ? servingsText(r.servings) : null, r.prepMinutes ? prep(r.prepMinutes) : null, t.nutrition.kcalPerServing(kcal(r.perServing.kcal))].filter(Boolean).join(' · ');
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

/** The calories of one serving with their split, and how many servings the recipe yields. */
export function CaloriesPanel({ perServing, servings }: { readonly perServing: Macros; readonly servings: number }) {
  return (
    <section className="mfp-nutri-panel" aria-label={t.nutrition.calories}>
      <div className="mfp-nutri-row">
        <p className="mfp-nutri-big">
          {kcal(perServing.kcal)}
          <small>{t.recipes.perServingUnit}</small>
        </p>
        <span className="mfp-nutri-note">{t.recipes.yieldsShort(String(servings))}</span>
      </div>
      <SplitOf values={perServing} />
    </section>
  );
}

/** The restriction of the member that excludes the allergen ("intolerância à lactose"). */
const restrictionFor = (allergen: string, restrictions: readonly string[]) => restrictions.find((id) => (RESTRICTIONS.find((r) => r.id === id)?.allergens as readonly string[] | undefined)?.includes(allergen));

/** RF-ALI-RESTRICAO-005 C01: one warning for each allergen of the recipe the member excludes. */
export function RestrictionWarnings({ recipe, restrictions, member }: { readonly recipe: Parameters<typeof restrictionConflicts>[0]; readonly restrictions: MemberRestrictions | undefined; readonly member: string }) {
  if (!restrictions) return null;
  return restrictionConflicts(recipe, restrictions.excludedAllergens).map((c) => {
    const restriction = restrictionFor(c.allergen, restrictions.restrictions);
    const allergen = `${lower(allergenName(c.allergen))}${c.ingredients.length ? ` (${c.ingredients.map(lower).join(', ')})` : ''}`;
    return (
      <Banner key={c.allergen} tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
        {`${t.nutrition.restrictionWarning(allergen, restriction ? lower(restrictionName(restriction)) : lower(allergenName(c.allergen)), member)}.`}
      </Banner>
    );
  });
}

const CORE = ['carbohydrate', 'protein', 'fat'] as const;

/** Under "Gordura" the kinds go short ("Saturada", "Insaturada"), as in the prototype and the food detail (DIV-2771). */
const CHILD_NAMES: Record<string, () => string> = { 'saturated-fat': () => t.nutrition.saturated, 'unsaturated-fat': () => t.nutrition.unsaturated };
const childName = (id: string) => CHILD_NAMES[id]?.() ?? nutrientName(id);

/** RF-ALI-RECEITA-009 C02: the facts of one serving; a nutrient some ingredient lacks gets "*". */
export function factsRows(recipe: Pick<RecipeDetail, 'perServing' | 'nutrientsPerServing' | 'partialNutrients'>): NutritionFactsRow[] {
  const informed = recipe.nutrientsPerServing ?? {};
  const partial = new Set(recipe.partialNutrients ?? []);
  const label = (id: string, name = nutrientName(id)) => (partial.has(id) ? `${name} *` : name);
  const value = (id: string, n: number) => `${num(n)} ${nutrientUnit(id)}`;
  const ids = Object.keys(informed).sort((a, b) => NUTRIENT_ORDER.indexOf(a) - NUTRIENT_ORDER.indexOf(b));
  const children = (parent: string) => ids.filter((id) => nutrientParent(id) === parent).map((id): NutritionFactsRow => ({ id, label: label(id, childName(id)), value: value(id, informed[id]!), level: 'child' }));
  const core = { carbohydrate: recipe.perServing.carbsG, protein: recipe.perServing.proteinG, fat: recipe.perServing.fatG };
  const rows: NutritionFactsRow[] = [{ id: 'energy', label: t.nutrition.calories, value: `${kcal(recipe.perServing.kcal)} kcal`, level: 'core' }];
  for (const id of CORE) rows.push({ id, label: nutrientName(id), value: value(id, core[id]), level: 'core' }, ...children(id));
  for (const id of ids) if (nutrientParent(id) === null && !(CORE as readonly string[]).includes(id) && id !== 'energy') rows.push({ id, label: label(id), value: value(id, informed[id]!) });
  return rows;
}
