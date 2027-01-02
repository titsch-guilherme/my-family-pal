package com.myfamilypal.feature.home

import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AssistantField
import com.myfamilypal.core.navigation.HomeShortcuts
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.ShortcutOption
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.home.adapters.inbound.HomeActions
import com.myfamilypal.feature.home.adapters.inbound.HomeLaunched
import com.myfamilypal.feature.home.adapters.inbound.HomeScreen
import com.myfamilypal.feature.home.adapters.inbound.HomeTags
import com.myfamilypal.feature.home.adapters.inbound.HomeViewModel
import com.myfamilypal.feature.home.adapters.inbound.PanelTags
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.HomeSnapshot
import com.myfamilypal.feature.home.domain.HomeStore
import com.myfamilypal.feature.home.domain.McpRequest
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import com.myfamilypal.feature.home.fake.FakePanel
import com.myfamilypal.feature.home.fake.InMemoryHomeStore
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.Locale
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The Home screen (07-inicio) over the prototype's sample data, in Portuguese, on a phone. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "pt-w390dp-h2000dp")
class HomeScreenTest {
    @get:Rule val compose = createComposeRule()

    private val navigated = mutableListOf<MfpRoute>()
    private val online = FixedConnectivity(true)
    private lateinit var preferences: MemberPreferencesStore

