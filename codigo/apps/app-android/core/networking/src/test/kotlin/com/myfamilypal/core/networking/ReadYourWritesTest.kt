package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.contracts.AggregateVersion
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest

/** ADR-0078 (DEC-900): reads of many documents carry the versions this run wrote of the kinds they read. */
class ReadYourWritesTest {
    private val behind = MfpResult.Failure(MfpError.Conflict(ReadYourWrites.PROJECTION_BEHIND))

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a list read carries the selected versions, again while behind, then forgets them`() = runTest {
        val versions = ReadYourWrites()
        versions.record(listOf(AggregateVersion("session/s-1", 4), AggregateVersion("goal/g-1", 1), AggregateVersion("plan/p-1", 2)))
        val sent = mutableListOf<String>()
        var answers = 0
        val read = versions.readMany({ it.startsWith("session/") || it.startsWith("plan/") }) { pending ->
            sent += ReadYourWrites.versionsParam(pending)
            if (answers++ == 0) behind else MfpResult.Success("ok")
        }
        assertEquals(MfpResult.Success("ok"), read)
        assertEquals(listOf("session/s-1:4,plan/p-1:2", "session/s-1:4,plan/p-1:2"), sent)
        assertEquals(1_000L, currentTime)
        // Read once, they are forgotten; the goal, not read, still waits.
        versions.readMany({ it.startsWith("session/") }) { pending -> sent += ReadYourWrites.versionsParam(pending); MfpResult.Success("ok") }
        assertEquals("", sent.last())
        assertEquals(1, versions.minVersion("goal/g-1"))
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 after the last wait the list is read without versions`() = runTest {
        val versions = ReadYourWrites()
        versions.record(listOf(AggregateVersion("workout/w-1", 3)))
        val sent = mutableListOf<String>()
        val read = versions.readMany({ true }) { pending -> sent += ReadYourWrites.versionsParam(pending); if (pending.isEmpty()) MfpResult.Success(0) else behind }
        assertEquals(MfpResult.Success(0), read)
        assertEquals(List(5) { "workout/w-1:3" } + "", sent)
        assertEquals(15_000L, currentTime)
        assertEquals(null, versions.minVersion("workout/w-1"))
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 at most 50 pairs, the newest writes, and a newer version moves to the end`() = runTest {
        val versions = ReadYourWrites()
        (1..60).forEach { versions.record(listOf(AggregateVersion("session/s-$it", 1))) }
        versions.record(listOf(AggregateVersion("session/s-1", 2)))
        var taken = emptyList<AggregateVersion>()
        versions.readMany({ true }) { pending -> taken = pending; MfpResult.Success(Unit) }
        assertEquals(50, taken.size)
        assertEquals(AggregateVersion("session/s-1", 2), taken.last())
        assertEquals("session/s-12", taken.first().aggregateId)
    }
}
