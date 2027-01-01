package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.contracts.AggregateVersion
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.async
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runCurrent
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
    fun `(RNF-CQRS-CONS-001) ADR-0078 the next account does not wait for the writes of the one that left`() = runTest {
        val versions = ReadYourWrites()
        versions.record(listOf(AggregateVersion("food/f-1", 3)))
        versions.clear()
        assertEquals(null, versions.minVersion("food/f-1"))
        assertEquals(null, versions.latestVersion("food/f-1"))
        var asked: List<AggregateVersion>? = null
        versions.readMany({ true }) { pending -> asked = pending; MfpResult.Success(Unit) }
        assertEquals(emptyList(), asked)
        assertEquals(0L, currentTime)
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

    private fun ReadYourWrites.wrote(id: String, version: Int) = record(listOf(AggregateVersion(id, version)))

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a command sent while the read waits - the next read asks for the newest version (DIV-552)`() = runTest {
        val versions = ReadYourWrites()
        versions.wrote("f-1", 1)
        var projected = 0
        val asked = mutableListOf<Int?>()
        val answer = async {
            versions.read("f-1") { minVersion ->
                asked += minVersion
                if (projected < (minVersion ?: 0)) behind else MfpResult.Success("v$projected")
            }
        }
        advanceTimeBy(500)
        // The rename lands between the two reads: the projection has the creation, not the rename.
        versions.wrote("f-1", 2)
        projected = 1
        advanceTimeBy(1_000)
        projected = 2
        assertEquals(MfpResult.Success("v2"), answer.await())
        assertEquals(listOf<Int?>(1, 2, 2), asked)
        assertEquals(null, versions.minVersion("f-1"))
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a command that lands while a read travels makes its answer old (DIV-552)`() = runTest {
        for (first in listOf(1, null)) {
            val versions = ReadYourWrites()
            first?.let { versions.wrote("f-1", it) }
            val asked = mutableListOf<Int?>()
            val answer = versions.read("f-1") { minVersion ->
                asked += minVersion
                if (minVersion == 2) MfpResult.Success("new") else MfpResult.Success("old").also { versions.wrote("f-1", 2) }
            }
            assertEquals(MfpResult.Success("new"), answer)
            assertEquals(listOf(first, 2), asked)
            assertEquals(null, versions.minVersion("f-1"))
        }
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the answer is old too when another read already waited for the new version (DIV-552)`() = runTest {
        val versions = ReadYourWrites()
        versions.wrote("f-1", 1)
        val answers = mutableListOf<CompletableDeferred<String>>()
        suspend fun slow() = MfpResult.Success(CompletableDeferred<String>().also { answers += it }.await())
        val one = async { versions.read("f-1") { slow() } }
        val many = async { versions.readMany({ true }) { slow() } }
        runCurrent()
        versions.wrote("f-1", 2)
        assertEquals(MfpResult.Success("members"), versions.read("f-1") { MfpResult.Success("members") })
        assertEquals(null, versions.minVersion("f-1"))
        answers.toList().forEach { it.complete("old") }
        runCurrent()
        assertEquals(4, answers.size)
        answers.drop(2).forEach { it.complete("new") }
        assertEquals(MfpResult.Success("new"), one.await())
        assertEquals(MfpResult.Success("new"), many.await())
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a write that lands while the list waits or travels is asked for too (DIV-552)`() = runTest {
        val versions = ReadYourWrites()
        versions.wrote("wo-1", 1)
        val asked = mutableListOf<String>()
        val answer = async {
            versions.readMany({ true }) { pending ->
                asked += ReadYourWrites.versionsParam(pending)
                if (asked.size == 2) versions.wrote("wo-1", 3)
                if (asked.size == 1) behind else MfpResult.Success(asked.size)
            }
        }
        runCurrent()
        versions.wrote("wo-2", 1)
        assertEquals(MfpResult.Success(3), answer.await())
        assertEquals(listOf("wo-1:1", "wo-1:1,wo-2:1", "wo-2:1,wo-1:3"), asked)
        assertEquals(listOf(null, null), listOf(versions.minVersion("wo-1"), versions.minVersion("wo-2")))
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 another error is not waited on and keeps the version`() = runTest {
        val versions = ReadYourWrites()
        versions.wrote("f-1", 2)
        val refused = MfpResult.Failure(MfpError.Forbidden("not-a-family-member"))
        assertEquals(refused, versions.read<String>("f-1") { refused })
        assertEquals(2, versions.minVersion("f-1"))
        assertEquals(0L, currentTime)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 a read that only knows its aggregate from the answer waits for the version, once`() = runTest {
        val versions = ReadYourWrites()
        val asked = mutableListOf<Int?>()
        suspend fun account() = versions.readOwn<String>({ "u-1" }) { minVersion ->
            asked += minVersion
            if (minVersion != null && asked.size == 3) behind else MfpResult.Success("answer ${asked.size}")
        }
        assertEquals(MfpResult.Success("answer 1"), account())
        versions.wrote("u-1", 2)
        assertEquals(MfpResult.Success("answer 4"), account())
        assertEquals(listOf(null, null, 2, 2), asked)
        assertEquals(MfpResult.Success("answer 5"), account())
        assertEquals(5, asked.size)
        // Another person in the same run: nothing kept from the one who left.
        versions.clear()
        versions.wrote("u-1", 1)
        assertEquals(MfpResult.Success("answer 7"), account())
    }

    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the first answer is old when another read waited for the version meanwhile (DIV-2051)`() = runTest {
        val versions = ReadYourWrites()
        versions.wrote("u-1", 2)
        val travelling = CompletableDeferred<Unit>()
        var reads = 0
        val slow = async {
            versions.readOwn<String>({ "u-1" }) {
                if (++reads == 1) {
                    travelling.await()
                    MfpResult.Success("without family")
                } else {
                    MfpResult.Success("with family")
                }
            }
        }
        runCurrent()
        assertEquals(MfpResult.Success("with family"), versions.readOwn<String>({ "u-1" }) { MfpResult.Success("with family") })
        assertEquals(null, versions.minVersion("u-1"))
        travelling.complete(Unit)
        assertEquals(MfpResult.Success("with family"), slow.await())
        assertEquals(2, reads)
    }

    private val notAMember = MfpResult.Failure(MfpError.Forbidden("not-a-family-member"))

    @Test
    fun `(RNF-CQRS-CONS-001) DIV-2761 right after joining a family, a service that does not know it yet is asked again`() = runTest {
        val versions = ReadYourWrites { currentTime }
        versions.record(listOf(AggregateVersion("f-1", 3), AggregateVersion("u-1", 2)))
        var asked = 0
        val read = versions.readMany({ it.startsWith("goal/") }) { if (++asked < 3) notAMember else MfpResult.Success("goals") }
        assertEquals(MfpResult.Success("goals"), read)
        assertEquals(3_000L, currentTime)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) DIV-2761 the refusal stands when the service keeps saying it, after the waits`() = runTest {
        val versions = ReadYourWrites { currentTime }
        versions.record(listOf(AggregateVersion("f-1", 3)))
        assertEquals(notAMember, versions.readMany({ true }) { notAMember })
        assertEquals(15_000L, currentTime)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) DIV-2761 the refusal stands at once without a family just joined, a minute later and for another account`() = runTest {
        val versions = ReadYourWrites { currentTime }
        versions.record(listOf(AggregateVersion("goal/g-1", 1)))
        assertEquals(notAMember, versions.readMany({ it.startsWith("plan/") }) { notAMember })
        assertEquals(0L, currentTime)
        versions.record(listOf(AggregateVersion("f-1", 3)))
        versions.clear()
        assertEquals(notAMember, versions.readMany({ it.startsWith("plan/") }) { notAMember })
        assertEquals(0L, currentTime)
        versions.record(listOf(AggregateVersion("f-1", 4)))
        advanceTimeBy(ReadYourWrites.JOINING_MS)
        assertEquals(notAMember, versions.readMany({ it.startsWith("plan/") }) { notAMember })
        assertEquals(ReadYourWrites.JOINING_MS, currentTime)
    }

    @Test
    fun `(RNF-CQRS-CONS-001) DIV-2761 another refusal is never waited for`() = runTest {
        val versions = ReadYourWrites { currentTime }
        versions.record(listOf(AggregateVersion("f-1", 3)))
        val refused = MfpResult.Failure(MfpError.Forbidden("dependent-own-data-only"))
        assertEquals(refused, versions.readMany({ true }) { refused })
        assertEquals(0L, currentTime)
    }
}
