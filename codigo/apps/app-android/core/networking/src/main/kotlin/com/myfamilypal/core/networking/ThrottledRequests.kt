package com.myfamilypal.core.networking

import com.myfamilypal.core.contracts.MfpHeaders
import io.ktor.client.call.HttpClientCall
import io.ktor.client.plugins.api.Send
import io.ktor.client.plugins.api.createClientPlugin
import io.ktor.client.request.HttpRequestBuilder
import io.ktor.client.request.takeFrom
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import kotlin.random.Random
import java.io.IOException
import kotlinx.coroutines.CompletableJob
import kotlinx.coroutines.delay

class ThrottledRequestsConfig {
    /** Waits before the next try. */
    var pause: suspend (millis: Long) -> Unit = { delay(it) }

    /** Is there a connection now? Without one, a query that fails is not worth asking again. */
    var isOnline: () -> Boolean = { true }
}

/** The longest wait before each new try of a command; the limit frees up within a second or two. */
private val COMMAND_WAITS_MS = listOf(500L, 1_000L, 2_000L)

/** The same for a query: at most twice more, as the web app (`retryRead`, PQ-2490). */
internal val QUERY_WAITS_MS = listOf(1_000L, 2_000L)

/**
 * A request the gateway refused for too many requests goes again after each wait: the service never saw it, and the
 * limit is of everybody together. A command goes with the same `Idempotency-Key` (DIV-2125, as `web-networking`); a
 * query changes nothing (DIV-2492). The 429 of a service has a `code` (`too-many-attempts`) and is an answer, so it does
 * not go again; neither does a command without a key.
 *
 * A query that did not reach the service goes again too, as in the web app, while there is a connection: the system says
 * that it returned before the service answers, and a read that began without it may fail only after (RF-APP-DADOS-003,
 * DIV-2805). The 30 s of `HttpTimeout` are of all the tries together. A command that failed this way may have been done, so it is the person who sends it again.
 */
internal val ThrottledRequests = createClientPlugin("ThrottledRequests", ::ThrottledRequestsConfig) {
    val pause = pluginConfig.pause
    val isOnline = pluginConfig.isOnline

    on(Send) { request ->
        if (request.method == HttpMethod.Get) return@on query(request, { proceed(it) }, pause, isOnline)
        var call = proceed(request)
        val waits = when {
            request.headers.contains(MfpHeaders.IDEMPOTENCY_KEY) -> COMMAND_WAITS_MS
            else -> return@on call
        }
        for (longest in waits) {
            if (!call.isThrottled()) break
            pause(upTo(longest))
            call = proceed(request)
        }
        call
    }
}

private suspend fun query(request: HttpRequestBuilder, proceed: suspend (HttpRequestBuilder) -> HttpClientCall, pause: suspend (Long) -> Unit, isOnline: () -> Boolean): HttpClientCall {
    for (longest in QUERY_WAITS_MS) {
        try {
            val call = proceed(request.again())
            if (!call.isThrottled()) return call
        } catch (e: IOException) {
            if (!isOnline() || !request.executionContext.isActive) throw e
        }
        pause(upTo(longest))
    }
    return proceed(request.again())
}

/** A request that failed cannot be sent again: each try is a copy, which ends when the request does. */
private fun HttpRequestBuilder.again(): HttpRequestBuilder {
    val copy = HttpRequestBuilder().takeFrom(this)
    executionContext.invokeOnCompletion { cause ->
        val job = copy.executionContext as CompletableJob
        if (cause == null) job.complete() else job.completeExceptionally(cause)
    }
    return copy
}

private suspend fun HttpClientCall.isThrottled(): Boolean = response.status == HttpStatusCode.TooManyRequests && response.toProblem().code == null

/** From half to the whole time, so that who was refused together does not come back together. */
internal fun upTo(longest: Long): Long = Random.nextLong(longest / 2, longest + 1)
