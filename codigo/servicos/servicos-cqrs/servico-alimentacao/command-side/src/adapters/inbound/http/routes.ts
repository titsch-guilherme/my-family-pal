import CopyDiaryMeal from '@mfp/contracts/nutrition/commands/CopyDiaryMeal.v1.json' with { type: 'json' };
import DeleteDiaryEntry from '@mfp/contracts/nutrition/commands/DeleteDiaryEntry.v1.json' with { type: 'json' };
import DeleteMemberMacroTargets from '@mfp/contracts/nutrition/commands/DeleteMemberMacroTargets.v1.json' with { type: 'json' };
import LogFood from '@mfp/contracts/nutrition/commands/LogFood.v1.json' with { type: 'json' };
import SetDailyFood from '@mfp/contracts/nutrition/commands/SetDailyFood.v1.json' with { type: 'json' };
import SetDietaryRestrictions from '@mfp/contracts/nutrition/commands/SetDietaryRestrictions.v1.json' with { type: 'json' };
import SetFavoriteItem from '@mfp/contracts/nutrition/commands/SetFavoriteItem.v1.json' with { type: 'json' };
import SetMemberMacroTargets from '@mfp/contracts/nutrition/commands/SetMemberMacroTargets.v1.json' with { type: 'json' };
import UpdateDiaryEntry from '@mfp/contracts/nutrition/commands/UpdateDiaryEntry.v1.json' with { type: 'json' };
import AddFoodMeasure from '@mfp/contracts/nutrition/commands/AddFoodMeasure.v1.json' with { type: 'json' };
import AddFoodToFamilyCatalog from '@mfp/contracts/nutrition/commands/AddFoodToFamilyCatalog.v1.json' with { type: 'json' };
import CreateFood from '@mfp/contracts/nutrition/commands/CreateFood.v1.json' with { type: 'json' };
import CreateCompositeFood from '@mfp/contracts/nutrition/commands/CreateCompositeFood.v1.json' with { type: 'json' };
import UpdateCompositeFood from '@mfp/contracts/nutrition/commands/UpdateCompositeFood.v1.json' with { type: 'json' };
import DeleteFood from '@mfp/contracts/nutrition/commands/DeleteFood.v1.json' with { type: 'json' };
import SetFoodAllergens from '@mfp/contracts/nutrition/commands/SetFoodAllergens.v1.json' with { type: 'json' };
import ApproveWeeklyMenu from '@mfp/contracts/nutrition/commands/ApproveWeeklyMenu.v1.json' with { type: 'json' };
import SetFoodMenuMeals from '@mfp/contracts/nutrition/commands/SetFoodMenuMeals.v1.json' with { type: 'json' };
import DismissMenuWarnings from '@mfp/contracts/nutrition/commands/DismissMenuWarnings.v1.json' with { type: 'json' };
import DismissMenuSetupGuide from '@mfp/contracts/nutrition/commands/DismissMenuSetupGuide.v1.json' with { type: 'json' };
import DuplicateMeal from '@mfp/contracts/nutrition/commands/DuplicateMeal.v1.json' with { type: 'json' };
import ClearMenuDay from '@mfp/contracts/nutrition/commands/ClearMenuDay.v1.json' with { type: 'json' };
import DiscardWeeklyMenu from '@mfp/contracts/nutrition/commands/DiscardWeeklyMenu.v1.json' with { type: 'json' };
import DuplicateWeeklyMenu from '@mfp/contracts/nutrition/commands/DuplicateWeeklyMenu.v1.json' with { type: 'json' };
import GenerateWeeklyMenu from '@mfp/contracts/nutrition/commands/GenerateWeeklyMenu.v1.json' with { type: 'json' };
import UpdateMenuMeal from '@mfp/contracts/nutrition/commands/UpdateMenuMeal.v1.json' with { type: 'json' };
import LogPlannedMeal from '@mfp/contracts/nutrition/commands/LogPlannedMeal.v1.json' with { type: 'json' };
import CreateRecipe from '@mfp/contracts/nutrition/commands/CreateRecipe.v1.json' with { type: 'json' };
import AddRecipeToFamily from '@mfp/contracts/nutrition/commands/AddRecipeToFamily.v1.json' with { type: 'json' };
import DeleteRecipe from '@mfp/contracts/nutrition/commands/DeleteRecipe.v1.json' with { type: 'json' };
import UpdateRecipe from '@mfp/contracts/nutrition/commands/UpdateRecipe.v1.json' with { type: 'json' };
import UpdateFood from '@mfp/contracts/nutrition/commands/UpdateFood.v1.json' with { type: 'json' };
import PrepareShoppingList from '@mfp/contracts/nutrition/commands/PrepareShoppingList.v1.json' with { type: 'json' };
import AddShoppingItems from '@mfp/contracts/nutrition/commands/AddShoppingItems.v1.json' with { type: 'json' };
import UpdateShoppingItem from '@mfp/contracts/nutrition/commands/UpdateShoppingItem.v1.json' with { type: 'json' };
import SetShoppingItemsChecked from '@mfp/contracts/nutrition/commands/SetShoppingItemsChecked.v1.json' with { type: 'json' };
import RemoveShoppingItem from '@mfp/contracts/nutrition/commands/RemoveShoppingItem.v1.json' with { type: 'json' };
import ClearCheckedShoppingItems from '@mfp/contracts/nutrition/commands/ClearCheckedShoppingItems.v1.json' with { type: 'json' };
import RestoreShoppingItems from '@mfp/contracts/nutrition/commands/RestoreShoppingItems.v1.json' with { type: 'json' };
import PreviewMenuDay from '@mfp/contracts/nutrition/queries/PreviewMenuDay.v1.json' with { type: 'json' };
import { registerCommand, registerPostQuery, type CommandContext, type CommandOutput, type ServiceApp } from '@mfp/service-kit';
import type {
  AddFoodMeasureBody,
  AddFoodToFamilyCatalogBody,
  CreateCompositeFoodBody,
  CreateFoodBody,
  FoodCommands,
  FoodRef,
  SetFoodAllergensBody,
  SetFoodMenuMealsBody,
  UpdateCompositeFoodBody,
  UpdateFoodBody,
} from '../../../application/food-commands.ts';
import type { CopyDiaryMealBody, DiaryCommands, EntryRef, LogFoodBody, LogPlannedMealBody, SetFavoriteItemBody, UpdateDiaryEntryBody } from '../../../application/diary-commands.ts';
import type { MemberCommands, MemberRef, SetDailyFoodBody, SetDietaryRestrictionsBody, SetMemberMacroTargetsBody } from '../../../application/member-commands.ts';
import type { AddRecipeToFamilyBody, CreateRecipeBody, RecipeCommands, RecipeRef, UpdateRecipeBody } from '../../../application/recipe-commands.ts';
import type { ClearMenuDayBody, DismissMenuWarningsBody, DuplicateMealBody, DuplicateWeeklyMenuBody, GenerateWeeklyMenuBody, MenuCommands, MenuRef, UpdateMenuMealBody } from '../../../application/menu-commands.ts';
import type {
  AddShoppingItemsBody,
  RemoveShoppingItemBody,
  RestoreShoppingItemsBody,
  SetShoppingItemsCheckedBody,
  ShoppingCommands,
  ShoppingListRef,
  UpdateShoppingItemBody,
} from '../../../application/shopping-commands.ts';
import type { MenuPreview, PreviewMenuDayQuery } from '../../../application/menu-preview.ts';
import type { CommandEnvelope } from '../../../application/run.ts';
import { timeZoneOf } from '../../../domain/local-date.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import { routeSchema } from './contract-schema.ts';

