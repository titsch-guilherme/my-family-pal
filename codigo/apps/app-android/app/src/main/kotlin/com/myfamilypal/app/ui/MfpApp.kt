package com.myfamilypal.app.ui

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.ui.Modifier
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.viewmodel.navigation3.rememberViewModelStoreNavEntryDecorator
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.runtime.rememberSaveableStateHolderNavEntryDecorator
import androidx.navigation3.ui.NavDisplay
import androidx.compose.runtime.CompositionLocalProvider
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.navigation.mfpSavedStateConfiguration

/**
 * Shell do app: navegação adaptativa (barra no celular, rail em janelas médias/largas, ADR-0028) +
 * `NavDisplay` (Navigation 3) alimentado pelas telas que cada módulo feature registrou.
 */
@Composable
fun MfpApp(
    entryInstallers: Set<NavEntryInstaller>,
    deepLink: MfpRoute?,
    onDeepLinkConsumed: () -> Unit,
) {
    val backStack = rememberNavBackStack(mfpSavedStateConfiguration, MfpRoute.Home)

    val navigator = remember(backStack) {
        object : MfpNavigator {
            override fun navigate(route: MfpRoute) {
                backStack.add(route)
            }

            override fun back() {
                if (backStack.size > 1) backStack.removeAt(backStack.lastIndex)
            }
        }
    }

    // Deep link (ex.: /invite/{token}) entra por cima da pilha atual.
    LaunchedEffect(deepLink) {
        if (deepLink != null) {
            backStack.add(deepLink)
            onDeepLinkConsumed()
        }
    }

    val current: NavKey? = backStack.lastOrNull()
    val provider = entryProvider<NavKey> { entryInstallers.forEach { it.install(this) } }

    NavigationSuiteScaffold(
        navigationSuiteItems = {
            TopLevelDestination.entries.forEach { destination ->
                item(
                    selected = current == destination.route,
                    onClick = {
                        // Trocar de aba reinicia a pilha na raiz da aba.
                        backStack.clear()
                        backStack.add(destination.route)
                    },
                    icon = { Icon(destination.icon, contentDescription = null) },
                    label = { Text(stringResource(destination.label)) },
                )
            }
        },
    ) {
        CompositionLocalProvider(LocalMfpNavigator provides navigator) {
            // Edge-to-edge: o conteúdo respeita a status bar e o recorte de câmera.
            Box(Modifier.windowInsetsPadding(WindowInsets.statusBars.union(WindowInsets.displayCutout))) {
            NavDisplay(
                backStack = backStack,
                onBack = navigator::back,
                entryDecorators = listOf(
                    rememberSaveableStateHolderNavEntryDecorator(),
                    rememberViewModelStoreNavEntryDecorator(),
                ),
                entryProvider = provider,
            )
            }
        }
    }
}
