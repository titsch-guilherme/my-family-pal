package com.myfamilypal.feature.home.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.home.adapters.inbound.HomeRoute
import com.myfamilypal.feature.home.application.ListDayHighlights
import com.myfamilypal.feature.home.domain.DayHighlightRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object HomeModule {
    // A porta DayHighlightRepository é ligada pelo :app (ADR-0051): sem serviço ainda, vazia em dev e prod e simulada na variante mock.

    @Provides
    fun provideListDayHighlights(repository: DayHighlightRepository) = ListDayHighlights(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Home> { HomeRoute() }
    }
}
