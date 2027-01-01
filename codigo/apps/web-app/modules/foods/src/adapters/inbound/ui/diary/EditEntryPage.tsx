// "Alterar registro" (RF-ALI-DIARIO-008 C01, C02): quantity, measure and meal of an entry, with the calories
// recomputed while typing. A food entry lists the food's measures; other entries scale their frozen values. Quick
// calories have their values and description instead (RF-ALI-DIARIO-020). A page of its own, as in the prototype Diario
// `editar` and `editarRapidas`.

import { ActionDock, Banner, Button, EmptyState, Field, Screen, SelectField, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { routes, withoutThousands } from '@mfp/web-navigation';
import { uiLocale } from '@mfp/web-navigation';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { MEALS, type DiaryEntry, type FoodDiary, type Meal, plannedLines } from '../../../../domain/diary.ts';
import { changedAmounts, dishAt, dishValues, type Dish } from '../../../../domain/dish.ts';
import { authorName, type FoodDetail, type Macros, type Measure } from '../../../../domain/food.ts';
import { UNIVERSAL_MEASURES } from '../../../../domain/reference-names.generated.ts';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { amount, grams, fieldQuantity, num } from '../format.ts';
import { MAX_QUANTITY, plainMeasureBase, plainMeasureName, quantityError, storedQuantity, typedQuantity, useUnitsChange } from '../food-units.ts';
import { t } from '../texts.ts';
import { useFood, useFoodAction, useFoodsContext } from '../use-foods.ts';
import { kcal, mealName, measureLabel, timeOf } from './diary-format.ts';
import { DaySummaryCompact, dayWith, DishIngredients } from './dish-ingredients.tsx';
import { QuickFields, quickChanges, quickTexts, quickValid, useQuickTexts } from './quick-values.tsx';
import { useDiaryParams, useFoodDiary } from './use-diary.ts';

/** Measures a food is recorded in: its own, then the universal ones of its unit (grams or milliliters first). */
export function recordableMeasures(food: Pick<FoodDetail, 'measures' | 'state'>): Measure[] {
  const unit = food.state === 'liquid' ? 'mL' : 'g';
  const universal = UNIVERSAL_MEASURES.filter((m) => m.unit === unit).map((m): Measure => ({ measureId: m.id, kind: 'custom', name: m.id, baseAmount: m.baseAmount }));
  return [...food.measures, ...universal];
}

/** "pote (170 g)", "gramas"; "pote (6 oz)", "onças" in US (RN-ALI-ALIMENTO-011). */
export function measureOption(m: Measure, unit: 'g' | 'mL'): string {
  const plain = plainMeasureBase(m.measureId);
  if (plain) return plainMeasureName(plain, UNIVERSAL_MEASURES.find((u) => u.id === m.measureId)![uiLocale()].toLocaleLowerCase(uiLocale()));
  const name = measureLabel(m.name ?? m.kind, 1);
  return `${name} (${amount(m.baseAmount, unit)})`;
}

export const parseQuantity = (text: string): number | null => {
  const n = Number(withoutThousands(text).replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n > 0 && n <= MAX_QUANTITY ? Math.round(n * 100) / 100 : null;
};

const scale = (m: Macros, k: number): Macros => ({ kcal: m.kcal * k, proteinG: m.proteinG * k, carbsG: m.carbsG * k, fatG: m.fatG * k });

export function EditEntryPage() {
  const { entryId = '' } = useParams();
  const params = useDiaryParams();
  const { context, memberId, date } = params;
  const diary = useFoodDiary(context?.familyId, memberId, date);
  const diaryLink = `${routes.diary.root()}${params.query()}`;
  const topBar = <FoodBar title={t.diary.editEntry} back={diaryLink} />;
  const entry = diary.data?.entries.find((e) => e.entryId === entryId);
  if (diary.isError || (diary.data && !entry)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} />
      </Screen>
    );
  }
  if (!context || !entry || !diary.data) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading shape="item" what={t.nav.diary} />
      </Screen>
    );
  }
  const author = entry.recordedBy === context.memberId ? t.diary.youLower : authorName(context, entry.recordedBy);
  const time = timeOf(entry.recordedAt);
  const where = entry.fromMenu ? `${mealName(entry.meal)} · ${t.diary.fromMenu}` : mealName(entry.meal);
  const meta = author ? t.diary.entryLoggedBy(where, author, time) : `${where} · ${time}`;
  return <EditEntryForm key={entry.entryId} entry={entry} diary={diary.data} familyId={context.familyId} topBar={topBar} meta={meta} back={diaryLink} memberName={params.self ? null : (params.member?.displayName ?? null)} />;
}

