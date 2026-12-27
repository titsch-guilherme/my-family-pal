package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.contracts.NutritionReadScopes
import com.myfamilypal.core.contracts.VersionedReply

/**
 * The nutrition service with its own writes read back (ADR-0078, DEC-900): each command keeps the versions it wrote, and
 * each query sends the ones of the kinds of document it reads, so a food just added is in the list that follows.
 */
class NutritionApi(val api: ApiClient, val versions: ReadYourWrites) {
    suspend inline fun <reified T> query(path: String, params: Map<String, String>): MfpResult<T> {
        val kinds = NutritionReadScopes.kindsOfPath(path)
        return versions.readMany({ id -> kinds.any { id.startsWith("$it/") } }) { pending ->
            api.query<T>(path, if (pending.isEmpty()) params else params + ("versions" to ReadYourWrites.versionsParam(pending)))
        }
    }

    suspend inline fun <reified B : Any, reified T : VersionedReply> command(path: String, body: B): MfpResult<T> =
        api.command<B, T>(path, body).also { if (it is MfpResult.Success) versions.record(it.value.versions) }
}
