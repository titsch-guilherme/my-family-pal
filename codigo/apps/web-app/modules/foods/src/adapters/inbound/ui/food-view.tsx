// Blocks shared by the food detail: calorie panel with the split, nutrition facts and the allergen/diet badges.

import { Badge, Banner, BannerIcon, MacroSplit, NutritionFacts, type NutritionFactsRow } from '@mfp/ui';
import { hasSplit, scaleMacros, type FoodDetail, type Measure } from '../../../domain/food.ts';
import { DIETS, RESTRICTIONS } from '../../../domain/reference-names.generated.ts';
import { allergenName, amount, basis, restrictionName, grams, lower, measureName, nutrientName, nutrientParent, nutrientUnit, num, percent, unitOf } from './format.ts';
import { WARNING_PATH } from './icons.tsx';
import { t } from './texts.ts';

const CORE_ORDER = ['carbohydrate', 'protein', 'fat'] as const;

/** Under "Gordura" the kinds go short ("Saturada", "Insaturada"), as in the prototypes and the diary. */
const CHILD_NAMES: Record<string, () => string> = { 'saturated-fat': () => t.nutrition.saturated, 'unsaturated-fat': () => t.nutrition.unsaturated };
export const childName = (id: string) => CHILD_NAMES[id]?.() ?? nutrientName(id);

/** Rows of "Informação nutricional (por 100 g)": calories and macros in bold, children right under their parent, and
 * only the nutrients the food informs (RF-ALI-ALIMENTO-013 C02: never a 0 for a missing one). */
export function factsRows(food: Pick<FoodDetail, 'per100' | 'nutrientsPer100'>): NutritionFactsRow[] {
  const informed = food.nutrientsPer100 ?? {};
  const value = (id: string, n: number) => `${num(n)} ${nutrientUnit(id)}`;
  const children = (parent: string) =>
    Object.keys(informed)
      .filter((id) => nutrientParent(id) === parent)
      .map((id): NutritionFactsRow => ({ id, label: childName(id), value: value(id, informed[id]!), level: 'child' }));
  const core = { carbohydrate: food.per100.carbsG, protein: food.per100.proteinG, fat: food.per100.fatG };
  const rows: NutritionFactsRow[] = [{ id: 'energy', label: t.nutrition.calories, value: `${num(food.per100.kcal, 0)} kcal`, level: 'core' }];
  for (const id of CORE_ORDER) rows.push({ id, label: nutrientName(id), value: value(id, core[id]), level: 'core' }, ...children(id));
  for (const id of Object.keys(informed)) {
    if (nutrientParent(id) === null && !(CORE_ORDER as readonly string[]).includes(id) && id !== 'energy') rows.push({ id, label: nutrientName(id), value: value(id, informed[id]!) });
  }
  return rows;
}

/** Big calories of the default measure, its line, and the split (hidden when no macro has calories, RF-014 C02). */
export function CaloriePanel({ food, measure }: { readonly food: FoodDetail; readonly measure: Measure | undefined }) {
  const unit = unitOf(food);
  const base = measure?.baseAmount ?? 100;
  const values = scaleMacros(food.per100, base);
  const line = measure ? t.foods.measureWithAmount(t.foods.measureLine('1', measureName(measure)), amount(base, unit)) : amount(100, unit);
  const s = food.split;
  return (
    <section className="mfp-nutri-panel" aria-label={t.nutrition.calories}>
      <div className="mfp-nutri-row">
        <p className="mfp-nutri-big">
          {num(values.kcal, 0)}
          <small>kcal</small>
        </p>
        <span className="mfp-nutri-note">{line}</span>
      </div>
      {hasSplit(s) ? (
        <MacroSplit
          label={t.nutrition.splitLabel(String(s.carbs), String(s.protein), String(s.fat))}
          rows={[
            { kind: 'carbs', label: t.nutrition.carbs, percent: s.carbs, percentText: percent(s.carbs), amount: `${grams(values.carbsG)} g` },
            { kind: 'protein', label: t.nutrition.protein, percent: s.protein, percentText: percent(s.protein), amount: `${grams(values.proteinG)} g` },
            { kind: 'fat', label: t.nutrition.fat, percent: s.fat, percentText: percent(s.fat), amount: `${grams(values.fatG)} g` },
          ]}
        />
      ) : null}
    </section>
  );
}

