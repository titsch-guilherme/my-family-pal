// RF-ALI-RECEITA-001: the family's recipes, filtered by meal (or favorites) and by name; prototype Receitas, states
// "lista" and "vazio". Cards also show the meals and the macros per serving (C01), and the restriction badge of the
// user (RF-ALI-RESTRICAO-005 C02). "Do app" (RF-ALI-RECEITA-010, state "catalogoBase") shows the recipes of the app
// instead, and the meal chips filter them.

import { Badge, Button, Chip, ChipGroup, EmptyState, Fab, Field, Screen, iconButtonClass } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { DestinationSectionNav, ShoppingListLink } from '@mfp/web-navigation/react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { groupsOfMeals, type Meal, type MealGroup, type RecipeSummary } from '../../../domain/recipe.ts';
import { appRecipePath } from './app-recipes.ts';
import { Loading, RecipeBar } from './RecipeBar.tsx';
import { groupName, mealsText, prepText } from './format.ts';
import { CartIcon, LeafIcon, SearchIcon } from './icons.tsx';
import { AllergenBadges, macroLine, summaryNote } from './recipe-view.tsx';
import { t } from './texts.ts';
import { searchText, useAppRecipes, useFavoriteRecipes, useMyRestrictions, useRecipeSearch, useRecipesContext } from './use-recipes.ts';

type Filter = '' | MealGroup | 'favorites';
/** Order of the chips in the prototype. */
const CHIPS: readonly MealGroup[] = ['lunchAndDinner', 'breakfast', 'snacks'];

interface CardProps {
  readonly recipe: Omit<RecipeSummary, 'recipeId'>;
  readonly to: string;
  readonly excluded: readonly string[];
  readonly member: string;
  readonly badge?: ReactNode;
}

