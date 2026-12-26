import { routes } from '@mfp/web-navigation';

/** The list with the filter "Do app" on: where an app recipe goes back to. */
export const APP_RECIPES = `${routes.recipes.root()}?source=app`;
export const appRecipePath = (baseRecipeId: string) => `${routes.recipes.root()}/app/${encodeURIComponent(baseRecipeId)}`;
