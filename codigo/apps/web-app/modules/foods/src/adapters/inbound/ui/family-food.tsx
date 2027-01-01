// Loads a food for its sub-screens (measures, allergens, meals on the menu): only adults edit, and only family foods
// change, except for the meals on the menu, which the family also marks on a base item (`base`).

import { Button, EmptyState, Screen } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import type { FoodDetail, FoodsContext } from '../../../domain/food.ts';
import { FoodBar, Loading } from './FoodBar.tsx';
import { t } from './texts.ts';
import { errorCode, firstRead, useFood, useFoodsContext } from './use-foods.ts';

export function FamilyFoodScreen(props: { readonly title: string; readonly base?: boolean; readonly children: (food: FoodDetail, context: FoodsContext) => ReactNode }) {
  const { foodId = '' } = useParams();
  const context = useFoodsContext();
  const food = useFood(context.data, foodId);
  const back = routes.foods.food(foodId);
  const first = firstRead(context, food);
  if (first.loading) return <Screen centered topBar={<FoodBar title={props.title} back={back} />}><Loading shape="item" /></Screen>;
  // What was read and cannot be changed here is not a failure: reading it again gives the same.
  const failed = !context.data || (!food.data && errorCode(food.error) !== 'food-not-found');
  if (!context.data || !food.data || (food.data.source !== 'family' && !props.base) || !context.data.canEdit) {
    return (
      <Screen centered topBar={<FoodBar title={props.title} back={back} />}>
        <EmptyState
          role="alert"
          tone="danger"
          title={t.common.loadError}
          actions={failed ? <Button variant="outline" onClick={first.retry}>{t.common.retry}</Button> : undefined}
        />
      </Screen>
    );
  }
  return <>{props.children(food.data, context.data)}</>;
}
