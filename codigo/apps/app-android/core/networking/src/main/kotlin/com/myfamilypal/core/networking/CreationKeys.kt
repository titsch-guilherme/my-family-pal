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
 * The keys are forgotten on the first command that is answered ([answered]): from there on, the same body is a new
 * wish, such as copying the same workout again. Kept in memory only, one per signed-in account.
 */
class CreationKeys(private val ids: IdGenerator = RandomUuidGenerator) {
    private val unanswered = mutableMapOf<Pair<String, JsonObject>, String>()

    /** Runs [send] with the key of this creation: the one of the attempt without an answer, or [newKey]. */
    suspend fun <T> creating(command: String, body: JsonObject, newKey: String = ids.newId(), send: suspend (key: String) -> MfpResult<T>): MfpResult<T> {
        val creation = command to body
        val key = synchronized(unanswered) { unanswered.getOrPut(creation) { newKey } }
        return send(key).also {
            // Kept before sending, for who leaves the screen meanwhile; and again here, if another command was answered since.
            if (it is MfpResult.Failure) synchronized(unanswered) { unanswered[creation] = key }
        }
    }

    /** A command was answered. */
    fun answered() = synchronized(unanswered) { unanswered.clear() }
}
