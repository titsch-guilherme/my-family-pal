package com.myfamilypal.feature.foods.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.foods.adapters.inbound.FoodAllergensRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodDetailRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodMeasuresRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodsRoute
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.FoodsGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object FoodsModule {
    // The outbound port is bound by :app (ADR-0051): in memory in the mock variant, HTTP in dev and prod.

    @Provides
    @Singleton
    fun provideFoodsUseCases(gateway: FoodsGateway) = FoodsUseCases(gateway)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Foods> { FoodsRoute() }
        scope.entry<MfpRoute.FoodDetail> { FoodDetailRoute(it.foodId) }
        scope.entry<MfpRoute.FoodCreate> { FoodFormRoute(null) }
        scope.entry<MfpRoute.FoodEdit> { FoodFormRoute(it.foodId) }
        scope.entry<MfpRoute.FoodMeasures> { FoodMeasuresRoute(it.foodId) }
        scope.entry<MfpRoute.FoodAllergens> { FoodAllergensRoute(it.foodId) }
    }
}
