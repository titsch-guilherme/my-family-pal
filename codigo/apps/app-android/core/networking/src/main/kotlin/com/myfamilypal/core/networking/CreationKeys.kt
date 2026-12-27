package com.myfamilypal.core.networking

import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.RandomUuidGenerator
import kotlinx.serialization.json.JsonObject

/**
 * The `Idempotency-Key` of the commands that create something. When the answer is lost, the service may have done the
 * command: the member trying again sends the same body, so it goes with the same key and the service answers with what
 * it made, instead of making another one (DIV-2099). Another body is another action and gets its own key (the service
 * refuses a known key with another body).
 *
 * The key is forgotten when the creation is answered: from there on, the same body is a new wish, such as copying the
 * same workout again. It is also forgotten when a command that may undo what was made is answered ([answered]). The
 * other commands leave it: one save may send several, such as the profile before the body assessment. Kept in memory
 * only, one per signed-in account.
 */
class CreationKeys(private val ids: IdGenerator = RandomUuidGenerator) {
    private val unanswered = mutableMapOf<Pair<String, JsonObject>, String>()

    /** Runs [send] with the key of this creation: the one of the attempt without an answer, or [newKey]. */
    suspend fun <T> creating(command: String, body: JsonObject, newKey: String = ids.newId(), send: suspend (key: String) -> MfpResult<T>): MfpResult<T> {
        val creation = command to body
        val key = synchronized(unanswered) { unanswered.getOrPut(creation) { newKey } }
        return send(key).also {
            // Kept before sending, for who leaves the screen meanwhile; and again here, if it was forgotten since.
            synchronized(unanswered) { if (it is MfpResult.Failure) unanswered[creation] = key else unanswered.remove(creation) }
        }
    }

    /** [command] was answered: after a deletion, an edit, or another plan in use, making the same thing again is a new wish. */
    fun answered(command: String) {
        if (UNDOES.any(command::startsWith)) synchronized(unanswered) { unanswered.clear() }
    }

    private companion object {
        /**
         * Takes away what was made, changes it into something else, or puts another plan in its place. With the old key the
         * service would answer with the item already changed, and nothing new would be made.
         */
        val UNDOES = listOf("Delete", "Remove", "Archive", "Choose", "Set", "Copy", "UpdateWorkout", "UpdateCustomExercise", "UpdateGoal", "UpdateProgressEntry")
    }
}
