package com.myfamilypal.feature.workouts.di

import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseCreateRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseHistoryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import java.time.Clock
import javax.inject.Singleton

/**
 * Workouts and exercise library (module 03). The health service is not implemented yet, so the ports are backed by the
 * in-memory store seeded like the prototypes (same rule as the other modules: the HTTP adapters come with the service).
 * The workout session ports ([ActiveSessionProbe]) are provided here from the same store until the session side binds
 * its own implementation.
 */
@Module
@InstallIn(SingletonComponent::class)
object WorkoutsModule {
    @Provides
    @Singleton
    fun provideHealthStore(): FakeHealthStore = FakeHealthStore.prototype()

    @Provides
    fun provideExerciseRepository(store: FakeHealthStore): ExerciseRepository = store.exercises

    @Provides
    fun provideWorkoutRepository(store: FakeHealthStore): WorkoutRepository = store.workoutRepository

    @Provides
    fun provideHealthMembers(store: FakeHealthStore): HealthMembers = store.healthMembers

    @Provides
    fun provideActiveSessionProbe(store: FakeHealthStore): ActiveSessionProbe = store.sessionProbe

    @Provides
    fun provideExerciseUseCases(exercises: ExerciseRepository, members: HealthMembers) = ExerciseUseCases(exercises, members)

    @Provides
    fun provideWorkoutUseCases(workouts: WorkoutRepository, exercises: ExerciseRepository, members: HealthMembers, sessions: ActiveSessionProbe) =
        WorkoutUseCases(workouts, exercises, members, sessions, Clock.systemDefaultZone(), RandomUuidGenerator)

    /** Registers the screens of this module in the app navigation (multibinding). */
    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Workouts> { WorkoutsRoute() }
        scope.entry<MfpRoute.ExerciseLibrary> { ExerciseLibraryRoute(it) }
        scope.entry<MfpRoute.ExerciseDetail> { ExerciseDetailRoute(it) }
        scope.entry<MfpRoute.ExerciseHistory> { ExerciseHistoryRoute(it) }
        scope.entry<MfpRoute.ExerciseCreate> { ExerciseCreateRoute(it) }
    }
}
