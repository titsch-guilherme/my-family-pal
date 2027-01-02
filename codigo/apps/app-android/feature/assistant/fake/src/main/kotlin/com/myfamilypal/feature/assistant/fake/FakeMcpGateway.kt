package com.myfamilypal.feature.assistant.fake

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.McpClient
import com.myfamilypal.feature.assistant.domain.McpGateway
import com.myfamilypal.feature.assistant.domain.McpNotice
import com.myfamilypal.feature.assistant.domain.McpRequest
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** "Conectar outra IA" of the mock variant, the captures and the tests (ADR-0051): every touch works. */
class FakeMcpGateway(private var access: McpAccess = PrototypeMcp.access("pedido")) : McpGateway {
    override suspend fun access(): MfpResult<McpAccess> = MfpResult.Success(access)

    override suspend fun acceptNotice(noticeVersion: Int) = change { it.accepted(Instant.now()) }

    override suspend fun withdrawNotice() = change { it.withdrawn() }

    /** The app was already working while it asked, so it has a last use; it goes after the others, as in the prototype. */
    override suspend fun allow(connectionId: String) = change { granted ->
        val (new, known) = granted.allowed(connectionId).clients.partition { it.connectionId == connectionId }
        granted.refused(connectionId).copy(clients = known + new.map { it.copy(lastUsedAt = it.connectedAt) })
    }

    override suspend fun refuse(connectionId: String) = change { it.refused(connectionId) }

    override suspend fun disconnect(connectionId: String) = change { it.disconnected(connectionId) }

    private fun change(to: (McpAccess.Granted) -> McpAccess): MfpResult<Unit> {
        (access as? McpAccess.Granted)?.let { access = to(it) }
        return MfpResult.Success(Unit)
    }
}

/** What each state of the ConexaoMcp prototype starts from, with the data of `dados-de-exemplo/04-assistente-ia.json`: "hoje" is the day it is shown. */
object PrototypeMcp {
    private fun at(date: LocalDate, time: String): Instant = date.atTime(LocalTime.parse(time)).atZone(ZoneId.systemDefault()).toInstant()

    private val accepted: LocalDate = LocalDate.of(2026, 12, 5)

    fun access(state: String): McpAccess {
        val today = LocalDate.now()
        val connected = McpAccess.Granted(
            serverUrl = "https://my-family-pal.com/mcp",
            notice = McpNotice(currentVersion = 1, acceptedVersion = 1, acceptedAt = at(accepted, "11:00")),
            clients = listOf(McpClient("mcpc-1", "Claude", connectedAt = at(accepted, "11:06"), lastUsedAt = at(today, "12:40"))),
        )
        val request = McpRequest("mcpc-2", "Muse", site = "agent.meta.ai", requestedAt = at(today, "12:38"))
        return when (state) {
            "semAcesso" -> McpAccess.NotGranted
            "aviso" -> connected.withdrawn()
            "avisoNovo" -> connected.copy(notice = connected.notice.copy(currentVersion = 2))
            "conectar", "copiado" -> connected.copy(clients = emptyList())
            "pedido", "permitido", "recusado" -> connected.copy(requests = listOf(request.copy(worksUntil = at(today.plusDays(1), "12:38"))))
            "pedidoParado" -> connected.copy(requests = listOf(request))
            else -> connected
        }
    }
}
