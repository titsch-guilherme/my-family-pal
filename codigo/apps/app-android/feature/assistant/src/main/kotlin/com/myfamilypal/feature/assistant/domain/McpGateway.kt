package com.myfamilypal.feature.assistant.domain

import com.myfamilypal.core.common.MfpResult
import java.time.Instant

/** What the person may do with the MCP server: the use of the app from another AI app (ADR-0084). */
sealed interface McpAccess {
    /** Only the team grants it, one person at a time. It may also have been taken away. */
    data object NotGranted : McpAccess

    data class Granted(
        /** The address to paste in the AI app. */
        val serverUrl: String,
        val notice: McpNotice,
        /** The apps the person allowed. */
        val clients: List<McpClient> = emptyList(),
        /** The apps that signed in with the account and wait for an answer (RN-IA-MCP-013). */
        val requests: List<McpRequest> = emptyList(),
    ) : McpAccess {
        fun accepted(at: Instant) = copy(notice = notice.copy(acceptedVersion = notice.currentVersion, acceptedAt = at))

        /** Without the acceptance, no app stays connected (RF-IA-MCP-003 C04). */
        fun withdrawn() = copy(notice = McpNotice(notice.currentVersion), clients = emptyList(), requests = emptyList())

        fun allowed(connectionId: String): Granted {
            val request = requests.firstOrNull { it.connectionId == connectionId } ?: return this
            return refused(connectionId).copy(clients = listOf(McpClient(request.connectionId, request.name, connectedAt = request.requestedAt)) + clients)
        }

        fun refused(connectionId: String) = copy(requests = requests.filter { it.connectionId != connectionId })

        fun disconnected(connectionId: String) = copy(clients = clients.filter { it.connectionId != connectionId })
    }
}

/** The notice about the data that leaves the app. A new text asks for a new acceptance. */
data class McpNotice(val currentVersion: Int, val acceptedVersion: Int? = null, val acceptedAt: Instant? = null) {
    val isAccepted: Boolean get() = (acceptedVersion ?: 0) >= currentVersion
}

data class McpClient(
    val connectionId: String,
    val name: String,
    val connectedAt: Instant,
    /** `null` until its first call. */
    val lastUsedAt: Instant? = null,
)

data class McpRequest(
    val connectionId: String,
    /** As the app calls itself: nobody checked it. */
    val name: String,
    /** `null` for an app on the computer of the person. */
    val site: String? = null,
    val requestedAt: Instant,
    /** It works without the answer until then, and stops after that. */
    val worksUntil: Instant? = null,
)

/** Outbound port of "Conectar outra IA": the account of the person, in the family service. */
interface McpGateway {
    suspend fun access(): MfpResult<McpAccess>

    /** [noticeVersion]: of the text that was on the screen. */
    suspend fun acceptNotice(noticeVersion: Int): MfpResult<Unit>

    suspend fun withdrawNotice(): MfpResult<Unit>

    suspend fun allow(connectionId: String): MfpResult<Unit>

    /** Also succeeds when the request is already over: nothing is left to refuse. Not when it was allowed meanwhile on another device. */
    suspend fun refuse(connectionId: String): MfpResult<Unit>

    /** Also succeeds when the app is already gone, from another device or by the team. */
    suspend fun disconnect(connectionId: String): MfpResult<Unit>
}
