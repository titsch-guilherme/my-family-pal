// Detalhe da refeição (RF-ALI-DIARIO-016) and Nutrientes de hoje (RF-ALI-DIARIO-012): the items, the total against
// the recommended range, the calorie split and the nutrients summed in catalog order, marked partial when an item
// lacks the value. Prototype Diario, states `refeicao` and `nutrientes`.

import { Button, EmptyState, MacroSplit, NutritionFacts, ProgressBar, Screen, type NutritionFactsRow } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { calorieSplit, hasSplit, type Macros } from '../../../../domain/food.ts';
import { isMeal, type DiaryEntry } from '../../../../domain/diary.ts';
import { NUTRIENTS } from '../../../../domain/reference-names.generated.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { childName } from '../food-view.tsx';
import { grams, joinNames, lower, nutrientName, nutrientParent, nutrientUnit, num, percent } from '../format.ts';
import { t } from '../texts.ts';
import { CopyIcon, PlusIcon } from '../icons.tsx';
import { CopyMealSheet } from './CopyMealSheet.tsx';
import { dayTitle, entryMeta, kcal, mealName } from './diary-format.ts';
import { useDiaryParams, useFoodDiary } from './use-diary.ts';

const CORE = new Set(['energy', 'carbohydrate', 'protein', 'fat']);

/** Sum of each nutrient over the entries, catalog order, with how many entries lack it (RN-ALI-DIARIO-007). */
export function sumNutrients(entries: readonly Pick<DiaryEntry, 'nutrients' | 'kind'>[]): { id: string; value: number; missing: number }[] {
  const counted = entries.filter((e) => e.kind !== 'quick' || e.nutrients);
  const ids = new Set(counted.flatMap((e) => Object.keys(e.nutrients ?? {})));
  return NUTRIENTS.filter((n) => ids.has(n.id) && !CORE.has(n.id)).map((n) => ({
    id: n.id,
    value: counted.reduce((a, e) => a + (e.nutrients?.[n.id] ?? 0), 0),
    missing: entries.filter((e) => e.nutrients?.[n.id] === undefined).length,
  }));
}

function nutrientRows(sums: ReturnType<typeof sumNutrients>, totals: Macros): NutritionFactsRow[] {
  const rows: NutritionFactsRow[] = [
    { id: 'energy', label: t.nutrition.calories, value: `${kcal(totals.kcal)} kcal`, level: 'core' },
    { id: 'carbohydrate', label: t.nutrition.carbs, value: `${grams(totals.carbsG)} g`, level: 'core' },
  ];
  const children = (parent: string) =>
    sums.filter((s) => nutrientParent(s.id) === parent).map((s): NutritionFactsRow => ({ id: s.id, label: childName(s.id), value: `${num(s.value)} ${nutrientUnit(s.id)}`, level: 'child', partial: s.missing > 0 }));
  rows.push(...children('carbohydrate'));
  rows.push({ id: 'protein', label: t.nutrition.protein, value: `${grams(totals.proteinG)} g`, level: 'core' }, ...children('protein'));
  rows.push({ id: 'fat', label: t.nutrition.fat, value: `${grams(totals.fatG)} g`, level: 'core' }, ...children('fat'));
  for (const s of sums) if (nutrientParent(s.id) === null) rows.push({ id: s.id, label: nutrientName(s.id), value: `${num(s.value)} ${nutrientUnit(s.id)}`, partial: s.missing > 0 });
  return rows;
}

/**
 * The note under the starred values: how many items lack the data, per nutrient (RN-ALI-DIARIO-013, DIV-199). When all
 * starred nutrients lack it in the same number of items, one note as the prototype draws it ("1 item", "2 itens");
 * otherwise one line per count, naming its nutrients ("1 item sem sódio", "2 itens sem fibras e açúcares").
 */
export function partialNotes(sums: readonly { id: string; missing: number }[]): string[] {
  const counts = [...new Set(sums.filter((s) => s.missing > 0).map((s) => s.missing))].sort((a, b) => a - b);
  if (counts.length === 0) return [];
  if (counts.length === 1) return [counts[0] === 1 ? t.diary.partialItems('1') : t.diary.partialItemsMany(String(counts[0]))];
  return counts.map((n) => {
    const names = joinNames(sums.filter((s) => s.missing === n).map((s) => lower(nutrientName(s.id))));
    return n === 1 ? t.diary.partialItemOf(names) : t.diary.partialItemsOf(String(n), names);
  });
}

function PartialNotes(props: { readonly sums: readonly { id: string; missing: number }[] }) {
  return (
    <>
      {partialNotes(props.sums).map((note) => (
        <p key={note} className="mfp-nutrition-facts__note">
          {note}
        </p>
      ))}
    </>
  );
}

const total = (entries: readonly DiaryEntry[]): Macros =>
  entries.reduce((a, e) => ({ kcal: a.kcal + e.values.kcal, carbsG: a.carbsG + e.values.carbsG, proteinG: a.proteinG + e.values.proteinG, fatG: a.fatG + e.values.fatG }), { kcal: 0, carbsG: 0, proteinG: 0, fatG: 0 });

