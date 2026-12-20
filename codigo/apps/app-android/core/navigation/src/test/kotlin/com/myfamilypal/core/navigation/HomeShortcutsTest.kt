package com.myfamilypal.core.navigation

import com.myfamilypal.core.navigation.MfpDestination.Assistant
import com.myfamilypal.core.navigation.MfpDestination.Family
import com.myfamilypal.core.navigation.MfpDestination.Health
import java.time.Instant
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking

/** Home shortcuts and member preferences on Android (RF-INI-ATALHO-001..003, RF-INI-PASSOS-003, RF-INI-RESUMO-002). */
class HomeShortcutsTest {
    private val ordered = MfpDestination.normalize(null)

    @Test
    fun `RF-INI-ATALHO-002 C01 escolher atalhos - secoes e destinos com os ids do servico`() {
        val ids = HomeShortcuts.options(ordered).map { it.id }
        assertEquals(listOf("nutrition/diary", "nutrition/menu", "nutrition/recipes", "nutrition/foods", "health/workouts", "health/goals", "health/measurements", "assistant", "family"), ids)
        val chosen = HomeShortcuts.resolve(listOf("nutrition/recipes", "health/measurements"), ordered)
        assertEquals(listOf(MfpRoute.Recipes(), MfpRoute.Measurements), chosen.map { it.route })
    }

    @Test
    fun `RF-INI-ATALHO-002 C02 no maximo quatro atalhos`() {
        val four = listOf("nutrition/recipes", "health/measurements", "assistant", "family")
        assertEquals(four, HomeShortcuts.toggle(four, "health/goals"))
        assertEquals(four - "family", HomeShortcuts.toggle(four, "family"))
    }

    @Test
    fun `RF-INI-ATALHO-003 C02 sem Mais nao ha atalho padrao e id desconhecido some`() {
        assertTrue(HomeShortcuts.resolve(null, ordered).isEmpty())
        assertEquals(listOf("assistant"), HomeShortcuts.resolve(listOf("calendar", "assistant", "assistant"), ordered).map { it.id })
    }

    @Test
    fun `RF-INI-ATALHO-003 C01 destinos em Mais viram atalhos`() {
        // With more destinations than the bar holds (here a bar of three: Home, Nutrition and "More"), the ones in
        // "More" are the default shortcuts, in member order.
        assertEquals(listOf(Health, Assistant, Family).map { it.id }, HomeShortcuts.resolve(null, ordered, maxBar = 3).map { it.id })
    }

    @Test
    fun `a ordem do servico usa ids em minusculas`() {
        assertEquals(listOf("assistant", "nutrition"), MfpDestination.idsFromNames(listOf("Assistant", "Nutrition")))
        assertEquals(listOf("Assistant"), MfpDestination.namesFromIds(listOf("assistant", "calendar")))
    }

    private class Backend(var remote: MemberPreferences = MemberPreferences(), var online: Boolean = true) : PreferencesBackend {
        val sent = mutableListOf<PreferencesUpdate>()
        override suspend fun load() = if (online) remote else error("offline")
        override suspend fun save(update: PreferencesUpdate) { if (!online) error("offline"); sent += update; remote = remote.apply(update) }
    }

    @Test
    fun `RF-INI-RESUMO-002 C05 aviso dispensado fica dispensado e vai para o servico`() = runBlocking {
        val backend = Backend()
        val store = MemberPreferencesStore { Instant.parse("2026-12-08T22:30:00Z") }
        store.configure(backend)
        store.update(dismissNotice = "failed-invite:I-ANA")
        assertTrue(store.state.value.preferences.isDismissed("failed-invite:I-ANA"))
        assertTrue(backend.remote.isDismissed("failed-invite:I-ANA"))
        assertFalse(store.state.value.pending)
    }

    @Test
    fun `RF-INI-PASSOS-003 C01 dispensar sem conexao vale na hora e envia quando volta`() = runBlocking {
        val backend = Backend()
        val store = MemberPreferencesStore { Instant.parse("2026-12-08T12:00:00Z") }
        store.configure(backend)
        backend.online = false
        store.update(firstStepsDismissed = true)
        assertEquals(true, store.state.value.preferences.firstStepsDismissed?.value)
        assertTrue(store.state.value.pending)
        backend.online = true
        store.retry()
        assertFalse(store.state.value.pending)
        assertEquals(true, backend.remote.firstStepsDismissed?.value)
    }

    @Test
    fun `vale a mudanca mais recente por campo e a sessao nova esquece a anterior`() = runBlocking {
        val newer = Timed<List<String>?>(listOf("assistant"), "2026-12-09T00:00:00Z")
        val backend = Backend(MemberPreferences(homeShortcuts = newer))
        val store = MemberPreferencesStore { Instant.parse("2026-12-08T00:00:00Z") }
        store.configure(backend)
        assertEquals(listOf("assistant"), store.state.value.preferences.homeShortcuts?.value)
        store.configure(null)
        assertEquals(MemberPreferences(), store.state.value.preferences)
    }
}
