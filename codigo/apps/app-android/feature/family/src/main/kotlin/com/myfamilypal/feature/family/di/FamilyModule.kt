package com.myfamilypal.feature.family.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.family.adapters.inbound.AddMemberRoute
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.InviteRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.outbound.FamilySnapshotStore
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilySnapshots
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object FamilyModule {
    // A porta FamilyGateway é ligada pelo :app (ADR-0051): HttpFamilyGateway em dev e prod, simulado só na variante mock.

    /** Último estado conhecido da família no aparelho (RF-APP-DADOS-001). */
    @Provides
    @Singleton
    fun provideFamilySnapshots(store: FamilySnapshotStore): FamilySnapshots = store

    @Provides
    fun provideFamilyUseCases(gateway: FamilyGateway) = FamilyUseCases(gateway)

    /** Registra as telas deste módulo na navegação do app (multibinding). */
    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Family> { FamilyRoute() }
        scope.entry<MfpRoute.FamilyCreate> { CreateFamilyRoute() }
        scope.entry<MfpRoute.FamilyAdd> { AddMemberRoute() }
        scope.entry<MfpRoute.FamilyMember> { MemberRoute(it.memberId) }
        scope.entry<MfpRoute.Invite> { InviteRoute(it.token) }
    }
}
