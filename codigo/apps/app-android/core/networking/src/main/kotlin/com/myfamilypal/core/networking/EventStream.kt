package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpResult
import io.ktor.client.plugins.HttpTimeoutConfig
import io.ktor.client.plugins.timeout
import io.ktor.client.request.accept
import io.ktor.client.request.preparePost
import io.ktor.client.request.setBody
import io.ktor.client.statement.bodyAsChannel
import io.ktor.http.ContentType
import io.ktor.http.HttpHeaders
import io.ktor.http.contentType
import io.ktor.utils.io.ByteReadChannel
import io.ktor.utils.io.readUTF8Line
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import java.io.IOException

/** Most time with nothing arriving: the model may think for long, but the service always says something before this. */
private const val SILENCE_MS = 60_000L

/**
 * `POST <path>` answered in parts (`text/event-stream`, ADR-0056): [onData] receives the `data` of each event, in order
 * and in the caller's context. Succeeds when the server ends the stream. Cancelling the caller closes the connection.
 */
suspend inline fun <reified B : Any> ApiClient.stream(
    path: String,
    body: B,
    key: String,
    noinline onData: suspend (String) -> Unit,
): MfpResult<Unit> = safeCall {
    http.preparePost(path) {
        contentType(ContentType.Application.Json)
        headers.remove(HttpHeaders.Accept)
        accept(ContentType.Text.EventStream)
        accept(ContentType.Application.ProblemJson)
        idempotencyKey(key)
        untilSilent()
        setBody(body)
    }.execute { response ->
        if (response.contentType()?.match(ContentType.Text.EventStream) != true) throw IOException("Not an event stream")
        eachEvent(response.bodyAsChannel(), onData)
    }
}

/** The whole answer has no time limit; the silence in it has. */
@PublishedApi
internal fun io.ktor.client.request.HttpRequestBuilder.untilSilent() = timeout {
    requestTimeoutMillis = HttpTimeoutConfig.INFINITE_TIMEOUT_MS
    socketTimeoutMillis = SILENCE_MS
}

/** The events of the stream: `data` lines until an empty one. An event cut in the middle is not given. */
@PublishedApi
internal suspend fun eachEvent(channel: ByteReadChannel, onData: suspend (String) -> Unit) {
    val data = mutableListOf<String>()
    while (true) {
        currentCoroutineContext().ensureActive()
        val line = channel.readUTF8Line() ?: return
        when {
            line.isEmpty() -> if (data.isNotEmpty()) {
                val event = data.joinToString("\n")
                data.clear()
                onData(event)
            }
            line.startsWith("data:") -> data += line.removePrefix("data:").removePrefix(" ")
            // Comments (`:`), ids and event names say nothing here.
        }
    }
}
