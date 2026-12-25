// Calorias rápidas (RF-ALI-DIARIO-007): calories, and the macros if known, without a food. A page of its own, as the prototype
// AdicionarAlimento draws it (state `caloriasRapidas`); after "Registrar" the person is back on Adicionar alimento with a snackbar.

import { ActionDock, Banner, Button, Field, Screen, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes, withoutThousands } from '@mfp/web-navigation';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { commandErrorText } from '../error-text.ts';
import { Loading } from '../FoodBar.tsx';
import { lower } from '../format.ts';
import { BackIcon } from '../icons.tsx';
import { t } from '../texts.ts';
import { useFoodAction } from '../use-foods.ts';
import { mealName } from './diary-format.ts';
import { useDiaryParams } from './use-diary.ts';

const parseNumber = (text: string): number | null => {
  if (text.trim() === '') return null;
  const n = Number(withoutThousands(text).replace(',', '.'));
  return Number.isFinite(n) ? n : Number.NaN;
};

export function QuickCaloriesPage() {
  const params = useDiaryParams();
  const { context, memberId, date, meal } = params;
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const [name, setName] = useState('');
  const [kcalText, setKcal] = useState('');
  const [carbs, setCarbs] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [tried, setTried] = useState(false);
  const addLink = `${routes.diary.root()}/add${params.query({ meal })}`;
  const topBar = (
    <TopBar
      large
      overline={mealName(meal)}
      title={t.addFood.quickCalories}
      navigation={
        <Link to={addLink} className={iconButtonClass('outline')} aria-label={t.common.back}>
          <BackIcon />
        </Link>
      }
    />
  );
  if (!context) return <Screen centered gap={4} topBar={topBar}><Loading what={t.nav.diary} /></Screen>;

  const k = parseNumber(kcalText);
  const kcalOk = k !== null && Number.isInteger(k) && k >= 1 && k <= 5000;
  const macro = (s: string) => {
    const v = parseNumber(s);
    return { value: v ?? 0, ok: v === null || (!Number.isNaN(v) && v >= 0 && v <= 500) };
  };
  const c = macro(carbs);
  const p = macro(protein);
  const f = macro(fat);
  const valid = kcalOk && c.ok && p.ok && f.ok && name.trim().length <= 60;
  const submit = async () => {
    setTried(true);
    if (!valid) return;
    const quickName = name.trim();
    const done = await action.run(() =>
      gateway.logFood(context.familyId, { memberId, date, meal, items: [{ kind: 'quick', ...(quickName ? { quickName } : {}), quick: { kcal: k!, carbsG: c.value, proteinG: p.value, fatG: f.value } }] }),
    );
    if (!done) return;
    snackbar({
      text: t.addFood.loggedOne(quickName || t.addFood.quickCalories, lower(mealName(meal))),
      action: { label: t.addFood.viewDiary, onAction: () => void navigate(`${routes.diary.root()}${params.query()}`) },
    });
    void navigate(addLink);
  };
  return (
    <Screen
      centered
      gap={3}
      className="mfp-nutri-screen"
      topBar={topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button size="lg" busy={action.busy} onClick={() => void submit()}>
            {t.nutrition.log}
          </Button>
        </ActionDock>
      }
    >
      <p className="mfp-nutri-note">{t.addFood.quickHint}</p>
      {/* Prototype order: the calories first, the description under them. */}
      <Field label={t.nutrition.calories} unit="kcal" inputMode="numeric" value={kcalText} onChange={(e) => setKcal(e.target.value)} error={tried && !kcalOk ? t.addFood.quickLimit : undefined} />
      <Field label={t.addFood.description} optionalLabel={t.nutrition.optional} help={t.addFood.descriptionHint} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      <div className="mfp-nutri-fields">
        <Field label={t.nutrition.carbs} optionalLabel={t.nutrition.optional} unit="g" inputMode="decimal" value={carbs} onChange={(e) => setCarbs(e.target.value)} error={tried && !c.ok ? t.addFood.macroLimit : undefined} />
        <Field label={t.nutrition.protein} optionalLabel={t.nutrition.optional} unit="g" inputMode="decimal" value={protein} onChange={(e) => setProtein(e.target.value)} error={tried && !p.ok ? t.addFood.macroLimit : undefined} />
        <Field label={t.nutrition.fat} optionalLabel={t.nutrition.optional} unit="g" inputMode="decimal" value={fat} onChange={(e) => setFat(e.target.value)} error={tried && !f.ok ? t.addFood.macroLimit : undefined} />
      </div>
      {action.error ? (
        <Banner tone="danger" role="alert">
          {commandErrorText(action.error)}
        </Banner>
      ) : null}
    </Screen>
  );
}
