package com.myfamilypal.feature.foods.di

import com.myfamilypal.core.navigation.AppNotices
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.core.storage.UserPreferences
import com.myfamilypal.feature.foods.adapters.inbound.FoodAllergensRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodMenuMealsRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodBarcodeRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodDetailRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodMeasuresRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodsRoute
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.FoodsClock
import com.myfamilypal.feature.foods.adapters.inbound.DailyFoodsRoute
import com.myfamilypal.feature.foods.adapters.inbound.DiaryRoute
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodRoute
import com.myfamilypal.feature.foods.adapters.inbound.MealDetailRoute
import com.myfamilypal.feature.foods.adapters.inbound.MenuFoodSearchRoute
import com.myfamilypal.feature.foods.adapters.inbound.EditEntryRoute
import com.myfamilypal.feature.foods.adapters.inbound.NutrientsRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsEditRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsHistoryRoute
import com.myfamilypal.feature.foods.adapters.inbound.TargetsSuggestRoute
import com.myfamilypal.feature.foods.adapters.inbound.RestrictionsRoute
import com.myfamilypal.feature.foods.adapters.inbound.DietRoute
import com.myfamilypal.feature.foods.adapters.inbound.AllergiesRoute
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.HealthNoticeSeen
import com.myfamilypal.feature.foods.adapters.outbound.PreferencesHealthNoticeSeen
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object FoodsModule {
    // The outbound port and the clock are bound by :app (ADR-0051): in memory and fixed in the mock variant, HTTP and
    // the device clock in dev and prod.

    @Provides
    @Singleton
    fun provideFoodsUseCases(gateway: FoodsGateway) = FoodsUseCases(gateway)

    @Provides
    @Singleton
    fun provideCreatedFood() = CreatedFood()

    @Provides
    @Singleton
    fun providePickedFoods() = PickedFoods()

    @Provides
    @Singleton
    fun provideAppNotices() = AppNotices()

    @Provides
    @Singleton
    fun provideDiaryUseCases(gateway: FoodsGateway, clock: FoodsClock) = DiaryUseCases(gateway, clock)

    @Provides
    @Singleton
    fun provideHealthNoticeSeen(preferences: UserPreferences): HealthNoticeSeen = PreferencesHealthNoticeSeen(preferences)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Foods> { FoodsRoute() }
        scope.entry<MfpRoute.FoodDetail> { FoodDetailRoute(it.foodId) }
        scope.entry<MfpRoute.FoodCreate> { FoodFormRoute(null) }
        scope.entry<MfpRoute.FoodCreateForRecipe> { FoodFormRoute(null, ingredientFor = IngredientFor.Recipe) }
        scope.entry<MfpRoute.FoodCreateWithCode> { FoodFormRoute(null, barcode = it.barcode, ingredientFor = it.ingredientFor) }
        scope.entry<MfpRoute.FoodBarcode> { FoodBarcodeRoute() }
        scope.entry<MfpRoute.IngredientBarcode> { FoodBarcodeRoute(ingredientFor = it.ingredientFor) }
        scope.entry<MfpRoute.AssistantBarcode> { FoodBarcodeRoute(givesCode = true) }
        scope.entry<MfpRoute.FoodEdit> { FoodFormRoute(it.foodId) }
        scope.entry<MfpRoute.FoodMeasures> { FoodMeasuresRoute(it.foodId) }
        scope.entry<MfpRoute.FoodAllergens> { FoodAllergensRoute(it.foodId) }
        scope.entry<MfpRoute.FoodMenuMeals> { FoodMenuMealsRoute(it.foodId) }
        scope.entry<MfpRoute.Diary> { DiaryRoute(it.memberId, it.date) }
        scope.entry<MfpRoute.DiaryAdd> { AddFoodRoute(it.memberId, it.date, it.meal, it.recipeId) }
        scope.entry<MfpRoute.MenuFoodSearch> { MenuFoodSearchRoute(it.date, it.meal, it.room, it.swap) }
        scope.entry<MfpRoute.DiaryMeal> { MealDetailRoute(it.memberId, it.date, it.meal) }
        scope.entry<MfpRoute.DiaryNutrients> { NutrientsRoute(it.memberId, it.date) }
        scope.entry<MfpRoute.DiaryEntryEdit> { EditEntryRoute(it.memberId, it.date, it.entryId) }
        scope.entry<MfpRoute.MacroTargets> { TargetsRoute(it.memberId) }
        scope.entry<MfpRoute.MacroTargetsEdit> { TargetsEditRoute(it.memberId, it.suggested) }
        scope.entry<MfpRoute.MacroTargetsSuggest> { TargetsSuggestRoute(it.memberId) }
        scope.entry<MfpRoute.MacroTargetsHistory> { TargetsHistoryRoute(it.memberId) }
        scope.entry<MfpRoute.MacroTargetsDaily> { DailyFoodsRoute(it.memberId) }
        scope.entry<MfpRoute.Restrictions> { RestrictionsRoute(it.memberId) }
        scope.entry<MfpRoute.RestrictionsDiet> { DietRoute(it.memberId) }
        scope.entry<MfpRoute.RestrictionsAllergies> { AllergiesRoute(it.memberId) }
    }
}
