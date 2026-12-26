package com.myfamilypal.feature.goals.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasureDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsRoute
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.HealthGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Singleton

/**
 * Goals, progress and body assessment (module 03). The [HealthGateway] adapter is chosen by the :app per variant
 * (ADR-0051, B1 of the PR 68 review): `HttpHealthGateway` in dev and prod, the in-memory `FakeHealthGateway` of
 * `:feature:goals:fake` only in mock.
 */
@Module
@InstallIn(SingletonComponent::class)
object GoalsModule {
    /** "Today" comes from the gateway: the device clock over HTTP, the seed's day in the fake. */
    /** One for the app: the goals saved here and not yet read (RN-APP-DADOS-008) are seen by every screen. */
    @Provides
    @Singleton
    fun provideHealthUseCases(gateway: HealthGateway) = HealthUseCases(gateway)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Goals> { GoalsRoute(memberId = null) }
        scope.entry<MfpRoute.GoalCreate> { GoalsRoute(memberId = null, create = true) }
        scope.entry<MfpRoute.MemberGoals> { GoalsRoute(memberId = it.memberId) }
        scope.entry<MfpRoute.Measurements> { MeasurementsRoute(memberId = null) }
        scope.entry<MfpRoute.GoalDetail> { GoalDetailRoute(it.goalId, it.memberId) }
        scope.entry<MfpRoute.MeasureDetail> { MeasureDetailRoute(it.measureId, it.memberId) }
        scope.entry<MfpRoute.BodyAssessment> { AssessmentRoute(it.memberId) }
    }
}
