package com.myfamilypal.feature.family.di

import com.myfamilypal.core.config.FeatureFlags
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.family.adapters.inbound.AddMemberRoute
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.InviteRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.outbound.FakeFamilyGateway
import com.myfamilypal.feature.family.adapters.outbound.FamilySnapshotStore
import com.myfamilypal.feature.family.adapters.outbound.HttpFamilyGateway
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilySnapshots
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Provider
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object FamilyModule {
    /** HTTP, ou em memória com a flag `dev.fakeAdapters` (mesma flag do web-app). */
    @Provides
    @Singleton
    fun provideFamilyGateway(flags: FeatureFlags, http: Provider<HttpFamilyGateway>): FamilyGateway =
        when {
            !flags.isEnabled(FAKE_ADAPTERS) -> http.get()
            // Persona simulada "nova" (E2E): pessoa sem família (os termos ficam com o FakeAccountGateway).
            flags.isEnabled(PERSONA_NOVA) -> FakeFamilyGateway(
                FakeFamilyGateway.FakeState.seed(FakeFamilyGateway.FakeState.prototypeClock()).also {
                    it.users["u-nova"] = FakeFamilyGateway.FakeUser("u-nova", "Guilherme Silva", "nova@example.test")
                    it.currentUserId = "u-nova"
                },
            )
            // Persona simulada "dependente" (E2E, RF-APP-NAV-008): a Lia entra com a conta vinculada de dependente.
            flags.isEnabled(PERSONA_DEPENDENTE) -> FakeFamilyGateway(
                FakeFamilyGateway.FakeState.seed(FakeFamilyGateway.FakeState.prototypeClock()).also { it.signInAsLinkedDependent() },
            )
            // O relógio dos protótipos (8 de dezembro de 2026), como no iOS: as datas dos convites batem com o MembroPendente.
            else -> FakeFamilyGateway(FakeFamilyGateway.FakeState.seed(FakeFamilyGateway.FakeState.prototypeClock()))
        }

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

    const val FAKE_ADAPTERS = "dev.fakeAdapters"
    const val PERSONA_NOVA = "dev.persona.nova"
    const val PERSONA_DEPENDENTE = "dev.persona.dependente"
}
