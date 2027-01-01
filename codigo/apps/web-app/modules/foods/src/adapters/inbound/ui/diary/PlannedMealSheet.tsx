// "Comi o planejado" (RF-ALI-DIARIO-006, RN-ALI-DIARIO-007, DEC-526): the sheet "Registrar <refeição>" lists each item of
// the planned meal, checked, with the member's portion. The member unchecks what they did not eat, changes the
// quantity or swaps an item for another food or recipe, with the quantity that keeps the calories (RN-ALI-DIARIO-020),
// and "Registrar tudo" logs one entry per checked item, each marked "do cardápio" (prototype Diario, `registrarPlanejado`
// and `trocarItem`).

import { Banner, Checkbox, Field, ListItem, SelectField, Sheet, useSnackbar } from '@mfp/ui';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import type { PlannedItemLog } from '../../../../domain/foods-gateway.ts';
import { quantityStep, swapQuantity, plannedLines, type FoodDiary, type Meal, type PlannedLine, type PlannedMeal, type PlannedReplacement, type RecipeHit } from '../../../../domain/diary.ts';
import { changedAmounts, dishAt, dishOfFood, dishOfRecipe, dishValues, type Dish } from '../../../../domain/dish.ts';
import { defaultMeasureOf, type FoodsContext, type FoodSummary, type Macros, type Measure } from '../../../../domain/food.ts';
import { commandErrorText } from '../error-text.ts';
import { foodMeta } from '../FoodsListPage.tsx';
import { SearchIcon } from '../icons.tsx';
import { amount, lower, fieldQuantity, num } from '../format.ts';
import { MAX_QUANTITY, plainMeasureBase, quantityError, storedQuantity, typedQuantity, useUnitsChange } from '../food-units.ts';
import { t } from '../texts.ts';
import { useFoodAction, useFoodSearch, useRecipeSearch } from '../use-foods.ts';
import { kcal, mealName, measureLabel, plannedPortion, plannedUnit, servingsText } from './diary-format.ts';
import { DaySummaryCompact, dayWith, DishIngredients } from './dish-ingredients.tsx';
import { measureOption, parseQuantity, recordableMeasures } from './EditEntryPage.tsx';
import { useRestrictionCheck, type ItemToLog } from './restriction-check.tsx';
import { diaryKeys } from './use-diary.ts';

const SERVING = 'serving';

/** The measure as the prototype's select shows it ("escumadeira", "gramas"), without the amount of the edit screen. */
const measureChoice = (m: Measure, unit: 'g' | 'mL') => (m.measureId === 'gram' || m.measureId === 'milliliter' ? measureOption(m, unit) : measureLabel(m.name ?? m.kind, 1));

/** What the member ate in place of the planned item: the measures it is logged in and the kcal of one of each. */
interface Swap {
  readonly kind: 'food' | 'recipe';
  readonly id: string;
  readonly name: string;
  readonly unit: 'g' | 'mL';
  readonly measures: readonly Measure[];
  readonly kcalPer: Readonly<Record<string, number>>;
}

interface Line {
  readonly plan: PlannedLine;
  readonly checked: boolean;
  readonly quantity: string;
  /** The quantity as kept: a food in grams or millilitres is typed in oz or fl oz in US (RN-ALI-ALIMENTO-011). */
  readonly kept: number | null;
  readonly measureId: string;
  readonly swap: Swap | null;
  /** The ingredients as the member changes them, and as they came; null without the list (RN-ALI-DIARIO-022). */
  readonly dish: Dish | null;
  readonly start: Dish | null;
}

const plannedDish = (plan: PlannedMeal): Dish | null => (plan.ingredients ? { portion: plan.portion, ingredients: plan.ingredients } : null);
/** The ingredients in the quantity typed; while it cannot be read, in the last one. */
const dishOf = (line: Line): Dish | null => {
  if (!line.dish || !line.kept) return line.dish;
  const measure = line.swap?.kind === 'food' ? line.swap.measures.find((m) => m.measureId === line.measureId) : undefined;
  return dishAt(line.dish, line.kept * (measure?.baseAmount ?? 1));
};
const lineValues = (line: Line): Macros => {
  const dish = dishOf(line);
  return dish && line.kept !== null ? dishValues(dish) : { kcal: kcalPerUnit(line) * (line.kept ?? 0), proteinG: 0, carbsG: 0, fatG: 0 };
};

