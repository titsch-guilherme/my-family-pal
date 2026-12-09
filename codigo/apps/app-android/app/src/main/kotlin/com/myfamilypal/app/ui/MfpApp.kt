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
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfo
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffoldDefaults
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteType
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
    signedIn: Boolean,
    deepLink: MfpRoute?,
    onDeepLinkConsumed: () -> Unit,
) {
    // Sem sessão começa na introdução; com sessão, "AccountStart" decide termos, criar família ou início (RF-IDF-AUTH-005/-006).
    // Aberto por um link de convite, começa na tela do convite: "AccountStart" trocaria a própria entrada e levaria o
    // convite junto (a tela do convite cuida de login, termos e destino, RF-IDF-CONVITE-009).
    val start = deepLink as? MfpRoute.Invite ?: if (signedIn) MfpRoute.AccountStart else MfpRoute.Intro
    val backStack = rememberNavBackStack(mfpSavedStateConfiguration, start)

    val navigator = remember(backStack) {
        object : MfpNavigator {
            override fun navigate(route: MfpRoute) {
                backStack.add(route)
            }

            override fun back() {
                if (backStack.size > 1) backStack.removeAt(backStack.lastIndex)
            }

            override fun replace(route: MfpRoute) {
                if (backStack.isNotEmpty()) backStack.removeAt(backStack.lastIndex)
                backStack.add(route)
            }

            override fun reset(route: MfpRoute) {
                backStack.clear()
                backStack.add(route)
            }
        }
    }

    // Sessão encerrada (sair, excluir conta, token inválido): volta à introdução, exceto na tela de convite.
    LaunchedEffect(signedIn) {
        if (!signedIn && backStack.lastOrNull() !is MfpRoute.Invite && backStack.lastOrNull() != MfpRoute.Intro) navigator.reset(MfpRoute.Intro)
    }

    // Deep link (ex.: /invite/{token}) entra por cima da pilha atual.
    LaunchedEffect(deepLink) {
        if (deepLink != null) {
            if (backStack.lastOrNull() != deepLink) backStack.add(deepLink)
            onDeepLinkConsumed()
        }
    }

    val current: NavKey? = backStack.lastOrNull()
    val provider = entryProvider<NavKey> { entryInstallers.forEach { it.install(this) } }

    // Fluxos de entrada (introdução, termos, criar família, convite) não mostram a navegação do app.
    val bare = MfpRoute.isBare(current)
    NavigationSuiteScaffold(
        layoutType = if (bare) NavigationSuiteType.None else NavigationSuiteScaffoldDefaults.calculateFromAdaptiveInfo(currentWindowAdaptiveInfo()),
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
