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

    private class MemoryStorage : PendingPreferencesStorage {
        val data = mutableMapOf<String, String>()
        override fun read(member: String) = data[member]
        override fun write(member: String, value: String?) { if (value == null) data.remove(member) else data[member] = value }
    }

    private class Backend(var online: Boolean = true, val hang: Boolean = false) : PreferencesBackend {
        val saved = mutableListOf<PreferencesUpdate>()
        override suspend fun load() = MemberPreferences()
        override suspend fun save(update: PreferencesUpdate) {
            if (hang) CompletableDeferred<Unit>().await()
            if (!online) error("offline")
            saved += update
        }
    }

    @Test fun `RF-APP-NAV-010 C01 a ordem salva sobrevive a fechar o app antes do serviço responder`() = runTest {
        val storage = MemoryStorage()
        val before = MemberPreferencesStore(storage) { at }
        before.configure(Backend(online = false), member = "u-1")
        before.update(navigationOrder = MemberPreferencesStore.Change.Set(listOf("family", "health")))
        assertEquals(true, storage.data.containsKey("u-1"))
        // The app opens again: a new store for the same member shows the order at once and sends it.
        val after = MemberPreferencesStore(storage) { at }
        val backend = Backend()
        after.configure(backend, member = "u-1")
        assertEquals(listOf("family", "health"), after.state.value.preferences.navigationOrder?.value)
        assertEquals(listOf("family", "health"), backend.saved.last().navigationOrder?.value)
        assertEquals(false, storage.data.containsKey("u-1"))
        assertEquals(false, after.state.value.pending)
    }

    @Test fun `RF-APP-NAV-010 C01 outro membro não herda e sair da conta apaga o que não foi enviado`() = runTest {
        val storage = MemoryStorage()
        val store = MemberPreferencesStore(storage) { at }
        store.configure(Backend(online = false), member = "u-1")
        store.update(navigationOrder = MemberPreferencesStore.Change.Set(listOf("health")))
        val other = MemberPreferencesStore(storage) { at }
        other.configure(Backend(), member = "u-2")
        assertNull(other.state.value.preferences.navigationOrder)
        store.configure(null)
        assertEquals(false, storage.data.containsKey("u-1"))
    }
}
