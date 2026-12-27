package com.myfamilypal.feature.workouts.di

import android.content.Context
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.navigation.AboveNavigation
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutAboveNavigation
import com.myfamilypal.feature.workouts.adapters.inbound.session.SavedSummaryRoute
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionRoute
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryRoute
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import com.myfamilypal.feature.workouts.adapters.outbound.session.LocalSessionDrafts
import com.myfamilypal.feature.workouts.application.session.SavedSessionUseCases
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.SavedSessions
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import java.time.Clock
import javax.inject.Singleton

/**
 * The guided workout session (module 03, execution capability). The session in progress lives on the device
 * (LocalCache, ADR-0038); the finished sessions go to the [SessionArchive] the :app binds per variant (ADR-0051): the
 * health service (FinishWorkoutSession) in dev and prod, the in-memory store only in mock; the rest outside the app uses the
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

    @Provides
    fun provideSavedSessionUseCases(saved: SavedSessions, members: HealthMembers) = SavedSessionUseCases(saved, members, Clock.systemDefaultZone())

    /** The plan screen asks the session side whether a session is open (TreinosPlano · emAndamento). */
    @Provides
    fun provideActiveSessionProbe(sessions: SessionUseCases): ActiveSessionProbe = sessions

    @Provides
    @IntoSet
    fun provideSessionNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.WorkoutSession> { WorkoutSessionRoute(it) }
        scope.entry<MfpRoute.WorkoutSummary> { WorkoutSummaryRoute(it) }
        scope.entry<MfpRoute.SavedWorkoutSummary> { SavedSummaryRoute(it) }
    }

    /** The workout in progress above the navigation of the main screens (RF-SAU-EXECUCAO-015). */
    @Provides
    @IntoSet
    fun provideAboveNavigation(): AboveNavigation = WorkoutAboveNavigation()
}
