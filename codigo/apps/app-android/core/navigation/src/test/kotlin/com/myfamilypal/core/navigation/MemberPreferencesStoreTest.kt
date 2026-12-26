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

    /** The service accepts every change; its read answers [remote], which may lag behind. */
    private class LaggingBackend(var remote: MemberPreferences = MemberPreferences()) : PreferencesBackend {
        override suspend fun load() = remote
        override suspend fun save(update: PreferencesUpdate) = Unit
    }

    @Test fun `RF-APP-NAV-010 C01 abrir o app logo depois de o serviço aceitar mantém a nova ordem até a leitura mostrá-la`() = runTest {
        val storage = MemoryStorage()
        val backend = LaggingBackend()
        val before = MemberPreferencesStore(storage) { at }
        before.configure(backend, member = "u-1")
        before.update(navigationOrder = MemberPreferencesStore.Change.Set(listOf("assistant", "nutrition")))
        assertEquals(false, before.state.value.pending)
        assertEquals(false, storage.data.containsKey("u-1"))
        assertEquals(true, storage.data.containsKey(MemberPreferencesStore.sentEntry("u-1")))
        // The app opens again and reads the service before its read model has the change.
        val after = MemberPreferencesStore(storage) { at }
        after.configure(backend, member = "u-1")
        assertEquals(listOf("assistant", "nutrition"), after.state.value.preferences.navigationOrder?.value)
        // Once the read shows it, the device forgets it.
        backend.remote = MemberPreferences(navigationOrder = Timed(listOf("assistant", "nutrition"), at.toString()))
        after.refresh()
        assertEquals(listOf("assistant", "nutrition"), after.state.value.preferences.navigationOrder?.value)
        assertEquals(false, storage.data.containsKey(MemberPreferencesStore.sentEntry("u-1")))
    }

    @Test fun `(RF-SAU-EXECUCAO-014) C03 o som aceito pelo serviço continua valendo ao abrir o app antes de a leitura mostrá-lo`() = runTest {
        val storage = MemoryStorage()
        val backend = LaggingBackend(MemberPreferences(restSound = Timed(RestSound.Classic, "2026-12-08T11:00:00Z")))
        val before = MemberPreferencesStore(storage) { at }
        before.configure(backend, member = "u-1")
        before.update(restSound = MemberPreferencesStore.Change.Set(RestSound.Low))
        val after = MemberPreferencesStore(storage) { at }
        after.configure(backend, member = "u-1")
        assertEquals(RestSound.Low, after.state.value.preferences.restSound?.value)
        // Chosen later on another device: that one wins.
        backend.remote = MemberPreferences(restSound = Timed(RestSound.Classic, "2026-12-08T13:00:00Z"))
        after.refresh()
        assertEquals(RestSound.Classic, after.state.value.preferences.restSound?.value)
        assertEquals(false, storage.data.containsKey(MemberPreferencesStore.sentEntry("u-1")))
    }

    @Test fun `RF-APP-NAV-010 C01 a ordem aceita guardada no aparelho perde para uma mudança mais nova de outro aparelho`() = runTest {
        val storage = MemoryStorage()
        val backend = LaggingBackend()
        val store = MemberPreferencesStore(storage) { at }
        store.configure(backend, member = "u-1")
        store.update(navigationOrder = MemberPreferencesStore.Change.Set(listOf("health")))
        backend.remote = MemberPreferences(navigationOrder = Timed(listOf("family"), "2026-12-08T13:00:00Z"))
        val after = MemberPreferencesStore(storage) { at }
        after.configure(backend, member = "u-1")
        assertEquals(listOf("family"), after.state.value.preferences.navigationOrder?.value)
        assertEquals(false, storage.data.containsKey(MemberPreferencesStore.sentEntry("u-1")))
        after.configure(null)
        assertEquals(emptyMap<String, String>(), storage.data)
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

    @Test fun `(RF-APP-DADOS-005) C01 Preferência sem conexão - the order and the dismissed notice apply at once and go when the connection returns`() = runTest {
        val backend = Backend(online = false)
        val store = MemberPreferencesStore { at }
        store.configure(backend, member = "u-1")
        store.update(navigationOrder = MemberPreferencesStore.Change.Set(listOf("assistant", "health")))
        store.update(dismissNotice = "first-steps")
        assertEquals(listOf("assistant", "health"), store.state.value.preferences.navigationOrder?.value)
        assertEquals(listOf("first-steps"), store.state.value.preferences.dismissedNotices.map { it.key })
        assertEquals(true, store.state.value.pending)
        assertEquals(emptyList<PreferencesUpdate>(), backend.saved)
        backend.online = true
        store.retry()
        val sent = backend.saved.single()
        assertEquals(listOf("assistant", "health"), sent.navigationOrder?.value)
        assertEquals(listOf("first-steps"), sent.notices.map { it.key })
        assertEquals(false, store.state.value.pending)
    }

    /** The service as two devices see it: it keeps the latest change of each field (ADR-0070). */
    private class SharedService(var online: Boolean = true) : PreferencesBackend {
        var kept = MemberPreferences()
        override suspend fun load() = if (online) kept else error("offline")
        override suspend fun save(update: PreferencesUpdate) { if (online) kept = kept.apply(update) else error("offline") }
    }

    @Test fun `(RF-APP-DADOS-005) C02 Conflito de preferência entre aparelhos - the latest change wins, not the last to arrive`() = runTest {
        val service = SharedService(online = false)
        val phone = MemberPreferencesStore { at }
        phone.configure(service, member = "u-1")
        phone.update(navigationOrder = MemberPreferencesStore.Change.Set(listOf("family")))
        // Ten minutes later, on the computer, which has a connection.
        service.kept = MemberPreferences(navigationOrder = Timed(listOf("health"), at.plusSeconds(600).toString()))
        service.online = true
        phone.retry()
        phone.refresh()
        assertEquals(listOf("health"), service.kept.navigationOrder?.value)
        assertEquals(listOf("health"), phone.state.value.preferences.navigationOrder?.value)
        assertEquals(false, phone.state.value.pending)
    }

    @Test fun `(RF-APP-DADOS-005) C02 Conflito de preferência entre aparelhos - the change made offline wins when it is the latest`() = runTest {
        val service = SharedService().apply { kept = MemberPreferences(navigationOrder = Timed(listOf("health"), at.minusSeconds(600).toString())) }
        val phone = MemberPreferencesStore { at }
        phone.configure(service, member = "u-1")
        service.online = false
        phone.update(navigationOrder = MemberPreferencesStore.Change.Set(listOf("family")))
        service.online = true
        phone.retry()
        phone.refresh()
        assertEquals(listOf("family"), service.kept.navigationOrder?.value)
        assertEquals(listOf("family"), phone.state.value.preferences.navigationOrder?.value)
    }

    @Test fun `RF-INI-PAINEL-008 C07 no recorde vale o maior, não o mais recente (INI-P-21)`() {
        val phone = MemberPreferences(homeBestStreak = Timed(12, "2026-12-01T10:00:00Z"))
        assertEquals(12, phone.apply(PreferencesUpdate(homeBestStreak = Timed(3, "2026-12-08T10:00:00Z"))).homeBestStreak?.value)
        assertEquals(15, phone.apply(PreferencesUpdate(homeBestStreak = Timed(15, "2026-11-01T10:00:00Z"))).homeBestStreak?.value)
    }

    @Test fun `RF-INI-PAINEL-008 C07 o recorde é enviado, e o menor de outro aparelho não o derruba`() = runTest {
        val store = MemberPreferencesStore { at }
        val backend = SharedBackend().apply { next.complete(MemberPreferences(homeBestStreak = Timed(5, at.toString()))) }
        store.configure(backend)
        store.update(homeBestStreak = 9)
        assertEquals(listOf(9), backend.saved.map { it.homeBestStreak?.value })
        store.refresh()
        assertEquals(9, store.state.value.preferences.homeBestStreak?.value)
    }
}
