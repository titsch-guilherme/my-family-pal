package com.myfamilypal.core.designsystem.components

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue

/** Is there a connection now? The app says; `true` where nobody does. */
val LocalMfpOnline = compositionLocalOf { true }

/** While it is on screen, [reread] runs once each time the connection comes back (RF-APP-DADOS-003 C02). */
@Composable
fun MfpRereadOnReconnect(reread: () -> Unit) {
    val online = LocalMfpOnline.current
    val latest by rememberUpdatedState(reread)
    var dropped by remember { mutableStateOf(!online) }
    LaunchedEffect(online) {
        if (!online) dropped = true
        else if (dropped) {
            dropped = false
            latest()
        }
    }
}

/**
 * A screen with nothing to show because its read failed: [failed] with "Tentar de novo", or [offline] when there is no
 * connection, and then it reads again on its own when the connection returns (RF-APP-DADOS-003, DIV-2805). "Tentar de
 * novo" stays without a connection too: the system may be wrong about it. The system may also say that it returned before
 * the service answers: that the read then goes up to three times is of the HTTP client (`core:networking`), for every screen.
 */
@Composable
fun MfpLoadError(failed: String, offline: String, retry: String, onRetry: (() -> Unit)?) {
    onRetry?.let { MfpRereadOnReconnect(it) }
    MfpEmptyState(
        title = if (LocalMfpOnline.current) failed else offline,
        tone = MfpTone.Danger,
        actions = onRetry?.let { { MfpButton(retry, it, style = MfpButtonStyle.Outline) } },
    )
}