/** The measure of an item of the meal; anything else is in servings. */
const measureOf = (plan: PlannedLine) => (plan.itemId && plan.serving ? plan.serving.measureId : SERVING);
const unitOf = (plan: PlannedLine) => {
  const { itemId, serving } = plan;
  return itemId && serving ? measureChoice({ measureId: serving.measureId, kind: serving.measureName, baseAmount: serving.baseAmount } as Measure, serving.baseUnit) : plannedUnit(plan);
};

/** The item the restrictions are checked for. The menu keeps its own copy of a recipe deleted since (RN-ALI-RECEITA-006). */
const itemOf = ({ plan, swap }: Line): ItemToLog =>
  swap
    ? { kind: swap.kind, id: swap.id, name: swap.name }
    : { kind: plan.itemKind === 'food' ? 'food' : 'recipe', id: plan.recipeId, name: plan.recipeName, menuCopy: { foodIds: (plan.ingredients ?? []).map((i) => i.foodId) } };

const kcalPerUnit = (line: Line) => (line.swap ? (line.swap.kcalPer[line.measureId] ?? 0) : line.plan.portion > 0 ? line.plan.kcal / line.plan.portion : 0);
const lineKcal = (line: Line) => lineValues(line).kcal;
/** What the field shows for a kept quantity, and what is kept for what was typed in it. */
const shownIn = (kept: number, measureId: string) => ({ quantity: fieldQuantity(typedQuantity(kept, measureId)), kept });
const typedIn = (quantity: string, measureId: string) => {
  const typed = parseQuantity(quantity);
  return { quantity, kept: typed === null ? null : storedQuantity(typed, measureId) };
};

/** RN-ALI-DIARIO-020: a quantity of the planned recipe or food is 0.25 to 3 servings, in steps of 0.25 (CMD-LogPlannedMeal). */
const validServings = (q: number | null) => q !== null && q >= 0.25 && q <= 3 && Number.isInteger(q * 4);

