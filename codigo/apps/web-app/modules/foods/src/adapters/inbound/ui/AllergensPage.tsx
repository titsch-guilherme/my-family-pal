// Alérgenos e dietas de um alimento da família (RF-ALI-RESTRICAO-006): what it contains and which diets it serves.
// A diet whose excluded groups the marked allergens hit says why ("Não: contém leite e ovo").
// Prototype Alimentos, state `alergenos`.

import { ActionDock, Banner, Button, Checkbox, Screen, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import type { FoodDetail, FoodsContext } from '../../../domain/food.ts';
import { ALLERGENS, DIETS } from '../../../domain/reference-names.generated.ts';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import { FamilyFoodScreen } from './family-food.tsx';
import { FoodBar } from './FoodBar.tsx';
import { fitsDiets } from './food-view.tsx';
import { allergenName, dietName, joinNames, lower } from './format.ts';
import { t } from './texts.ts';
import { commandErrorText } from './error-text.ts';
import { useFoodAction } from './use-foods.ts';

/** Order of the approved prototype (most common first); allergens missing here follow in the artifact's order. */
const ORDER = ['milk', 'egg', 'wheat', 'gluten-cereals', 'soy', 'peanut', 'tree-nuts', 'sesame', 'fish', 'crustacean-shellfish', 'mollusks'];
export const ALLERGEN_IDS = [...ORDER.filter((id) => ALLERGENS.some((a) => a.id === id)), ...ALLERGENS.map((a) => a.id).filter((id) => !ORDER.includes(id))];

/** Food groups each allergen belongs to, for the diets' exclusions (ART-RESTRICOES-ALIMENTARES `dietExclusions`). */
const GROUPS: Record<string, readonly string[]> = { milk: ['dairy'], egg: ['eggs'], fish: ['fish'], 'crustacean-shellfish': ['seafood'], mollusks: ['seafood'] };
const EXCLUDES: Record<string, readonly string[]> = { vegetarian: ['meat', 'poultry', 'fish', 'seafood'], vegan: ['meat', 'poultry', 'fish', 'seafood', 'dairy', 'eggs', 'honey'], pescatarian: ['meat', 'poultry'] };

export const conflictingAllergens = (diet: string, allergens: readonly string[]) =>
  allergens.filter((a) => (GROUPS[a] ?? []).some((g) => (EXCLUDES[diet] ?? []).includes(g)));

export function AllergensPage() {
  return <FamilyFoodScreen title={t.foods.allergensAndDiets}>{(food, context) => <AllergensView food={food} context={context} />}</FamilyFoodScreen>;
}

function AllergensView({ food, context }: { readonly food: FoodDetail; readonly context: FoodsContext }) {
  const gateway = useFoodsGateway();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const formId = useId();
  const [allergens, setAllergens] = useState<readonly string[]>(food.allergens ?? []);
  const [fits, setFits] = useState<readonly string[]>(fitsDiets(food));
  const toggle = (list: readonly string[], id: string, on: boolean) => (on ? [...list.filter((x) => x !== id), id] : list.filter((x) => x !== id));

  const save = async () => {
    const ordered = ALLERGEN_IDS.filter((id) => allergens.includes(id));
    const notFor = DIETS.map((d) => d.id).filter((id) => !fits.includes(id));
    const done = await action.run(async () => {
      await gateway.setFoodAllergens(context.familyId, food.foodId, ordered, notFor);
      return true;
    });
    if (done) {
      snackbar({ text: t.foods.allergensSaved });
      void navigate(routes.foods.food(food.foodId));
    }
  };

  return (
    <Screen
      centered
      gap={4}
      topBar={<FoodBar title={t.foods.allergensAndDiets} back={routes.foods.food(food.foodId)} />}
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
        <p className="mfp-nutri-note">{t.foods.allergensHint(food.name)}</p>
        {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
        <fieldset className="mfp-nutri-checks">
          <legend className="mfp-nutri-group">{t.foods.containsHeading}</legend>
          {ALLERGEN_IDS.map((id) => (
            <Checkbox key={id} label={allergenName(id)} checked={allergens.includes(id)} onChange={(e) => setAllergens((list) => toggle(list, id, e.target.checked))} />
          ))}
        </fieldset>
        <fieldset className="mfp-nutri-checks">
          <legend className="mfp-nutri-group">{t.foods.fitsDiets}</legend>
          {DIETS.map((d) => {
            const conflict = conflictingAllergens(d.id, allergens);
            return (
              <Checkbox
                key={d.id}
                label={dietName(d.id)}
                description={conflict.length > 0 ? t.foods.dietNo(joinNames(conflict.map((a) => lower(allergenName(a))))) : undefined}
                checked={fits.includes(d.id) && conflict.length === 0}
                disabled={conflict.length > 0}
                onChange={(e) => setFits((list) => toggle(list, d.id, e.target.checked))}
              />
            );
          })}
        </fieldset>
      </div>
    </Screen>
  );
}
