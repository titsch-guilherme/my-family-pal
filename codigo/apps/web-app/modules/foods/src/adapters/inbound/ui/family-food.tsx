// Loads a family food for its sub-screens (measures, allergens): only adults edit, only family foods change.

import { EmptyState, Screen } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import type { FoodDetail, FoodsContext } from '../../../domain/food.ts';
import { FoodBar, Loading } from './FoodBar.tsx';
import { t } from './texts.ts';
import { useFood, useFoodsContext } from './use-foods.ts';

export function FamilyFoodScreen(props: { readonly title: string; readonly children: (food: FoodDetail, context: FoodsContext) => ReactNode }) {
  const { foodId = '' } = useParams();
  const context = useFoodsContext();
  const food = useFood(context.data, foodId);
  const back = routes.foods.food(foodId);
  if (context.isPending || food.isPending) return <Screen centered topBar={<FoodBar title={props.title} back={back} />}><Loading /></Screen>;
  if (!context.data || !food.data || food.data.source !== 'family' || !context.data.canEdit) {
    return (
      <Screen centered topBar={<FoodBar title={props.title} back={back} />}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} />
      </Screen>
    );
  }
  return <>{props.children(food.data, context.data)}</>;
}
