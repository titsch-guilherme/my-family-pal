package com.myfamilypal.feature.workouts.di

import android.content.Context
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.config.FeatureFlags
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionRoute
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryRoute
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import com.myfamilypal.feature.workouts.adapters.outbound.session.FakeSessionArchive
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import com.myfamilypal.feature.workouts.adapters.outbound.session.LocalSessionDrafts
import com.myfamilypal.feature.workouts.adapters.outbound.session.SessionSeed
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import java.time.Clock
import javax.inject.Provider
import javax.inject.Singleton

/**
 * The guided workout session (module 03, execution capability). The session in progress lives on the device
 * (LocalCache, ADR-0038); the finished sessions go to the health service (FinishWorkoutSession), or to the in-memory
 * store with the `dev.fakeAdapters` flag (same rule as the rest of the module); the rest outside the app uses the
 * WorkManager foreground worker (ADR-0039).
 */
@Module
@InstallIn(SingletonComponent::class)
object WorkoutSessionModule {
    @Provides
    @Singleton
    fun provideSessionDrafts(cache: LocalCache): SessionDrafts = LocalSessionDrafts(cache)

    @Provides
    @Singleton
    fun provideSessionArchive(flags: FeatureFlags, http: Provider<HttpHealthStore>, fake: Provider<FakeHealthStore>, cache: LocalCache): SessionArchive =
        if (flags.isEnabled(WorkoutsModule.FAKE_ADAPTERS)) FakeSessionArchive(SessionSeed.apply(fake.get())) else HttpSessionArchive(http.get(), cache)

    @Provides
    @Singleton
    fun provideRestAlerts(@ApplicationContext context: Context): RestAlerts = AndroidRestAlerts(context)

    @Provides
    @Singleton
    fun provideSessionUseCases(
        workouts: WorkoutRepository,
        exercises: ExerciseRepository,
        members: HealthMembers,
        drafts: SessionDrafts,
        archive: SessionArchive,
        alerts: RestAlerts,
    ) = SessionUseCases(workouts, exercises, members, drafts, archive, alerts, Clock.systemDefaultZone(), RandomUuidGenerator)

    /** The plan screen asks the session side whether a session is open (TreinosPlano · emAndamento). */
    @Provides
    fun provideActiveSessionProbe(sessions: SessionUseCases): ActiveSessionProbe = sessions

    @Provides
    @IntoSet
    fun provideSessionNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.WorkoutSession> { WorkoutSessionRoute(it) }
        scope.entry<MfpRoute.WorkoutSummary> { WorkoutSummaryRoute(it) }
    }
}
