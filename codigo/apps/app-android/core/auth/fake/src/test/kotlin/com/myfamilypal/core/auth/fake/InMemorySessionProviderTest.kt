package com.myfamilypal.core.auth.fake

import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SignInOutcome
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

/** Development session kept between launches (RF-IDF-AUTH-006). */
class InMemorySessionProviderTest {
    private class MemoryStore(var value: Session? = null) : SessionStore {
        override fun load() = value
        override fun save(session: Session?) { value = session }
    }

    @Test
    fun `(RF-IDF-AUTH-006) C01 the session is kept between launches`() = runTest {
        val store = MemoryStore()
        assertNull(InMemorySessionProvider(store).session.value)
        assertEquals(SignInOutcome.Success, InMemorySessionProvider(store).signIn())
        // New launch: another provider reads the stored session.
        val reopened = InMemorySessionProvider(store)
        assertEquals(InMemorySessionProvider.DEV_USER, assertNotNull(reopened.session.value).userId)
        assertNotNull(reopened.accessToken())
    }

    @Test
    fun `(RF-IDF-AUTH-006) C02 an ended session does not come back on the next launch and a new login recreates it`() = runTest {
        val store = MemoryStore()
        val provider = InMemorySessionProvider(store)
        provider.signIn()
        provider.signOut()
        val reopened = InMemorySessionProvider(store)
        assertNull(reopened.session.value)
        assertNull(reopened.accessToken())
        reopened.signIn()
        assertNotNull(reopened.session.value)
    }
}
