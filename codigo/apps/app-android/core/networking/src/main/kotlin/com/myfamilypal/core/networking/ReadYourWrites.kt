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
 *
 * The other services learn of the family from its events, and no `minVersion` of theirs speaks of it: right after "Criar
 * família" or an accepted invite they may still answer 403 `not-a-family-member`. For [JOINING_MS] after this run wrote an
 * account or a family, that refusal is waited for in the same way (DIV-2761); at any other time it stands at once.
 */
@Singleton
class ReadYourWrites(private val nowMs: () -> Long) {
    @Inject constructor() : this({ System.nanoTime() / 1_000_000 })

    /** When this run last wrote an account or a family, whose ids have no `<kind>/` before them. */
    private var joinedAt: Long? = null

    /** In the order written: a newer version is put back at the end, so [readMany] takes the newest writes. */
    private val written = linkedMapOf<String, Int>()

    /**
     * The highest version ever written, never forgotten: when it moves while a read travels, that answer is old, even if
     * another read has already waited for the new version and forgotten it.
     */
    private val latest = mutableMapOf<String, Int>()

    /** The version of each aggregate that [readOwn] has already read: from then on one plain read is enough. */
    private val seen = mutableMapOf<String, Int>()

    /** Keeps the highest version of each aggregate; true when the reply had any. */
    fun record(versions: List<AggregateVersion>): Boolean = synchronized(written) {
        if (versions.any { '/' !in it.aggregateId }) joinedAt = nowMs()
        for ((aggregateId, version) in versions) {
            if (version > (written[aggregateId] ?: 0)) {
                written.remove(aggregateId)
                written[aggregateId] = version
                latest[aggregateId] = maxOf(version, latest[aggregateId] ?: 0)
            }
        }
        versions.isNotEmpty()
    }

    /** The writes belong to the account that leaves: whoever signs in next in the same run never waits for them (ADR-0078). */
    fun clear() = synchronized(written) {
        written.clear()
        latest.clear()
        seen.clear()
        joinedAt = null
    }

    /** The version a read of the aggregate waits for, if a command of this run wrote it and no read has caught up. */
    fun minVersion(aggregateId: String?): Int? = aggregateId?.let { synchronized(written) { written[it] } }

    /** The highest version this run ever wrote of the aggregate: a copy kept in memory is old when it moves. */
    fun latestVersion(aggregateId: String): Int? = synchronized(written) { latest[aggregateId] }

    /**
     * Reads the aggregate with its `minVersion` (null: no wait) until the projection has it. Each new read asks for the
     * newest version: a command sent while this read waits or travels makes its answer old, so it is asked again (DIV-552).
     */
    suspend fun <T> read(aggregateId: String?, read: suspend (minVersion: Int?) -> MfpResult<T>): MfpResult<T> {
        if (aggregateId == null) return read(null)
        var asked: Int? = null
        return waiting(
            attempt = {
                upToDate({ latestVersion(aggregateId) }) {
                    asked = minVersion(aggregateId)
                    read(asked)
                }
            },
            caughtUp = { asked?.let { forget(aggregateId, it) } },
            plain = { read(null) },
        )
    }

    /**
     * The same for a read that does not know its aggregate before it answers (the account in GetMyContext): the first
     * answer says which one it is, and when this run wrote a version of it that no such read has seen, it is read again
     * waiting for that version. Another read may have waited and forgotten the version while the first answer, from before
     * the write, was on its way, so what counts is the version seen before asking (DIV-1616, DIV-2051).
     */
    suspend fun <T> readOwn(aggregateId: (T) -> String, read: suspend (minVersion: Int?) -> MfpResult<T>): MfpResult<T> {
        val before = synchronized(written) { seen.toMap() }
        val first = read(null)
        val id = (first as? MfpResult.Success)?.let { aggregateId(it.value) } ?: return first
        val version = latestVersion(id)
        if (version == null || version <= (before[id] ?: 0)) return first
        return read(id, read).also { if (it is MfpResult.Success) synchronized(written) { seen[id] = maxOf(version, seen[id] ?: 0) } }
    }