    @Before fun setUp() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        preferences = MemberPreferencesStore { Instant.parse("2026-12-08T22:30:00Z") }
    }

    private val assistantField = AssistantField()

    private fun show(
        state: String? = null,
        launched: HomeLaunched = HomeLaunched(),
        shortcuts: List<ShortcutOption> = emptyList(),
        gateway: HomeGateway = FakeHomeGateway(state),
        clock: HomeClock = HomeClock { FakeHomeGateway.timeOf(state) },
        store: HomeStore = InMemoryHomeStore(),
    ): HomeViewModel {
        val vm = HomeViewModel(gateway, preferences, store, online, clock, FakeSessionProvider(Session("U-GUILHERME", "F-SILVA", "admin", displayName = "Guilherme Silva")), { null }, assistantField)
        compose.setContent {
            MfpTheme {
                val ui by vm.uiState.collectAsStateWithLifecycle()
                LaunchedEffect(launched) { vm.open(launched) }
                HomeScreen(
                    ui,
                    shortcuts,
                    HomeActions(navigate = { navigated += it }, refresh = vm::refresh, retry = vm::retry, dismissNotice = vm::dismissNotice, dismissGuide = vm::dismissGuide, askAssistant = vm::askAssistant, offlineAction = { offline++ }),
                    offlineMessage = offline,
                )
            }
        }
        compose.waitForIdle()
        return vm
    }

    /** What an earlier opening kept, read at 18:42. */
    private fun kept() = InMemoryHomeStore().also { store ->
        val period = SummaryPeriod.of(LocalDate.of(2026, 12, 8))
        val panel = FakePanel()
        val me = HomeContext("Guilherme", "F-SILVA", "M-GUILHERME", isAdmin = true)
        val savedAt = LocalDate.of(2026, 12, 8).atTime(18, 42).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        runBlocking { store.keep(HomeSnapshot(me, panel.members, listOfNotNull(panel.menu), panel.nutrition(period), panel.health(period), emptyList(), null, savedAt)) }
    }

    /** Every service out of reach. */
    private val unreachable = object : HomeGateway {
        private val down = MfpResult.Failure(MfpError.Network())
        override suspend fun myContext() = down
        override suspend fun members(familyId: String) = down
        override suspend fun weekMenu(familyId: String, weekStart: LocalDate) = down
        override suspend fun nutritionSummary(familyId: String, period: SummaryPeriod) = down
        override suspend fun healthSummary(familyId: String, period: SummaryPeriod) = down
        override suspend fun failedInvites(familyId: String) = down
        override suspend fun ownConversations() = down
        override suspend fun mcpRequests() = down
    }

    private fun inside(text: String, tag: String) = compose.onNode(hasText(text) and hasAnyAncestor(hasTestTag(tag)), useUnmergedTree = true)

    private var offline by androidx.compose.runtime.mutableIntStateOf(0)
    private fun text(t: String) = compose.onNodeWithText(t, useUnmergedTree = true)

    @Test fun `(RF-IA-MCP-010) C02 Aviso no Início - says which app uses the account, and Ver pedido opens the screen of the MCP`() {
        show(gateway = object : HomeGateway by FakeHomeGateway() {
            override suspend fun mcpRequests(): MfpResult<List<McpRequest>> = MfpResult.Success(listOf(McpRequest("c-muse", "Muse")))
        })
        text("Muse está usando a sua conta").performScrollTo().assertIsDisplayed()
        text("1 DE 3").assertIsDisplayed()
        text("Ver pedido").performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.AssistantMcp), navigated)
    }

    @Test fun `RF-INI-RESUMO-001 C03 C07 boa noite com o primeiro nome e a data por extenso`() {
        show()
        text("Boa noite, Guilherme").assertIsDisplayed()
        text("Terça-feira, 8 de dezembro").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-001 C01 de manhã a saudação é bom dia`() {
        show("vazio")
        text("Bom dia, Guilherme").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-002 C02 C03 a pilha mostra a posição e dispensar mostra o próximo`() {
        show()
        text("1 DE 2").assertIsDisplayed()
        text("O convite para Ana não foi entregue").assertIsDisplayed()
        text("Dispensar").performClick()
        compose.waitForIdle()
        text("O rascunho do cardápio está pronto para você revisar").assertIsDisplayed()
        text("Semana de 7 a 13 de dezembro".uppercase()).assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-002 C04 resolver o convite abre o membro`() {
        show()
        text("Ver convite").performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.FamilyMember("m-ana3")), navigated)
    }

    @Test fun `RF-INI-RESUMO-002 C04 o convite reenviado sai da pilha na volta ao Início`() {
        var resent = false
        val gateway = object : HomeGateway by FakeHomeGateway() {
            override suspend fun failedInvites(familyId: String) =
                if (resent) MfpResult.Success(emptyList()) else FakeHomeGateway().failedInvites(familyId)
        }
        val vm = show(gateway = gateway)
        text("Ver convite").performClick()
        resent = true
        runBlocking { vm.open(HomeLaunched()) }
        compose.waitForIdle()
        text("O rascunho do cardápio está pronto para você revisar").assertIsDisplayed()
        compose.onAllNodesWithText("O convite para Ana não foi entregue", useUnmergedTree = true).assertCountEquals(0)
        compose.onAllNodesWithText("1 DE 2", useUnmergedTree = true).assertCountEquals(0)
    }

    @Test fun `RF-INI-RESUMO-005 C01 a entrada do assistente abre o Assistente`() {
        show()
        compose.onNodeWithTag(HomeTags.ASSISTANT).performScrollTo().performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Assistant), navigated)
        // Its field gets the focus there.
        assertTrue(assistantField.take())
    }

    @Test fun `RF-INI-ATALHO-001 C02 os atalhos escolhidos aparecem e o de seção abre a seção`() {
        val shortcuts = HomeShortcuts.resolve(listOf("nutrition/recipes", "health/measurements"), MfpDestination.defaultOrder)
        show("comAtalhos", shortcuts = shortcuts)
        text("Atalhos").performScrollTo().assertIsDisplayed()
        text("Receitas").assertIsDisplayed()
        text("Medidas").performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Measurements), navigated)
    }

    private fun at(h: Int, m: Int = 0) = HomeClock { java.time.LocalDate.of(2026, 12, 8).atTime(h, m) }

    @Test fun `RF-INI-RESUMO-001 C02 à tarde a saudação é boa tarde`() {
        show("nadaPendente")
        text("Boa tarde, Guilherme").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-001 C04 de madrugada ainda é boa noite`() {
        show(clock = at(3))
        text("Boa noite, Guilherme").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-001 C05 vale o horário do aparelho, onde o membro está`() {
        // 8:00 no relógio do aparelho (Lisboa, 5:00 em São Paulo): manhã, pela hora local.
        show(clock = at(8))
        text("Bom dia, Guilherme").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-001 C06 a saudação muda com o Início aberto`() {
        var now = LocalDate.of(2026, 12, 8).atTime(11, 59)
        val vm = show(clock = HomeClock { now })
        text("Bom dia, Guilherme").assertIsDisplayed()
        now = now.plusMinutes(1)
        vm.tick()
        compose.waitForIdle()
        text("Boa tarde, Guilherme").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-001 C08 o avatar leva ao próprio perfil`() {
        show()
        compose.onNode(androidx.compose.ui.test.SemanticsMatcher("abre o perfil") { it.config.getOrElseNullable(androidx.compose.ui.semantics.SemanticsActions.OnClick) { null }?.label == "Seu perfil" }).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Account), navigated)
    }

    @Test fun `RF-INI-RESUMO-002 C01 cardápio da semana em rascunho vira aviso que abre o cardápio`() {
        show("avisoDispensado")
        text("O rascunho do cardápio está pronto para você revisar").assertIsDisplayed()
        text("Revisar cardápio").performClick()
        assertEquals(1, navigated.size)
    }

    @Test fun `RF-INI-RESUMO-002 C05 aviso dispensado não volta ao atualizar enquanto o item for o mesmo`() {
        val vm = show()
        text("Dispensar").performClick()
        compose.waitForIdle()
        vm.refresh()
        compose.waitForIdle()
        text("O convite para Ana não foi entregue").assertDoesNotExist()
        text("O rascunho do cardápio está pronto para você revisar").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-002 C06 nada pendente não mostra aviso`() {
        show("nadaPendente")
        compose.onNodeWithTag(HomeTags.NOTICE).assertDoesNotExist()
    }

    @Test fun `RF-INI-ATALHO-001 C01 atalho de destino abre o destino`() {
        val shortcuts = HomeShortcuts.resolve(listOf("assistant"), MfpDestination.defaultOrder)
        show("comAtalhos", shortcuts = shortcuts)
        compose.onNode(hasText("Assistente") and hasAnyAncestor(hasTestTag(HomeTags.SHORTCUTS)), useUnmergedTree = true).performScrollTo().performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Assistant), navigated)
    }

    @Test fun `RF-INI-ATALHO-001 C03 sem atalhos não há a área`() {
        show()
        compose.onNodeWithTag(HomeTags.SHORTCUTS).assertDoesNotExist()
    }

    @Test fun `RF-INI-ATALHO-003 C01 sem escolha, os destinos que estão em Mais viram atalhos`() {
        show("comAtalhos", shortcuts = HomeShortcuts.resolve(null, MfpDestination.defaultOrder, maxBar = 3))
        listOf("Saúde", "Assistente", "Família").forEach { inside(it, HomeTags.SHORTCUTS).assertExists() }
    }

    @Test fun `RF-INI-ATALHO-003 C02 sem escolha e com cinco destinos não há a área de atalhos`() {
        show("comAtalhos", shortcuts = HomeShortcuts.resolve(null, MfpDestination.defaultOrder))
        compose.onNodeWithTag(HomeTags.SHORTCUTS).assertDoesNotExist()
    }

    @Test fun `RF-INI-RESUMO-006 C01 sem o Assistente lançado não há entrada`() {
        show(launched = HomeLaunched(assistant = false))
        compose.onNodeWithTag(HomeTags.ASSISTANT).assertDoesNotExist()
        compose.onNodeWithTag(PanelTags.DIARY).assertExists()
    }

    @Test fun `RF-INI-RESUMO-007 C05 carregando pela primeira vez mostra o lugar dos widgets`() {
        show("carregando")
        compose.mainClock.advanceTimeBy(400)
        compose.onNodeWithTag(HomeTags.LOADING).assertIsDisplayed()
        compose.onNodeWithTag(HomeTags.ASSISTANT).assertDoesNotExist()
    }

    @Test fun `RF-INI-RESUMO-007 C01 Saúde fora do ar não derruba os avisos nem o diário`() {
        show("erroSaude")
        compose.onNodeWithTag(PanelTags.ENERGY).assertExists()
        compose.onNodeWithTag(PanelTags.DIARY).assertExists()
        assertTrue(compose.onAllNodesWithText("Tentar de novo", useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
    }

    @Test fun `RF-INI-RESUMO-007 C02 C03 sem conexão, abrir mostra o guardado com a hora`() {
        online.set(false)
        show(gateway = unreachable, store = kept())
        text("Boa noite, Guilherme").assertIsDisplayed()
        compose.onNodeWithText("18:42", substring = true, useUnmergedTree = true).assertIsDisplayed()
        compose.onNodeWithTag(PanelTags.DIARY).assertExists()
    }

    @Test fun `RF-APP-DADOS-003 a atualização que falha diz de quando são os dados`() {
        val vm = show(gateway = unreachable, store = kept())
        fun warned() = compose.onAllNodesWithText("Não foi possível atualizar, mostrando dados de 18:42", useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()
        // The read of the opening failed on its own, and the one the member asks for too (DEC-415).
        assertTrue(warned())
        vm.refresh()
        compose.waitForIdle()
        assertTrue(warned())
    }

    @Test fun `RF-INI-RESUMO-007 C04 sem conexão a ação que muda dados da família não abre e explica`() {
        show("acaoSemConexao")
        online.set(false)
        compose.waitForIdle()
        inside("Gerar cardápio", PanelTags.MENU_TODAY).performScrollTo().performClick()
        compose.waitForIdle()
        assertTrue(navigated.isEmpty())
        text("Sem conexão. Tente quando estiver online").assertIsDisplayed()
    }

    @Test fun `RF-INI-PAINEL-011 C01 e C05 a energia do dia abre o diário de quem está usando`() {
        show()
        compose.onNodeWithTag(PanelTags.ENERGY).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Diary("M-GUILHERME")), navigated)
    }

    @Test fun `RF-INI-PASSOS-001 RF-INI-PASSOS-002 RF-INI-RESUMO-004 RF-INI-RESUMO-008 o painel ficou no lugar dos cartões do Início antigo (DEC-319)`() {
        show()
        listOf("Próxima refeição", "Próximo treino", "Primeiros passos").forEach { compose.onAllNodesWithText(it, substring = true, useUnmergedTree = true).assertCountEquals(0) }
        compose.onNodeWithTag(PanelTags.MENU_TODAY).assertExists()
        compose.onNodeWithTag(PanelTags.WORKOUT_TODAY).assertExists()
    }

    @Test fun `RN-INI-PAINEL-002 energia, avisos, painel e assistente nesta ordem`() {
        show()
        val y = listOf(PanelTags.ENERGY, HomeTags.NOTICE, PanelTags.DIARY, PanelTags.MENU_TODAY, HomeTags.ASSISTANT).map { compose.onNodeWithTag(it).fetchSemanticsNode().positionInRoot.y }
        assertEquals(y.sorted(), y)
    }

    @Test fun `RF-INI-PASSOS-004 C04 cada passo leva à tela certa`() {
        show("vazio")
        inside("Conversar", HomeTags.STEPS).performClick()
        inside("Adicionar", HomeTags.STEPS).performClick()
        inside("Saúde", HomeTags.STEPS).performClick()
        compose.waitForIdle()
        inside("Montar", HomeTags.STEPS).performClick()
        compose.onNodeWithContentDescription("Criar: Criar um objetivo").performClick()
        assertEquals(listOf(MfpRoute.Assistant, MfpRoute.Family, MfpRoute.Workouts, MfpRoute.GoalCreate), navigated)
    }

    @Test fun `RF-INI-PASSOS-003 C01 dispensar esconde o guia`() {
        show("vazio")
        compose.onNodeWithTag(HomeTags.STEPS).assertIsDisplayed()
        inside("Dispensar", HomeTags.STEPS).performClick()
        compose.waitForIdle()
        compose.onNodeWithTag(HomeTags.STEPS).assertDoesNotExist()
        assertEquals(true, preferences.state.value.preferences.firstStepsDismissed?.value)
    }

    @Test fun `RF-INI-PASSOS-003 C02 dispensar vale só para quem dispensou`() {
        // Guilherme dispensou nas preferências dele; Marina, com as próprias (ADR-0070), ainda vê o guia.
        runBlocking { MemberPreferencesStore { Instant.parse("2026-12-08T22:30:00Z") }.update(firstStepsDismissed = true) }
        show("vazio")
        compose.onNodeWithTag(HomeTags.STEPS).assertIsDisplayed()
    }
}
