package com.myfamilypal.feature.home

import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.Timed
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.home.adapters.inbound.HomeLaunched
import com.myfamilypal.feature.home.adapters.inbound.HomeViewModel
import com.myfamilypal.feature.home.adapters.inbound.Load
import com.myfamilypal.feature.home.adapters.inbound.value
import com.myfamilypal.feature.home.domain.DeviceWorkout
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.HomeStore
import com.myfamilypal.feature.home.domain.McpRequest
import com.myfamilypal.feature.home.domain.OpenWorkout
import com.myfamilypal.feature.home.domain.PanelSlot
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.WorkoutState
import com.myfamilypal.feature.home.domain.of
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import com.myfamilypal.feature.home.fake.InMemoryHomeStore
import java.time.LocalDate
import java.time.LocalDateTime
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

/**
 * The Home's state on Android (07-inicio): each widget from its owning module, each failure in its own place, modules hidden
 * in the variant neither read nor shown, what the device kept shown first, and the member's choices in their preferences.
 */
class HomeViewModelTest {
    @get:Rule val main = MainDispatcherRule(UnconfinedTestDispatcher())

    /** The sample family with a log of the reads, and answers a test can break, hold or change. */
    private class Service(var state: String? = null, vararg down: String, var context: HomeContext? = null) : HomeGateway {
        var down = down.toSet()
        var gate: CompletableDeferred<Unit>? = null
        val reads = mutableListOf<String>()
        val periods = mutableListOf<SummaryPeriod>()
        private val inner get() = FakeHomeGateway(state)

        private suspend fun <T> answer(name: String, ask: suspend FakeHomeGateway.() -> MfpResult<T>): MfpResult<T> {
            reads += name
            gate?.await()
            return if (name in down || "all" in down) MfpResult.Failure(MfpError.Network()) else inner.ask()
        }

        override suspend fun myContext() = answer("context") { context?.let { MfpResult.Success(it) } ?: myContext() }
        override suspend fun members(familyId: String) = answer("members") { members(familyId) }
        override suspend fun weekMenu(familyId: String, weekStart: LocalDate) = answer("menu") { weekMenu(familyId, weekStart) }
        override suspend fun nutritionSummary(familyId: String, period: SummaryPeriod) = answer("nutrition") { periods += period; nutritionSummary(familyId, period) }
        override suspend fun healthSummary(familyId: String, period: SummaryPeriod) = answer("health") { healthSummary(familyId, period) }
        override suspend fun failedInvites(familyId: String) = answer("invites") { failedInvites(familyId) }
        override suspend fun ownConversations() = answer("conversations") { ownConversations() }

        var mcp: List<McpRequest> = emptyList()
        override suspend fun mcpRequests() = answer("mcp") { MfpResult.Success(mcp) }
    }

    private class Clock(var at: LocalDateTime, var stamp: Long = FIRST) : HomeClock {
        override fun now() = at
        override fun millis() = stamp
    }

    private val session = FakeSessionProvider(Session("U-GUILHERME", "F-SILVA", "admin", displayName = "Guilherme Silva"))

    private fun make(
        service: HomeGateway,
        state: String? = null,
        store: HomeStore = InMemoryHomeStore(),
        preferences: MemberPreferencesStore = MemberPreferencesStore(),
        connectivity: ConnectivityMonitor = FixedConnectivity(true),
        clock: HomeClock = Clock(FakeHomeGateway.timeOf(state)),
        deviceWorkout: DeviceWorkout = DeviceWorkout { null },
    ) = HomeViewModel(service, preferences, store, connectivity, clock, session, deviceWorkout)

    private suspend fun opened(state: String? = null, service: HomeGateway = FakeHomeGateway(state), launched: HomeLaunched = HomeLaunched()) =
        make(service, state).also { it.open(launched) }

