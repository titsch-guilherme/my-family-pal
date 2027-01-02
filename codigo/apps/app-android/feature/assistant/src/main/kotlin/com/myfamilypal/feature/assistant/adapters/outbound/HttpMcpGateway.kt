package com.myfamilypal.feature.assistant.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.AcceptMcpNoticeBody
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.EmptyBody
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.McpConnectionBody
import com.myfamilypal.core.contracts.MyMcpAccessDto
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.McpClient
import com.myfamilypal.feature.assistant.domain.McpGateway
import com.myfamilypal.feature.assistant.domain.McpNotice
import com.myfamilypal.feature.assistant.domain.McpRequest
import java.time.Instant
import java.time.ZoneId
import javax.inject.Inject
import javax.inject.Singleton

/** HTTP adapter of [McpGateway]: the account in the family service (`codigo/contratos/family`, `/api/family/v1`). */
@Singleton
class HttpMcpGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : McpGateway {
    /** The account of the person, the only aggregate these commands change (ADR-0078). */
    @Volatile private var account: String? = null

    override suspend fun access(): MfpResult<McpAccess> {
        val answer = versions.read(account) { minVersion -> api.query<MyMcpAccessDto>(FamilyContracts.getMyMcpAccessPath, emptyMap<String, String>().withMinVersion(minVersion)) }
        return when (answer) {
            is MfpResult.Failure -> answer
            // An answer out of the contract is a failure of the read, never a crash of the screen.
            is MfpResult.Success -> runCatching { answer.value.toDomain() }.fold({ MfpResult.Success(it) }, { MfpResult.Failure(MfpError.Unknown(it)) })
        }
    }

    override suspend fun acceptNotice(noticeVersion: Int) = change(FamilyContracts.acceptMcpNotice, AcceptMcpNoticeBody(noticeVersion, ZoneId.systemDefault().id))

    override suspend fun withdrawNotice() = change(FamilyContracts.withdrawMcpNotice, EmptyBody())

    override suspend fun allow(connectionId: String) = change(FamilyContracts.allowMcpClient, McpConnectionBody(connectionId))

    /** The service gives the same answer for a request that is over and for one allowed on another device: that app has access, and was not refused. */
    override suspend fun refuse(connectionId: String): MfpResult<Unit> {
        val answer = change(FamilyContracts.refuseMcpClient, McpConnectionBody(connectionId))
        val isGone = answer is MfpResult.Failure && answer.error.code == "mcp-request-not-found"
        return if (isGone && isWithoutAccess(connectionId)) MfpResult.Success(Unit) else answer
    }

    override suspend fun disconnect(connectionId: String) = change(FamilyContracts.disconnectMcpClient, McpConnectionBody(connectionId)).unless("mcp-client-not-found")

    /** False also when it cannot be known. */
    private suspend fun isWithoutAccess(connectionId: String): Boolean = when (val now = (access() as? MfpResult.Success)?.value) {
        null -> false
        McpAccess.NotGranted -> true
        is McpAccess.Granted -> now.clients.none { it.connectionId == connectionId } && now.requests.none { it.connectionId == connectionId }
    }

    private suspend inline fun <reified B : Any> change(path: String, body: B): MfpResult<Unit> =
        api.command<B, CommandAck>(path, body).map { reply -> if (versions.record(reply.versions)) account = reply.versions.first().aggregateId }

    /** What the person asked for is already so. */
    private fun MfpResult<Unit>.unless(code: String): MfpResult<Unit> = if (this is MfpResult.Failure && error.code == code) MfpResult.Success(Unit) else this
}

private fun MyMcpAccessDto.toDomain(): McpAccess {
    if (access != "granted") return McpAccess.NotGranted
    val notice = requireNotNull(notice) { "notice" }
    return McpAccess.Granted(
        serverUrl = requireNotNull(serverUrl) { "serverUrl" },
        notice = McpNotice(notice.currentVersion, notice.acceptedVersion, notice.acceptedAt?.let(Instant::parse)),
        clients = clients.map { McpClient(it.connectionId, it.name, Instant.parse(it.connectedAt), it.lastUsedAt?.let(Instant::parse)) },
        requests = requests.map { McpRequest(it.connectionId, it.name, it.site, Instant.parse(it.requestedAt), it.worksUntil?.let(Instant::parse)) },
    )
}
