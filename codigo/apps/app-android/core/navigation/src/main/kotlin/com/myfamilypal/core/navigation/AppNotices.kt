package com.myfamilypal.core.navigation

import android.content.res.Resources
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.receiveAsFlow

/** A message for whatever screen is open, in the language of the app when it shows. */
data class AppNotice(val text: (Resources) -> String, val action: Action? = null) {
    data class Action(val label: (Resources) -> String, val onTap: (MfpNavigator) -> Unit)
}

/**
 * What ended after its screen was left still tells the person, on the screen they are on (RF-ALI-DIARIO-021): the feature
 * leaves the message here and `:app` shows it over the screens, one at a time.
 */
class AppNotices {
    private val waiting = Channel<AppNotice>(Channel.UNLIMITED)
    val notices: Flow<AppNotice> = waiting.receiveAsFlow()

    fun show(notice: AppNotice) { waiting.trySend(notice) }

    /** A message not shown yet is the account's: the next one on this device does not read it (DIV-2212). */
    fun signedOut() {
        while (waiting.tryReceive().isSuccess) Unit
    }
}
