package com.myfamilypal.feature.family.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.InviteRoute
import com.myfamilypal.feature.family.adapters.outbound.HttpFamilyRepository
import com.myfamilypal.feature.family.application.ListFamilyMembers
import com.myfamilypal.feature.family.domain.FamilyRepository
import dagger.Binds
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
abstract class FamilyBindingsModule {
    @Binds
    abstract fun bindFamilyRepository(impl: HttpFamilyRepository): FamilyRepository
}

@Module
@InstallIn(SingletonComponent::class)
object FamilyModule {
    @Provides
    fun provideListFamilyMembers(repository: FamilyRepository) = ListFamilyMembers(repository)

    /** Registra as telas deste módulo na navegação do app (multibinding). */
    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Family> { FamilyRoute() }
        scope.entry<MfpRoute.Invite> { InviteRoute(it.token) }
    }
}
