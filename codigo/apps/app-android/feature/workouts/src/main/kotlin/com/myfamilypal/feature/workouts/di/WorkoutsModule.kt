package com.myfamilypal.feature.workouts.di

import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.config.FeatureFlags
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseCreateRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseHistoryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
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
import javax.inject.Provider
import javax.inject.Singleton

/**
 * Workouts and exercise library (module 03). The ports talk to the health service ([HttpHealthStore], B1 of the PR 68
 * review); the in-memory store seeded like the prototypes only with the `dev.fakeAdapters` flag (devDebug with
 * `-Pmfp.fakeAdapters=true`, the Maestro flows), the same rule as Account and Family. The fake is never built otherwise.
 * The [ActiveSessionProbe] comes from the session side ([WorkoutSessionModule]).
 */
@Module
@InstallIn(SingletonComponent::class)
object WorkoutsModule {
    const val FAKE_ADAPTERS = "dev.fakeAdapters"

    @Provides
    @Singleton
    fun provideHealthStore(): FakeHealthStore = FakeHealthStore.prototype()

    @Provides
    fun provideExerciseRepository(flags: FeatureFlags, http: Provider<HttpHealthStore>, fake: Provider<FakeHealthStore>): ExerciseRepository =
        if (flags.isEnabled(FAKE_ADAPTERS)) fake.get().exercises else http.get().exercises

    @Provides
    fun provideWorkoutRepository(flags: FeatureFlags, http: Provider<HttpHealthStore>, fake: Provider<FakeHealthStore>): WorkoutRepository =
        if (flags.isEnabled(FAKE_ADAPTERS)) fake.get().workoutRepository else http.get().workoutRepository

    @Provides
    fun provideHealthMembers(flags: FeatureFlags, http: Provider<HttpHealthStore>, fake: Provider<FakeHealthStore>): HealthMembers =
        if (flags.isEnabled(FAKE_ADAPTERS)) fake.get().healthMembers else http.get().healthMembers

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
        scope.entry<MfpRoute.WorkoutEdit> { WorkoutEditRoute(it) }
    }
}
