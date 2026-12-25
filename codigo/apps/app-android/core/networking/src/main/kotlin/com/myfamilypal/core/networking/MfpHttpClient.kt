package com.myfamilypal.core.networking

import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.common.TraceObserver
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.contracts.PROBLEM_JSON
import com.myfamilypal.core.contracts.ProblemDetails
import io.ktor.client.HttpClient
import io.ktor.client.engine.HttpClientEngine
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.HttpResponseValidator
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.ResponseException
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.client.plugins.expectSuccess
import io.ktor.client.statement.bodyAsText
import io.ktor.http.ContentType
import io.ktor.http.HttpHeaders
import io.ktor.http.contentType
import io.ktor.serialization.kotlinx.json.json
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json

internal val MfpJson = Json {
    ignoreUnknownKeys = true
    explicitNulls = false
    encodeDefaults = false
}

object MfpHttpClient {
    /** Cria o `HttpClient` do app. `engine` é injetável para testes (MockEngine). */
    fun create(
        config: AppConfig,
        session: SessionProvider,
        engine: HttpClientEngine = OkHttp.create(),
        timeZone: () -> String = { java.time.ZoneId.systemDefault().id },
        traceObserver: TraceObserver = TraceObserver.None,
    ): HttpClient = HttpClient(engine) {
        expectSuccess = true

        install(ContentNegotiation) { json(MfpJson) }
        install(HttpTimeout) {
            connectTimeoutMillis = 10_000
            requestTimeoutMillis = 30_000
        }
        install(MfpHeadersPlugin) {
            this.session = session
            this.timeZone = timeZone
            this.traceObserver = traceObserver
        }

        defaultRequest {
            url(config.baseUrl)
            headers.append(HttpHeaders.Accept, ContentType.Application.Json.toString())
        }

        HttpResponseValidator {
            handleResponseExceptionWithRequest { cause, _ ->
                if (cause is ResponseException) {
                    val refusal = cause.toApiProblem()
                    // RN-IDF-AUTH-013: any service, any screen. The screen that asked may close meanwhile; the session still ends.
                    if (refusal.problem.isAccountBlocked) withContext(NonCancellable) { session.block() }
                    throw refusal
                }
            }
        }
    }
}

/** Lê o corpo do erro: `application/problem+json` vira `ProblemDetails`; qualquer outro corpo vira um problema sintético. */
private suspend fun ResponseException.toApiProblem(): ApiProblemException {
    val status = response.status.value
    val isProblem = response.contentType()?.match(PROBLEM_JSON) == true
    val parsed = if (isProblem) {
        runCatching { MfpJson.decodeFromString<ProblemDetails>(response.bodyAsText()) }.getOrNull()
    } else {
        null
    }
    val problem = (parsed ?: ProblemDetails(title = response.status.description)).let {
        // O status do HTTP é a fonte da verdade se o corpo divergir ou vier sem `status`.
        if (it.status != status) it.copy(status = status) else it
    }
    return ApiProblemException(problem)
}
