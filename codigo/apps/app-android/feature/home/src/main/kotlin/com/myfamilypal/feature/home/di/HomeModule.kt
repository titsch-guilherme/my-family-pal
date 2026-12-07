package com.myfamilypal.feature.home.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.home.adapters.inbound.HomeRoute
import com.myfamilypal.feature.home.adapters.outbound.FakeDayHighlightRepository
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
    // PLACEHOLDER: troque o Fake pelo adaptador HTTP quando o serviço existir.
    @Provides
    fun provideDayHighlightRepository(): DayHighlightRepository = FakeDayHighlightRepository()

    @Provides
    fun provideListDayHighlights(repository: DayHighlightRepository) = ListDayHighlights(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Home> { HomeRoute() }
    }
}