    private val HomeViewModel.ui get() = uiState.value
    private val HomeViewModel.kcal get() = ui.panel?.nutrition?.value()?.members?.first()?.today?.consumedKcal
    private fun HomeViewModel.failed() = ui.panel?.let { p -> p.order.filter { p.load(it) == Load.Failed } }.orEmpty()
    private fun HomeViewModel.keys() = ui.notices.value()?.map { it.key }

    // ------------------------------------------------------------------------------------------------ an AI app that asks

    @Test fun `(RF-IA-MCP-010) C02 Aviso no Início - the request comes before the invite that failed, and dismissing it shows the next`() = runBlocking {
        val service = Service().apply { mcp = listOf(McpRequest("c-muse", "Muse")) }
        val vm = opened(service = service)
        assertEquals(listOf("mcp-request:c-muse", "failed-invite:I-ANA", "draft-menu:MENU-2026-12-07"), vm.keys())
        vm.dismissNotice("mcp-request:c-muse")
        assertEquals("failed-invite:I-ANA", vm.keys()?.first())
        // Another app is another request.
        service.mcp = listOf(McpRequest("c-other", "Outro"))
        vm.open(HomeLaunched())
        assertEquals("mcp-request:c-other", vm.keys()?.first())
        // Answered in "Conectar outra IA": it goes away when the Home opens again.
        service.mcp = emptyList()
        vm.open(HomeLaunched())
        assertEquals("failed-invite:I-ANA", vm.keys()?.first())
    }

    @Test fun `(RF-IA-MCP-010) C02 Aviso no Início - a read that fails hides no other notice and shows no error`() = runBlocking {
        val vm = opened(service = Service(null, "mcp"))
        assertEquals(listOf("failed-invite:I-ANA", "draft-menu:MENU-2026-12-07"), vm.keys())
        assertEquals(false, vm.ui.refreshFailed)
    }

    @Test fun `(RF-IA-MCP-010) C02 Aviso no Início - with the assistant hidden here it is not even asked`() = runBlocking {
        val service = Service()
        opened(service = service, launched = HomeLaunched(assistant = false))
        assertTrue("mcp" !in service.reads)
    }

    // ------------------------------------------------------------------------------------------------ each source

    @Test fun `RF-INI-RESUMO-009 cada widget vem da consulta do serviço dono, com um resumo por módulo`() = runBlocking {
        val service = Service()
        opened(service = service)
        assertEquals(setOf("context", "menu", "invites", "members", "nutrition", "health", "conversations", "mcp"), service.reads.toSet())
        assertEquals(1, service.reads.count { it == "nutrition" })
        assertEquals(1, service.reads.count { it == "health" })
        assertEquals(SummaryPeriod(LocalDate.of(2026, 12, 8), LocalDate.of(2026, 9, 8)), service.periods.first())
    }

    @Test fun `RF-INI-PAINEL-001 C01 o painel do protótipo inteiro, com os avisos e sem guia`() = runBlocking {
        val vm = opened()
        assertEquals("Guilherme", vm.ui.context.value()?.displayName)
        assertEquals(listOf("failed-invite:I-ANA", "draft-menu:MENU-2026-12-07"), vm.keys())
        assertNull(vm.ui.guide)
        val panel = vm.ui.panel!!
        assertTrue(panel.order.all { panel.load(it) is Load.Ready })
    }

    @Test fun `RF-INI-RESUMO-007 C01 Saúde fora do ar falha só nos widgets dela, e tentar de novo os traz`() = runBlocking {
        val service = Service(null, "health")
        val vm = opened(service = service)
        assertEquals(Load.Ready(Unit), vm.ui.panel?.load(PanelSlot.Diary))
        assertEquals(Load.Ready(Unit), vm.ui.panel?.load(PanelSlot.MenuToday))
        assertTrue(vm.failed().containsAll(listOf(PanelSlot.FullDay, PanelSlot.Streak, PanelSlot.Goals)))
        assertTrue(vm.keys()!!.isNotEmpty())
        service.down = emptySet()
        vm.retry()
        assertEquals(emptyList<PanelSlot>(), vm.failed())
    }

