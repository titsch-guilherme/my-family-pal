package com.myfamilypal.feature.goals.di

import com.myfamilypal.core.config.FeatureFlags
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.goals.adapters.inbound.AssessmentRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasureDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.MeasurementsRoute
import com.myfamilypal.feature.goals.adapters.outbound.FakeHealthGateway
import com.myfamilypal.feature.goals.adapters.outbound.HttpHealthGateway
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.HealthGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Provider
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object GoalsModule {
    /**
     * The health service over HTTP, or in memory with the `dev.fakeAdapters` flag (the same rule as Account and Family,
     * B1 of the PR 68 review): devRelease, prodRelease and devDebug without the flag never build the fake.
     */
    @Provides
    @Singleton
    fun provideHealthGateway(flags: FeatureFlags, http: Provider<HttpHealthGateway>, fake: Provider<FakeHealthGateway>): HealthGateway =
        if (flags.isEnabled(FAKE_ADAPTERS)) fake.get() else http.get()

    /** The prototypes' family and data; only reached with the fake adapters on. */
    @Provides
    @Singleton
    fun provideFakeHealthGateway(): FakeHealthGateway = FakeHealthGateway()

    /** "Today" comes from the gateway: the device clock over HTTP, the seed's day in the fake. */
    @Provides
    fun provideHealthUseCases(gateway: HealthGateway) = HealthUseCases(gateway)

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

    const val FAKE_ADAPTERS = "dev.fakeAdapters"
}
