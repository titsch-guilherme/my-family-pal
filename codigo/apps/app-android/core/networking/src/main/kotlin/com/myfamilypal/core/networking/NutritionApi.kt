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
        return versions.readMany({ id -> kinds.any { id.startsWith("$OWN$it/") } }) { pending ->
            val written = pending.map { it.copy(aggregateId = it.aggregateId.removePrefix(OWN)) }
            api.query<T>(path, if (written.isEmpty()) params else params + ("versions" to ReadYourWrites.versionsParam(written)))
        }
    }

    suspend inline fun <reified B : Any, reified T : VersionedReply> command(path: String, body: B): MfpResult<T> =
        api.command<B, T>(path, body).also { if (it is MfpResult.Success) versions.record(it.value.versions.map { v -> v.copy(aggregateId = OWN + v.aggregateId) }) }

    companion object {
        /**
         * Set before the ids of this service in [ReadYourWrites], and never sent. An `entry` is a meal of the diary here
         * and a measure in the health service: without it, a health read would wait for a version that never comes (DIV-2112).
         */
        const val OWN = "nutrition:"
    }
}
