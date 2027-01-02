package com.myfamilypal.core.networking

import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.common.TraceObserver
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.MfpHeaders
import io.ktor.client.plugins.api.createClientPlugin
import io.ktor.client.request.HttpRequestBuilder
import io.ktor.client.request.header
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.util.AttributeKey
import java.io.IOException
import java.security.SecureRandom
import java.time.ZoneId
import kotlin.time.Duration.Companion.seconds
import kotlin.time.TimeSource
import kotlinx.coroutines.delay

class MfpHeadersConfig {
    lateinit var session: SessionProvider
    internal lateinit var origins: ServiceOrigins
    var ids: IdGenerator = RandomUuidGenerator

    /** IANA id of the device time zone, read on every request (the person may travel). */
    var timeZone: () -> String = { ZoneId.systemDefault().id }

    /** Receives the trace id of every request (telemetry: `last_trace_id`). */
    var traceObserver: TraceObserver = TraceObserver.None

    /** The wait before asking for the token again, and whether there is a connection now: as in [ThrottledRequestsConfig]. */
    var pause: suspend (millis: Long) -> Unit = { delay(it) }
    var isOnline: () -> Boolean = { true }
}

private const val CLIENT_PLATFORM = "android"
private val IdempotencyKeyAttr = AttributeKey<String>("mfp.idempotencyKey")

/**
 * Chave de idempotência escolhida pelo chamador: uma por TENTATIVA DE AÇÃO do usuário, reutilizada nos
 * retries da mesma ação. Sem isso o plugin gera uma nova por requisição.
 */
fun HttpRequestBuilder.idempotencyKey(key: String) {
    attributes.put(IdempotencyKeyAttr, key)
}

private val NoIdempotencyKeyAttr = AttributeKey<Unit>("mfp.noIdempotencyKey")

/** For a command whose contract takes no `Idempotency-Key` (e-mail and password, ADR-0071): the service keeps nothing of it. */
fun HttpRequestBuilder.withoutIdempotencyKey() {
    attributes.put(NoIdempotencyKeyAttr, Unit)
}

/**
 * The session is on, but its token could not be renewed now: without a connection, or with Cognito unable to answer
 * (DIV-2778). The request does not go: the service would answer 401, and the screen would take it for a session that is
 * over. As an [IOException], it reaches the screen as any other failure of the network.
 */
internal class TokenUnavailableException : IOException("The token of the session could not be renewed")

/** A renewal that took this long is not asked for again: the screen would stay loading for longer than any request may take. */
private val LONGEST_RENEWAL = 10.seconds

/**
 * The token of the session; `null` without a session. A query whose token could not be renewed asks for it again while
 * there is a connection, with the waits of a query that did not reach the service: right after the connection returns the
 * renewal may still fail, and this is before the sending that [ThrottledRequests] repeats (RF-APP-DADOS-003, DIV-2831).
 */
internal suspend fun SessionProvider.tokenFor(
    method: HttpMethod,
    pause: suspend (Long) -> Unit,
    isOnline: () -> Boolean,
    time: TimeSource = TimeSource.Monotonic,
): String? {
    val start = time.markNow()
    val waits = if (method == HttpMethod.Get) QUERY_WAITS_MS else emptyList()
    for (longest in waits) {
        val token = accessToken()
        if (token != null || session.value == null) return token
        if (!isOnline() || start.elapsedNow() > LONGEST_RENEWAL) throw TokenUnavailableException()
        pause(upTo(longest))
    }
    return accessToken() ?: if (session.value == null) null else throw TokenUnavailableException()
}

/**
 * Leva as chamadas do assistente à origem dele e injeta nas requisições: `Authorization` (via porta de sessão, só para as
 * origens dos nossos serviços, [ServiceOrigins]), `X-Correlation-Id`, `traceparent`
 * e `Idempotency-Key` (somente em commands: `POST .../commands/<Nome>`). Health and nutrition service calls also
 * carry `X-Time-Zone` with the device time zone (DEC-120, DEC-333), and so do the assistant's, with `X-Client-Platform`
 * (DEC-1550).
 */
val MfpHeadersPlugin = createClientPlugin("MfpHeaders", ::MfpHeadersConfig) {
    val session = pluginConfig.session
    val origins = pluginConfig.origins
    val ids = pluginConfig.ids
    val timeZone = pluginConfig.timeZone
    val traceObserver = pluginConfig.traceObserver
    val pause = pluginConfig.pause
    val isOnline = pluginConfig.isOnline

    onRequest { request, _ ->
        origins.route(request.url)
        if (!request.headers.contains(HttpHeaders.Authorization) && origins.isOurs(request.url)) {
            session.tokenFor(request.method, pause, isOnline)?.let { request.header(HttpHeaders.Authorization, "Bearer $it") }
        }
        if (!request.headers.contains(MfpHeaders.CORRELATION_ID)) {
            request.header(MfpHeaders.CORRELATION_ID, ids.newId())
        }
        if (!request.headers.contains(MfpHeaders.TRACEPARENT)) {
            request.header(MfpHeaders.TRACEPARENT, Traceparent.generate())
        }
        Traceparent.traceIdOf(request.headers[MfpHeaders.TRACEPARENT])?.let { traceId ->
            runCatching { traceObserver.onTrace(traceId) } // telemetry never breaks a request
        }
        val path = request.url.build().encodedPath
        if (ApiPaths.carriesTimeZone(path) && !request.headers.contains(MfpHeaders.TIME_ZONE)) {
            request.header(MfpHeaders.TIME_ZONE, timeZone())
        }
        if (ApiPaths.isAgentPath(path)) request.header(MfpHeaders.CLIENT_PLATFORM, CLIENT_PLATFORM)
        val isCommand = request.method != HttpMethod.Get && ApiPaths.isCommandPath(path)
        if (isCommand && !request.attributes.contains(NoIdempotencyKeyAttr) && !request.headers.contains(MfpHeaders.IDEMPOTENCY_KEY)) {
            val key = request.attributes.getOrNull(IdempotencyKeyAttr) ?: ids.newId()
            request.header(MfpHeaders.IDEMPOTENCY_KEY, key)
        }
    }
}

/** W3C Trace Context: `00-<trace-id 32 hex>-<parent-id 16 hex>-01`. */
object Traceparent {
    private val random = SecureRandom()
    val FORMAT = Regex("^00-[0-9a-f]{32}-[0-9a-f]{16}-0[01]$")

    fun generate(): String = "00-${hex(16)}-${hex(8)}-01"

    /** `trace-id` of a valid `traceparent`, or `null`. */
    fun traceIdOf(traceparent: String?): String? = traceparent?.takeIf { FORMAT.matches(it) }?.substring(3, 35)

    private fun hex(bytes: Int): String {
        val buf = ByteArray(bytes)
        do {
            random.nextBytes(buf)
        } while (buf.all { it.toInt() == 0 }) // ids todo-zero são inválidos no padrão
        return buf.joinToString("") { "%02x".format(it) }
    }
}
