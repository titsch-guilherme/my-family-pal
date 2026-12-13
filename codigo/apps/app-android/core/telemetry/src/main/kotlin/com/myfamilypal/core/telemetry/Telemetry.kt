package com.myfamilypal.core.telemetry

/**
 * Telemetry port (ADR-0012, ADR-0014). Rule: NEVER send personal or health data in `name` or `params` (no names,
 * e-mails, weights, measurements, typed text); only codes, counters and opaque ids. The Firebase adapter
 * (Crashlytics/Performance) goes behind this port once the Firebase projects have the apps registered (PQ-088);
 * Analytics only with consent (PQ-055).
 */
interface Telemetry {
    fun event(name: String, params: Map<String, String> = emptyMap())
    fun recordError(throwable: Throwable, correlationId: String? = null)

    /** Last `trace-id` sent to the back end (Crashlytics key `last_trace_id`). */
    fun setLastTraceId(traceId: String) = Unit

    /**
     * Id of the crash reports: a random installation id, never an e-mail, the Cognito `sub` or a name
     * (padroes-obrigatorios §5). The app does not hold the back end's HMAC secret, so it does not tie the installation to the account.
     */
    fun setInstallationId(id: String) = Unit
}

/** Default adapter while there is no Firebase. */
object NoOpTelemetry : Telemetry {
    override fun event(name: String, params: Map<String, String>) = Unit
    override fun recordError(throwable: Throwable, correlationId: String?) = Unit
}

/**
 * Allowlist at the source (ADR-0014 §1): names in snake_case `domain.action`; parameters with a snake_case key and a
 * short value without `@`, spaces or long digit runs (e-mail, phone, free text). Anything else is dropped, not sent.
 */
object TelemetryRules {
    private val EVENT_NAME = Regex("^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$")
    private val PARAM_KEY = Regex("^[a-z][a-z0-9_]{0,39}$")
    private val PARAM_VALUE = Regex("^[A-Za-z0-9_.:/*-]{1,64}$")
    private val LONG_DIGITS = Regex("\\d{6,}")

    fun isValidEventName(name: String): Boolean = EVENT_NAME.matches(name)

    fun sanitize(params: Map<String, String>): Map<String, String> =
        params.filter { (key, value) -> PARAM_KEY.matches(key) && PARAM_VALUE.matches(value) && !LONG_DIGITS.containsMatchIn(value) }
}

/** Applies [TelemetryRules] before any adapter. The exception message never leaves: only its type. */
class SanitizingTelemetry(private val delegate: Telemetry) : Telemetry {
    override fun event(name: String, params: Map<String, String>) {
        if (TelemetryRules.isValidEventName(name)) delegate.event(name, TelemetryRules.sanitize(params))
    }

    override fun recordError(throwable: Throwable, correlationId: String?) =
        delegate.recordError(RedactedError(throwable), correlationId?.takeIf { TRACE_ID.matches(it) || UUID.matches(it) })

    override fun setLastTraceId(traceId: String) {
        if (TRACE_ID.matches(traceId)) delegate.setLastTraceId(traceId)
    }

    override fun setInstallationId(id: String) {
        if (UUID.matches(id)) delegate.setInstallationId(id)
    }

    private companion object {
        val TRACE_ID = Regex("^[0-9a-f]{32}$")
        val UUID = Regex("^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$")
    }
}

/** Exception with the type and stack of the original, without its message (which may carry user data). */
class RedactedError(original: Throwable) : RuntimeException(original::class.java.name) {
    init {
        stackTrace = original.stackTrace
    }
}
