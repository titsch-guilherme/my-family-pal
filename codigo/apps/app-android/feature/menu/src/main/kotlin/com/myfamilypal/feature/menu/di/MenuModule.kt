package com.myfamilypal.feature.menu.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.outbound.FakeMenuRepository
import com.myfamilypal.feature.menu.application.ListPlannedMeals
import com.myfamilypal.feature.menu.domain.MenuRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object MenuModule {
    // PLACEHOLDER: troque o Fake pelo adaptador HTTP quando o serviço existir.
    @Provides
    fun provideMenuRepository(): MenuRepository = FakeMenuRepository()

    @Provides
    fun provideListPlannedMeals(repository: MenuRepository) = ListPlannedMeals(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Menu> { MenuRoute() }
    }
}
