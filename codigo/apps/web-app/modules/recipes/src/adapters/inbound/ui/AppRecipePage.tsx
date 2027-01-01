// RF-ALI-RECEITA-010: one recipe of the app (prototype Receitas, state "detalheBase"). Read only: ingredients and values
// per serving, with no preparation and no address of another site (DEC-521). An adult adds it to the family; while the
// family has the copy, the button opens it (RN-ALI-RECEITA-012).

import { ActionDock, Banner, Button, EmptyState, ListItem, Screen, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { Link, useParams } from 'react-router';
import { useRecipesGateway } from '../../../di/recipes-dependencies.tsx';
import { APP_RECIPES } from './app-recipes.ts';
import { commandErrorText } from './error-text.ts';
import { useFoodUnits } from './food-units.ts';
import { ingredientMeta, kcal, mealsText } from './format.ts';
import { Loading, RecipeBar } from './RecipeBar.tsx';
import { CaloriesPanel, RestrictionWarnings, servingsText } from './recipe-view.tsx';
import { t } from './texts.ts';
import { errorCode, firstRead, useAppRecipe, useMyRestrictions, useRecipeAction, useRecipesContext } from './use-recipes.ts';

export function AppRecipePage() {
  useFoodUnits();
  const { baseRecipeId = '' } = useParams();
  const gateway = useRecipesGateway();
  const snackbar = useSnackbar();
  const context = useRecipesContext();
  const recipe = useAppRecipe(context.data, baseRecipeId);
  const restrictions = useMyRestrictions(context.data);
  const action = useRecipeAction();

  const first = firstRead(context, recipe);
  if (first.loading) {
    return (
      <Screen centered gap={4} topBar={<RecipeBar title={t.nav.recipes} back={APP_RECIPES} />}>
        <Loading shape="item" />
      </Screen>
    );
  }
  if (!context.data || !recipe.data || recipe.isError) {
    const missing = errorCode(recipe.error) === 'base-recipe-not-found';
    return (
      <Screen centered gap={4} topBar={<RecipeBar title={t.nav.recipes} back={APP_RECIPES} />}>
        <EmptyState role="alert" tone={missing ? 'alimentacao' : 'danger'} title={missing ? t.recipes.notFound : t.common.loadError} actions={missing ? undefined : <Button variant="outline" onClick={first.retry}>{t.common.retry}</Button>} />
      </Screen>
    );
  }

  const r = recipe.data;
  const ctx = context.data;
  const add = async () => {
    const done = await action.run(async () => {
      try {
        await gateway.addAppRecipeToFamily(ctx.familyId, r.baseRecipeId);
      } catch (e) {
        // Another adult added it in the meantime: the family has it, which is what was asked.
        if (errorCode(e) !== 'already-in-family') throw e;
      }
    });
    if (done.ok) snackbar({ text: t.recipes.addedToFamily });
  };
  const error = commandErrorText(action.error);
  const dock = r.familyRecipeId ? (
    <Link to={routes.recipes.recipe(r.familyRecipeId)} className="mfp-button mfp-button--primary">
      {t.recipes.viewInFamily}
    </Link>
  ) : ctx.canEdit ? (
    <Button busy={action.busy} onClick={() => void add()}>
      {t.recipes.addToFamily}
    </Button>
  ) : null;

  return (
    <Screen centered gap={4} topBar={<RecipeBar title={r.name} back={APP_RECIPES} />} dock={dock ? <ActionDock className="mfp-nutri-action-dock">{dock}</ActionDock> : undefined}>
      {error ? <Banner tone="danger" role="alert">{error}</Banner> : null}
      <div className="mfp-nutri-split">
        <div className="mfp-nutri-stack">
          <Banner tone="info">{t.recipes.fromAppRecipeNote}</Banner>
          <RestrictionWarnings recipe={r} restrictions={restrictions.data} member={ctx.displayName} />
          <CaloriesPanel perServing={r.perServing} servings={r.servings} />
          <p className="mfp-nutri-note">{[servingsText(r.servings), t.recipes.mealsLine(mealsText(r.meals))].join(' · ')}</p>
        </div>
        <div className="mfp-nutri-stack">
          <section className="mfp-nutri-panel">
            <h2>{t.recipes.ingredients}</h2>
            <ul className="mfp-list">
              {r.ingredients.map((i) => (
                <li key={i.foodId}>
                  <ListItem title={i.name} meta={ingredientMeta(i)} trailing={`${kcal(i.values.kcal)} kcal`} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </Screen>
  );
}
