package com.myfamilypal.feature.workouts.di

import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseCreateRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseDetailRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseHistoryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.ExerciseLibraryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutEditRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutPlansRoute
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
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

/**
 * Workouts and exercise library (module 03). The outbound ports ([ExerciseRepository], [WorkoutRepository],
 * [HealthMembers]) are bound by the :app per variant (ADR-0051, B1 of the PR 68 review): the health service over HTTP
 * (`HttpHealthStore`) in dev and prod, the in-memory store of `:feature:workouts:fake` seeded like the prototypes only in
 * mock (the Maestro flows). The [ActiveSessionProbe] comes from the session side ([WorkoutSessionModule]).
 */
@Module
@InstallIn(SingletonComponent::class)
object WorkoutsModule {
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
        scope.entry<MfpRoute.WorkoutPlans> { WorkoutPlansRoute(it) }
        scope.entry<MfpRoute.WorkoutEdit> { WorkoutEditRoute(it) }
    }
}
