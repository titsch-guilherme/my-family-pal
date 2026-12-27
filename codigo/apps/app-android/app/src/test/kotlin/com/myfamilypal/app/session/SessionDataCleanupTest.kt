package com.myfamilypal.app.session

import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/**
 * RF-APP-DADOS-001 / RN-APP-DADOS-001 (cr01 CMP-001): what the device keeps belongs to the signed-in account. On a
 * shared phone, whoever signs in next never opens Família with the snapshot of the one who left.
 */
class SessionDataCleanupTest {
    private val cache = object : LocalCache {
        val map = mutableMapOf<String, String>()
        override suspend fun get(key: String) = map[key]
        override suspend fun put(key: String, json: String) { map[key] = json }
        override suspend fun clear() = map.clear()
        override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
    }
    private var forgotten = 0
    private val cleanup = SessionDataCleanup(cache) { forgotten++ }

    private suspend fun readsOf(user: String) {
        cleanup.onSession(user)
        cache.put("family.snapshot.v1", """{"userId":"$user"}""")
        cache.put("health.session-drafts", "[]")
    }

    @Test
    fun `(RF-APP-DADOS-001) signing out deletes the reads and keeps the workouts waiting to be sent`() = runTest {
        readsOf("u-a")
        cache.put(HttpSessionArchive.KEY, """{"s-1":{"userId":"u-a","body":{}}}""")
        cleanup.onSession(null)
        assertNull(cache.get("family.snapshot.v1"))
        assertNull(cache.get("health.session-drafts"))
        assertEquals("""{"s-1":{"userId":"u-a","body":{}}}""", cache.get(HttpSessionArchive.KEY), "DEC-445")
    }

    @Test
    fun `(RF-APP-DADOS-001) another account never sees the family of the previous one`() = runTest {
        readsOf("u-a")
        // The session ended without passing through sign-out here (process killed, refused refresh).
        cleanup.onSession("u-b")
        assertNull(cache.get("family.snapshot.v1"))
        assertEquals("u-b", cache.get(SessionDataCleanup.OWNER_KEY))
    }

    @Test
    fun `the same account opening the app again keeps what it read`() = runTest {
        readsOf("u-a")
        cleanup.onSession("u-a")
        assertEquals("""{"userId":"u-a"}""", cache.get("family.snapshot.v1"))
    }

    @Test
    fun `a cache left by a build that did not record the owner is not trusted`() = runTest {
        cache.put("family.snapshot.v1", """{"userId":"u-a"}""")
        cleanup.onSession("u-b")
        assertNull(cache.get("family.snapshot.v1"))
    }

    @Test
    fun `(RF-APP-DADOS-006) signing out forgets the items created and not yet read`() = runTest {
        readsOf("u-a")
        forgotten = 0
        cleanup.onSession(null)
        assertEquals(1, forgotten, "the goals and members saved in memory go with the account")
    }

    @Test
    fun `(RF-APP-DADOS-006) another account never sees the items the previous one just created`() = runTest {
        readsOf("u-a")
        forgotten = 0
        cleanup.onSession("u-b")
        assertEquals(1, forgotten)
        cleanup.onSession("u-b")
        assertEquals(1, forgotten, "the same account keeps them")
    }

    @Test
    fun `(RF-IDF-AUTH-012) C01 a blocked account leaves nothing on the device, not even the workouts waiting to be sent`() = runTest {
        readsOf("u-a")
        cache.put(HttpSessionArchive.KEY, """{"s-1":{"userId":"u-a","body":{}}}""")
        cleanup.onSession(null, blocked = true)
        assertEquals(emptyMap(), cache.map)
        assertEquals(2, forgotten)
    }
}
