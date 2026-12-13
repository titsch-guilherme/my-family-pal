package com.myfamilypal.core.auth.fake

import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SignInOutcome
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

/** Sessão de desenvolvimento guardada entre aberturas (RF-IDF-AUTH-006). */
class InMemorySessionProviderTest {
    private class MemoryStore(var value: Session? = null) : SessionStore {
        override fun load() = value
        override fun save(session: Session?) { value = session }
    }

    @Test
    fun `(RF-IDF-AUTH-006) C01 a sessão fica guardada entre aberturas`() = runTest {
        val store = MemoryStore()
        assertNull(InMemorySessionProvider(store).session.value)
        assertEquals(SignInOutcome.Success, InMemorySessionProvider(store).signIn())
        // Nova abertura: outro provedor lê a sessão guardada.
        val reopened = InMemorySessionProvider(store)
        assertEquals(InMemorySessionProvider.DEV_USER, assertNotNull(reopened.session.value).userId)
        assertNotNull(reopened.accessToken())
    }

    @Test
    fun `(RF-IDF-AUTH-006) C02 sessão encerrada não volta na próxima abertura e um novo login a recria`() = runTest {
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
