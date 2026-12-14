package com.myfamilypal.core.navigation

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