    @Test fun `RF-INI-RESUMO-006 C01 Alimentação escondida não é lida nem mostrada`() = runBlocking {
        val service = Service("vazio")
        val vm = opened("vazio", service, HomeLaunched(assistant = false, nutrition = false))
        assertTrue(service.reads.none { it in setOf("menu", "nutrition", "conversations") })
        assertTrue(vm.ui.panel!!.order.none { it in setOf(PanelSlot.Diary, PanelSlot.MenuToday, PanelSlot.MenuWeek) })
        assertEquals(emptyList<String>(), vm.keys())
        assertTrue(vm.ui.guide!!.isNotEmpty())
    }

    @Test fun `RF-INI-PAINEL-010 a dependente com conta não pede os resumos, que o serviço nega`() = runBlocking {
        val service = Service(context = HomeContext("Lia", "F-SILVA", "M-LIA", isAdmin = false, isDependent = true))
        val vm = opened(service = service)
        assertTrue(service.reads.none { it in setOf("nutrition", "health", "invites") })
        assertEquals(emptyList<PanelSlot>(), vm.failed())
    }

    @Test fun `quem não tem família não lê nada dela`() = runBlocking {
        val service = Service(context = HomeContext("Ana", null, null, isAdmin = false))
        val vm = opened(service = service)
        assertEquals(listOf("context"), service.reads)
        assertNull(vm.ui.panel)
    }

    @Test fun `quem saiu da família não vê os dados dela ao abrir de novo`() = runBlocking {
        val store = InMemoryHomeStore()
        make(FakeHomeGateway(), store = store).open(HomeLaunched())
        make(Service(context = HomeContext("Guilherme", null, null, isAdmin = false)), store = store).open(HomeLaunched())
        val vm = make(Service(null, "all"), store = store)
        vm.open(HomeLaunched())
        assertNull(vm.ui.panel)
        assertNull(store.snapshot()?.members)
    }

    // --------------------------------------------------------------------------------------------- opening again

    @Test fun `RF-INI-RESUMO-007 C03 abrir já mostra o que estava guardado, enquanto o serviço responde`() = runBlocking {
        val store = InMemoryHomeStore()
        make(FakeHomeGateway(), store = store).open(HomeLaunched())

        val service = Service("feito").apply { gate = CompletableDeferred() }
        val vm = make(service, store = store, clock = Clock(FakeHomeGateway.timeOf(null), FIRST + HOUR))
        val opening = launch(main.dispatcher) { vm.open(HomeLaunched()) }
        assertEquals(listOf("context"), service.reads)
        assertEquals(1240.0, vm.kcal)
        assertEquals(listOf("failed-invite:I-ANA", "draft-menu:MENU-2026-12-07"), vm.keys())
        assertEquals(FIRST, vm.ui.savedAt)
        assertTrue(vm.ui.refreshing)

        service.gate!!.complete(Unit)
        opening.join()
        assertEquals(2050.0, vm.kcal)
        assertEquals(FIRST + HOUR, vm.ui.savedAt)
        assertFalse(vm.ui.refreshing)
    }

    @Test fun `RF-INI-RESUMO-007 C02 C03 sem conexão fica o guardado, com a hora de quando foi lido`() = runBlocking {
        val store = InMemoryHomeStore()
        make(FakeHomeGateway(), store = store).open(HomeLaunched())
        val vm = make(Service(null, "all"), store = store, clock = Clock(FakeHomeGateway.timeOf(null), FIRST + HOUR))
        vm.open(HomeLaunched())
        assertEquals("Guilherme", vm.ui.context.value()?.displayName)
        assertEquals(emptyList<PanelSlot>(), vm.failed())
        assertEquals(FIRST, vm.ui.savedAt)
    }

