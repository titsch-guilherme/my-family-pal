package com.myfamilypal.feature.workouts.adapters.outbound.session

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.SaveReceipt
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import java.time.Instant
import java.time.ZoneOffset
import java.time.temporal.ChronoUnit

/**
 * Finished sessions to the health service (FinishWorkoutSession, B1 of the PR 68 review). The session id is the
 * idempotency key (RN-SAU-EXECUCAO-010): without network the body waits in the device cache as "Não sincronizada" and
 * [flush] sends it once. The service also moves the plan on and keeps the records.
 */
class HttpSessionArchive(private val store: HttpHealthStore, private val cache: LocalCache) : SessionArchive {
    private val mutex = Mutex()

    override suspend fun save(session: CompletedSession): MfpResult<SaveReceipt> {
        val body = when (val r = body(session)) {
            is MfpResult.Failure -> return if (r.error is MfpError.Network) keep(session.id, null).let { MfpResult.Success(SaveReceipt(synced = false)) } else r
            is MfpResult.Success -> r.value
        }
        return when (val sent = store.send(NAME, body, key = session.id)) {
            is MfpResult.Success -> MfpResult.Success(SaveReceipt(synced = true))
            is MfpResult.Failure -> if (sent.error is MfpError.Network) {
                keep(session.id, body)
                MfpResult.Success(SaveReceipt(synced = false))
            } else sent
        }
    }

    override suspend fun flush(): Int = mutex.withLock {
        val waiting = pending()
        var sent = 0
        val left = waiting.toMutableMap()
        for ((id, body) in waiting) {
            if (body == null) continue
            when (val r = store.send(NAME, body, key = id)) {
                is MfpResult.Success -> { left.remove(id); sent++ }
                is MfpResult.Failure -> if (r.error is MfpError.Network) break else left.remove(id)
            }
        }
        persist(left)
        sent
    }

    private suspend fun keep(id: String, body: JsonObject?) = mutex.withLock {
        val map = pending().toMutableMap()
        if (body != null) map[id] = body
        persist(map)
    }

    private suspend fun pending(): Map<String, JsonObject?> {
        val text = cache.get(KEY) ?: return emptyMap()
        val obj = runCatching { Json.parseToJsonElement(text) as JsonObject }.getOrNull() ?: return emptyMap()
        return obj.mapValues { it.value as? JsonObject }
    }

    private suspend fun persist(map: Map<String, JsonObject?>) =
        cache.put(KEY, JsonObject(map.filterValues { it != null }.mapValues { it.value!! }).toString())

    private suspend fun body(s: CompletedSession): MfpResult<JsonObject> = when (val f = store.familyId()) {
        is MfpResult.Failure -> f
        is MfpResult.Success -> MfpResult.Success(body(f.value, s))
    }

    companion object {
        const val NAME = "FinishWorkoutSession"
        const val KEY = "health.pending-sessions"

        private fun instant(i: Instant): String = i.truncatedTo(ChronoUnit.SECONDS).toString()

        /** The FinishWorkoutSession body of a finished session (only the sets that were done, in order). */
        fun body(familyId: String, s: CompletedSession): JsonObject {
            val finished = s.finishedAt ?: s.date.atTime(12, 0).toInstant(ZoneOffset.UTC)
            val started = s.startedAt?.takeIf { !it.isAfter(finished) } ?: finished.minus(s.durationMinutes.toLong(), ChronoUnit.MINUTES)
            val groups = HttpHealthStore.supersetNumbers(s.exercises.map { it.item.supersetGroup })
            return buildJsonObject {
                put("familyId", familyId)
                put("memberId", s.memberId)
                put("sessionId", s.id)
                put("workoutId", s.workoutId?.let(::JsonPrimitive) ?: kotlinx.serialization.json.JsonNull)
                put("startedAt", instant(started))
                put("finishedAt", instant(finished))
                put(
                    "exercises",
                    JsonArray(
                        s.exercises.take(50).mapIndexed { i, e ->
                            buildJsonObject {
                                put("exerciseId", e.item.exerciseId)
                                e.item.name.trim().takeIf { it.isNotEmpty() }?.let { put("exerciseName", it.take(80).trim()) }
                                put(
                                    "sets",
                                    JsonArray(
                                        e.sets.take(20).mapIndexed { index, set ->
                                            buildJsonObject {
                                                put("setIndex", index)
                                                set.reps?.takeIf { it > 0 }?.let { put("reps", it) }
                                                set.durationSeconds?.takeIf { it > 0 }?.let { put("durationSeconds", it) }
                                                set.loadKg?.let { put("loadKg", JsonPrimitive(HttpHealthStore.load(it))) }
                                            }
                                        },
                                    ),
                                )
                                put("restSeconds", e.item.restSeconds.coerceIn(0, 600))
                                groups[i]?.let { put("supersetGroup", it) }
                                e.note?.takeIf { it.isNotBlank() }?.let { put("note", it.take(500)) }
                                if (e.skipped) put("skipped", true)
                            }
                        },
                    ),
                )
                s.note?.takeIf { it.isNotBlank() }?.let { put("note", it.take(500)) }
                // Logged by a guardian for the dependent (RN-SAU-EXECUCAO-008).
                if (s.loggedBy != s.memberId) put("recordedBy", s.loggedBy)
            }
        }
    }
}