export function MealDetailPage() {
  const { meal: mealParam = '' } = useParams();
  const params = useDiaryParams();
  const { context, memberId, date } = params;
  const diary = useFoodDiary(context?.familyId, memberId, date);
  const diaryLink = `${routes.diary.root()}${params.query()}`;
  const [copying, setCopying] = useState(false);
  const meal = isMeal(mealParam) ? mealParam : null;
  const title = meal ? mealName(meal) : t.nav.diary;
  const topBar = <FoodBar title={title} back={diaryLink} />;
  if (!meal || diary.isError) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} />
      </Screen>
    );
  }
  if (!context || !diary.data) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading shape="item" what={t.nav.diary} />
      </Screen>
    );
  }
  const entries = diary.data.entries.filter((e) => e.meal === meal);
  const summary = diary.data.meals.find((m) => m.meal === meal);
  const sum = total(entries);
  const split = calorieSplit(sum);
  const sums = sumNutrients(entries);
  const statusText = summary?.status === 'within' ? t.diary.withinRange : summary?.status === 'below' ? t.diary.belowRange : summary?.status === 'above' ? t.diary.aboveRange : null;
  const addLink = `${routes.diary.root()}/add${params.query({ meal })}`;

  const range = summary?.range;
  const progress = range && range.maxKcal > 0 ? Math.round((sum.kcal / range.maxKcal) * 100) : null;

  // Prototype Diario `refeicao`: total and split on the left, from expanded the items, the nutrients and the actions on
  // the right.
  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      overlays={copying ? <CopyMealSheet familyId={context.familyId} memberId={memberId} toDate={date} toMeal={meal} today={params.today} onClose={() => setCopying(false)} /> : null}
    >
      <div className="mfp-nutri-split">
        <div className="mfp-nutri-stack">
          <section className="mfp-nutri-panel" aria-label={t.diary.mealTotal}>
            <p className="mfp-nutri-note">{`${mealName(meal)} · ${lower(dayTitle(date, params.today).title)}`}</p>
            <p className="mfp-nutri-big">
              {kcal(sum.kcal)}
              <small>kcal</small>
            </p>
            {range || statusText ? (
              <div className="mfp-nutri-row">
                {range ? <span className="mfp-nutri-note">{t.diary.recommendedRange(kcal(range.minKcal), kcal(range.maxKcal))}</span> : <span />}
                {statusText ? <span className={summary?.status === 'within' ? 'mfp-meal-log__status mfp-meal-log__status--within' : 'mfp-meal-log__status'}>{statusText}</span> : null}
              </div>
            ) : null}
            {range && progress !== null ? <ProgressBar value={progress} label={t.diary.mealTotal} /> : null}
          </section>
          {hasSplit(split) ? (
            <section className="mfp-nutri-panel" aria-labelledby="meal-split">
              <h2 id="meal-split">{t.diary.calorieSplit}</h2>
              <MacroSplit
                label={t.nutrition.splitLabel(String(split.carbs), String(split.protein), String(split.fat))}
                rows={[
                  { kind: 'carbs', label: t.nutrition.carbs, percent: split.carbs, percentText: percent(split.carbs), amount: `${grams(sum.carbsG)} g` },
                  { kind: 'protein', label: t.nutrition.protein, percent: split.protein, percentText: percent(split.protein), amount: `${grams(sum.proteinG)} g` },
                  { kind: 'fat', label: t.nutrition.fat, percent: split.fat, percentText: percent(split.fat), amount: `${grams(sum.fatG)} g` },
                ]}
              />
            </section>
          ) : null}
        </div>
        <div className="mfp-nutri-stack">
          <section className="mfp-nutri-panel" aria-labelledby="meal-items">
            <h2 id="meal-items">{t.diary.items}</h2>
            <ul className="mfp-meal-log__items mfp-nutri-items">
              {entries.map((e) => (
                <li key={e.entryId}>
                  <div className="mfp-meal-log__item">
                    <span className="mfp-meal-log__item-name">{e.name}</span>
                    {entryMeta(e) ? <span className="mfp-meal-log__item-meta">{entryMeta(e)}</span> : null}
                    <span className="mfp-meal-log__item-kcal">{`${kcal(e.values.kcal)} kcal`}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="mfp-nutri-panel" aria-labelledby="meal-nutrients">
            <h2 id="meal-nutrients">{t.diary.mealNutrients}</h2>
            <NutritionFacts rows={nutrientRows(sums, sum)} />
            <PartialNotes sums={sums} />
          </section>
          <div className="mfp-nutri-chips">
            <Link to={addLink} className="mfp-button mfp-button--secondary">
              <PlusIcon />
              {t.diary.addToMeal}
            </Link>
            {/* RF-ALI-DIARIO-010: copy a meal of another day into this one. */}
            <Button variant="text" icon={<CopyIcon />} onClick={() => setCopying(true)}>
              {t.diary.copyFromOtherDay}
            </Button>
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function NutrientsPage() {
  const params = useDiaryParams();
  const { context, memberId, date } = params;
  const diary = useFoodDiary(context?.familyId, memberId, date);
  const topBar = <FoodBar title={t.diary.nutrientsToday} back={`${routes.diary.root()}${params.query()}`} />;
  if (diary.isError) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void diary.refetch()}>{t.common.retry}</Button>} />
      </Screen>
    );
  }
  if (!context || !diary.data) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading shape="item" what={t.nav.diary} />
      </Screen>
    );
  }
  const sums = sumNutrients(diary.data.entries);
  return (
    <Screen centered gap={4} topBar={topBar}>
      <section className="mfp-nutri-panel" aria-labelledby="day-nutrients">
        <h2 id="day-nutrients">{t.diary.nutrientsToday}</h2>
        <NutritionFacts rows={nutrientRows(sums, diary.data.totals)} />
        <PartialNotes sums={sums} />
      </section>
      <p className="mfp-nutri-note">{t.diary.valuesFrozen}</p>
    </Screen>
  );
}
