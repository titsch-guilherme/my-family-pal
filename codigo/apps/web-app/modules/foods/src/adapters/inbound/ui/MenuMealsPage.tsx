// "Usar no cardápio" (RF-ALI-ALIMENTO-019, RN-ALI-ALIMENTO-021): the meals the generated menu can use a food in, of the
// family or of the base catalog, which is marked without a copy. Prototype Alimentos, state `refeicoes`.

import { ActionDock, Banner, Button, Checkbox, Screen, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { MENU_MEAL_GROUPS, markedGroups, mealsOfGroups, type FoodDetail, type FoodsContext, type MenuMealGroup } from '../../../domain/food.ts';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import { FamilyFoodScreen } from './family-food.tsx';
import { FoodBar } from './FoodBar.tsx';
import { menuGroupName } from './format.ts';
import { t } from './texts.ts';
import { commandErrorText } from './error-text.ts';
import { useFoodAction } from './use-foods.ts';

export function MenuMealsPage() {
  return (
    <FamilyFoodScreen title={t.foods.menuMealsTitle} base>
      {(food, context) => <MenuMealsView food={food} context={context} />}
    </FamilyFoodScreen>
  );
}

function MenuMealsView({ food, context }: { readonly food: FoodDetail; readonly context: FoodsContext }) {
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const formId = useId();
  const [groups, setGroups] = useState<readonly MenuMealGroup[]>(() => markedGroups(food.menuMeals));

  const save = async () => {
    const done = await action.run(async () => {
      await gateway.setFoodMenuMeals(context.familyId, food.foodId, mealsOfGroups(groups));
      return true;
    });
    if (done) {
      snackbar({ text: t.foods.menuMealsSaved });
      void navigate(routes.foods.food(food.foodId));
    }
  };

  return (
    <Screen
      centered
      gap={4}
      topBar={<FoodBar title={t.foods.menuMealsTitle} back={routes.foods.food(food.foodId)} />}
      bodyAs="form"
      bodyProps={{
        id: formId,
        onSubmit: (e) => {
          e.preventDefault();
          void save();
        },
      }}
      dock={
        <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
          <Button type="submit" form={formId} size="lg" busy={action.busy}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        <p className="mfp-nutri-note">{t.foods.menuMealsHint(food.name)}</p>
        {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
        <fieldset className="mfp-nutri-checks">
          <legend className="mfp-nutri-group">{t.foods.menuMeals}</legend>
          {MENU_MEAL_GROUPS.map(({ id }) => (
            <Checkbox
              key={id}
              label={menuGroupName(id)}
              checked={groups.includes(id)}
              onChange={(e) => {
                const on = e.target.checked;
                setGroups((list) => (on ? [...list, id] : list.filter((g) => g !== id)));
              }}
            />
          ))}
        </fieldset>
      </div>
    </Screen>
  );
}
