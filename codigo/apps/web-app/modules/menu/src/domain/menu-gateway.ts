// Port of the menu screens: the family context, the weekly menu and its commands, the recipes to swap with and the
// restrictions for the warnings. Adapters: HTTP (servico-alimentacao and identity) and fake (dev and tests).

import type { DayPreview, MacroTargets, Meal, MealChoice, MemberRestrictions, MenuContext, MenuGuide, PickedItem, RecipeInfo, WeeklyMenu } from './menu.ts';
import type { ShoppingList } from './shopping.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

export interface Slot {
  readonly date: string;
  readonly meal: Meal;
}

/** CMD-UpdateMenuMeal: only what changed. Without recipe, servings and amounts the meal becomes empty. */
export interface MealChange extends Slot {
  readonly recipeId?: string;
  /** The meal as it should be, item by item, in the place of `recipeId` (RN-ALI-CARDAPIO-026). */
  readonly items?: ReadonlyArray<PickedItem>;
  /** What a member eats of an item, set by hand; 0 is none of it. */
  readonly itemAmounts?: ReadonlyArray<{ readonly memberId: string; readonly itemId: string; readonly quantity: number }>;
  readonly servings?: ReadonlyArray<{ readonly memberId: string; readonly servings: number }>;
  /** Flexible ingredients changed by hand, in g or mL (RN-ALI-CARDAPIO-018). */
  readonly ingredientAmounts?: ReadonlyArray<{ readonly memberId: string; readonly itemId?: string; readonly foodId: string; readonly amount: number }>;
  /** Members back to the calculated amounts (RN-ALI-CARDAPIO-020). */
  readonly recalculate?: ReadonlyArray<string>;
}

/** QRY-PreviewMenuDay: nothing is saved. */
export interface PreviewInput {
  readonly date: string;
  /** Everything chosen in the week, so the suggestions do not repeat it. */
  readonly choices: ReadonlyArray<MealChoice>;
  readonly includeLateSnack?: boolean;
  readonly suggestFor?: Meal;
  /** Also everything the family can choose ("Ver todas"). */
  readonly listDishes?: boolean;
  /** Also the choices of the week from `date` on, with what was missing. */
  readonly complete?: boolean;
  /** A change to a meal of the menu that exists. */
  readonly adjust?: { readonly meal: Meal; readonly recipeId?: string; readonly items?: ReadonlyArray<PickedItem>; readonly recalculate?: ReadonlyArray<string> };
}

export interface GenerateOptions {
  readonly replaceExisting: boolean;
  readonly includeLateSnack: boolean;
  /** The step by step (RN-ALI-CARDAPIO-022): what was chosen; a meal without a choice stays empty. */
  readonly choices?: ReadonlyArray<MealChoice>;
}

export interface MenuGateway {
  getContext(call?: Call): Promise<MenuContext | null>;
  getWeeklyMenu(familyId: string, weekStart: string, call?: Call): Promise<WeeklyMenu | null>;
  generateMenu(familyId: string, weekStart: string, options: GenerateOptions): Promise<{ readonly menuId: string; readonly warnings: ReadonlyArray<string> }>;
  updateMeal(familyId: string, menuId: string, input: MealChange): Promise<void>;
  approveMenu(familyId: string, menuId: string): Promise<void>;
  /** CMD-DismissMenuWarnings (RN-ALI-CARDAPIO-015): only for the member, until the menu changes. */
  dismissWarnings(familyId: string, menuId: string, warnings: ReadonlyArray<string>): Promise<void>;
  duplicateMeal(familyId: string, menuId: string, from: Slot, to: ReadonlyArray<Slot>): Promise<void>;
  /** CMD-ClearMenuDay (RF-ALI-CARDAPIO-019). */
  clearDay(familyId: string, menuId: string, date: string): Promise<void>;
  /** CMD-DiscardWeeklyMenu (RF-ALI-CARDAPIO-020): there is no undo. */
  discardMenu(familyId: string, menuId: string): Promise<void>;
  duplicateWeek(familyId: string, sourceWeekStart: string, targetWeekStart: string, replaceExisting: boolean): Promise<void>;
  previewDay(familyId: string, input: PreviewInput, call?: Call): Promise<DayPreview>;
  /** QRY-GetMemberMacroTargets: null without a target. */
  getTargets(familyId: string, memberId: string, call?: Call): Promise<MacroTargets | null>;
  getRecipe(familyId: string, recipeId: string, call?: Call): Promise<RecipeInfo>;
  /** Allergens and diets of a food of the menu, for the same warnings of a recipe (RF-ALI-ALIMENTO-019 C05; QRY-GetFood). */
  getFood(familyId: string, foodId: string, call?: Call): Promise<RecipeInfo>;
  getRestrictions(familyId: string, memberId: string, call?: Call): Promise<MemberRestrictions | null>;
  /** QRY-GetMenuSetupGuide (RF-ALI-CARDAPIO-013). */
  getSetupGuide(familyId: string, call?: Call): Promise<MenuGuide>;
  /** CMD-DismissMenuSetupGuide (RF-ALI-CARDAPIO-013 C06): only for the member who dismisses it. */
  dismissSetupGuide(familyId: string): Promise<void>;
  /** QRY-GetShoppingList (RF-ALI-COMPRAS-001). */
  getShoppingList(familyId: string, call?: Call): Promise<ShoppingList>;
  /** CMD-PrepareShoppingList: the first list, with what is missing of the menus already approved. */
  prepareShoppingList(familyId: string): Promise<void>;
  /** CMD-AddShoppingItems: the ids of the new items, in the order of `texts`. */
  addShoppingItems(familyId: string, texts: ReadonlyArray<string>): Promise<ReadonlyArray<string>>;
  /** CMD-UpdateShoppingItem: the text, the place (`beforeItemId: null` is the end), or both. */
  updateShoppingItem(familyId: string, itemId: string, change: { readonly text?: string; readonly beforeItemId?: string | null }): Promise<void>;
  setShoppingItemsChecked(familyId: string, itemIds: ReadonlyArray<string>, checked: boolean): Promise<void>;
  removeShoppingItem(familyId: string, itemId: string): Promise<void>;
  /** CMD-ClearCheckedShoppingItems: the ids of the cleared items, to undo it. */
  clearCheckedShoppingItems(familyId: string): Promise<ReadonlyArray<string>>;
  /** CMD-RestoreShoppingItems: undoes a removal or a clearing, each item back in its place. */
  restoreShoppingItems(familyId: string, itemIds: ReadonlyArray<string>): Promise<void>;
}

/** A command refused by the service: `code` of its problem+json (`menu-exists`, `past-week`, `no-recipes`…) or `network`. */
export class MenuError extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
    this.name = 'MenuError';
  }
}
