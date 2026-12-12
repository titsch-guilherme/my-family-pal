package com.myfamilypal.feature.goals.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasureDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsRoute
import com.myfamilypal.feature.goals.adapters.outbound.FakeHealthGateway
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.HealthGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object GoalsModule {
    /**
     * The health service and its contracts in core:contracts do not exist yet (codigo/contratos/health is the OpenAPI
     * only): the in-memory gateway, seeded with the prototype's data, serves every variant until the HTTP adapter lands.
     */
    @Provides
    @Singleton
    fun provideFakeHealthGateway(): FakeHealthGateway = FakeHealthGateway()

    @Provides
    fun provideHealthGateway(fake: FakeHealthGateway): HealthGateway = fake

    /** "Today" of the fake's seed (10 Dec 2026, the date of the approved health prototypes). */
    @Provides
    fun provideHealthUseCases(fake: FakeHealthGateway) = HealthUseCases(fake) { fake.state.today }

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Goals> { GoalsRoute(memberId = null) }
        scope.entry<MfpRoute.MemberGoals> { GoalsRoute(memberId = it.memberId) }
        scope.entry<MfpRoute.Measurements> { MeasurementsRoute(memberId = null) }
        scope.entry<MfpRoute.GoalDetail> { GoalDetailRoute(it.goalId, it.memberId) }
        scope.entry<MfpRoute.MeasureDetail> { MeasureDetailRoute(it.measureId, it.memberId) }
        scope.entry<MfpRoute.BodyAssessment> { AssessmentRoute(it.memberId) }
    }
}
