package com.myfamilypal.core.common

/**
 * Receives the W3C `trace-id` of every request the app sends (padroes-obrigatorios §2). Telemetry keeps the last one
 * as `last_trace_id` (Crashlytics key, ADR-0012), to tie a crash to the back-end trace.
 */
fun interface TraceObserver {
    fun onTrace(traceId: String)

    companion object {
        val None = TraceObserver { }
    }
}
