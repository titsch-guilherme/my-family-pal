// RF-ALI-RECEITA-002, -005, -006, -009: one recipe (prototype Receitas, states "detalhe", "acoes", "excluir",
// "excluida"). Values per serving, ingredients with their quantity (tapping one shows its share of a serving), the
// nutrients per serving, the user's restriction warning (RF-ALI-RESTRICAO-005), favorite and delete.

import { ActionDock, Banner, BannerIcon, Button, Dialog, EmptyState, IconButton, ListItem, NutritionFacts, Screen, Sheet, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useRecipesGateway } from '../../../di/recipes-dependencies.tsx';
import { ingredientPerServing, restrictionConflicts, type RecipeIngredient } from '../../../domain/recipe.ts';
import { commandErrorText } from './error-text.ts';
import { allergenName, foodAmount, ingredientMeta, kcal, lower, mealsText, num, prepText, restrictionName, weeksText } from './format.ts';
import { useFoodUnits } from './food-units.ts';
import { EditIcon, HeartIcon, MoreIcon, PlusIcon, TrashIcon, WARNING_PATH } from './icons.tsx';
import { Loading, RecipeBar } from './RecipeBar.tsx';
import { factsRows, SplitOf } from './recipe-view.tsx';
import { RESTRICTIONS } from '../../../domain/reference-names.generated.ts';
import { t } from './texts.ts';
import { errorCode, recipesKeys, useFavoriteRecipes, useMyRestrictions, useRecipe, useRecipeAction, useRecipesContext } from './use-recipes.ts';

/** The restriction of the member that excludes the allergen ("intolerância à lactose"). */
const restrictionFor = (allergen: string, restrictions: readonly string[]) => restrictions.find((id) => (RESTRICTIONS.find((r) => r.id === id)?.allergens as readonly string[] | undefined)?.includes(allergen));

