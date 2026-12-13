package com.myfamilypal.core.telemetry

/**
 * Porta de telemetria (ADR-0012, ADR-0014). Regra: NUNCA enviar dado pessoal ou de saúde em `name` ou `params`
 * (nada de nomes, e-mails, pesos, medidas, texto digitado); só códigos, contadores e identificadores opacos.
 * O adaptador Firebase (Crashlytics/Performance) entra atrás desta porta quando os projetos Firebase tiverem os
 * apps registrados (PQ-088); Analytics só com consentimento (PQ-055).
 */
interface Telemetry {
    fun event(name: String, params: Map<String, String> = emptyMap())
    fun recordError(throwable: Throwable, correlationId: String? = null)

    /** Último `trace-id` enviado ao back-end (chave `last_trace_id` do Crashlytics). */
    fun setLastTraceId(traceId: String) = Unit

    /**
     * Identificador do relatório de falhas: um id aleatório da instalação, nunca e-mail, `sub` do Cognito ou nome
     * (padroes-obrigatorios §5). O app não tem o segredo do HMAC do back-end, então não liga a instalação à conta.
     */
    fun setInstallationId(id: String) = Unit
}

/** Adaptador padrão enquanto não há Firebase. */
object NoOpTelemetry : Telemetry {
    override fun event(name: String, params: Map<String, String>) = Unit
    override fun recordError(throwable: Throwable, correlationId: String?) = Unit
}

/**
 * Allowlist na origem (ADR-0014 §1): nomes em `dominio.acao` snake_case; parâmetros com chave snake_case e valor
 * curto sem `@`, espaços ou dígitos longos (e-mail, telefone, texto livre). O que não passa é descartado, não enviado.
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

/** Aplica [TelemetryRules] antes de qualquer adaptador. A mensagem da exceção nunca sai: só o tipo. */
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

/** Exceção com o tipo e a pilha da original, sem a mensagem (que pode ter dados do usuário). */
class RedactedError(original: Throwable) : RuntimeException(original::class.java.name) {
    init {
        stackTrace = original.stackTrace
    }
}
