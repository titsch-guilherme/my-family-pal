package com.myfamilypal.core.contracts

import kotlinx.serialization.Serializable

/** Cabeçalhos do protocolo (espelha `Headers` de `codigo/contratos`, ADR-0018). */
object MfpHeaders {
    const val IDEMPOTENCY_KEY = "Idempotency-Key"
    const val CORRELATION_ID = "X-Correlation-Id"
    const val TRACEPARENT = "traceparent"
}

const val PROBLEM_JSON = "application/problem+json"

/** Slugs de serviço nas rotas `/api/<slug>/v<major>/...`. */
enum class ServiceSlug(val slug: String) {
    Family("family"),
    Nutrition("nutrition"),
    Health("health"),
}

/** Montagem dos paths dos contratos CQRS: `/api/<slug>/v<major>/{commands|queries}/<Nome>`. */
object ApiPaths {
    fun query(service: ServiceSlug, major: Int, name: String): String =
        "/api/${service.slug}/v$major/queries/$name"

    fun command(service: ServiceSlug, major: Int, name: String): String =
        "/api/${service.slug}/v$major/commands/$name"

    /** Commands são sempre `POST .../commands/<Nome>`; usado para decidir o `Idempotency-Key`. */
    fun isCommandPath(path: String): Boolean = "/commands/" in path
}

/** Corpo de erro RFC 9457 (`application/problem+json`). */
@Serializable
data class ProblemDetails(
    val type: String = "about:blank",
    val title: String = "",
    val status: Int = 0,
    val detail: String? = null,
    val instance: String? = null,
    val code: String? = null,
    val correlationId: String? = null,
    /** Trace W3C da requisição que falhou: o código que o suporte pede (padroes-obrigatorios §2). */
    val traceId: String? = null,
    val errors: List<ProblemFieldError> = emptyList(),
)

@Serializable
data class ProblemFieldError(val pointer: String, val detail: String)
