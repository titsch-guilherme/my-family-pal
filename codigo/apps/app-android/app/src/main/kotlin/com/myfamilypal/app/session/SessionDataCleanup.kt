package com.myfamilypal.app.session

import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive

/**
 * What the device keeps belongs to the account that is signed in (RN-APP-DADOS-001, cr01 CMP-001). When the session
 * ends (sign-out, deleted account, refused refresh) or another account signs in, the local cache is deleted: the
 * family snapshot, the sessions in progress and every other read. Only the finished workouts still waiting to be sent
 * stay; each one is tagged with its user and is sent only when that user signs in again (DEC-445).
 *
 * A blocked account keeps nothing, not even those workouts (RN-IDF-AUTH-015).
 *
 * The owner of the cache is written in the cache itself, so a change of account is caught even across a restart.
 *
 * [forgetInMemory] drops what the screens keep in memory for the same account: the goals and members just created
 * that the read model did not list yet (RN-APP-DADOS-008, DEC-531). Without it, whoever signs in next on the same
 * device would see, for up to 60 s, an item of the previous family (review of PR 230).
 */
class SessionDataCleanup(private val cache: LocalCache, private val forgetInMemory: () -> Unit = {}) {
    suspend fun onSession(userId: String?, blocked: Boolean = false) {
        val owner = cache.get(OWNER_KEY)
        if (userId == null) {
            forgetInMemory()
            cache.clearExcept(if (blocked) emptySet() else KEPT)
            return
        }
        if (owner != userId) {
            forgetInMemory()
            // A different account, or the first run of a build that did not track the owner: nothing read before is
            // known to be this account's.
            if (owner != null || cache.get(ANY_READ_KEY) != null) cache.clearExcept(KEPT)
            cache.put(OWNER_KEY, userId)
        }
    }

    companion object {
        const val OWNER_KEY = "app.cache-owner"

        /** Kept across accounts: the queue of finished workouts, tagged per user. */
        val KEPT = setOf(HttpSessionArchive.KEY)

        /** The family snapshot: written by every signed-in account that opened Família. */
        private const val ANY_READ_KEY = "family.snapshot.v1"
    }
}
