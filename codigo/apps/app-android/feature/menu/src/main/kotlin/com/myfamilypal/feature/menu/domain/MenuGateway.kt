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

    /** Returns the warnings of the new menu. */
    suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean): MfpResult<List<String>>

    /** No [recipeId] and no [servings] leaves the meal empty. */
    suspend fun updateMeal(familyId: String, menuId: String, slot: Slot, recipeId: String? = null, servings: List<ServingChange> = emptyList()): MfpResult<Unit>
    suspend fun approveMenu(familyId: String, menuId: String): MfpResult<Unit>
    suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>): MfpResult<Unit>
    suspend fun duplicateWeek(familyId: String, sourceWeekStart: LocalDate, targetWeekStart: LocalDate, replaceExisting: Boolean): MfpResult<Unit>
    suspend fun listRecipes(familyId: String): MfpResult<List<RecipeOption>>
    suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeInfo>
    /** QRY-GetFood of a food of the menu, for the warnings of "Ajustar refeição" (RF-ALI-ALIMENTO-019 C05). */
    suspend fun getFood(familyId: String, foodId: String): MfpResult<RecipeInfo>
    suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?>

    /** The menu's first-use guide (QRY-GetMenuSetupGuide) and its dismissal by the member (CMD-DismissMenuSetupGuide). */
    suspend fun getSetupGuide(familyId: String): MfpResult<MenuGuide>
    suspend fun dismissSetupGuide(familyId: String): MfpResult<Unit>
}

/** "Today" of the menu screens: fixed on 12/12/2026 in the mock variant (the web's `FAKE_TODAY`), the device's date otherwise. */
fun interface MenuClock {
    fun today(): LocalDate
}
