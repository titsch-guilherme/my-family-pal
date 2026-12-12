package com.myfamilypal.feature.goals.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.goals.adapters.inbound.GoalsRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsRoute
import com.myfamilypal.feature.goals.adapters.outbound.FakeGoalRepository
import com.myfamilypal.feature.goals.application.ListGoals
import com.myfamilypal.feature.goals.domain.GoalRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object GoalsModule {
    // PLACEHOLDER: troque o Fake pelo adaptador HTTP quando o serviço existir.
    @Provides
    fun provideGoalRepository(): GoalRepository = FakeGoalRepository()

    @Provides
    fun provideListGoals(repository: GoalRepository) = ListGoals(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Goals> { GoalsRoute() }
        scope.entry<MfpRoute.Measurements> { MeasurementsRoute() }
    }
}
