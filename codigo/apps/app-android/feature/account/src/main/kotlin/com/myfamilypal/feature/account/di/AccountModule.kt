package com.myfamilypal.feature.account.di

import com.myfamilypal.core.config.FeatureFlags
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.account.adapters.inbound.AccountStartRoute
import com.myfamilypal.feature.account.adapters.inbound.IntroRoute
import com.myfamilypal.feature.account.adapters.inbound.ProfileRoute
import com.myfamilypal.feature.account.adapters.inbound.TermsRoute
import com.myfamilypal.feature.account.adapters.outbound.FakeAccountGateway
import com.myfamilypal.feature.account.adapters.outbound.HttpAccountGateway
import com.myfamilypal.feature.account.application.AccountUseCases
import com.myfamilypal.feature.account.domain.AccountGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Provider
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AccountModule {
    /** HTTP, ou em memória com a flag `dev.fakeAdapters`. */
    @Provides
    @Singleton
    fun provideAccountGateway(flags: FeatureFlags, http: Provider<HttpAccountGateway>): AccountGateway =
        when {
            !flags.isEnabled("dev.fakeAdapters") -> http.get()
            // Persona simulada "nova" (E2E): conta sem termos aceitos e sem família.
            flags.isEnabled("dev.persona.nova") -> FakeAccountGateway(context = null)
            else -> FakeAccountGateway()
        }

    @Provides
    fun provideAccountUseCases(gateway: AccountGateway) = AccountUseCases(gateway)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Intro> { IntroRoute() }
        scope.entry<MfpRoute.AccountStart> { AccountStartRoute() }
        scope.entry<MfpRoute.AccountTerms> { TermsRoute() }
        scope.entry<MfpRoute.Account> { ProfileRoute() }
    }
}
