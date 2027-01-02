package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey
import androidx.savedstate.serialization.SavedStateConfiguration
import kotlinx.serialization.modules.SerializersModule
import kotlinx.serialization.modules.polymorphic
import kotlinx.serialization.modules.subclass

/**
 * Todas as rotas como subtipos de [NavKey], para salvar/restaurar a pilha. Uma rota de [MfpRoute] fora desta lista
 * derruba o app na primeira vez que a pilha é salva; `MfpSavedStateTest` confere a lista contra a classe selada.
 */
val mfpNavKeys = SerializersModule {
    polymorphic(NavKey::class) {
        subclass(MfpRoute.Home::class)
        subclass(MfpRoute.Intro::class)
        subclass(MfpRoute.PasswordCreateAccount::class)
        subclass(MfpRoute.PasswordConfirmEmail::class)
        subclass(MfpRoute.PasswordForgot::class)
        subclass(MfpRoute.PasswordNew::class)
        subclass(MfpRoute.AccountPassword::class)
        subclass(MfpRoute.AccountBlocked::class)
        subclass(MfpRoute.AccountStart::class)
        subclass(MfpRoute.AccountTerms::class)
        subclass(MfpRoute.Account::class)
        subclass(MfpRoute.Family::class)
        subclass(MfpRoute.FamilyCreate::class)
        subclass(MfpRoute.FamilyAdd::class)
        subclass(MfpRoute.FamilyMember::class)
        subclass(MfpRoute.FamilyAbout::class)
        subclass(MfpRoute.FamilyPreferences::class)
        subclass(MfpRoute.FamilyAboutFaq::class)
        subclass(MfpRoute.FamilyAboutLicenses::class)
        subclass(MfpRoute.FamilyAboutLicense::class)
        subclass(MfpRoute.Foods::class)
        subclass(MfpRoute.FoodDetail::class)
        subclass(MfpRoute.FoodCreate::class)
        subclass(MfpRoute.FoodCreateForRecipe::class)
        subclass(MfpRoute.FoodCreateWithCode::class)
        subclass(MfpRoute.FoodBarcode::class)
        subclass(MfpRoute.IngredientBarcode::class)
        subclass(MfpRoute.FoodEdit::class)
        subclass(MfpRoute.FoodMeasures::class)
        subclass(MfpRoute.FoodAllergens::class)
        subclass(MfpRoute.FoodMenuMeals::class)
        subclass(MfpRoute.Diary::class)
        subclass(MfpRoute.DiaryAdd::class)
        subclass(MfpRoute.DiaryMeal::class)
        subclass(MfpRoute.DiaryNutrients::class)
        subclass(MfpRoute.DiaryEntryEdit::class)
        subclass(MfpRoute.MacroTargets::class)
        subclass(MfpRoute.MacroTargetsEdit::class)
        subclass(MfpRoute.MacroTargetsSuggest::class)
        subclass(MfpRoute.MacroTargetsHistory::class)
        subclass(MfpRoute.MacroTargetsDaily::class)
        subclass(MfpRoute.Restrictions::class)
        subclass(MfpRoute.RestrictionsDiet::class)
        subclass(MfpRoute.RestrictionsAllergies::class)
        subclass(MfpRoute.Recipes::class)
        subclass(MfpRoute.RecipeDetail::class)
        subclass(MfpRoute.AppRecipeDetail::class)
        subclass(MfpRoute.RecipeCreate::class)
        subclass(MfpRoute.RecipeEdit::class)
        subclass(MfpRoute.Menu::class)
        subclass(MfpRoute.MenuWeek::class)
        subclass(MfpRoute.MenuMeal::class)
        subclass(MfpRoute.MenuFoodSearch::class)
        subclass(MfpRoute.MenuToday::class)
        subclass(MfpRoute.MenuPlan::class)
        subclass(MfpRoute.ShoppingList::class)
        subclass(MfpRoute.Workouts::class)
        subclass(MfpRoute.Goals::class)
        subclass(MfpRoute.GoalCreate::class)
        subclass(MfpRoute.Measurements::class)
        subclass(MfpRoute.ExerciseLibrary::class)
        subclass(MfpRoute.ExerciseDetail::class)
        subclass(MfpRoute.ExerciseHistory::class)
        subclass(MfpRoute.ExerciseCreate::class)
        subclass(MfpRoute.WorkoutPlans::class)
        subclass(MfpRoute.WorkoutEdit::class)
        subclass(MfpRoute.WorkoutSession::class)
        subclass(MfpRoute.WorkoutSummary::class)
        subclass(MfpRoute.SavedWorkoutSummary::class)
        subclass(MfpRoute.MemberGoals::class)
        subclass(MfpRoute.GoalDetail::class)
        subclass(MfpRoute.MeasureDetail::class)
        subclass(MfpRoute.BodyAssessment::class)
        subclass(MfpRoute.NavigationSettings::class)
        subclass(MfpRoute.Assistant::class)
        subclass(MfpRoute.AssistantBarcode::class)
        subclass(MfpRoute.AssistantConversations::class)
        subclass(MfpRoute.AssistantActions::class)
        subclass(MfpRoute.AssistantMcp::class)
        subclass(MfpRoute.Invite::class)
        subclass(MfpRoute.InviteSignIn::class)
    }
}

/** Configuração para salvar/restaurar a pilha (rotação, processo morto). */
val mfpSavedStateConfiguration = SavedStateConfiguration {
    serializersModule = mfpNavKeys
}
