package com.myfamilypal.feature.menu.domain

import com.myfamilypal.core.common.MfpResult
import java.time.LocalDate

/**
 * Port of the menu screens: the family context, the weekly menu and its commands, the recipes to swap with and the
 * restrictions for the warnings. Adapters: HTTP (servico-alimentacao and identity) and fake (mock variant and tests).
 * A refused command fails with the problem+json `code` (`menu-exists`, `past-week`, `no-recipes`…).
 */
interface MenuGateway {
    suspend fun getContext(): MfpResult<MenuContext?>
    suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate): MfpResult<WeeklyMenu?>

    /** Returns the warnings of the new menu. With [choices], the ones of the step by step, a meal without a choice stays empty (RN-ALI-CARDAPIO-022). */
    suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>? = null): MfpResult<List<String>>

    suspend fun updateMeal(familyId: String, menuId: String, change: MealChange): MfpResult<Unit>

    /** QRY-PreviewMenuDay: how a meal of the menu, and the day of each member, would be with [adjust]; nothing is saved (ADR-0092). */
    suspend fun previewMeal(familyId: String, date: LocalDate, adjust: MealAdjust): MfpResult<AdjustedMeal>

    /** QRY-PreviewMenuDay: a day of the step by step, with what was chosen (RN-ALI-CARDAPIO-021). */
    suspend fun previewDay(familyId: String, input: PreviewDay): MfpResult<DayPreview>

    /** QRY-PreviewMenuDay: everything the family can put in a meal, by name. */
    suspend fun listDishes(familyId: String, date: LocalDate): MfpResult<List<Dish>>

    /** QRY-GetMemberMacroTargets; null without a target. */
    suspend fun getTargets(familyId: String, memberId: String): MfpResult<MacroTargets?>
    suspend fun approveMenu(familyId: String, menuId: String): MfpResult<Unit>
    /** CMD-DismissMenuWarnings (RN-ALI-CARDAPIO-015): only for the member, until the menu changes. */
    suspend fun dismissWarnings(familyId: String, menuId: String, warnings: List<String>): MfpResult<Unit>
    suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>): MfpResult<Unit>
    /** CMD-ClearMenuDay (RF-ALI-CARDAPIO-019): every meal of the day. */
    suspend fun clearDay(familyId: String, menuId: String, date: LocalDate): MfpResult<Unit>

    /** CMD-DiscardWeeklyMenu (RF-ALI-CARDAPIO-020): there is no undo. */
    suspend fun discardMenu(familyId: String, menuId: String): MfpResult<Unit>
    suspend fun duplicateWeek(familyId: String, sourceWeekStart: LocalDate, targetWeekStart: LocalDate, replaceExisting: Boolean): MfpResult<Unit>
    suspend fun listRecipes(familyId: String): MfpResult<List<RecipeOption>>
    suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeInfo>
    /** QRY-GetFood of a food of the menu, for the warnings of "Ajustar refeição" (RF-ALI-ALIMENTO-019 C05). */
    suspend fun getFood(familyId: String, foodId: String): MfpResult<RecipeInfo>
    suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?>

    /** The menu's first-use guide (QRY-GetMenuSetupGuide) and its dismissal by the member (CMD-DismissMenuSetupGuide). */
    suspend fun getSetupGuide(familyId: String): MfpResult<MenuGuide>
    suspend fun dismissSetupGuide(familyId: String): MfpResult<Unit>

    /** QRY-GetShoppingList (RF-ALI-COMPRAS-001). */
    suspend fun getShoppingList(familyId: String): MfpResult<ShoppingList>

    /** CMD-PrepareShoppingList: the first list, with what is missing of the menus already approved. */
    suspend fun prepareShoppingList(familyId: String): MfpResult<Unit>

    /** CMD-AddShoppingItems: the ids of the new items, in the order of [texts]. */
    suspend fun addShoppingItems(familyId: String, texts: List<String>): MfpResult<List<String>>
    suspend fun updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange): MfpResult<Unit>
    suspend fun setShoppingItemsChecked(familyId: String, itemIds: List<String>, checked: Boolean): MfpResult<Unit>
    suspend fun removeShoppingItem(familyId: String, itemId: String): MfpResult<Unit>

    /** CMD-ClearCheckedShoppingItems: the ids of the cleared items, to undo it. */
    suspend fun clearCheckedShoppingItems(familyId: String): MfpResult<List<String>>

    /** CMD-RestoreShoppingItems: undoes a removal or a clearing, each item back in its place. */
    suspend fun restoreShoppingItems(familyId: String, itemIds: List<String>): MfpResult<Unit>
}

/** CMD-UpdateMenuMeal, only what changed; with nothing the meal is left empty. */
data class MealChange(
    val slot: Slot,
    val recipeId: String? = null,
    /** The meal as it should be, item by item, in the place of [recipeId] (RN-ALI-CARDAPIO-026). */
    val items: List<PickedItem> = emptyList(),
    val byHand: HandChanges = HandChanges(),
    /** Members who go back to the calculated amounts (RN-ALI-CARDAPIO-020). */
    val recalculate: List<String> = emptyList(),
)

/**
 * An adjust not saved yet that only the service can work out: another dish or items, or members back to the calculated
 * amounts. [byHand] is what was already changed and not saved: without it, the service would work that out again (DIV-2701).
 */
data class MealAdjust(
    val meal: Meal,
    val recipeId: String? = null,
    val recalculate: List<String> = emptyList(),
    val items: List<PickedItem> = emptyList(),
    val byHand: HandChanges = HandChanges(),
)

/** The meal, and the total of the day of each member with it. */
data class AdjustedMeal(val meal: MenuMeal, val dayTotals: List<DayTotal>)

/** "Today" of the menu screens: fixed on 12/12/2026 in the mock variant (the web's `FAKE_TODAY`), the device's date otherwise. */
fun interface MenuClock {
    fun today(): LocalDate
}
