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