export function FactsPanel({ food, note }: { readonly food: FoodDetail; readonly note?: string | undefined }) {
  return (
    <section className="mfp-nutri-panel" aria-labelledby="food-facts">
      <h2 id="food-facts">{t.nutrition.factsPer(basis(unitOf(food)))}</h2>
      <NutritionFacts rows={factsRows(food)} />
      {note ? <p className="mfp-nutri-note">{note}</p> : null}
    </section>
  );
}

/** Diets the food serves, from what the family marked: the diets not in `notForDiets`. */
export const fitsDiets = (food: Pick<FoodDetail, 'notForDiets'>) => DIETS.map((d) => d.id).filter((id) => !(food.notForDiets ?? []).includes(id));

/** "Contém leite", "Contém ovo" and the most permissive diet the food serves ("Vegano", else "Vegetariano"). */
export function RestrictionBadges({ food }: { readonly food: FoodDetail }) {
  const allergens = food.allergens ?? [];
  const marked = allergens.length > 0 || (food.notForDiets ?? []).length > 0;
  if (!marked) return null;
  // A diet that nothing excludes is not one the package confirms: Open Food Facts often does not say.
  const fits = isBranded(food) ? [] : fitsDiets(food);
  const diet = fits.includes('vegan') ? t.foods.dietBadgeVegan : fits.includes('vegetarian') ? t.foods.dietBadgeVegetarian : null;
  // Known to suit no diet and nothing else to say: an empty row would only leave a gap.
  if (allergens.length === 0 && !diet) return null;
  return (
    <div className="mfp-nutri-chips">
      {allergens.map((id) => (
        <Badge key={id} tone="warning">
          {t.nutrition.contains(lower(allergenName(id)))}
        </Badge>
      ))}
      {diet ? <Badge tone="success">{diet}</Badge> : null}
    </div>
  );
}

/** The restriction of the member that names the allergen ("intolerância à lactose" for milk), when there is one. */
export const restrictionOf = (allergen: string, restrictions: readonly string[]) =>
  restrictions.find((id) => (RESTRICTIONS.find((r) => r.id === id)?.allergens as readonly string[] | undefined)?.includes(allergen));

export const isBranded = (food: FoodDetail): boolean => food.dataSource === 'open-food-facts';

/** The source line of the facts: the license of Open Food Facts asks for it, on the family's copy too (RN-ALI-ALIMENTO-022 f). */
export function sourceLine(food: FoodDetail): string | undefined {
  if (isBranded(food)) return food.verified ? t.foods.sourceOffVerified : t.foods.sourceOff;
  if (food.source === 'family') return undefined;
  return food.verified ? t.foods.sourceBaseVerified : t.foods.sourceBase;
}

/**
 * The warnings of the user's own restrictions on a food (RF-ALI-RESTRICAO-005 C01): "Contém leite: atenção à intolerância
 * à lactose de Guilherme". A family food with nothing marked says "Alérgenos não informados" and warns nothing (C03, DEC-115).
 */
export function RestrictionNotes(props: {
  readonly food: FoodDetail;
  readonly excluded: readonly string[];
  readonly restrictions: readonly string[];
  readonly memberName: string;
}) {
  const { food } = props;
  const allergens = food.allergens ?? [];
  // The source of a branded product may know the diet and say nothing of the allergens (RF-ALI-ALIMENTO-020 C03).
  const missing = isBranded(food) || (food.source === 'family' && (food.notForDiets ?? []).length === 0);
  if (missing && allergens.length === 0) {
    return <p className="mfp-nutri-note">{t.nutrition.allergensMissing}</p>;
  }
  const conflicts = allergens.filter((a) => props.excluded.includes(a));
  return (
    <>
      {conflicts.map((a) => {
        const restriction = restrictionOf(a, props.restrictions);
        const name = lower(allergenName(a));
        return (
          <Banner key={a} tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
            {t.nutrition.restrictionWarning(name, restriction ? lower(restrictionName(restriction)) : name, props.memberName)}
          </Banner>
        );
      })}
    </>
  );
}
