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
import java.security.SecureRandom

class MfpHeadersConfig {
    lateinit var session: SessionProvider
    var ids: IdGenerator = RandomUuidGenerator
    /** Recebe o trace-id de cada requisição (telemetria: `last_trace_id`). */
    var traceObserver: TraceObserver = TraceObserver.None
}

private val IdempotencyKeyAttr = AttributeKey<String>("mfp.idempotencyKey")

/**
 * Chave de idempotência escolhida pelo chamador: uma por TENTATIVA DE AÇÃO do usuário, reutilizada nos
 * retries da mesma ação. Sem isso o plugin gera uma nova por requisição.
 */
fun HttpRequestBuilder.idempotencyKey(key: String) {
    attributes.put(IdempotencyKeyAttr, key)
}

/**
 * Injeta nas requisições: `Authorization` (via porta de sessão), `X-Correlation-Id`, `traceparent`
 * e `Idempotency-Key` (somente em commands: `POST .../commands/<Nome>`).
 */
val MfpHeadersPlugin = createClientPlugin("MfpHeaders", ::MfpHeadersConfig) {
    val session = pluginConfig.session
    val ids = pluginConfig.ids
    val traceObserver = pluginConfig.traceObserver

    onRequest { request, _ ->
        if (!request.headers.contains(HttpHeaders.Authorization)) {
            session.accessToken()?.let { request.header(HttpHeaders.Authorization, "Bearer $it") }
        }
        if (!request.headers.contains(MfpHeaders.CORRELATION_ID)) {
            request.header(MfpHeaders.CORRELATION_ID, ids.newId())
        }
        if (!request.headers.contains(MfpHeaders.TRACEPARENT)) {
            request.header(MfpHeaders.TRACEPARENT, Traceparent.generate())
        }
        Traceparent.traceIdOf(request.headers[MfpHeaders.TRACEPARENT])?.let { traceId ->
            runCatching { traceObserver.onTrace(traceId) } // telemetria nunca derruba a requisição
        }
        val isCommand = request.method != HttpMethod.Get && ApiPaths.isCommandPath(request.url.build().encodedPath)
        if (isCommand && !request.headers.contains(MfpHeaders.IDEMPOTENCY_KEY)) {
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

    /** `trace-id` de um `traceparent` válido, ou `null`. */
    fun traceIdOf(traceparent: String?): String? = traceparent?.takeIf { FORMAT.matches(it) }?.substring(3, 35)

    private fun hex(bytes: Int): String {
        val buf = ByteArray(bytes)
        do {
            random.nextBytes(buf)
        } while (buf.all { it.toInt() == 0 }) // ids todo-zero são inválidos no padrão
        return buf.joinToString("") { "%02x".format(it) }
    }
}
