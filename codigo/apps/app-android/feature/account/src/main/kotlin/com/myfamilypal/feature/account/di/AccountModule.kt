package com.myfamilypal.feature.account.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.account.adapters.inbound.AccountStartRoute
import com.myfamilypal.feature.account.adapters.inbound.BlockedAccountRoute
import com.myfamilypal.feature.account.adapters.inbound.IntroRoute
import com.myfamilypal.feature.account.adapters.inbound.ProfileRoute
import com.myfamilypal.feature.account.adapters.inbound.TermsRoute
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object AccountModule {
    // A porta AccountGateway é ligada pelo :app (ADR-0051): HttpAccountGateway em dev e prod, simulado só na variante mock.

    @Provides
    fun provideAccountUseCases(gateway: AccountGateway) = AccountUseCases(gateway)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Intro> { IntroRoute() }
        scope.entry<MfpRoute.AccountBlocked> { BlockedAccountRoute() }
        scope.entry<MfpRoute.AccountStart> { AccountStartRoute() }
        scope.entry<MfpRoute.AccountTerms> { TermsRoute() }
        scope.entry<MfpRoute.Account> { ProfileRoute() }
    }
}