    @Test fun `RF-INI-RESUMO-007 sem nada guardado, a primeira leitura que falha mostra o erro e tentar de novo resolve`() = runBlocking {
        val service = Service(null, "context")
        val vm = opened(service = service)
        assertEquals(Load.Failed, vm.ui.context)
        service.down = emptySet()
        vm.retry()
        assertTrue(vm.ui.context is Load.Ready)
    }

    @Test fun `o que é feito em outra tela aparece ao voltar ao Início (DIV-210), sem apagar o que estava mostrado`() = runBlocking {
        val service = Service()
        val vm = opened(service = service)
        service.state = "feito"
        service.gate = CompletableDeferred()
        val back = launch(main.dispatcher) { vm.open(HomeLaunched()) }
        assertTrue(vm.ui.refreshing)
        assertEquals(1240.0, vm.kcal)
        service.gate!!.complete(Unit)
        back.join()
        assertEquals(2050.0, vm.kcal)
    }

    @Test fun `sair do Início no meio da leitura não deixa widget com erro`() = runBlocking {
        val service = Service().apply { gate = CompletableDeferred() }
        val vm = make(service)
        val screen = launch(main.dispatcher) { vm.open(HomeLaunched()) }
        screen.cancel()
        service.gate!!.complete(Unit)
        assertTrue(vm.ui.context is Load.Ready)
        assertEquals(emptyList<PanelSlot>(), vm.failed())
        assertFalse(vm.ui.refreshing)
    }

    @Test fun `RF-APP-DADOS-003 a volta da conexão relê sozinha`() = runBlocking {
        val connectivity = FixedConnectivity(false)
        val service = Service(null, "all")
        val vm = make(service, connectivity = connectivity)
        vm.open(HomeLaunched())
        assertFalse(vm.ui.online)
        service.down = emptySet()
        connectivity.set(true)
        assertTrue(vm.ui.context is Load.Ready)
        assertEquals(emptyList<PanelSlot>(), vm.failed())
    }

    @Test fun `a conta que saiu não aparece para a próxima pessoa`() = runBlocking {
        val service = Service()
        val vm = opened(service = service)
        service.gate = CompletableDeferred()
        vm.refresh()
        session.signOut()
        service.gate!!.complete(Unit)
        assertEquals(Load.Loading, vm.ui.context)
        assertNull(vm.ui.panel)
        assertNull(vm.ui.savedAt)
        assertNull(vm.ui.sessionName)
    }

    @Test fun `outra pessoa na mesma leitura não herda os widgets da anterior`() = runBlocking {
        val service = Service()
        val vm = opened(service = service)
        service.context = HomeContext("Rui", "F-RUI", "M-RUI", isAdmin = true)
        service.down = setOf("members", "nutrition", "health", "menu", "invites")
        vm.open(HomeLaunched())
        assertEquals("Rui", vm.ui.context.value()?.displayName)
        assertEquals(vm.ui.panel!!.order, vm.failed())
    }

    @Test fun `RF-APP-DADOS-003 atualizar com uma fonte fora do ar avisa, e some quando a leitura seguinte dá certo`() = runBlocking {
        val service = Service()
        val vm = opened(service = service)
        service.down = setOf("health")
        vm.refresh()
        assertTrue(vm.ui.refreshFailed)
        assertEquals(1, vm.ui.refreshedTick)
        assertEquals(emptyList<PanelSlot>(), vm.failed())
        service.down = emptySet()
        vm.open(HomeLaunched())
        assertFalse(vm.ui.refreshFailed)
        service.down = setOf("context")
        vm.refresh()
        assertTrue(vm.ui.refreshFailed)
        assertEquals(2, vm.ui.refreshedTick)
    }