export type CommandHandlers = FoodCommands & DiaryCommands & MemberCommands & RecipeCommands & MenuCommands & MenuPreview & ShoppingCommands;

const envelope = ({ actor, ctx, idempotency, request }: CommandContext<unknown>): CommandEnvelope => ({
  actor,
  correlationId: ctx.correlationId,
  traceparent: ctx.traceparent,
  idempotency,
  // Client's IANA time zone (DEC-333): default America/Sao_Paulo, 400 `invalid-time-zone` when unknown.
  timeZone: timeZoneOf(request.headers['x-time-zone']),
});

/** HTTP input adapter: one route per contract in `codigo/contratos/nutrition/commands`. No business rule here. */
export const registerCommandRoutes = (app: ServiceApp, handlers: CommandHandlers): void => {
  const command = <B>(name: string, contract: Readonly<Record<string, unknown>>, handle: (envelope: CommandEnvelope, body: B) => Promise<CommandOutput>) =>
    registerCommand<B, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      bodySchema: routeSchema(contract),
      handler: (context) => handle(envelope(context as CommandContext<unknown>), context.body),
    });

  command<CreateFoodBody>('CreateFood', CreateFood, handlers.createFood);
  command<AddFoodToFamilyCatalogBody>('AddFoodToFamilyCatalog', AddFoodToFamilyCatalog, handlers.addFoodToFamilyCatalog);
  command<UpdateFoodBody>('UpdateFood', UpdateFood, handlers.updateFood);
  command<CreateCompositeFoodBody>('CreateCompositeFood', CreateCompositeFood, handlers.createCompositeFood);
  command<UpdateCompositeFoodBody>('UpdateCompositeFood', UpdateCompositeFood, handlers.updateCompositeFood);
  command<FoodRef>('DeleteFood', DeleteFood, handlers.deleteFood);
  command<AddFoodMeasureBody>('AddFoodMeasure', AddFoodMeasure, handlers.addFoodMeasure);
  command<SetFoodAllergensBody>('SetFoodAllergens', SetFoodAllergens, handlers.setFoodAllergens);
  command<SetFoodMenuMealsBody>('SetFoodMenuMeals', SetFoodMenuMeals, handlers.setFoodMenuMeals);
  command<LogFoodBody>('LogFood', LogFood, handlers.logFood);
  command<UpdateDiaryEntryBody>('UpdateDiaryEntry', UpdateDiaryEntry, handlers.updateDiaryEntry);
  command<EntryRef>('DeleteDiaryEntry', DeleteDiaryEntry, handlers.deleteDiaryEntry);
  command<CopyDiaryMealBody>('CopyDiaryMeal', CopyDiaryMeal, handlers.copyDiaryMeal);
  command<LogPlannedMealBody>('LogPlannedMeal', LogPlannedMeal, handlers.logPlannedMeal);
  command<SetFavoriteItemBody>('SetFavoriteItem', SetFavoriteItem, handlers.setFavoriteItem);
  command<SetMemberMacroTargetsBody>('SetMemberMacroTargets', SetMemberMacroTargets, handlers.setMemberMacroTargets);
  command<MemberRef>('DeleteMemberMacroTargets', DeleteMemberMacroTargets, handlers.deleteMemberMacroTargets);
  command<SetDailyFoodBody>('SetDailyFood', SetDailyFood, handlers.setDailyFood);
  command<CreateRecipeBody>('CreateRecipe', CreateRecipe, handlers.createRecipe);
  command<AddRecipeToFamilyBody>('AddRecipeToFamily', AddRecipeToFamily, handlers.addRecipeToFamily);
  command<UpdateRecipeBody>('UpdateRecipe', UpdateRecipe, handlers.updateRecipe);
  command<RecipeRef>('DeleteRecipe', DeleteRecipe, handlers.deleteRecipe);
  command<GenerateWeeklyMenuBody>('GenerateWeeklyMenu', GenerateWeeklyMenu, handlers.generateWeeklyMenu);
  command<UpdateMenuMealBody>('UpdateMenuMeal', UpdateMenuMeal, handlers.updateMenuMeal);
  command<MenuRef>('ApproveWeeklyMenu', ApproveWeeklyMenu, handlers.approveWeeklyMenu);
  command<{ familyId: string }>('DismissMenuSetupGuide', DismissMenuSetupGuide, handlers.dismissMenuSetupGuide);
  command<DismissMenuWarningsBody>('DismissMenuWarnings', DismissMenuWarnings, handlers.dismissMenuWarnings);
  command<DuplicateMealBody>('DuplicateMeal', DuplicateMeal, handlers.duplicateMeal);
  command<ClearMenuDayBody>('ClearMenuDay', ClearMenuDay, handlers.clearMenuDay);
  command<MenuRef>('DiscardWeeklyMenu', DiscardWeeklyMenu, handlers.discardWeeklyMenu);
  command<DuplicateWeeklyMenuBody>('DuplicateWeeklyMenu', DuplicateWeeklyMenu, handlers.duplicateWeeklyMenu);
  command<SetDietaryRestrictionsBody>('SetDietaryRestrictions', SetDietaryRestrictions, handlers.setDietaryRestrictions);
  command<ShoppingListRef>('PrepareShoppingList', PrepareShoppingList, handlers.prepareShoppingList);
  command<AddShoppingItemsBody>('AddShoppingItems', AddShoppingItems, handlers.addShoppingItems);
  command<UpdateShoppingItemBody>('UpdateShoppingItem', UpdateShoppingItem, handlers.updateShoppingItem);
  command<SetShoppingItemsCheckedBody>('SetShoppingItemsChecked', SetShoppingItemsChecked, handlers.setShoppingItemsChecked);
  command<RemoveShoppingItemBody>('RemoveShoppingItem', RemoveShoppingItem, handlers.removeShoppingItem);
  command<ShoppingListRef>('ClearCheckedShoppingItems', ClearCheckedShoppingItems, handlers.clearCheckedShoppingItems);
  command<RestoreShoppingItemsBody>('RestoreShoppingItems', RestoreShoppingItems, handlers.restoreShoppingItems);

  // The only query of this side: it runs the calculation that generates the menu (ADR-0092).
  registerPostQuery<Omit<PreviewMenuDayQuery, 'actor'>, unknown>(app, {
    slug: SERVICE_SLUG,
    major: API_MAJOR,
    name: 'PreviewMenuDay',
    bodySchema: PreviewMenuDay.properties.params,
    handler: ({ actor, query }) => handlers.previewMenuDay({ actor, ...query }),
  });
};
