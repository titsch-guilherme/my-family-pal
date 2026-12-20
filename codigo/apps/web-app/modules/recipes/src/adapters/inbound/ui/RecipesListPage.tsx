// RF-ALI-RECEITA-001: the family's recipes, filtered by meal (or favorites) and by name; prototype Receitas, states
// "lista" and "vazio". Cards also show the meals and the macros per serving (C01), and the restriction badge of the
// user (RF-ALI-RESTRICAO-005 C02).

import { Button, Chip, ChipGroup, EmptyState, Fab, Field, Screen } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { DestinationSectionNav } from '@mfp/web-navigation/react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { groupsOfMeals, type MealGroup, type RecipeSummary } from '../../../domain/recipe.ts';
import { Loading, RecipeBar } from './RecipeBar.tsx';
import { groupName, mealsText, prepText } from './format.ts';
import { LeafIcon, SearchIcon } from './icons.tsx';
import { AllergenBadges, macroLine, summaryNote } from './recipe-view.tsx';
import { t } from './texts.ts';
import { searchText, useFavoriteRecipes, useMyRestrictions, useRecipeSearch, useRecipesContext } from './use-recipes.ts';

type Filter = '' | MealGroup | 'favorites';
/** Order of the chips in the prototype. */
const CHIPS: readonly MealGroup[] = ['lunchAndDinner', 'breakfast', 'snacks'];

function RecipeCard({ recipe, excluded, member }: { readonly recipe: RecipeSummary; readonly excluded: readonly string[]; readonly member: string }) {
  const meals = recipe.meals && recipe.meals.length > 0 ? t.recipes.mealsLine(mealsText(recipe.meals)) : null;
  return (
    <Link to={routes.recipes.recipe(recipe.recipeId)} className="mfp-card mfp-card--interactive mfp-nutri-card-link">
      <div>
        <h3 className="mfp-card__title" style={{ margin: 0 }}>
          {recipe.name}
        </h3>
        <p className="mfp-nutri-note">{summaryNote(recipe, prepText)}</p>
        <p className="mfp-nutri-note">{[meals, macroLine(recipe.perServing)].filter(Boolean).join(' · ')}</p>
      </div>
      <AllergenBadges allergens={recipe.allergens ?? []} excluded={excluded} member={member} />
    </Link>
  );
}

export function RecipesListPage() {
  const navigate = useNavigate();
  const context = useRecipesContext();
  const [text, setText] = useState('');
  // RF-ALI-CARDAPIO-013 C02: the menu guide opens the list on the meal group of its step (`?meal=`).
  const [params] = useSearchParams();
  const [filter, setFilter] = useState<Filter>(() => (CHIPS as readonly string[]).includes(params.get('meal') ?? '') ? (params.get('meal') as MealGroup) : '');
  // A meal group covers two meals (lunch and dinner, the two snacks, RN-ALI-RECEITA-002) and the search filters by one
  // meal: the screen asks for all of them and keeps the group's.
  const search = useRecipeSearch(context.data, text, '');
  const favorites = useFavoriteRecipes(context.data);
  const restrictions = useMyRestrictions(context.data);
  const topBar = <RecipeBar title={t.nav.recipes} />;

  // The first load fills the screen; later, a search in progress or failed shows in place of the list and keeps the
  // search at hand (DIV-326).
  const firstLoad = search.isPending && searchText(text) === '' && filter === '';
  if (context.isPending || (firstLoad && !!context.data)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading />
      </Screen>
    );
  }
  if (context.isError || !context.data) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void context.refetch()}>{t.common.retry}</Button>} />
      </Screen>
    );
  }

  const canEdit = context.data.canEdit;
  const all = search.data?.items ?? [];
  const inGroup = (r: RecipeSummary) => filter === '' || filter === 'favorites' || groupsOfMeals(r.meals ?? []).includes(filter);
  const favoriteIds = new Set(favorites.data ?? []);
  const items = all.filter(inGroup).filter((r) => filter !== 'favorites' || favoriteIds.has(r.recipeId));
  const searching = searchText(text) !== '';
  const emptyFamily = search.isSuccess && !searching && filter === '' && all.length === 0;
  const create = () => void navigate(`${routes.recipes.root()}/new`);
  const excluded = restrictions.data?.excludedAllergens ?? [];

  const searchFailed = (
    <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void search.refetch()}>{t.common.retry}</Button>} />
  );
  const body = search.isError ? (
    searchFailed
  ) : search.isPending ? (
    <Loading />
  ) : emptyFamily ? (
    <EmptyState
      tone="alimentacao"
      illustration={<LeafIcon />}
      title={t.recipes.empty}
      body={t.recipes.emptyBody}
      actions={canEdit ? <Button onClick={create}>{t.addFood.createRecipe}</Button> : undefined}
    />
  ) : items.length === 0 ? (
    <EmptyState tone="alimentacao" illustration={<SearchIcon />} title={searching ? t.addFood.nothingFound(text.trim()) : t.recipes.empty} />
  ) : (
    <div className="mfp-nutri-grid">
      {items.map((r) => (
        <RecipeCard key={r.recipeId} recipe={r} excluded={excluded} member={context.data!.displayName} />
      ))}
    </div>
  );

  return (
    <Screen
      centered
      gap={4}
      className="mfp-pane--floating"
      topBar={topBar}
      overlays={canEdit && !emptyFamily ? <Fab floating label={t.nutrition.add} onClick={create} /> : undefined}
    >
      <DestinationSectionNav className="mfp-nutri-sections" />
      {emptyFamily ? null : (
        <>
          <Field
            type="search"
            label={t.recipes.searchPlaceholder}
            hideLabel
            placeholder={t.recipes.searchPlaceholder}
            leading={<SearchIcon />}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <ChipGroup label={t.recipes.mealGroup} single className="mfp-nutri-filters">
            <Chip mode="radio" selected={filter === ''} onClick={() => setFilter('')}>
              {t.recipes.all}
            </Chip>
            {CHIPS.map((g) => (
              <Chip key={g} mode="radio" selected={filter === g} onClick={() => setFilter(filter === g ? '' : g)}>
                {groupName(g)}
              </Chip>
            ))}
            <Chip mode="radio" selected={filter === 'favorites'} onClick={() => setFilter(filter === 'favorites' ? '' : 'favorites')}>
              {t.recipes.favorites}
            </Chip>
          </ChipGroup>
        </>
      )}
      {body}
      {canEdit && !emptyFamily ? <div className="mfp-nutri-fab-space" aria-hidden="true" /> : null}
    </Screen>
  );
}
