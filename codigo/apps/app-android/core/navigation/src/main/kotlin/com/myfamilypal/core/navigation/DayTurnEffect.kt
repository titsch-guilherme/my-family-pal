package com.myfamilypal.core.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import java.time.Duration
import java.time.LocalDateTime
import kotlinx.coroutines.delay

/**
 * A screen that shows "today" goes on to the new day by itself (RN-ALI-CARDAPIO-028): [check] runs when the screen comes to
 * the front and again at midnight, and the screen compares its day with the one of the device. While it is [held], because the
 * person is adjusting or logging something, nothing runs; it runs as soon as that ends.
 */
@Composable
fun DayTurnEffect(held: Boolean = false, check: () -> Unit) {
    val now by rememberUpdatedState(check)
    val owner = LocalLifecycleOwner.current
    LaunchedEffect(owner, held) {
        if (held) return@LaunchedEffect
        owner.repeatOnLifecycle(Lifecycle.State.RESUMED) {
            while (true) {
                now()
                delay(waitForMidnight(LocalDateTime.now()))
            }
        }
    }
}

/** Until the next midnight, and never more than a minute: the clock or the time zone of the device may change meanwhile. */
internal fun waitForMidnight(now: LocalDateTime): Long =
    Duration.between(now, now.toLocalDate().plusDays(1).atStartOfDay()).toMillis().plus(1).coerceAtMost(60_000)
