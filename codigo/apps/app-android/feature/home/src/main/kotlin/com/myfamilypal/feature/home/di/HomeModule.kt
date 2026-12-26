package com.myfamilypal.feature.home.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.home.adapters.inbound.HomeRoute
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object HomeModule {
    // The ports HomeGateway and HomeClock are bound by the :app (ADR-0051): HTTP and the device clock in dev and prod,
    // the prototype's sample data and day in the mock variant. DeviceWorkout comes from the workout module in every variant.

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Home> { HomeRoute() }
    }
}
