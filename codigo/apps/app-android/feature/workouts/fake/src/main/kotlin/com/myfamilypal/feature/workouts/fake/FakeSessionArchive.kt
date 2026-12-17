package com.myfamilypal.feature.workouts.fake

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.SaveReceipt
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.Workout
import java.time.Instant
import java.time.ZoneOffset

/**
 * The health service in memory (the `mock` variant, ADR-0051, and the tests): a saved session goes into the member's
 * history of each exercise (so the next session shows "Nota da última vez" and the records); offline it waits in
 * [pending] as "Não sincronizada" and is sent once by [flush] (the session id is the idempotency key).
 */
class FakeSessionArchive(private val store: FakeHealthStore) : SessionArchive {
    var online = true
    val saved = linkedMapOf<String, CompletedSession>()
    val pending = linkedMapOf<String, CompletedSession>()

    override suspend fun save(session: CompletedSession): MfpResult<SaveReceipt> {
        if (!online) {
            pending[session.id] = session
            return MfpResult.Success(SaveReceipt(synced = false))
        }
        send(session)
        return MfpResult.Success(SaveReceipt(synced = true))
    }

    override suspend fun flush(superseded: suspend (String, Instant) -> Boolean): Set<String> {
        if (!online) return emptySet()
        val out = pending.values.filterNot { s -> s.finishedAt?.let { superseded(s.id, it) } ?: false }
        pending.clear()
        out.forEach(::send)
        return out.map { it.id }.toSet()
    }

    override suspend fun drop(sessionId: String) { pending.remove(sessionId) }

    private fun send(session: CompletedSession) {
        if (saved.containsKey(session.id)) return
        saved[session.id] = session
        applyToWorkouts(session)
        session.exercises.filter { e -> e.sets.any { it.done } }.forEach { e ->
            val list = store.history.getOrPut(session.memberId to e.item.exerciseId) { mutableListOf() }
            list += ExerciseSession(session.id, session.date, session.workoutName, e.sets.filter { it.done }.map { it.logged() }, e.note)
            store.lastUsed.getOrPut(session.memberId) { mutableMapOf() }[e.item.exerciseId] = session.date.atTime(12, 0).toInstant(ZoneOffset.UTC)
        }
    }

    /**
     * What FinishWorkoutSession does to the workouts (RN-SAU-EXECUCAO-006, RN-SAU-TREINO-010): "feito hoje", the plan on
     * the next day, the options of the summary and "Salvar como treino novo".
     */
    private fun applyToWorkouts(session: CompletedSession) {
        val options = session.options
        val workout = session.workoutId?.let { store.workouts[it] }
        if (workout != null) {
            store.workouts[workout.id] = workout.copy(exercises = SessionRules.updatedExercises(session.exercises, workout.exercises, options), lastSessionOn = session.date)
            val plan = store.plans[session.memberId]
            val position = plan?.cycle?.indexOf(workout.id)?.takeIf { it >= 0 }
            if (plan != null && position != null) store.plans[session.memberId] = plan.copy(lastDonePosition = position)
        } else if (session.workoutId == null) {
            val name = options.saveAsNewWorkout?.trim()?.takeIf { it.isNotEmpty() } ?: return
            val id = "w-${session.id}"
            store.workouts[id] = Workout(id, session.memberId, name, session.exercises.filter { e -> e.sets.any { it.done } }.map { it.item }, lastSessionOn = session.date)
        }
    }
}
