package com.myfamilypal.feature.workouts.adapters.outbound.session

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.SaveReceipt
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import java.time.ZoneOffset

/**
 * The health service in memory (the `dev.fakeAdapters` flag and the tests): a saved session goes into the member's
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

    override suspend fun flush(): Int {
        if (!online) return 0
        val out = pending.values.toList()
        pending.clear()
        out.forEach(::send)
        return out.size
    }

    private fun send(session: CompletedSession) {
        if (saved.containsKey(session.id)) return
        saved[session.id] = session
        session.exercises.forEach { e ->
            val list = store.history.getOrPut(session.memberId to e.item.exerciseId) { mutableListOf() }
            list += ExerciseSession(session.id, session.date, session.workoutName, e.sets.map { it.logged() }, e.note)
            store.lastUsed.getOrPut(session.memberId) { mutableMapOf() }[e.item.exerciseId] = session.date.atTime(12, 0).toInstant(ZoneOffset.UTC)
        }
    }
}
