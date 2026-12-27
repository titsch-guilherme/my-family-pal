package com.myfamilypal.core.networking

import com.myfamilypal.core.contracts.MfpHeaders
import io.ktor.client.plugins.api.Send
import io.ktor.client.plugins.api.createClientPlugin
import io.ktor.http.HttpStatusCode
import kotlin.random.Random
import kotlinx.coroutines.delay

class ThrottledCommandsConfig {
    /** Waits before the next try. */
    var pause: suspend (millis: Long) -> Unit = { delay(it) }
}

/** The longest wait before each new try; the limit frees up within a second or two. */
private val TURN_WAITS_MS = listOf(500L, 1_000L, 2_000L)

/**
 * A command the gateway refused for too many requests goes again, with the same `Idempotency-Key`, after each wait: the
 * service never saw it, and the limit is of everybody together (DIV-2125, as `web-networking`). The 429 of a service has
 * a `code` (`too-many-attempts`) and is an answer, so it does not go again; neither does a query.
 */
internal val ThrottledCommands = createClientPlugin("ThrottledCommands", ::ThrottledCommandsConfig) {
    val pause = pluginConfig.pause

    on(Send) { request ->
        var call = proceed(request)
        if (!request.headers.contains(MfpHeaders.IDEMPOTENCY_KEY)) return@on call
        for (longest in TURN_WAITS_MS) {
            if (call.response.status != HttpStatusCode.TooManyRequests || call.response.toProblem().code != null) break
            // From half to the whole time, so that who was refused together does not come back together.
            pause(Random.nextLong(longest / 2, longest + 1))
            call = proceed(request)
        }
        call
    }
}
