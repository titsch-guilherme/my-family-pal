package com.myfamilypal.core.navigation

import java.time.Instant
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.yield
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// ADR-0070 on Android: the store of the member's preferences.
class MemberPreferencesStoreTest {
    private val at = Instant.parse("2026-12-08T12:00:00Z")

    /** One instance for every account, like the HTTP backend (the session picks the account). */
    private class SharedBackend : PreferencesBackend {
        var next = CompletableDeferred<MemberPreferences>()
        val saved = mutableListOf<PreferencesUpdate>()
        override suspend fun load(): MemberPreferences = next.await()
        override suspend fun save(update: PreferencesUpdate) { saved += update }
    }

    @Test fun `RF-APP-NAV-010 C08 a leitura da conta anterior não cai na sessão da nova`() = runTest {
        val store = MemberPreferencesStore { at }
        val backend = SharedBackend()
        val accountA = backend.next
        val first = launch { store.configure(backend) } // A's read in flight
        yield()
        backend.next = CompletableDeferred()
        val second = launch { store.configure(null); store.configure(backend) } // A signs out, B signs in
        yield()
        accountA.complete(MemberPreferences(homeShortcuts = Timed(listOf("nutrition/recipes"), at.toString())))
        first.join()
        assertNull(store.state.value.preferences.homeShortcuts)
        backend.next.complete(MemberPreferences())
        second.join()
        assertNull(store.state.value.preferences.homeShortcuts)
        assertEquals(true, store.state.value.loaded)
    }

    @Test fun `RF-INI-ATALHO-002 a escolha vale na hora e é enviada`() = runTest {
        val store = MemberPreferencesStore { at }
        val backend = SharedBackend().apply { next.complete(MemberPreferences()) }
        store.configure(backend)
        store.update(homeShortcuts = MemberPreferencesStore.Change.Set(listOf("health/measurements")))
        assertEquals(listOf("health/measurements"), store.state.value.preferences.homeShortcuts?.value)
        assertEquals(listOf(PreferencesUpdate(homeShortcuts = Timed(listOf("health/measurements"), at.toString()))), backend.saved)
        assertEquals(false, store.state.value.pending)
    }
}
