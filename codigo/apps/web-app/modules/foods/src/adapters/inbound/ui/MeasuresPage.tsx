// Medidas de um alimento da família (RF-ALI-ALIMENTO-010 C03, RN-ALI-ALIMENTO-013): its own measures and a new one
// (kind, equivalence in g or mL, optional name). Grams always exist. Prototype Alimentos, state `medidas`.

import { ActionDock, Banner, Button, Field, ListItem, Screen, SelectField, useSnackbar } from '@mfp/ui';
import { useId, useState } from 'react';
import type { FoodDetail, FoodsContext, MeasureKind } from '../../../domain/food.ts';
import { parseDecimal, round2 } from '../../../domain/food.ts';
import { MEASURE_KINDS } from '../../../domain/reference-names.generated.ts';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import { FamilyFoodScreen } from './family-food.tsx';
import { FoodBar } from './FoodBar.tsx';
import { routes, withoutThousands } from '@mfp/web-navigation';
import { amount, measureKindName, measureName, unitOf } from './format.ts';
import { foodUnitLabel, storedAmount, useUnitsChange } from './food-units.ts';
import { t } from './texts.ts';
import { commandErrorText } from './error-text.ts';
import { useFoodAction } from './use-foods.ts';

export function MeasuresPage() {
  return <FamilyFoodScreen title={t.foods.measures}>{(food, context) => <MeasuresView food={food} context={context} />}</FamilyFoodScreen>;
}

function MeasuresView({ food, context }: { readonly food: FoodDetail; readonly context: FoodsContext }) {
  const gateway = useFoodsGateway();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const formId = useId();
  const [kind, setKind] = useState<MeasureKind>('serving');
  const [equals, setEquals] = useState('');
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const unit = unitOf(food);
  useUnitsChange(() => setEquals(''));
  // Typed in oz or fl oz in US, kept in g or mL (RN-ALI-ALIMENTO-011).
  const typed = parseDecimal(withoutThousands(equals));
  const value = typed === undefined || Number.isNaN(typed) ? typed : storedAmount(typed, unit);
  const amountError = value === undefined || Number.isNaN(value) || value <= 0 ? t.foods.errorPositive : undefined;
  const nameError = kind === 'custom' && !name.trim() ? t.foods.errorMeasureName : undefined;

  const add = async () => {
    setSubmitted(true);
    if (amountError || nameError) {
      document.getElementById(amountError ? `${formId}-equals` : `${formId}-name`)?.focus();
      return;
    }
    const clean = name.trim();
    const done = await action.run(async () => {
      await gateway.addFoodMeasure(context.familyId, food.foodId, { kind, ...(clean ? { name: clean } : {}), baseAmount: round2(value!) });
      return true;
    });
    if (done) {
      snackbar({ text: t.foods.measureAdded });
      setEquals('');
      setName('');
      setSubmitted(false);
    }
  };

  return (
    <Screen
      centered
      gap={4}
      topBar={<FoodBar title={t.foods.measures} back={routes.foods.food(food.foodId)} />}
      bodyAs="form"
      bodyProps={{
        id: formId,
        onSubmit: (e) => {
          e.preventDefault();
          void add();
        },
      }}
      dock={
        <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
          <Button type="submit" form={formId} size="lg" busy={action.busy}>
            {t.foods.addMeasure}
          </Button>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        <p className="mfp-nutri-note">{t.foods.measuresOf(food.name)}</p>
        {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
        <ul className="mfp-list" aria-label={t.foods.measures}>
          {food.measures.map((m) => (
            <li key={m.measureId}>
              <ListItem title={t.foods.measureLine('1', measureName(m))} meta={amount(m.baseAmount, unit)} />
            </li>
          ))}
        </ul>
        <section className="mfp-nutri-panel" aria-labelledby={`${formId}-new`}>
          <h3 id={`${formId}-new`}>{t.foods.newMeasure}</h3>
          <div className="mfp-nutri-qty">
            <SelectField
              label={t.nutrition.measure}
              value={kind}
              onChange={(e) => setKind(e.target.value as MeasureKind)}
              options={MEASURE_KINDS.map((k) => ({ value: k.id, label: measureKindName(k.id).toLocaleLowerCase() }))}
            />
            <Field
              id={`${formId}-equals`}
              label={t.foods.equalsTo}
              unit={foodUnitLabel(unit)}
              inputMode="decimal"
              value={equals}
              error={submitted ? amountError : undefined}
              onChange={(e) => setEquals(e.target.value)}
            />
          </div>
          <Field
            id={`${formId}-name`}
            label={t.nutrition.name}
            optionalLabel={kind === 'custom' ? '' : t.nutrition.optional}
            value={name}
            maxLength={40}
            error={submitted ? nameError : undefined}
            onChange={(e) => setName(e.target.value)}
          />
        </section>
      </div>
    </Screen>
  );
}