function RecipeCard({ recipe, to, excluded, member, badge }: CardProps) {
  const meals = recipe.meals && recipe.meals.length > 0 ? t.recipes.mealsLine(mealsText(recipe.meals)) : null;
  return (
    <Link to={to} className="mfp-card mfp-card--interactive mfp-nutri-card-link">
      <div>
        <h3 className="mfp-card__title" style={{ margin: 0 }}>
          {recipe.name}
        </h3>
        <p className="mfp-nutri-note">{summaryNote(recipe, prepText)}</p>
        <p className="mfp-nutri-note">{[meals, macroLine(recipe.perServing)].filter(Boolean).join(' · ')}</p>
      </div>
      <AllergenBadges allergens={recipe.allergens ?? []} excluded={excluded} member={member} lead={badge} />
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
  const [fromApp, setFromApp] = useState(() => params.get('source') === 'app');
  // A meal group covers two meals (lunch and dinner, the two snacks, RN-ALI-RECEITA-002) and the search filters by one
  // meal: the screen asks for all of them and keeps the group's.
  const search = useRecipeSearch(context.data, text, '');
  const app = useAppRecipes(context.data, text, fromApp);
  const favorites = useFavoriteRecipes(context.data);
  const restrictions = useMyRestrictions(context.data);
  const topBar = (
    <RecipeBar
      title={t.nav.recipes}
      actions={
        <ShoppingListLink label={t.shopping.title} className={iconButtonClass()}>
          <CartIcon />
        </ShoppingListLink>
      }
    />
  );

  // From the first load on, the search stays at hand: what is loading or failed shows in place of the list (DIV-326).
  if (context.isError || (!context.isPending && !context.data)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void context.refetch()}>{t.common.retry}</Button>} />
      </Screen>
    );
  }

  const canEdit = context.data?.canEdit ?? false;
  const all = search.data?.items ?? [];
  const shown = fromApp ? app : search;
  const inGroup = (r: { readonly meals?: readonly Meal[] }) => filter === '' || filter === 'favorites' || groupsOfMeals(r.meals ?? []).includes(filter);
  const favoriteIds = new Set(favorites.data ?? []);
  const items = all.filter(inGroup).filter((r) => filter !== 'favorites' || favoriteIds.has(r.recipeId));
  const appItems = (app.data?.items ?? []).filter(inGroup);
  const searching = searchText(text) !== '';
  const emptyFamily = !fromApp && search.isSuccess && !searching && filter === '' && all.length === 0;
  const create = () => void navigate(`${routes.recipes.root()}/new`);
  /** "Todas" and "Favoritas" are of the family's recipes: they leave the ones of the app. */
  const showFamily = (next: Filter) => {
    setFromApp(false);
    setFilter(next);
  };
  const toggleApp = () => {
    setFromApp(!fromApp);
    if (filter === 'favorites') setFilter('');
  };
  const addButton = canEdit && !emptyFamily && !fromApp;
  const excluded = restrictions.data?.excludedAllergens ?? [];

  const searchFailed = (
    <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void shown.refetch()}>{t.common.retry}</Button>} />
  );
  const body = shown.isError ? (
    searchFailed
  ) : shown.isPending ? (
    <Loading shape="cards" />
  ) : emptyFamily ? (
    <EmptyState
      tone="alimentacao"
      illustration={<LeafIcon />}
      title={t.recipes.empty}
      body={t.recipes.emptyBody}
      actions={
        <>
          {canEdit ? <Button onClick={create}>{t.addFood.createRecipe}</Button> : null}
          <Button variant="outline" onClick={toggleApp}>
            {t.recipes.viewFromApp}
          </Button>
        </>
      }
    />
  ) : (fromApp ? appItems : items).length === 0 ? (
    <EmptyState tone="alimentacao" illustration={<SearchIcon />} title={searching ? t.addFood.nothingFound(text.trim()) : t.recipes.empty} />
  ) : (
    <div className="mfp-nutri-grid">
      {fromApp
        ? appItems.map((r) => (
            <RecipeCard
              key={r.baseRecipeId}
              recipe={r}
              to={appRecipePath(r.baseRecipeId)}
              excluded={excluded}
              member={context.data!.displayName}
              badge={r.familyRecipeId ? <Badge tone="success">{t.recipes.inFamily}</Badge> : undefined}
            />
          ))
        : items.map((r) => (
            <RecipeCard key={r.recipeId} recipe={r} to={routes.recipes.recipe(r.recipeId)} excluded={excluded} member={context.data!.displayName} />
          ))}
    </div>
  );

  return (
    <Screen
      centered
      gap={4}
      className="mfp-pane--floating"
      topBar={topBar}
      overlays={addButton ? <Fab floating label={t.nutrition.add} onClick={create} /> : undefined}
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
          <div className="mfp-nutri-filters">
            <ChipGroup label={t.recipes.mealGroup} single style={{ display: 'contents' }}>
              <Chip mode="radio" selected={filter === '' && !fromApp} onClick={() => showFamily('')}>
                {t.recipes.all}
              </Chip>
              {CHIPS.map((g) => (
                <Chip key={g} mode="radio" selected={filter === g} onClick={() => setFilter(filter === g ? '' : g)}>
                  {groupName(g)}
                </Chip>
              ))}
              <Chip mode="radio" selected={filter === 'favorites'} onClick={() => showFamily(filter === 'favorites' ? '' : 'favorites')}>
                {t.recipes.favorites}
              </Chip>
            </ChipGroup>
            {/* Not one more meal: it goes together with the meal chips, so it is a toggle beside their single choice. */}
            <Chip selected={fromApp} onClick={toggleApp}>
              {t.recipes.fromApp}
            </Chip>
          </div>
          {fromApp ? <p className="mfp-nutri-note">{t.recipes.fromAppNote}</p> : null}
        </>
      )}
      {body}
      {addButton ? <div className="mfp-nutri-fab-space" aria-hidden="true" /> : null}
    </Screen>
  );
}
