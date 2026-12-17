// "Alterar registro" (RF-ALI-DIARIO-008 C01, C02): quantity, measure and meal of an entry, with the calories
// recomputed while typing. A food entry lists the food's measures; other entries scale their frozen values.

import { Banner, Button, Field, SelectField, Sheet } from '@mfp/ui';
import { uiLocale } from '@mfp/web-navigation';
import { useState } from 'react';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { MEALS, type DiaryEntry, type Meal } from '../../../../domain/diary.ts';
import type { FoodDetail, Macros, Measure } from '../../../../domain/food.ts';
import { UNIVERSAL_MEASURES } from '../../../../domain/reference-names.generated.ts';
import { commandErrorText } from '../error-text.ts';
import { grams, num } from '../format.ts';
import { t } from '../texts.ts';
import { useFood, useFoodAction, useFoodsContext } from '../use-foods.ts';
import { kcal, mealName, measureLabel } from './diary-format.ts';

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

export function EditEntrySheet({ entry, familyId, onClose }: { readonly entry: DiaryEntry; readonly familyId: string; readonly onClose: () => void }) {
  const gateway = useFoodsGateway();
  const context = useFoodsContext();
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
    const changes = {
      ...(meal !== entry.meal ? { meal } : {}),
      ...(hasQuantity && q !== null && q !== entry.quantity ? { quantity: q } : {}),
      ...(measureId && measureId !== entry.measureId ? { measureId } : {}),
    };
    if (Object.keys(changes).length === 0) return onClose();
    const done = await action.run(async () => {
      await gateway.updateDiaryEntry(familyId, entry.entryId, changes);
      return true;
    });
    if (done) onClose();
  };

  return (
    <Sheet
      open
      title={entry.name}
      onClose={onClose}
      closeLabel={t.common.close}
      dismissible={!action.busy}
      actions={
        <Button block busy={action.busy} disabled={hasQuantity && q === null} onClick={() => void save()}>
          {t.common.save}
        </Button>
      }
    >
      <div className="mfp-nutri-stack" style={{ padding: '0 16px 8px' }}>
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
      </div>
    </Sheet>
  );
}
