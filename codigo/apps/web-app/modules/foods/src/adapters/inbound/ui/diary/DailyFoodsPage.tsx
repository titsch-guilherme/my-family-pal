// Alimentos do dia a dia (RF-ALI-MACRO-013, RN-ALI-MACRO-017): what a member with a target eats every day outside the
// menu's meals, which the menu takes off the target. Prototype MetaNutricional, state `diaADia`; "Adicionar alimento"
// chooses the food and its amount in two steps, as in a composite food.

import { Banner, Button, EmptyState, IconButton, ListItem, Screen } from '@mfp/ui';
import { useState } from 'react';
import { Navigate } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import type { DailyFood, DailyFoods } from '../../../../domain/diary.ts';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { FoodPicker } from '../FoodPicker.tsx';
import { plainMeasureBase, useFoodUnits } from '../food-units.ts';
import { PlusIcon, TrashIcon } from '../icons.tsx';
import { t } from '../texts.ts';
import { useFoodAction } from '../use-foods.ts';
import { baseAmountText, kcal, quantityText } from './diary-format.ts';
import { useTargetsScreen } from './TargetsPages.tsx';

/** "2 alimentos · 191 kcal por dia"; nothing without foods. */
export const dailyFoodsMeta = (daily: DailyFoods | undefined): string | undefined => {
  if (!daily) return undefined;
  const { items, totals } = daily;
  return items.length === 1 ? t.targets.dailyFoodsOne(kcal(totals.kcal)) : t.targets.dailyFoodsCount(String(items.length), kcal(totals.kcal));
};

/** "1 xícara (210 g) · 73 kcal · alimento composto", "30 g · 118 kcal". */
const itemMeta = (item: DailyFood) => {
  const measured = quantityText(item.quantity, item.measureName);
  const size = plainMeasureBase(item.measureName) ? measured : t.foods.compositeServing(measured, baseAmountText(item.baseAmount, item.baseUnit));
  return [size, `${kcal(item.values.kcal)} kcal`, ...(item.composite ? [t.targets.compositeFood] : [])].join(' · ');
};

export function DailyFoodsPage() {
  useFoodUnits();
  const { params, query, memberName, viewLink } = useTargetsScreen();
  const gateway = useFoodsGateway();
  const action = useFoodAction();
  const [picking, setPicking] = useState(false);
  const { context, memberId, self } = params;
  const topBar = <FoodBar title={t.targets.dailyFoods} back={viewLink} {...(self ? {} : { overline: `${t.nav.nutrition} · ${memberName}` })} />;
  if (!query.data || !context) return <Screen centered gap={4} topBar={topBar}>{query.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading what={t.targets.dailyFoods} />}</Screen>;
  // RF-ALI-MACRO-013 C03: without a target there is nothing to take the foods off.
  if (!query.data.targets) return <Navigate to={viewLink} replace />;

  const set = (foodId: string, amount: { readonly measureId: string; readonly quantity: number } | null) =>
    action.run(async () => {
      await gateway.setDailyFood(context.familyId, memberId, foodId, amount);
      return true;
    });
  if (picking) {
    return (
      <FoodPicker
        context={context}
        titles={{ search: t.addFood.title, quantity: t.addFood.title }}
        busy={action.busy}
        error={commandErrorText(action.error)}
        onBack={() => {
          action.setError(undefined);
          setPicking(false);
        }}
        onDone={({ foodId, measureId, quantity }) => void set(foodId, { measureId, quantity }).then((done) => done && setPicking(false))}
      />
    );
  }
  const items = query.data.dailyFoods?.items ?? [];
  return (
    <Screen centered gap={4} topBar={topBar}>
      <div className="mfp-nutri-stack">
        <section className="mfp-nutri-panel" aria-label={t.targets.dailyFoods}>
          <p className="mfp-nutri-note">{self ? t.targets.dailyFoodsNote : t.targets.dailyFoodsNoteOf(memberName)}</p>
          <p className="mfp-nutri-big" aria-live="polite">
            {kcal(query.data.dailyFoods?.totals.kcal ?? 0)}
            <small>{t.targets.kcalPerDay}</small>
          </p>
        </section>
        {items.length > 0 ? (
          <ul className="mfp-list">
            {items.map((item) => (
              <li key={item.foodId}>
                <ListItem
                  title={item.name}
                  meta={itemMeta(item)}
                  trailing={
                    <IconButton label={t.foods.removeIngredient(item.name)} disabled={action.busy} onClick={() => void set(item.foodId, null)}>
                      <TrashIcon />
                    </IconButton>
                  }
                />
              </li>
            ))}
          </ul>
        ) : null}
        {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
        <Button variant="secondary" icon={<PlusIcon />} onClick={() => setPicking(true)}>
          {t.addFood.title}
        </Button>
      </div>
    </Screen>
  );
}
