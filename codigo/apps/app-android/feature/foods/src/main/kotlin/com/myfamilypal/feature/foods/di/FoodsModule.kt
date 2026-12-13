package com.myfamilypal.feature.foods.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.foods.adapters.inbound.FoodsRoute
import com.myfamilypal.feature.foods.application.ListFoods
import com.myfamilypal.feature.foods.domain.FoodRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object FoodsModule {
    // A porta de saída é ligada pelo :app (ADR-0051): simulada só na variante mock; sem serviço ainda, vazia em dev e prod,
    // onde o destino fica escondido.

    @Provides
    fun provideListFoods(repository: FoodRepository) = ListFoods(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Foods> { FoodsRoute() }
    }
}
