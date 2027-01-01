// Calorias rápidas (RF-ALI-DIARIO-007): calories, and the macros if known, without a food. A page of its own, as the prototype
// AdicionarAlimento draws it (state `caloriasRapidas`); after "Registrar" the person is back on Adicionar alimento with a snackbar.

import { ActionDock, Banner, Button, Screen, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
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
import { QuickFields, quickValid, quickValues, useQuickTexts } from './quick-values.tsx';
import { useDiaryParams } from './use-diary.ts';

export function QuickCaloriesPage() {
  const params = useDiaryParams();
  const { context, memberId, date, meal } = params;
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const { texts, set } = useQuickTexts();
  const [tried, setTried] = useState(false);
  const addLink = `${routes.diary.root()}/add${params.onward({ meal })}`;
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

  const submit = async () => {
    setTried(true);
    if (!quickValid(texts)) return;
    const quickName = texts.name.trim();
    const done = await action.run(() =>
      gateway.logFood(context.familyId, { memberId, date, meal, items: [{ kind: 'quick', ...(quickName ? { quickName } : {}), quick: quickValues(texts) }] }),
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
      <QuickFields texts={texts} set={set} showErrors={tried} />
      {action.error ? (
        <Banner tone="danger" role="alert">
          {commandErrorText(action.error)}
        </Banner>
      ) : null}
    </Screen>
  );
}
