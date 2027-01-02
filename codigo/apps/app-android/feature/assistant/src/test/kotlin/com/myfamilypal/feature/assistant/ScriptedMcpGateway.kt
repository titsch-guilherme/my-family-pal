package com.myfamilypal.feature.assistant

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.McpGateway
import kotlinx.coroutines.CompletableDeferred

/** The account of the person under the control of the test. */
class ScriptedMcpGateway(var access: MfpResult<McpAccess> = MfpResult.Success(McpAccess.NotGranted)) : McpGateway {
    var reads = 0
    val commands = mutableListOf<List<Any>>()

    /** What the next command answers; the test may hold it. */
    var answer = CompletableDeferred<MfpResult<Unit>>(MfpResult.Success(Unit))

    /** What the account becomes when the command is taken. */
    var next: MfpResult<McpAccess>? = null

    override suspend fun access(): MfpResult<McpAccess> {
        reads++
        return access
    }

    override suspend fun acceptNotice(noticeVersion: Int) = told("accept", noticeVersion)

    override suspend fun withdrawNotice() = told("withdraw")

    override suspend fun allow(connectionId: String) = told("allow", connectionId)

    override suspend fun refuse(connectionId: String) = told("refuse", connectionId)

    override suspend fun disconnect(connectionId: String) = told("disconnect", connectionId)

    private suspend fun told(vararg command: Any): MfpResult<Unit> {
        commands += command.toList()
        return answer.await().also { next?.let { to -> access = to } }
    }
}
