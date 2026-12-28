package com.myfamilypal.feature.family.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.navigation.SessionObserver
import com.myfamilypal.core.navigation.StoredFamily
import com.myfamilypal.feature.family.adapters.inbound.AboutFaqRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutLicenseRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutLicensesRoute
import com.myfamilypal.feature.family.adapters.inbound.AboutRoute
import com.myfamilypal.feature.family.adapters.inbound.AddMemberRoute
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyBadgePublisher
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.InviteRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.inbound.PreferencesRoute
import com.myfamilypal.feature.family.adapters.outbound.AboutLibrariesLicenseSource
import com.myfamilypal.feature.family.adapters.outbound.FamilySnapshotStore
import com.myfamilypal.feature.family.adapters.outbound.SnapshotStoredFamily
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilySnapshots
import com.myfamilypal.feature.family.domain.LicenseSource
import android.content.Context
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Singleton
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob

@Module
@InstallIn(SingletonComponent::class)
object FamilyModule {
    // A porta FamilyGateway é ligada pelo :app (ADR-0051): HttpFamilyGateway em dev e prod, simulado só na variante mock.

    /** Último estado conhecido da família no aparelho (RF-APP-DADOS-001). */
    @Provides
    @Singleton
    fun provideFamilySnapshots(store: FamilySnapshotStore): FamilySnapshots = store

    @Provides
    fun provideStoredFamily(stored: SnapshotStoredFamily): StoredFamily = stored

    @Provides
    fun provideFamilyUseCases(gateway: FamilyGateway) = FamilyUseCases(gateway)

    /** Licenças desta build (ADR-0068): o JSON do AboutLibraries e as fontes e ícones empacotados, em todas as variantes. */
    @Provides
    @Singleton
    fun provideLicenseSource(@ApplicationContext context: Context): LicenseSource = AboutLibrariesLicenseSource(context)

    /** Family badge from the moment the person enters the app (RF-APP-NAV-006; CMP-007 of cr01). */
    @Provides
    @Singleton
    @IntoSet
    fun provideBadgePublisher(gateway: FamilyGateway, @ApplicationContext context: Context, snapshots: FamilySnapshots): SessionObserver =
        FamilyBadgePublisher(gateway, context, snapshots, CoroutineScope(SupervisorJob() + Dispatchers.Default))

    /** Registra as telas deste módulo na navegação do app (multibinding). */
    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Family> { FamilyRoute() }
        scope.entry<MfpRoute.FamilyCreate> { CreateFamilyRoute() }
        scope.entry<MfpRoute.FamilyAdd> { AddMemberRoute() }
        scope.entry<MfpRoute.FamilyMember> { MemberRoute(it.memberId) }
        scope.entry<MfpRoute.Invite> { InviteRoute(it.token, it.accepts) }
        scope.entry<MfpRoute.FamilyAbout> { AboutRoute() }
        scope.entry<MfpRoute.FamilyPreferences> { PreferencesRoute() }
        scope.entry<MfpRoute.FamilyAboutFaq> { AboutFaqRoute() }
        scope.entry<MfpRoute.FamilyAboutLicenses> { AboutLicensesRoute() }
        scope.entry<MfpRoute.FamilyAboutLicense> { AboutLicenseRoute(it.licenseId) }
    }
}
