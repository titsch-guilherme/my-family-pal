package com.myfamilypal.feature.account.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.account.adapters.inbound.AccountRoute
import com.myfamilypal.feature.account.adapters.outbound.FakeProfileRepository
import com.myfamilypal.feature.account.application.ListProfileFields
import com.myfamilypal.feature.account.domain.ProfileRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object AccountModule {
    // PLACEHOLDER: troque o Fake pelo adaptador HTTP quando o serviço existir.
    @Provides
    fun provideProfileRepository(): ProfileRepository = FakeProfileRepository()

    @Provides
    fun provideListProfileFields(repository: ProfileRepository) = ListProfileFields(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Account> { AccountRoute() }
    }
}
