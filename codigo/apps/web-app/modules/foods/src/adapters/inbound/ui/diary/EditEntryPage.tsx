// "Alterar registro" (RF-ALI-DIARIO-008 C01, C02): quantity, measure and meal of an entry, with the calories
// recomputed while typing. A food entry lists the food's measures; other entries scale their frozen values.
// A screen of its own, as the approved prototype Diario (state `editar`) draws it: back, the entry, Salvar in the dock.

import { ActionDock, Banner, Button, EmptyState, Field, Screen, SelectField, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { MEALS, type DiaryEntry, type Meal } from '../../../../domain/diary.ts';
import type { FoodDetail, Macros, Measure } from '../../../../domain/food.ts';
import { UNIVERSAL_MEASURES } from '../../../../domain/reference-names.generated.ts';
import { commandErrorText } from '../error-text.ts';
import { grams, num } from '../format.ts';
import { t } from '../texts.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { useFood, useFoodAction, useFoodsContext } from '../use-foods.ts';
import { kcal, mealName, measureLabel, timeOf } from './diary-format.ts';
import { useDiaryParams, useFoodDiary } from './use-diary.ts';

/** Measures a food is recorded in: its own, then the universal ones of its unit (grams or milliliters first). */
export function recordableMeasures(food: Pick<FoodDetail, 'measures' | 'state'>): Measure[] {
  const unit = food.state === 'liquid' ? 'mL' : 'g';
  const universal = UNIVERSAL_MEASURES.filter((m) => m.unit === unit).map((m): Measure => ({ measureId: m.id, kind: 'custom', name: m.id, baseAmount: m.baseAmount }));
  return [...food.measures, ...universal];
}

/** "pote (170 g)", "gramas". */
export function measureOption(m: Measure, unit: 'g' | 'mL'): string {
  if (m.measureId === 'gram' || m.measureId === 'milliliter') return UNIVERSAL_MEASURES.find((u) => u.id === m.measureId)![uiLocale()].toLocaleLowerCase(uiLocale());
  const name = measureLabel(m.name ?? m.kind, 1);
  return `${name} (${num(m.baseAmount, 2)} ${unit})`;
}

export const parseQuantity = (text: string): number | null => {
  const n = Number(text.replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n > 0 && n <= 9999 ? Math.round(n * 100) / 100 : null;
};

const scale = (m: Macros, k: number): Macros => ({ kcal: m.kcal * k, proteinG: m.proteinG * k, carbsG: m.carbsG * k, fatG: m.fatG * k });

/** Address of the "Alterar registro" screen of an entry, keeping the member and the day of the diary. */
export const editEntryPath = (entryId: string, query: string) => `${routes.diary.root()}/entry/${encodeURIComponent(entryId)}${query}`;

export function EditEntryPage() {
  const { entryId = '' } = useParams();
  const params = useDiaryParams();
  const { context, memberId, date } = params;
  const diary = useFoodDiary(context?.familyId, memberId, date);
  const back = `${routes.diary.root()}${params.query()}`;
  const topBar = <FoodBar title={t.diary.editEntry} back={back} />;
  const entry = diary.data?.entries.find((e) => e.entryId === entryId);
  if (diary.isError || (diary.data && !entry)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} />
      </Screen>
    );
  }
  if (!context || !entry) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading />
      </Screen>
    );
  }
  const nameOf = (id: string) => (id === context.memberId ? t.diary.youLower : (context.memberNames[id] ?? id));
  return <EditEntryForm key={entry.entryId} entry={entry} familyId={context.familyId} topBar={topBar} back={back} loggedBy={t.diary.entryLoggedBy(mealName(entry.meal), nameOf(entry.recordedBy), timeOf(entry.recordedAt))} />;
}

function EditEntryForm({ entry, familyId, topBar, back, loggedBy }: { readonly entry: DiaryEntry; readonly familyId: string; readonly topBar: ReactNode; readonly back: string; readonly loggedBy: string }) {
  const gateway = useFoodsGateway();
  const context = useFoodsContext();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const online = useOnlineStatus();
  const isFood = entry.kind === 'food' && !!entry.sourceId;
  const food = useFood(isFood ? context.data : null, entry.sourceId ?? '');
  const action = useFoodAction();
  const [quantity, setQuantity] = useState(num(entry.quantity ?? 1, 2));
  const [measureId, setMeasureId] = useState(entry.measureId ?? '');
  const [meal, setMeal] = useState<Meal>(entry.meal);
  const q = parseQuantity(quantity);
  const hasQuantity = entry.kind !== 'quick';
  const measures = food.data ? recordableMeasures(food.data) : [];
  const unit = food.data?.state === 'liquid' ? 'mL' : 'g';
  const measure = measures.find((m) => m.measureId === measureId);

  let values: Macros = entry.values;
  if (hasQuantity && q !== null) {
    values = food.data && measure ? scale(food.data.per100, (measure.baseAmount * q) / 100) : scale(entry.values, q / (entry.quantity ?? 1));
  }

  const save = async () => {
    // RN-ALI-DIARIO-019: without connection the entry stays as it is.
    if (!online) return snackbar({ text: t.data.offlineAction });
    const changes = {
      ...(meal !== entry.meal ? { meal } : {}),
      ...(hasQuantity && q !== null && q !== entry.quantity ? { quantity: q } : {}),
      ...(measureId && measureId !== entry.measureId ? { measureId } : {}),
    };
    if (Object.keys(changes).length === 0) return void navigate(back);
    const done = await action.run(async () => {
      await gateway.updateDiaryEntry(familyId, entry.entryId, changes);
      return true;
    });
    if (done) void navigate(back);
  };

  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button busy={action.busy} disabled={hasQuantity && q === null} onClick={() => void save()}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <section className="mfp-nutri-panel" aria-labelledby="edit-entry-name">
        <h2 id="edit-entry-name">{entry.name}</h2>
        <p className="mfp-nutri-note">{loggedBy}</p>
        {hasQuantity ? (
          <div className="mfp-nutri-qty">
            <Field label={t.diary.quantity} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} error={q === null ? t.addFood.quantityInvalid : undefined} />
            {measures.length > 0 ? (
              <SelectField label={t.nutrition.measure} value={measureId} onChange={(e) => setMeasureId(e.target.value)} options={measures.map((m) => ({ value: m.measureId, label: measureOption(m, unit) }))} />
            ) : null}
          </div>
        ) : null}
        <SelectField label={t.nutrition.meal} value={meal} onChange={(e) => setMeal(e.target.value as Meal)} options={MEALS.map((m) => ({ value: m, label: mealName(m) }))} />
        <p className="mfp-nutri-big" aria-live="polite">
          {kcal(values.kcal)}
          <small>kcal</small>
        </p>
        <p className="mfp-nutri-note">
          {t.foods.carbsShort(grams(values.carbsG))} · {t.foods.proteinShort(grams(values.proteinG))} · {t.foods.fatShort(grams(values.fatG))}
        </p>
        {action.error ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(action.error)}
          </Banner>
        ) : null}
      </section>
    </Screen>
  );
}
