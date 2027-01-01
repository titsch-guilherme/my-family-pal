package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpResult
import io.ktor.client.HttpClient
import io.ktor.client.engine.HttpClientEngine
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.request.put
import io.ktor.client.request.setBody
import io.ktor.http.ContentType
import io.ktor.http.content.ByteArrayContent
import javax.inject.Inject
import javax.inject.Singleton

/** Most time to send a file, on a slow connection. */
private const val UPLOAD_MS = 60_000L

/**
 * Sends a file straight to the store, by an address that is good for that file only (ADR-0055). A client of its own: the
 * token of the person and the headers of the app never go there.
 */
@Singleton
class SignedUploads(engine: HttpClientEngine) {
    @Inject constructor() : this(OkHttp.create())

    private val http = HttpClient(engine) {
        expectSuccess = true
        install(HttpTimeout) {
            connectTimeoutMillis = 10_000
            requestTimeoutMillis = UPLOAD_MS
        }
    }

    suspend fun put(url: String, contentType: String, bytes: ByteArray): MfpResult<Unit> = safeCall {
        http.put(url) { setBody(ByteArrayContent(bytes, ContentType.parse(contentType))) }
        Unit
    }
}