export function PlannedMealSheet(props: {
  readonly context: FoodsContext;
  readonly memberId: string;
  readonly date: string;
  readonly meal: Meal;
  readonly planned: readonly PlannedMeal[];
  /** The day so far, for what is left of it while the bars move. */
  readonly diary: Pick<FoodDiary, 'targets' | 'totals'>;
  /** Whose diary it is, when not the person's own. */
  readonly memberName: string | null;
  readonly onClose: () => void;
}) {
  const { context, memberId, date, meal, onClose } = props;
  const gateway = useFoodsGateway();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const [lines, setLines] = useState<readonly Line[]>(() =>
    props.planned.flatMap(plannedLines).map((plan) => ({ plan, checked: true, ...shownIn(plan.portion, measureOf(plan)), measureId: measureOf(plan), swap: null, dish: plannedDish(plan), start: plannedDish(plan) })),
  );
  useUnitsChange(() => setLines((all) => all.map((l) => (l.kept !== null && plainMeasureBase(l.measureId) ? { ...l, ...shownIn(l.kept, l.measureId) } : l))));
  const [swapping, setSwapping] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const check = useRestrictionCheck(context, memberId, context.members?.find((m) => m.memberId === memberId)?.displayName ?? context.memberNames[memberId] ?? '');
  const { cancel: cancelCheck } = check;
  // An item changed while the reads were on their way: "Registrar tudo" is asked again for what is on screen now.
  useEffect(() => cancelCheck(), [cancelCheck, lines, swapping]);
  // It outlives the sheet, and the diary does not offer the same meal meanwhile: what is on its way is logged once.
  const onItsWay = useMutation({ mutationKey: diaryKeys.planned(context.familyId, memberId, date, meal), networkMode: 'always', mutationFn: (work: () => Promise<unknown>) => work() });
  const left = useRef(false);
  useEffect(() => {
    left.current = false;
    return () => void (left.current = true);
  }, []);
  const change = (i: number, next: Partial<Line>) => setLines((all) => all.map((l, k) => (k === i ? { ...l, ...next } : l)));

  /** The suggestion of an item with almost no calories may pass the limit: the member types another quantity. */
  const invalid = (line: Line) => (line.swap || line.plan.itemId ? line.kept === null || line.kept > MAX_QUANTITY : !validServings(line.kept));
  const chosen = lines.filter((l) => l.checked);

  /** RN-ALI-DIARIO-020: the new item comes with the quantity that keeps the calories of the one it replaces. */
  const pick = (i: number, swap: Swap, measureId: string, dish: Dish | null) => {
    const previous = lineKcal(lines[i]!);
    const fallback = measureId === 'gram' || measureId === 'milliliter' ? 100 : 1;
    const quantity = swapQuantity(previous, swap.kcalPer[measureId] ?? 0, quantityStep(measureId), fallback);
    change(i, { swap, measureId, ...shownIn(quantity, measureId), checked: true, dish, start: dish });
    setSwapping(null);
  };
  /** The same amount in another measure: what was changed in the ingredients stays. */
  const measureIn = (i: number, swap: Swap, measureId: string) => {
    const line = lines[i]!;
    const quantity = swapQuantity(kcalPerUnit(line) * (line.kept ?? 0), swap.kcalPer[measureId] ?? 0, quantityStep(measureId), measureId === 'gram' || measureId === 'milliliter' ? 100 : 1);
    change(i, { measureId, ...shownIn(quantity, measureId) });
  };
  const pickRecipe = async (i: number, hit: RecipeHit) => {
    const recipe = await action.run(() => gateway.getRecipe(context.familyId, hit.recipeId));
    if (recipe) pick(i, { kind: 'recipe', id: hit.recipeId, name: hit.name, unit: 'g', measures: [], kcalPer: { [SERVING]: hit.perServing.kcal } }, SERVING, dishOfRecipe(recipe));
  };
  const pickFood = async (i: number, hit: FoodSummary) => {
    const food = await action.run(() => gateway.getFood(context.familyId, hit.foodId));
    if (!food) return;
    const measures = recordableMeasures(food);
    const kcalPer = Object.fromEntries(measures.map((m) => [m.measureId, (food.per100.kcal * m.baseAmount) / 100]));
    const unit = food.state === 'liquid' ? 'mL' : 'g';
    const measureId = defaultMeasureOf(food)?.measureId ?? measures[0]?.measureId ?? (unit === 'mL' ? 'milliliter' : 'gram');
    pick(i, { kind: 'food', id: food.foodId, name: food.name, unit, measures, kcalPer }, measureId, dishOfFood(food));
  };

  const askToLog = () => {
    setSubmitted(true);
    if (chosen.length === 0 || chosen.some(invalid)) return;
    void check.ask(chosen.map(itemOf), () => onItsWay.mutate(logAll), () => onItsWay.mutate(finish));
  };
  const notLogged = () => snackbar({ text: chosen.length === 1 ? t.addFood.notLogged(itemOf(chosen[0]!).name) : t.addFood.notLoggedCount(String(chosen.length)) });
  /** "Registrar tudo" was tapped and the sheet closed before its reads arrived: it goes on by itself (RN-ALI-DIARIO-024). */
  const finish = async () => {
    // The closing sheet drops its own reads first; one shared with them would be dropped too.
    await new Promise((resolve) => setTimeout(resolve));
    try {
      if ((await check.conflictsOf(chosen.map(itemOf))).length > 0) {
        return snackbar({ text: chosen.length === 1 ? t.addFood.notLoggedRestriction(itemOf(chosen[0]!).name) : t.addFood.notLoggedRestrictionCount(String(chosen.length)) });
      }
    } catch {
      return notLogged();
    }
    await logAll();
  };
  const logAll = async () => {
    const ids = await action.run(async () => {
      const out: string[] = [];
      const items: PlannedItemLog[] = [];
      for (const line of chosen) {
        const q = line.kept!;
        const replacement: PlannedReplacement | undefined = line.swap
          ? line.swap.kind === 'food'
            ? { kind: 'food', foodId: line.swap.id, measureId: line.measureId, quantity: q }
            : { kind: 'recipe', recipeId: line.swap.id, quantity: q }
          : undefined;
        const dish = dishOf(line);
        const ingredientAmounts = dish && line.start ? changedAmounts(dish, line.start) : [];
        const { itemId } = line.plan;
        const changes = ingredientAmounts.length > 0 ? { ingredientAmounts } : {};
        if (itemId) {
          items.push({ itemId, ...(replacement ? { replacement } : q !== line.plan.portion ? { quantity: q } : {}), ...changes });
          continue;
        }
        const result = await gateway.logPlannedMeal(context.familyId, {
          memberId,
          date,
          meal,
          ...(replacement ? { replacement } : q !== line.plan.portion ? { servings: q } : {}),
          ...changes,
        });
        out.push(...result.entryIds);
      }
      // All the items at once: all of them are recorded, or none.
      if (items.length > 0) out.push(...(await gateway.logPlannedMeal(context.familyId, { memberId, date, meal, items })).entryIds);
      return out;
    });
    // Who stayed reads the error on the sheet.
    if (!ids) return left.current ? notLogged() : undefined;
    // Closed already: another meal may be open by now.
    if (!left.current) onClose();
    const only = chosen.length === 1 ? chosen[0]! : null;
    snackbar({
      text: only
        ? t.diary.plannedLogged(mealName(meal), only.swap?.name ?? only.plan.recipeName, amountOf(only))
        : t.addFood.loggedCount(String(chosen.length), lower(mealName(meal))),
      action: { label: t.nutrition.undo, onAction: () => void action.run(() => Promise.all(ids.map((id) => gateway.deleteDiaryEntry(context.familyId, id)))) },
    });
  };

  const title = t.diary.plannedSheetTitle(lower(mealName(meal)));
  if (swapping !== null) {
    const line = lines[swapping]!;
    return (
      <Sheet open title={t.diary.swapFor(line.swap?.name ?? line.plan.recipeName)} onClose={() => setSwapping(null)} closeLabel={t.common.back} dismissible={!action.busy}>
        <SwapSearch context={context} onFood={(hit) => void pickFood(swapping, hit)} onRecipe={(hit) => void pickRecipe(swapping, hit)} />
      </Sheet>
    );
  }
  return (
    <>
      <Sheet
        open
        title={title}
        onClose={onClose}
        closeLabel={t.common.close}
        dismissible={!action.busy}
      >
        {/* The prototype's 16 px under the button, as its sheet content (Diario, `registrarPlanejado`). */}
        <div className="mfp-nutri-stack mfp-nutri-log-sheet">
          {chosen.some((l) => l.dish?.ingredients.some((x) => x.flexible)) ? <DaySummaryCompact diary={chosen.map(lineValues).reduce((day, values) => dayWith(day, values), props.diary)} /> : null}
          {check.unread ? (
            <Banner tone="danger" role="alert">
              {t.common.loadError}
            </Banner>
          ) : null}
          {action.error ? (
            <Banner tone="danger" role="alert">
              {commandErrorText(action.error)}
            </Banner>
          ) : null}
          {lines.map((line, i) => {
            const name = line.swap?.name ?? line.plan.recipeName;
            const dish = dishOf(line);
            const total = kcal(lineKcal(line));
            const options = line.swap?.kind === 'food' ? line.swap.measures.map((m) => ({ value: m.measureId, label: measureChoice(m, line.swap!.unit) })) : [line.swap ? { value: SERVING, label: t.nutrition.serving } : { value: line.measureId, label: unitOf(line.plan) }];
            const error = submitted && line.checked && invalid(line) ? (line.swap || line.plan.itemId ? quantityError(line.quantity) : t.diary.servingsInvalid) : undefined;
            return (
              <div key={`${line.plan.recipeId}-${i}`} className="mfp-nutri-stack">
                <Checkbox
                  label={name}
                  description={line.swap ? t.diary.insteadOf(line.plan.recipeName, total) : t.diary.fromMenuItem(total)}
                  checked={line.checked}
                  onChange={(e) => change(i, { checked: e.target.checked })}
                />
                {line.checked ? (
                  <>
                    <div className="mfp-nutri-qty">
                      <Field label={t.diary.quantity} inputMode="decimal" value={line.quantity} error={error} onChange={(e) => change(i, typedIn(e.target.value, line.measureId))} />
                      <SelectField
                        label={t.nutrition.measure}
                        value={line.measureId}
                        options={options}
                        onChange={(e) => (line.swap ? measureIn(i, line.swap, e.target.value) : undefined)}
                      />
                    </div>
                    {line.swap ? <p className="mfp-nutri-note">{t.diary.swapSuggested}</p> : null}
                    {dish ? <DishIngredients inSheet dish={dish} onChange={(next) => change(i, { dish: next })} {...(line.swap || !line.start ? {} : { planned: { dish: line.start, memberName: props.memberName } })} /> : null}
                    <button type="button" className="mfp-button mfp-button--text mfp-button--sm" aria-label={t.diary.swapFor(name)} onClick={() => setSwapping(i)}>
                      <svg className="mfp-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 7h13l-3-3M20 17H7l3 3" />
                      </svg>
                      {t.diary.swap}
                    </button>
                </>
              ) : null}
            </div>
          );
        })}
        {/* Inside the sheet's content, under the items, as the prototype (not in a dock). */}
        <button type="button" className="mfp-button mfp-button--primary" disabled={chosen.length === 0} aria-busy={action.busy || check.reading || undefined} onClick={askToLog}>
          {t.diary.logAll}
        </button>
      </div>
    </Sheet>
    {check.dialog}
    </>
  );
}