    @Test fun `APP-P-10 a releitura sozinha que falha avisa, com a hora do dado mais antigo na tela (DEC-415)`() = runBlocking {
        val service = Service()
        val store = InMemoryHomeStore()
        val clock = Clock(FakeHomeGateway.timeOf(null))
        val vm = make(service, store = store, clock = clock)
        vm.open(HomeLaunched())
        clock.stamp = FIRST + HOUR
        service.down = setOf("health")
        vm.open(HomeLaunched())
        assertTrue(vm.ui.refreshFailed)
        assertEquals(0, vm.ui.refreshedTick)
        assertEquals(FIRST, vm.ui.savedAt)
        assertEquals(FIRST, store.snapshot()?.savedAt)
        service.down = emptySet()
        vm.open(HomeLaunched())
        assertFalse(vm.ui.refreshFailed)
        assertEquals(FIRST + HOUR, vm.ui.savedAt)
    }

    @Test fun `RF-INI-RESUMO-007 C01 a fonte que nunca respondeu mostra o erro no lugar dela, sem o aviso de dado antigo`() = runBlocking {
        val clock = Clock(FakeHomeGateway.timeOf(null))
        val vm = make(Service(null, "health"), clock = clock)
        vm.open(HomeLaunched())
        clock.stamp = FIRST + HOUR
        vm.open(HomeLaunched())
        assertTrue(PanelSlot.Goals in vm.failed())
        assertFalse(vm.ui.refreshFailed)
        assertEquals(FIRST + HOUR, vm.ui.savedAt)
    }

    @Test fun `RF-INI-PAINEL-004 C02 o treino aberto neste aparelho aparece em andamento, e sai ao ser concluído`() = runBlocking {
        val asked = mutableListOf<String>()
        var open: OpenWorkout? = null
        val service = Service("andamento")
        val vm = make(service, "andamento", deviceWorkout = { asked += it; open })
        vm.open(HomeLaunched())
        fun mine() = vm.ui.panel!!.health!!.value()!!.of("M-GUILHERME")!!.today
        val planned = mine()
        assertEquals(WorkoutState.Scheduled, planned.state)
        open = OpenWorkout("S-HERE", planned.workoutId)
        // Offline too: the session lives on the device.
        service.down = setOf("all")
        vm.open(HomeLaunched())
        assertEquals(WorkoutState.InProgress, mine().state)
        assertEquals("S-HERE", mine().sessionId)
        open = null
        vm.open(HomeLaunched())
        assertEquals(planned, mine())
        assertTrue("M-GUILHERME" in asked)
    }

    @Test fun `RF-INI-PAINEL-004 C02 o treino que conduzo neste aparelho para outro membro aparece em andamento já na primeira abertura`() = runBlocking {
        val today = opened("sequenciaZerada").ui.panel!!.health!!.value()!!.members
        val other = today.first { it.memberId != "M-GUILHERME" && it.today.workoutId != null && it.today.state == WorkoutState.Scheduled }
        val vm = make(FakeHomeGateway("sequenciaZerada"), "sequenciaZerada", deviceWorkout = { id -> OpenWorkout("S-OTHER", other.today.workoutId).takeIf { id == other.memberId } })
        vm.open(HomeLaunched())
        val shown = vm.ui.panel!!.health!!.value()!!
        assertEquals(WorkoutState.InProgress, shown.of(other.memberId)!!.today.state)
        assertEquals(today.first { it.memberId == "M-GUILHERME" }.today, shown.of("M-GUILHERME")!!.today)
    }

    @Test fun `a família recém-criada que o serviço ainda não mostra aparece sozinha (DIV-1373)`() = runBlocking {
        val service = Service(context = HomeContext("Guilherme", null, null, isAdmin = false))
        val vm = opened(service = service)
        val waiting = launch { vm.waitForFamily(listOf(1, 1), last = 5) }
        while (service.reads.size < 5) kotlinx.coroutines.delay(1)
        assertNull(vm.ui.panel)
        service.context = null
        waiting.join()
        assertEquals(Load.Ready(Unit), vm.ui.panel?.load(PanelSlot.Diary))
    }

