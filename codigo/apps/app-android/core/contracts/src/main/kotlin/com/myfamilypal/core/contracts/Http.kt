package com.myfamilypal.core.contracts

import kotlinx.serialization.Serializable

/** Cabeçalhos do protocolo (espelha `Headers` de `codigo/contratos`, ADR-0018). */
object MfpHeaders {
    const val IDEMPOTENCY_KEY = "Idempotency-Key"
    const val CORRELATION_ID = "X-Correlation-Id"
    const val TRACEPARENT = "traceparent"

    /** IANA time zone of the device (e.g. `America/Sao_Paulo`) on every `/api/health` call: "today", the weekday and the local time of the plan (DEC-120). */
    const val TIME_ZONE = "X-Time-Zone"

    /** App the request comes from, on every `/agent` call: what the assistant may ask this device to do (DEC-1550). */
    const val CLIENT_PLATFORM = "X-Client-Platform"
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

    /** The assistant service answers apart from `/api` (ADR-0056): `/agent/v<major>/{commands|queries}/<Name>`. */
    fun agentQuery(major: Int, name: String): String = "$AGENT/v$major/queries/$name"

    fun agentCommand(major: Int, name: String): String = "$AGENT/v$major/commands/$name"

    /** Calls to the assistant service carry the platform of the app ([MfpHeaders.CLIENT_PLATFORM]). */
    fun isAgentPath(path: String): Boolean = path.startsWith("$AGENT/")

    /** Commands são sempre `POST .../commands/<Nome>`; usado para decidir o `Idempotency-Key`. */
    fun isCommandPath(path: String): Boolean = "/commands/" in path

    /** Calls to the health service carry the device time zone ([MfpHeaders.TIME_ZONE], DEC-120). */
    fun isHealthPath(path: String): Boolean = path.startsWith("/api/${ServiceSlug.Health.slug}/")

    /** Calls to the nutrition service carry it too: "today" of the diary and the menu is the device's (DEC-333). */
    fun isNutritionPath(path: String): Boolean = path.startsWith("/api/${ServiceSlug.Nutrition.slug}/")

    /** Services that compute "today" in the device time zone ([MfpHeaders.TIME_ZONE]). */
    fun carriesTimeZone(path: String): Boolean = isHealthPath(path) || isNutritionPath(path) || isAgentPath(path)

    private const val AGENT = "/agent"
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
    /** W3C trace of the failed request: the code support asks for (padroes-obrigatorios §2). */
    val traceId: String? = null,
    /** Only in the `404 account-not-registered` of GetMyContext: the version of the terms in force (RN-IDF-AUTH-011). */
    val currentTermsVersion: String? = null,
    val errors: List<ProblemFieldError> = emptyList(),
)

@Serializable
data class ProblemFieldError(val pointer: String, val detail: String)
