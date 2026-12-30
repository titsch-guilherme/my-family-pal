package com.myfamilypal.core.networking

import com.myfamilypal.core.contracts.MfpHeaders
import io.ktor.client.plugins.api.Send
import io.ktor.client.plugins.api.createClientPlugin
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import kotlin.random.Random
import kotlinx.coroutines.delay

class ThrottledRequestsConfig {
    /** Waits before the next try. */
    var pause: suspend (millis: Long) -> Unit = { delay(it) }
}

/** The longest wait before each new try of a command; the limit frees up within a second or two. */
private val COMMAND_WAITS_MS = listOf(500L, 1_000L, 2_000L)

/** The same for a query: at most twice more, as the web app (`retryRead`, PQ-2490). */
private val QUERY_WAITS_MS = listOf(1_000L, 2_000L)

/**
 * A request the gateway refused for too many requests goes again after each wait: the service never saw it, and the
 * limit is of everybody together. A command goes with the same `Idempotency-Key` (DIV-2125, as `web-networking`); a
 * query changes nothing (DIV-2492). The 429 of a service has a `code` (`too-many-attempts`) and is an answer, so it does
 * not go again; neither does a command without a key.
 */
internal val ThrottledRequests = createClientPlugin("ThrottledRequests", ::ThrottledRequestsConfig) {
    val pause = pluginConfig.pause

    on(Send) { request ->
        var call = proceed(request)
        val waits = when {
            request.headers.contains(MfpHeaders.IDEMPOTENCY_KEY) -> COMMAND_WAITS_MS
            request.method == HttpMethod.Get -> QUERY_WAITS_MS
            else -> return@on call
        }
        for (longest in waits) {
            if (call.response.status != HttpStatusCode.TooManyRequests || call.response.toProblem().code != null) break
            // From half to the whole time, so that who was refused together does not come back together.
            pause(Random.nextLong(longest / 2, longest + 1))
            call = proceed(request)
        }
        call
    }
}