    @Test fun `a virada do dia relê, e o minuto que passa só muda o relógio`() = runBlocking {
        val service = Service()
        val clock = Clock(LocalDate.of(2026, 12, 8).atTime(23, 58))
        val vm = make(service, clock = clock)
        vm.open(HomeLaunched())
        service.reads.clear()
        service.periods.clear()
        clock.at = LocalDate.of(2026, 12, 8).atTime(23, 59)
        vm.tick()
        assertEquals(clock.at, vm.ui.now)
        assertEquals(emptyList<String>(), service.reads)
        clock.at = LocalDate.of(2026, 12, 9).atStartOfDay()
        vm.tick()
        assertEquals(LocalDate.of(2026, 12, 9), service.periods.first().date)
    }

    // ---------------------------------------------------------------------------------------- guide and notices

    @Test fun `RF-INI-PASSOS-004 C01 a família nova vê o guia, e o aviso do cardápio espera por ele (DIV-374)`() = runBlocking {
        val vm = opened("vazio")
        assertTrue(vm.ui.guide!!.isNotEmpty())
        assertEquals(emptyList<String>(), vm.keys())
        vm.dismissGuide()
        assertNull(vm.ui.guide)
        assertEquals(listOf("no-menu:2026-12-07"), vm.keys())
    }

    @Test fun `RF-INI-RESUMO-002 convites ou cardápio que não respondem mostram o erro dos avisos`() = runBlocking {
        for (source in listOf("invites", "menu")) assertEquals(source, Load.Failed, opened(service = Service(null, source)).ui.notices)
    }

    // ------------------------------------------------------------------------------------- record and celebration

    private class Preferences(record: Int?) : PreferencesBackend {
        private val remote = MemberPreferences(homeBestStreak = record?.let { Timed(it, "2026-12-01T00:00:00Z") })
        val records = mutableListOf<Int>()
        override suspend fun load() = remote
        override suspend fun save(update: PreferencesUpdate) {
            update.homeBestStreak?.let { records += it.value }
        }
    }

    @Test fun `RF-INI-PAINEL-008 C07 o recorde só sobe, e só depois de o serviço dizer o dele`() = runBlocking {
        val backend = Preferences(2)
        val preferences = MemberPreferencesStore()
        val vm = make(FakeHomeGateway(), preferences = preferences)
        vm.open(HomeLaunched())
        assertNull(preferences.state.value.preferences.homeBestStreak)
        preferences.configure(backend, "U-1")
        val days = vm.ui.panel!!.streak!!.days
        assertTrue(days > 2)
        assertEquals(days, preferences.state.value.preferences.homeBestStreak?.value)
        assertEquals(listOf(days), backend.records)
    }

    @Test fun `RF-INI-PAINEL-008 C07 um recorde maior de outro aparelho fica`() = runBlocking {
        val backend = Preferences(90)
        val preferences = MemberPreferencesStore().apply { configure(backend, "U-1") }
        val vm = make(FakeHomeGateway(), preferences = preferences)
        vm.open(HomeLaunched())
        assertEquals(90, vm.ui.panel!!.best)
        assertEquals(emptyList<Int>(), backend.records)
    }

    @Test fun `RF-INI-PAINEL-007 C04 o dia completo comemora uma vez neste aparelho`() = runBlocking {
        val store = InMemoryHomeStore()
        val vm = make(FakeHomeGateway("feito"), "feito", store)
        vm.open(HomeLaunched())
        assertTrue(vm.ui.panel!!.celebrating)
        vm.refresh()
        assertTrue("atualizar na mesma abertura não a tira da tela", vm.ui.panel!!.celebrating)
        vm.open(HomeLaunched())
        assertFalse(vm.ui.panel!!.celebrating)
        val again = make(FakeHomeGateway("feito"), "feito", store)
        again.open(HomeLaunched())
        assertFalse(again.ui.panel!!.celebrating)
    }

    private companion object {
        const val FIRST = 1_796_731_200_000L
        const val HOUR = 3_600_000L
    }
}
