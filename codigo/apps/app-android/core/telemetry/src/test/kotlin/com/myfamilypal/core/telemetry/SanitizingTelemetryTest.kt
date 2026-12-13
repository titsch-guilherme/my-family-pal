package com.myfamilypal.core.telemetry

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Redação na origem (ADR-0014 §1; padroes-obrigatorios §5 e §7 "teste automatizado de redação"). */
class SanitizingTelemetryTest {
    private class Recorder : Telemetry {
        val events = mutableListOf<Pair<String, Map<String, String>>>()
        val errors = mutableListOf<Pair<Throwable, String?>>()
        var lastTrace: String? = null
        var installation: String? = null
        override fun event(name: String, params: Map<String, String>) {
            events += name to params
        }
        override fun recordError(throwable: Throwable, correlationId: String?) {
            errors += throwable to correlationId
        }
        override fun setLastTraceId(traceId: String) {
            lastTrace = traceId
        }
        override fun setInstallationId(id: String) {
            installation = id
        }
    }

    @Test
    fun `descarta parametros com e-mail, telefone ou texto livre`() {
        val recorder = Recorder()
        SanitizingTelemetry(recorder).event(
            "family.invite_shared",
            mapOf("channel" to "share_sheet", "email" to "joao@example.com", "phone" to "5511999998888", "note" to "texto livre", "Key" to "x"),
        )
        assertEquals(listOf("family.invite_shared" to mapOf("channel" to "share_sheet")), recorder.events)
    }

    @Test
    fun `ignora eventos com nome fora do padrao dominio_acao`() {
        val recorder = Recorder()
        SanitizingTelemetry(recorder).event("Pedro abriu o app")
        assertTrue(recorder.events.isEmpty())
    }

    @Test
    fun `erro vai sem a mensagem, so com tipo e pilha`() {
        val recorder = Recorder()
        val original = IllegalStateException("falhou para joao@example.com")
        SanitizingTelemetry(recorder).recordError(original, "nao-e-um-id")
        val (sent, correlation) = recorder.errors.single()
        assertEquals("java.lang.IllegalStateException", sent.message)
        assertFalse(sent.toString().contains("joao"))
        assertEquals(original.stackTrace.toList(), sent.stackTrace.toList())
        assertNull(correlation)
    }

    @Test
    fun `aceita so trace-id W3C e id de instalacao UUID`() {
        val recorder = Recorder()
        val telemetry = SanitizingTelemetry(recorder)
        telemetry.setLastTraceId("joao@example.com")
        telemetry.setInstallationId("joao@example.com")
        assertNull(recorder.lastTrace)
        assertNull(recorder.installation)
        telemetry.setLastTraceId("4bf92f3577b34da6a3ce929d0e0e4736")
        telemetry.setInstallationId("0e5a3f5e-6c1a-4f7e-9a0e-3b1f0f1d2c3b")
        assertEquals("4bf92f3577b34da6a3ce929d0e0e4736", recorder.lastTrace)
        assertEquals("0e5a3f5e-6c1a-4f7e-9a0e-3b1f0f1d2c3b", recorder.installation)
    }
}
