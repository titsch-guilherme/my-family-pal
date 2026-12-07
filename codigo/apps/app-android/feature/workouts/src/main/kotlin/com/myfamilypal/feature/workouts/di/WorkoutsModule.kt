package com.myfamilypal.feature.workouts.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.adapters.outbound.FakeWorkoutRepository
import com.myfamilypal.feature.workouts.application.ListWorkouts
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object WorkoutsModule {
    // PLACEHOLDER: troque o Fake pelo adaptador HTTP quando o serviço existir.
    @Provides
    fun provideWorkoutRepository(): WorkoutRepository = FakeWorkoutRepository()

    @Provides
    fun provideListWorkouts(repository: WorkoutRepository) = ListWorkouts(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Workouts> { WorkoutsRoute() }
    }
}
