package com.myfamilypal.core.telemetry

/**
 * Porta de telemetria. Regra (ADR-0014): NUNCA enviar dado pessoal ou de saúde em `name` ou `params`
 * (nada de nomes, e-mails, pesos, medidas); só identificadores opacos e contadores.
 */
interface Telemetry {
    fun event(name: String, params: Map<String, String> = emptyMap())
    fun recordError(throwable: Throwable, correlationId: String? = null)
}

/** Adaptador padrão da fundação; Firebase (Crashlytics/Performance/Analytics) entra atrás da porta. */
object NoOpTelemetry : Telemetry {
    override fun event(name: String, params: Map<String, String>) = Unit
    override fun recordError(throwable: Throwable, correlationId: String?) = Unit
}
