package com.myfamilypal.feature.recipes.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.recipes.adapters.inbound.AppRecipeRoute
import com.myfamilypal.feature.recipes.adapters.inbound.RecipeDetailRoute
import com.myfamilypal.feature.recipes.adapters.inbound.RecipeFormRoute
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesRoute
import com.myfamilypal.feature.recipes.application.RecipesUseCases
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object RecipesModule {
    // The outbound port is bound by :app (ADR-0051): in memory only in the mock variant, HTTP in dev and prod.

    @Provides
    fun provideRecipesUseCases(gateway: RecipesGateway) = RecipesUseCases(gateway)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Recipes> { RecipesRoute(meal = it.meal) }
        scope.entry<MfpRoute.RecipeDetail> { RecipeDetailRoute(it.recipeId) }
        scope.entry<MfpRoute.AppRecipeDetail> { AppRecipeRoute(it.baseRecipeId) }
        scope.entry<MfpRoute.RecipeCreate> { RecipeFormRoute(null) }
        scope.entry<MfpRoute.RecipeEdit> { RecipeFormRoute(it.recipeId) }
    }
}
