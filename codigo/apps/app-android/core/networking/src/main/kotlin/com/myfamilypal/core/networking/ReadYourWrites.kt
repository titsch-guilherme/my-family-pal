package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.contracts.AggregateVersion
import kotlinx.coroutines.delay
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Read your own write by aggregate version (ADR-0078, DEC-801). A command of a service that adopted it answers with
 * `versions`: each aggregate it changed and the version it reached. The next read of that aggregate sends the version as
 * `minVersion`; while the projection is behind, the service answers 409 `projection-behind` and the read is asked again
 * after 1, 2, 4 and 8 s. After the last wait it is asked without `minVersion` and shows what comes: a delay never becomes
 * an error on screen. The version is forgotten on the first read that answers. One per app, kept in memory only.
 */
@Singleton
class ReadYourWrites @Inject constructor() {
    /** In the order written: a newer version is put back at the end, so [readMany] takes the newest writes. */
    private val written = linkedMapOf<String, Int>()

    /** Keeps the highest version of each aggregate; true when the reply had any. */
    fun record(versions: List<AggregateVersion>): Boolean = synchronized(written) {
        for ((aggregateId, version) in versions) {
            if (version > (written[aggregateId] ?: 0)) {
                written.remove(aggregateId)
                written[aggregateId] = version
            }
        }
        versions.isNotEmpty()
    }

    /** The version a read of the aggregate waits for, if a command of this run wrote it and no read has caught up. */
    fun minVersion(aggregateId: String?): Int? = aggregateId?.let { synchronized(written) { written[it] } }

    /** Reads the aggregate with its `minVersion` (null: no wait) until the projection has it. */
    suspend fun <T> read(aggregateId: String?, read: suspend (minVersion: Int?) -> MfpResult<T>): MfpResult<T> {
        val version = minVersion(aggregateId) ?: return read(null)
        for (wait in listOf(0L) + DELAYS_MS) {
            if (wait > 0) delay(wait)
            val answer = read(version)
            if (!answer.isProjectionBehind()) {
                if (answer is MfpResult.Success) forget(aggregateId!!, version)
                return answer
            }
        }
        // Never hold the screen: after the last wait, whatever the projection has (ADR-0078 §5).
        forget(aggregateId!!, version)
        return read(null)
    }

    /**
     * The same for a read of many aggregates (a list), for services whose aggregate is the document (health, DEC-900):
     * the versions this run wrote of the aggregates [select] takes (at most [MAX_VERSIONS_PER_READ], the newest writes)
     * go in the read, and are forgotten on the first read that answers or when the waits run out. With none, one plain
     * read (an empty list).
     */
    suspend fun <T> readMany(select: (aggregateId: String) -> Boolean, read: suspend (versions: List<AggregateVersion>) -> MfpResult<T>): MfpResult<T> {
        val pending = synchronized(written) { written.filterKeys(select).map { (id, v) -> AggregateVersion(id, v) } }.takeLast(MAX_VERSIONS_PER_READ)
        if (pending.isEmpty()) return read(emptyList())
        for (wait in listOf(0L) + DELAYS_MS) {
            if (wait > 0) delay(wait)
            val answer = read(pending)
            if (!answer.isProjectionBehind()) {
                if (answer is MfpResult.Success) pending.forEach { forget(it.aggregateId, it.version) }
                return answer
            }
        }
        pending.forEach { forget(it.aggregateId, it.version) }
        return read(emptyList())
    }

    private fun forget(aggregateId: String, version: Int) = synchronized(written) {
        // A command that wrote a newer version meanwhile keeps its own wait.
        if (written[aggregateId] == version) written.remove(aggregateId)
    }

    companion object {
        /** Waits before each new read while the projection is behind the version (ADR-0078 §4). */
        val DELAYS_MS = listOf(1_000L, 2_000L, 4_000L, 8_000L)

        const val PROJECTION_BEHIND = "projection-behind"

        /** Most pairs one read carries (the health contracts cap `versions` at 50). */
        const val MAX_VERSIONS_PER_READ = 50

        /** `versions` of a query: `<aggregateId>:<version>` pairs separated by commas (DEC-900). */
        fun versionsParam(versions: List<AggregateVersion>): String = versions.joinToString(",") { "${it.aggregateId}:${it.version}" }

        fun MfpResult<*>.isProjectionBehind(): Boolean = this is MfpResult.Failure && (error as? MfpError.Conflict)?.code == PROJECTION_BEHIND
    }
}
