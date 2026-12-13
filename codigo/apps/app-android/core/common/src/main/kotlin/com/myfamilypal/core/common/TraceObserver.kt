package com.myfamilypal.core.common

/**
 * Recebe o `trace-id` W3C de cada requisição que o app envia (padroes-obrigatorios §2). A telemetria guarda o último
 * como `last_trace_id` (chave do Crashlytics, ADR-0012), para ligar um crash ao trace do back-end.
 */
fun interface TraceObserver {
    fun onTrace(traceId: String)

    companion object {
        val None = TraceObserver { }
    }
}