    /**
     * The same for a read of many aggregates (a list), for services whose aggregate is the document (health, DEC-900):
     * the versions this run wrote of the aggregates [select] takes (at most [MAX_VERSIONS_PER_READ], the newest writes)
     * go in the read, and are forgotten on the first read that answers or when the waits run out. With none, one plain
     * read (an empty list). A write that lands meanwhile is asked for too, as in [read].
     */
    suspend fun <T> readMany(select: (aggregateId: String) -> Boolean, read: suspend (versions: List<AggregateVersion>) -> MfpResult<T>): MfpResult<T> {
        var asked = emptyList<AggregateVersion>()
        return waiting(
            attempt = {
                upToDate({ synchronized(written) { latest.filterKeys(select) } }) {
                    asked = synchronized(written) { written.filterKeys(select).map { (id, v) -> AggregateVersion(id, v) } }.takeLast(MAX_VERSIONS_PER_READ)
                    read(asked)
                }
            },
            caughtUp = { asked.forEach { forget(it.aggregateId, it.version) } },
            plain = { read(emptyList()) },
            behind = { it.isProjectionBehind() || (it.isNotAMemberYet() && joinedJustNow()) },
        )
    }

    /** Asks again while a write moves [version] during the read: that answer is from before the write. */
    private suspend fun <T> upToDate(version: () -> Any?, read: suspend () -> MfpResult<T>): MfpResult<T> {
        while (true) {
            val before = version()
            val answer = read()
            if (answer is MfpResult.Failure || version() == before) return answer
        }
    }

    private fun joinedJustNow(): Boolean = synchronized(written) { joinedAt?.let { nowMs() - it < JOINING_MS } ?: false }

    /** Asks [attempt] until it answers, waiting between the answers of a projection that is behind; then the [plain] read (ADR-0078 §5). */
    private suspend fun <T> waiting(attempt: suspend () -> MfpResult<T>, caughtUp: () -> Unit, plain: suspend () -> MfpResult<T>, behind: (MfpResult<T>) -> Boolean = { it.isProjectionBehind() }): MfpResult<T> {
        for (wait in listOf(0L) + DELAYS_MS) {
            if (wait > 0) delay(wait)
            val answer = attempt()
            if (!behind(answer)) {
                if (answer is MfpResult.Success) caughtUp()
                return answer
            }
        }
        // Never hold the screen: after the last wait, whatever the projection has.
        caughtUp()
        return plain()
    }

    private fun forget(aggregateId: String, version: Int) = synchronized(written) {
        // A command that wrote a newer version meanwhile keeps its own wait.
        if (written[aggregateId] == version) written.remove(aggregateId)
    }

    companion object {
        /** Waits before each new read while the projection is behind the version (ADR-0078 §4). */
        val DELAYS_MS = listOf(1_000L, 2_000L, 4_000L, 8_000L)

        const val PROJECTION_BEHIND = "projection-behind"

        const val NOT_A_MEMBER = "not-a-family-member"

        /** How long after joining a family the other services may not know it yet. */
        const val JOINING_MS = 60_000L

        /** Most pairs one read carries (the health contracts cap `versions` at 50). */
        const val MAX_VERSIONS_PER_READ = 50

        /** `versions` of a query: `<aggregateId>:<version>` pairs separated by commas (DEC-900). */
        fun versionsParam(versions: List<AggregateVersion>): String = versions.joinToString(",") { "${it.aggregateId}:${it.version}" }

        /** The parameters of a query with its `minVersion`, when there is one to wait for. */
        fun Map<String, String>.withMinVersion(minVersion: Int?): Map<String, String> =
            if (minVersion == null) this else this + ("minVersion" to minVersion.toString())

        fun MfpResult<*>.isProjectionBehind(): Boolean = this is MfpResult.Failure && (error as? MfpError.Conflict)?.code == PROJECTION_BEHIND

        private fun MfpResult<*>.isNotAMemberYet(): Boolean = this is MfpResult.Failure && (error as? MfpError.Forbidden)?.code == NOT_A_MEMBER
    }
}