function EditEntryForm({ entry, diary, familyId, topBar, meta, back, memberName }: { readonly entry: DiaryEntry; readonly diary: FoodDiary; readonly familyId: string; readonly topBar: React.ReactNode; readonly meta: string; readonly back: string; readonly memberName: string | null }) {
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const context = useFoodsContext();
  const snackbar = useSnackbar();
  const online = useOnlineStatus();
  const isFood = entry.kind === 'food' && !!entry.sourceId;
  const food = useFood(isFood ? context.data : null, entry.sourceId ?? '');
  const action = useFoodAction();
  // As the screen opened: the diary is read again while it is open, and a field nobody touched must not undo a change made
  // meanwhile elsewhere (RN-ALI-DIARIO-023).
  const [opened] = useState(entry);
  // Grams and millilitres are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
  const initialText = fieldQuantity(typedQuantity(opened.quantity ?? 1, opened.measureId));
  const [quantity, setQuantity] = useState(initialText);
  const [measureId, setMeasureId] = useState(opened.measureId ?? '');
  const [meal, setMeal] = useState<Meal>(entry.meal);
  useUnitsChange(() => {
    if (!plainMeasureBase(measureId || opened.measureId)) return;
    setQuantity(initialText);
    setMeasureId(opened.measureId ?? '');
  });
  const typed = parseQuantity(quantity);
  // Untouched, the kept quantity stays exact: 80 g shown as 2,8 oz does not come back as 79,38 g.
  const untouched = quantity === initialText && (measureId || opened.measureId) === opened.measureId;
  const q = typed === null ? null : untouched ? (opened.quantity ?? 1) : storedQuantity(typed, measureId || opened.measureId);
  const hasQuantity = entry.kind !== 'quick';
  const quick = useQuickTexts(quickTexts(opened));
  const measures = food.data ? recordableMeasures(food.data) : [];
  const unit = food.data?.state === 'liquid' ? 'mL' : 'g';
  const measure = measures.find((m) => m.measureId === measureId);

  let values: Macros = opened.values;
  if (hasQuantity && q !== null) {
    values = food.data && measure ? scale(food.data.per100, (measure.baseAmount * q) / 100) : scale(opened.values, q / (opened.quantity ?? 1));
  }

  // The ingredients of a dish follow the quantity, and each one can be changed (RN-ALI-DIARIO-022).
  const start: Dish | null = opened.ingredients ? { portion: opened.baseAmount ?? opened.quantity ?? 1, ingredients: opened.ingredients } : null;
  const [changed, setChanged] = useState<Dish | null>(null);
  const kept = changed ?? start;
  const portionAt = (quantity: number, dish: Dish) => (untouched ? dish.portion : isFood && measure ? measure.baseAmount * quantity : (dish.portion * quantity) / (opened.quantity ?? 1));
  const dish = kept && start && q !== null ? dishAt(kept, portionAt(q, start)) : kept;
  if (dish && q !== null) values = dishValues(dish);

  // The note "No cardápio para você" stays while the entry is still the meal of the menu.
  const inMenu = entry.fromMenu ? diary.plannedMeals?.flatMap(plannedLines).find((p) => p.meal === entry.meal && p.recipeId === entry.sourceId) : undefined;
  const planned = inMenu?.ingredients ? { dish: { portion: isFood ? (inMenu.serving?.baseAmount ?? 1) * inMenu.portion : inMenu.portion, ingredients: inMenu.ingredients }, memberName } : null;

  const save = async () => {
    // RN-ALI-DIARIO-019: without connection the entry stays as it is.
    if (!online) return snackbar({ text: t.data.offlineAction });
    if (!hasQuantity && !quickValid(quick.texts)) return;
    const ingredientAmounts = dish && start ? changedAmounts(dish, start) : [];
    // A quantity only means something in its measure, and the amount of an ingredient in the portion of the dish: changing
    // one also sends the others, as the person saw them, when they were changed elsewhere.
    const newQuantity = hasQuantity && q !== null && q !== (opened.quantity ?? 1);
    const newMeasure = !!measureId && measureId !== opened.measureId;
    const newAmounts = ingredientAmounts.length > 0;
    const changes = {
      ...(meal !== opened.meal ? { meal } : {}),
      ...(hasQuantity && q !== null && (newQuantity || ((newMeasure || newAmounts) && q !== entry.quantity)) ? { quantity: q } : {}),
      ...(measureId && (newMeasure || ((newQuantity || newAmounts) && measureId !== entry.measureId)) ? { measureId } : {}),
      ...(newAmounts ? { ingredientAmounts } : {}),
      ...(hasQuantity ? {} : quickChanges(opened, quick.texts)),
    };
    if (Object.keys(changes).length === 0) return void navigate(back);
    const done = await action.run(async () => {
      await gateway.updateDiaryEntry(familyId, entry.entryId, changes);
      return true;
    });
    if (done) void navigate(back);
  };

  const total = (
    <p className="mfp-nutri-big" aria-live="polite">
      {kcal(values.kcal)}
      <small>kcal</small>
    </p>
  );
  return (
    <Screen
      centered
      gap={dish ? 3 : 4}
      topBar={topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button size="lg" busy={action.busy} disabled={hasQuantity && q === null} onClick={() => void save()}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      {action.error ? (
        <Banner tone="danger" role="alert">
          {commandErrorText(action.error)}
        </Banner>
      ) : null}
      {dish ? <DaySummaryCompact diary={dayWith(diary, values, entry.values)} /> : null}
      <section className="mfp-nutri-panel" aria-labelledby="entry-name">
        <h2 id="entry-name">{entry.name}</h2>
        <p className="mfp-nutri-note">{meta}</p>
        {/* Above the quantity in a dish, whose bars come next (prototype `editarFlexivel`). */}
        {dish ? total : null}
        {hasQuantity ? (
          <div className="mfp-nutri-qty mfp-nutri-qty--measure">
            <Field label={t.diary.quantity} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} error={q === null ? quantityError(quantity) : undefined} />
            {measures.length > 0 ? (
              <SelectField label={t.nutrition.measure} value={measureId} onChange={(e) => setMeasureId(e.target.value)} options={measures.map((m) => ({ value: m.measureId, label: measureOption(m, unit) }))} />
            ) : dish ? (
              <SelectField label={t.nutrition.measure} value="one" onChange={() => undefined} options={[{ value: 'one', label: measureLabel(entry.measureName, 1) }]} />
            ) : null}
          </div>
        ) : (
          <QuickFields {...quick} showErrors />
        )}
        <SelectField label={t.nutrition.meal} value={meal} onChange={(e) => setMeal(e.target.value as Meal)} options={MEALS.map((m) => ({ value: m, label: mealName(m) }))} />
        {dish || !hasQuantity ? null : total}
        {hasQuantity ? (
          <p className="mfp-nutri-note">
            {t.foods.carbsShort(grams(values.carbsG))} · {t.foods.proteinShort(grams(values.proteinG))} · {t.foods.fatShort(grams(values.fatG))}
          </p>
        ) : null}
      </section>
      {dish ? <DishIngredients dish={dish} onChange={setChanged} {...(planned ? { planned } : {})} /> : null}
    </Screen>
  );
}
