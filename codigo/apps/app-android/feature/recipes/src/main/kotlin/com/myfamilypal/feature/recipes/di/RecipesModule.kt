package com.myfamilypal.feature.recipes.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesRoute
import com.myfamilypal.feature.recipes.adapters.outbound.FakeRecipeRepository
import com.myfamilypal.feature.recipes.application.ListRecipes
import com.myfamilypal.feature.recipes.domain.RecipeRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object RecipesModule {
    // PLACEHOLDER: troque o Fake pelo adaptador HTTP quando o serviço existir.
    @Provides
    fun provideRecipeRepository(): RecipeRepository = FakeRecipeRepository()

    @Provides
    fun provideListRecipes(repository: RecipeRepository) = ListRecipes(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Recipes> { RecipesRoute() }
    }
}
