package com.myfamilypal.core.navigation

import androidx.compose.runtime.staticCompositionLocalOf

/** What a `feature` screen can ask the shell: navigate to a route (of any domain) or go back. */
interface MfpNavigator {
    fun navigate(route: MfpRoute)
    fun back()

    /** Replaces the current screen (entry flows: after creating the family, you do not go back to "Criar"). */
    fun replace(route: MfpRoute) {
        back()
        navigate(route)
    }

    /** Starts the stack over on a route (after login, logout or switching family). */
    fun reset(route: MfpRoute) = replace(route)
}

object NoOpNavigator : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/** Provided by `:app`. In previews/UI tests the default is a navigator that does nothing. */
val LocalMfpNavigator = staticCompositionLocalOf<MfpNavigator> { NoOpNavigator }

/**
 * Says a short text over whatever screen is open: for the one that closes, whose own Snackbar goes away with it
 * (DIV-2655), which must close right after: the screen reader goes to the title of the next one (DIV-2734). Provided by `:app`.
 */
val LocalMfpNotice = staticCompositionLocalOf<(String) -> Unit> { {} }
