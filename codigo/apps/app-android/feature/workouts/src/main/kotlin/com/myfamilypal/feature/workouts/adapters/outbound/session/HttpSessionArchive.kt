package com.myfamilypal.feature.workouts.adapters.outbound.session

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.SaveReceipt
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.domain.session.SessionOrigin
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.put
import java.time.Instant
import java.time.ZoneOffset
import java.time.temporal.ChronoUnit

/**
 * Finished sessions to the health service (FinishWorkoutSession, B1 of the PR 68 review). The session id is the
 * idempotency key (RN-SAU-EXECUCAO-010). The body enters the queue in the device cache before it is sent, so an app closed
 * before the answer sends it again; when it cannot go now it waits there as "Não sincronizada" and [flush] sends it once, when the app comes back to the front or the network returns (cr01 SAU-003). The body is
 * built on the device, so it is kept even when the family could not be read (cr01 SAU-004); it is sent by the
 * same user only (DEC-445), and leaves the queue on success or on a refusal that a retry cannot change.
 */
class HttpSessionArchive(
    private val store: HttpHealthStore,
    private val cache: LocalCache,
    /** The signed-in user; the queue is kept per user, so another account on the device never sends it. */
    private val currentUser: () -> String?,
) : SessionArchive {
    /** The queue itself; never held while something is being sent, so a save does not wait for a slow [flush]. */
    private val queue = Mutex()
    private val flushing = Mutex()

    override suspend fun save(session: CompletedSession): MfpResult<SaveReceipt> {
        val body = body(session)
        val user = currentUser()
        if (user != null) queue.withLock { persist(pending() + (session.id to Pending(user, body))) }
        val sent = when (val f = store.familyId()) {
            is MfpResult.Failure -> f
            is MfpResult.Success -> store.send(NAME, withFamily(f.value, body), key = session.id)
        }
        if (sent is MfpResult.Failure && retryable(sent.error)) {
            return if (user == null) MfpResult.Failure(MfpError.Unauthorized) else MfpResult.Success(SaveReceipt(synced = false))
        }
        leave(session.id, body)
        return when (sent) {
            is MfpResult.Failure -> sent
            is MfpResult.Success -> MfpResult.Success(SaveReceipt(synced = true, workoutUpdated = (sent.value.result?.get("workoutUpdated") as? JsonPrimitive)?.booleanOrNull))
        }
    }

    override suspend fun flush(superseded: suspend (String, Instant) -> Boolean): Set<String> = flushing.withLock {
        val sent = mutableSetOf<String>()
        val user = currentUser() ?: return@withLock sent
        val mine = queue.withLock { pending() }.filterValues { it.userId == user || it.userId == LEGACY }
        if (mine.isEmpty()) return@withLock sent
        val familyId = (store.familyId() as? MfpResult.Success)?.value ?: return@withLock sent
        for ((id, entry) in mine) {
            if (finishedAt(entry.body)?.let { superseded(id, it) } == true) { leave(id, entry.body); continue }
            when (val r = store.send(NAME, withFamily(familyId, entry.body), key = id)) {
                is MfpResult.Success -> { leave(id, entry.body); sent += id }
                // Kept for the next try; without network the others would fail the same way.
                is MfpResult.Failure -> if (r.error is MfpError.Network) break else if (!retryable(r.error)) leave(id, entry.body)
            }
        }
        sent
    }

    override suspend fun drop(sessionId: String) = queue.withLock {
        val all = pending()
        if (sessionId in all) persist(all - sessionId)
    }

    /** Takes this copy out of the queue; a newer one of the same session, saved meanwhile, stays. */
    private suspend fun leave(id: String, body: JsonObject) = queue.withLock {
        val all = pending()
        if (all[id]?.body == body) persist(all - id)
    }

    private fun finishedAt(body: JsonObject): Instant? =
        (body["finishedAt"] as? JsonPrimitive)?.contentOrNull?.let { runCatching { Instant.parse(it) }.getOrNull() }

    private suspend fun pending(): Map<String, Pending> {
        val text = cache.get(KEY) ?: return emptyMap()
        val obj = runCatching { Json.parseToJsonElement(text) as JsonObject }.getOrNull() ?: return emptyMap()
        return obj.mapNotNull { (id, value) ->
            val entry = value as? JsonObject ?: return@mapNotNull null
            val body = entry["body"] as? JsonObject
                // Kept by an older build: the body itself, of whoever is signed in (the cache was never cleared then).
                ?: return@mapNotNull id to Pending(LEGACY, JsonObject(entry - "familyId"))
            val user = (entry["userId"] as? JsonPrimitive)?.contentOrNull ?: return@mapNotNull null
            id to Pending(user, body)
        }.toMap()
    }

    private suspend fun persist(map: Map<String, Pending>) =
        cache.put(KEY, JsonObject(map.mapValues { (_, p) -> buildJsonObject { put("userId", p.userId); put("body", p.body) } }).toString())

    private class Pending(val userId: String, val body: JsonObject)

    companion object {
        const val NAME = "FinishWorkoutSession"
        /** Kept when the session ends (DEC-445): see `SessionDataCleanup` in the app. */
        const val KEY = "health.pending-sessions"

        private const val LEGACY = ""

        /**
         * Failures a later try may fix: no network, the session expired, the service failed, a concurrent write.
         * A refusal of the body itself (validation, not found, forbidden) would come back the same.
         */
        fun retryable(e: MfpError): Boolean = when (e) {
            is MfpError.Network, MfpError.Unauthorized, is MfpError.Server, is MfpError.Unknown -> true
            is MfpError.Conflict -> e.code == "concurrent-update"
            else -> false
        }

        private fun withFamily(familyId: String, body: JsonObject) = JsonObject(mapOf("familyId" to JsonPrimitive(familyId)) + body)

        private fun instant(i: Instant): String = i.truncatedTo(ChronoUnit.SECONDS).toString()

        /** The FinishWorkoutSession body with the family (as the service receives it). */
        fun body(familyId: String, s: CompletedSession): JsonObject = withFamily(familyId, body(s))

        /**
         * The FinishWorkoutSession body of a finished session, without the family: every exercise with every set in its
         * position; the ones done carry the instant they were logged (cr01 SAU-001, SAU-010). The ones still to do go
         * without it, so "Atualizar o treino" does not take them out of the workout (DIV-165). And the options of the
         * summary (cr01 SAU-005).
         */
        fun body(s: CompletedSession): JsonObject {
            val finished = s.finishedAt ?: s.date.atTime(12, 0).toInstant(ZoneOffset.UTC)
            val started = s.startedAt?.takeIf { !it.isAfter(finished) } ?: finished.minus(s.durationMinutes.toLong(), ChronoUnit.MINUTES)
            val groups = HttpHealthStore.supersetNumbers(s.exercises.map { it.item.supersetGroup })
            return buildJsonObject {
                put("memberId", s.memberId)
                put("sessionId", s.id)
                put("workoutId", s.workoutId?.let(::JsonPrimitive) ?: kotlinx.serialization.json.JsonNull)
                // Known only when the service gave it in GetWorkout, so it also takes it back (DIV-2349).
                if (s.workoutId != null) s.workoutVersion?.let { put("workoutVersion", it) }
                put("startedAt", instant(started))
                put("finishedAt", instant(finished))
                if (s.pausedSeconds > 0) put("pausedSeconds", s.pausedSeconds)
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
                                                // Sets logged before this field existed count at the end of the session.
                                                if (set.done) put("completedAt", instant((set.completedAt ?: finished).coerceIn(started, finished)))
                                            }
                                        },
                                    ),
                                )
                                put("restSeconds", e.item.restSeconds.coerceIn(0, 600))
                                groups[i]?.let { put("supersetGroup", it) }
                                e.note?.takeIf { it.isNotBlank() }?.let { put("note", it.take(500)) }
                                if (e.skipped) put("skipped", true)
                                // Which exercise of the workout it is behind today, instead of the order telling it (DIV-166).
                                if (e.origin == SessionOrigin.Added) put("replacesExerciseId", kotlinx.serialization.json.JsonNull)
                                else e.swappedFromId?.let { put("replacesExerciseId", it) }
                                // It gave its place to a later one and stays only with its sets done (RN-SAU-EXECUCAO-006).
                                if (SessionRules.replaced(s.exercises, i)) put("replaced", true)
                            }
                        },
                    ),
                )
                s.note?.takeIf { it.isNotBlank() }?.let { put("note", it.take(500)) }
                // Logged by a guardian for the dependent (RN-SAU-EXECUCAO-008).
                if (s.loggedBy != s.memberId) put("recordedBy", s.loggedBy)
                // RN-SAU-EXECUCAO-006: applied by the service with the session, atomically and once (cr01 SAU-005).
                if (s.workoutId != null) {
                    if (s.options.updateWorkout) put("updateWorkout", true)
                    if (s.options.useTodayLoads) put("useTodayLoadsAsTargets", true)
                } else {
                    s.options.saveAsNewWorkout?.trim()?.takeIf { it.isNotEmpty() }?.let { put("saveAsNewWorkoutName", it.take(60).trim()) }
                }
            }
        }
    }
}
