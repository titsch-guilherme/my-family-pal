package com.myfamilypal.feature.menu.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.menu.adapters.inbound.MenuMealRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuRoute
import com.myfamilypal.feature.menu.adapters.inbound.MenuTodayRoute
import com.myfamilypal.feature.menu.adapters.inbound.ShoppingRoute
import com.myfamilypal.feature.menu.adapters.outbound.ShoppingSnapshotStore
import com.myfamilypal.feature.menu.application.MenuUseCases
import com.myfamilypal.feature.menu.application.ShoppingUseCases
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.ShoppingSnapshots
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object MenuModule {
    // The outbound port and the clock are bound by :app (ADR-0051): in memory only in the mock variant, HTTP in dev and prod.

    @Provides
    fun provideMenuUseCases(gateway: MenuGateway, clock: MenuClock) = MenuUseCases(gateway, clock)

    @Provides
    fun provideShoppingSnapshots(store: ShoppingSnapshotStore): ShoppingSnapshots = store

    @Provides
    fun provideShoppingUseCases(gateway: MenuGateway, snapshots: ShoppingSnapshots) = ShoppingUseCases(gateway, snapshots)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Menu> { MenuRoute() }
        scope.entry<MfpRoute.MenuMeal> { MenuMealRoute(it.date, it.meal) }
        scope.entry<MfpRoute.MenuToday> { MenuTodayRoute() }
        scope.entry<MfpRoute.ShoppingList> { ShoppingRoute() }
    }
}