export function RecipeDetailPage() {
  useFoodUnits();
  const { recipeId = '' } = useParams();
  const navigate = useNavigate();
  const gateway = useRecipesGateway();
  const snackbar = useSnackbar();
  const context = useRecipesContext();
  // Opened right after "Salvar": the recipe may take a moment to be readable (DIV-192).
  const fresh = (useLocation().state as { fresh?: boolean } | null)?.fresh === true;
  const recipe = useRecipe(context.data, recipeId, fresh);
  const favorites = useFavoriteRecipes(context.data);
  const restrictions = useMyRestrictions(context.data);
  const action = useRecipeAction();
  const [actionsOpen, setActionsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [ingredient, setIngredient] = useState<RecipeIngredient | null>(null);
  const back = routes.recipes.root();

  if (context.isPending || recipe.isPending) {
    return (
      <Screen centered gap={4} topBar={<RecipeBar title={t.nav.recipes} back={back} />}>
        <Loading shape="item" />
      </Screen>
    );
  }
  if (!context.data || recipe.isError) {
    const missing = errorCode(recipe.error) === 'recipe-not-found';
    return (
      <Screen centered gap={4} topBar={<RecipeBar title={t.nav.recipes} back={back} />}>
        <EmptyState role="alert" tone={missing ? 'alimentacao' : 'danger'} title={missing ? t.recipes.notFound : t.common.loadError} actions={missing ? undefined : <Button variant="outline" onClick={() => void recipe.refetch()}>{t.common.retry}</Button>} />
      </Screen>
    );
  }

  const r = recipe.data;
  const ctx = context.data;
  const favorite = (favorites.data ?? []).includes(r.recipeId);
  const logLink = `${routes.diary.root()}/add?recipe=${encodeURIComponent(r.recipeId)}`;
  const memberRestrictions = restrictions.data;
  const conflicts = memberRestrictions ? restrictionConflicts(r, memberRestrictions.excludedAllergens) : [];

  const toggleFavorite = async () => {
    setActionsOpen(false);
    const done = await action.run(() => gateway.setFavoriteRecipe(ctx.familyId, ctx.memberId, r.recipeId, !favorite));
    if (done.ok) snackbar({ text: favorite ? t.recipes.unmarkFavorite : t.recipes.markFavorite });
  };
  const remove = async () => {
    const done = await action.run(() => gateway.deleteRecipe(ctx.familyId, r.recipeId), recipesKeys.recipe(ctx.familyId, recipeId));
    setDeleteOpen(false);
    if (done.ok) {
      snackbar({ text: t.recipes.deleted });
      void navigate(back);
    }
  };

  const more = (
    <IconButton label={t.nutrition.moreActions} onClick={() => setActionsOpen(true)}>
      <MoreIcon />
    </IconButton>
  );
  const facts = [r.servings ? t.recipes.servingsCount(String(r.servings)) : null, r.prepMinutes ? prepText(r.prepMinutes) : null, r.meals?.length ? t.recipes.mealsLine(mealsText(r.meals)) : null].filter(Boolean).join(' · ');
  const share = ingredient ? ingredientPerServing(ingredient, r.servings) : null;
  const error = commandErrorText(action.error);

  return (
    <Screen
      centered
      gap={4}
      topBar={<RecipeBar title={r.name} back={back} actions={more} />}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Link to={logLink} className="mfp-button mfp-button--primary">
            {t.recipes.logToDiary}
          </Link>
        </ActionDock>
      }
      overlays={
        <>
          <Sheet open={actionsOpen} title={r.name} onClose={() => setActionsOpen(false)} closeLabel={t.common.close}>
            <ul className="mfp-list">
              {ctx.canEdit ? (
                <li>
                  <ListItem as="button" leading={<EditIcon />} title={t.nutrition.edit} onClick={() => void navigate(`${routes.recipes.recipe(r.recipeId)}/edit`)} />
                </li>
              ) : null}
              <li>
                <ListItem as="button" leading={<PlusIcon />} title={t.recipes.logToDiary} onClick={() => void navigate(logLink)} />
              </li>
              <li>
                <ListItem as="button" leading={<HeartIcon />} title={favorite ? t.recipes.unmarkFavorite : t.recipes.markFavorite} onClick={() => void toggleFavorite()} />
              </li>
              {ctx.canEdit ? (
                <li>
                  <ListItem
                    as="button"
                    style={{ color: 'var(--mfp-danger-fg)' }}
                    leading={<TrashIcon />}
                    title={t.nutrition.delete}
                    onClick={() => {
                      setActionsOpen(false);
                      setDeleteOpen(true);
                    }}
                  />
                </li>
              ) : null}
            </ul>
          </Sheet>
          <Dialog
            open={deleteOpen}
            alert
            dismissible={!action.busy}
            title={t.nutrition.deleteNamed(r.name)}
            body={r.menuWeeks?.length ? t.recipes.deleteBody(weeksText(r.menuWeeks)) : t.recipes.deleteBodyPlain}
            onClose={() => setDeleteOpen(false)}
            actions={
              <>
                <Button variant="text" disabled={action.busy} onClick={() => setDeleteOpen(false)}>
                  {t.common.cancel}
                </Button>
                <Button variant="danger" busy={action.busy} onClick={() => void remove()}>
                  {t.nutrition.delete}
                </Button>
              </>
            }
          />
          <Sheet open={!!ingredient} title={ingredient?.name ?? ''} onClose={() => setIngredient(null)} closeLabel={t.common.close}>
            {ingredient && share ? (
              <p className="mfp-nutri-note">
                {t.recipes.ingredientPerServing(
                  share.baseAmount === undefined ? ingredientMeta(ingredient) : foodAmount(share.baseAmount, ingredient.baseUnit ?? 'g'),
                  kcal(share.values.kcal),
                  num(share.values.carbsG, 1),
                  num(share.values.proteinG, 1),
                  num(share.values.fatG, 1),
                )}
              </p>
            ) : null}
          </Sheet>
        </>
      }
    >
      {error ? <Banner tone="danger" role="alert">{error}</Banner> : null}
      <div className="mfp-nutri-split">
        <div className="mfp-nutri-stack">
          {conflicts.map((c) => {
            const restriction = restrictionFor(c.allergen, memberRestrictions?.restrictions ?? []);
            const allergen = `${lower(allergenName(c.allergen))}${c.ingredients.length ? ` (${c.ingredients.map(lower).join(', ')})` : ''}`;
            return (
              <Banner key={c.allergen} tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
                {`${t.nutrition.restrictionWarning(allergen, restriction ? lower(restrictionName(restriction)) : lower(allergenName(c.allergen)), ctx.displayName)}.`}
              </Banner>
            );
          })}
          <section className="mfp-nutri-panel" aria-label={t.nutrition.calories}>
            <div className="mfp-nutri-row">
              <p className="mfp-nutri-big">
                {kcal(r.perServing.kcal)}
                <small>{t.recipes.perServingUnit}</small>
              </p>
              <span className="mfp-nutri-note">{t.recipes.yieldsShort(String(r.servings))}</span>
            </div>
            <SplitOf values={r.perServing} />
          </section>
          {facts ? <p className="mfp-nutri-note">{facts}</p> : null}
        </div>
        <div className="mfp-nutri-stack">
          <section className="mfp-nutri-panel">
            <h2>{t.recipes.ingredients}</h2>
            <ul className="mfp-list">
              {r.ingredients.map((i) => (
                <li key={i.foodId}>
                  <ListItem as="button" className="mfp-list-item--interactive" title={i.name} meta={ingredientMeta(i)} trailing={`${kcal(i.values.kcal)} kcal`} onClick={() => setIngredient(i)} />
                </li>
              ))}
            </ul>
          </section>
          {r.instructions ? (
            <section className="mfp-nutri-panel">
              <h2>{t.recipes.instructions}</h2>
              <p className="mfp-nutri-note" style={{ whiteSpace: 'pre-line' }}>
                {r.instructions}
              </p>
            </section>
          ) : null}
          <section className="mfp-nutri-panel">
            <h2>{t.recipes.nutrientsPerServing}</h2>
            <NutritionFacts rows={factsRows(r)} />
            {(r.partialNutrients ?? []).length > 0 ? <p className="mfp-nutrition-facts__note">{t.recipes.partialNote}</p> : null}
          </section>
        </div>
      </div>
    </Screen>
  );
}