function amountOf(line: Line): string {
  const q = line.kept ?? 0;
  if (!line.swap) return plannedPortion(line.plan, q);
  if (line.swap.kind === 'recipe') return servingsText(q);
  const plain = plainMeasureBase(line.measureId);
  if (plain) return amount(q, plain);
  const measure = line.swap.measures.find((m) => m.measureId === line.measureId);
  return t.foods.measureLine(num(q, 2), measure ? measureLabel(measure.name ?? measure.kind, q) : '').trim();
}

/** The search of "Trocar": family recipes first, then foods of the catalog, as "Adicionar alimento" (RF-ALI-DIARIO-005). */
function SwapSearch(props: { readonly context: FoodsContext; readonly onFood: (hit: FoodSummary) => void; readonly onRecipe: (hit: RecipeHit) => void }) {
  const [text, setText] = useState('');
  const foods = useFoodSearch(props.context, text, '');
  const recipes = useRecipeSearch(props.context, text);
  return (
    <>
      <div style={{ padding: '0 16px 8px' }}>
        <Field label={t.addFood.searchPlaceholder} hideLabel type="search" placeholder={t.addFood.searchPlaceholder} leading={<SearchIcon />} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
      </div>
      <ul className="mfp-list">
        {(recipes.data?.items ?? []).map((r) => (
          <li key={`r-${r.recipeId}`}>
            <ListItem
              as="button"
              title={r.name}
              meta={`${servingsText(1)} · ${kcal(r.perServing.kcal)} kcal`}
              onClick={() => props.onRecipe(r)}
            />
          </li>
        ))}
        {(foods.data?.items ?? []).map((f) => (
          <li key={`f-${f.foodId}`}>
            <ListItem as="button" title={f.name} meta={foodMeta(f)} onClick={() => props.onFood(f)} />
          </li>
        ))}
      </ul>
    </>
  );
}
