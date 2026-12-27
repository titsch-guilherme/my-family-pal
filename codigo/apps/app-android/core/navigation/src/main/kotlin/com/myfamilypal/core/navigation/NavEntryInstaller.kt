package com.myfamilypal.core.navigation

import androidx.compose.runtime.Composable
import androidx.navigation3.runtime.EntryProviderScope
import androidx.navigation3.runtime.NavKey

/**
 * Navigation extension point: each `feature` module contributes ONE installer through Hilt multibinding
 * (`@Provides @IntoSet`) in its `di` package; `:app` collects the `Set<NavEntryInstaller>` and builds the `NavDisplay`.
 */
fun interface NavEntryInstaller {
    fun install(scope: EntryProviderScope<NavKey>)
}

/**
 * Work a `feature` module does while there is a session, whatever screen is open: e.g. publish a destination badge
 * from the moment the person enters the app, not only after they open the module (RF-APP-NAV-006, RN-APP-NAV-007;
 * CMP-007 of cr01). Contributed through Hilt multibinding (`@Provides @IntoSet`); `:app` calls [onSession] when the
 * session starts, changes account or ends.
 */
fun interface SessionObserver {
    fun onSession(signedIn: Boolean)
}

/**
 * What a `feature` module keeps above the main navigation while the person is on a main screen of the app, whatever the
 * module that owns it: the workout in progress (RF-SAU-EXECUCAO-015). Contributed through Hilt multibinding
 * (`@Provides @IntoSet`); `:app` places it, and never asks for it in the entry flows, on inner screens or with the
 * keyboard open.
 */
interface AboveNavigation {
    /** Whether there is something to show over the main screen [route]. */
    @Composable
    fun shows(route: NavKey?): Boolean

    @Composable
    fun Content()
}
