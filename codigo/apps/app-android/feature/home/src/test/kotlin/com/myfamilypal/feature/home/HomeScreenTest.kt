package com.myfamilypal.feature.home

import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.testing.FakeSessionProvider
import androidx.compose.runtime.getValue
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.HomeShortcuts
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.ShortcutOption
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.home.adapters.inbound.HomeActions
import com.myfamilypal.feature.home.adapters.inbound.HomeLaunched
import com.myfamilypal.feature.home.adapters.inbound.HomeScreen
import com.myfamilypal.feature.home.adapters.inbound.HomeTags
import com.myfamilypal.feature.home.adapters.inbound.HomeViewModel
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import java.time.Instant
import java.util.Locale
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

    private fun show(
        state: String? = null,
        launched: HomeLaunched = HomeLaunched(),
        shortcuts: List<ShortcutOption> = emptyList(),
        gateway: HomeGateway = FakeHomeGateway(state),
        clock: HomeClock = HomeClock { FakeHomeGateway.timeOf(state) },
    ): HomeViewModel {
        val vm = HomeViewModel(gateway, preferences, online, clock, FakeSessionProvider(Session("U-GUILHERME", "F-SILVA", "admin", displayName = "Guilherme Silva")))
        vm.setLaunched(launched)
        compose.setContent {
            MfpTheme {
                val ui by vm.uiState.collectAsStateWithLifecycle()
                HomeScreen(
                    ui,
                    shortcuts,
                    HomeActions(navigate = { navigated += it }, refresh = vm::refresh, retry = vm::retry, dismissNotice = vm::dismissNotice, dismissSteps = vm::dismissSteps, offlineAction = { offline++ }),
                    offlineMessage = offline,
                )
            }
        }
        compose.waitForIdle()
        return vm
    }

    private var offline by androidx.compose.runtime.mutableIntStateOf(0)
    private fun text(t: String) = compose.onNodeWithText(t, useUnmergedTree = true)

    @Test fun `RF-INI-RESUMO-001 C03 C07 boa noite com o primeiro nome e a data por extenso`() {
        show()
        text("Boa noite, Guilherme").assertIsDisplayed()
        text("Terça-feira, 8 de dezembro").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-001 C01 de manhã a saudação é bom dia`() {
        show("familiaNova")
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

    @Test fun `RF-INI-RESUMO-003 C01 C07 refeição da janela com o selo de rascunho abre a refeição no cardápio`() {
        show()
        text("Salada de grão-de-bico").assertIsDisplayed()
        text("Rascunho").assertIsDisplayed()
        compose.onNodeWithTag(HomeTags.MEAL).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.MenuMeal("2026-12-08", "dinner")), navigated)
    }

    @Test fun `RF-INI-RESUMO-003 C06 às 23h é o lanche da noite do cardápio`() {
        show("lancheDaNoite")
        text("Iogurte com granola").assertIsDisplayed()
        text("Próxima refeição · Lanche da noite".uppercase()).assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-004 C01 próximo treino de amanhã com a hora`() {
        show()
        text("Treino A — Peito e tríceps").performScrollTo().assertIsDisplayed()
        text("Próximo treino · Amanhã 18:00".uppercase()).performScrollTo().assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-005 C01 a entrada do assistente abre o Assistente`() {
        show()
        compose.onNodeWithTag(HomeTags.ASSISTANT).performScrollTo().performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Assistant), navigated)
    }

    @Test fun `RF-INI-RESUMO-006 C01 sem o Assistente lançado não há entrada nem passo`() {
        show("familiaNova", launched = HomeLaunched(assistant = false))
        compose.onNodeWithTag(HomeTags.ASSISTANT).assertDoesNotExist()
        text("Falar com o assistente").assertDoesNotExist()
        text("Cadastrar a primeira receita").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-006 C01 Alimentação escondida no ambiente não lê nem mostra cardápio e receitas`() {
        var menuReads = 0
        var recipeReads = 0
        val fake = FakeHomeGateway("familiaNova")
        val counting = object : HomeGateway by fake {
            override suspend fun weekMenu(familyId: String, weekStart: java.time.LocalDate) = fake.weekMenu(familyId, weekStart).also { menuReads++ }
            override suspend fun recipes(familyId: String) = fake.recipes(familyId).also { recipeReads++ }
        }
        show("familiaNova", launched = HomeLaunched(menu = false, recipes = false), gateway = counting)
        text("Ainda não há cardápio para esta semana").assertDoesNotExist()
        text("Cadastrar a primeira receita").assertDoesNotExist()
        text("Cadastrar o primeiro treino").assertIsDisplayed()
        assertEquals(0, menuReads)
        assertEquals(0, recipeReads)
    }

    @Test fun `RF-INI-RESUMO-007 C01 o treino que falha mostra o erro no lugar dele e o resto aparece`() {
        show("erroTreino")
        text("Não foi possível carregar o treino").assertIsDisplayed()
        text("Salada de grão-de-bico").assertIsDisplayed()
        text("Tentar de novo").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-007 C04 sem conexão a ação do aviso de cardápio não abre e explica`() {
        online.set(false)
        show("avisoDispensado")
        text("Revisar cardápio").performClick()
        compose.waitForIdle()
        assertTrue(navigated.isEmpty())
        text("Sem conexão. Tente quando estiver online").assertIsDisplayed()
    }

    @Test fun `RF-INI-PASSOS-001 C01 família recém-criada vê os quatro passos`() {
        show("familiaNova")
        text("Primeiros passos").assertIsDisplayed()
        listOf("Adicionar membros", "Cadastrar a primeira receita", "Cadastrar o primeiro treino", "Falar com o assistente").forEach { text(it).assertIsDisplayed() }
        text("Cadastrar a primeira receita").performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.RecipeCreate), navigated)
    }

    @Test fun `RF-INI-PASSOS-002 C01 o passo feito sai da lista`() {
        show("passoFeito")
        text("Cadastrar a primeira receita").assertDoesNotExist()
        text("Cadastrar o primeiro treino").assertIsDisplayed()
    }

    @Test fun `RF-INI-PASSOS-003 C01 dispensar esconde os primeiros passos`() {
        show("familiaNova")
        compose.onNodeWithTag(HomeTags.STEPS).assertIsDisplayed()
        compose.onNode(hasText("Dispensar") and hasAnyAncestor(hasTestTag(HomeTags.STEPS)), useUnmergedTree = true).performClick()
        compose.waitForIdle()
        compose.onNodeWithTag(HomeTags.STEPS).assertDoesNotExist()
        assertEquals(true, preferences.state.value.preferences.firstStepsDismissed?.value)
    }

    @Test fun `RF-INI-ATALHO-001 C02 os atalhos escolhidos aparecem e o de seção abre a seção`() {
        val shortcuts = HomeShortcuts.resolve(listOf("nutrition/recipes", "health/measurements"), MfpDestination.defaultOrder)
        show("comAtalhos", shortcuts = shortcuts)
        text("Atalhos").performScrollTo().assertIsDisplayed()
        text("Receitas").assertIsDisplayed()
        text("Medidas").performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Measurements), navigated)
    }

    @Test fun `RF-INI-RESUMO-008 C01 os cartões vêm na ordem passos, aviso, refeição, treino`() {
        show()
        val y = listOf(HomeTags.NOTICE, HomeTags.MEAL, HomeTags.WORKOUT).map { compose.onNodeWithTag(it).fetchSemanticsNode().boundsInRoot.top }
        assertEquals(y.sorted(), y)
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

    @Test fun `RF-INI-RESUMO-003 C02 ao trocar de janela mostra o almoço`() {
        show(clock = at(12, 30))
        text("Frango ao curry com arroz").assertIsDisplayed()
        text("Salada de grão-de-bico").assertDoesNotExist()
    }

    @Test fun `RF-INI-RESUMO-003 C03 às 21h59 ainda é o jantar`() {
        show(clock = at(21, 59))
        text("Salada de grão-de-bico").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-003 C04 a janela que não está no cardápio mostra a próxima do cardápio`() {
        // 16:00, lanche da tarde: o cardápio só tem almoço e jantar; vem o jantar.
        show(clock = at(16))
        text("Salada de grão-de-bico").assertIsDisplayed()
    }

    @Test fun `RF-INI-RESUMO-003 C08 semana sem cardápio não mostra a refeição`() {
        show("familiaNova")
        compose.onNodeWithTag(HomeTags.MEAL).assertDoesNotExist()
    }

    @Test fun `RF-INI-RESUMO-004 C02 sem plano de treino não mostra o cartão`() {
        show("familiaNova")
        compose.onNodeWithTag(HomeTags.WORKOUT).assertDoesNotExist()
    }

    @Test fun `RF-INI-RESUMO-004 C03 o treino lido é só o do próprio membro`() {
        val members = mutableListOf<String>()
        val fake = FakeHomeGateway(null)
        val counting = object : HomeGateway by fake {
            override suspend fun workoutPlan(familyId: String, memberId: String) = fake.workoutPlan(familyId, memberId).also { members += memberId }
        }
        show(gateway = counting)
        text("Treino A — Peito e tríceps").performScrollTo().assertIsDisplayed()
        assertEquals(setOf("M-GUILHERME"), members.toSet())
    }

    @Test fun `RF-INI-RESUMO-007 C05 carregando pela primeira vez mostra os marcadores`() {
        show("carregando")
        compose.onNodeWithTag(HomeTags.LOADING).assertIsDisplayed()
    }

    @Test fun `RF-INI-PASSOS-001 C02 cada passo leva à tela certa`() {
        show("familiaNova")
        listOf("Adicionar membros", "Cadastrar a primeira receita", "Cadastrar o primeiro treino", "Falar com o assistente").forEach { text(it).performClick() }
        assertEquals(listOf(MfpRoute.Family, MfpRoute.RecipeCreate, MfpRoute.Workouts, MfpRoute.Assistant), navigated)
    }

    @Test fun `RF-INI-PASSOS-002 C02 treino cadastrado tira o passo do treino`() {
        val fake = FakeHomeGateway("familiaNova")
        show("familiaNova", gateway = object : HomeGateway by fake {
            override suspend fun ownWorkouts(familyId: String, memberId: String) = com.myfamilypal.core.common.MfpResult.Success(1)
        })
        text("Cadastrar o primeiro treino").assertDoesNotExist()
        text("Adicionar membros").assertIsDisplayed()
    }

    @Test fun `RF-INI-PASSOS-002 C03 todos os passos concluídos escondem a área`() {
        show()
        compose.onNodeWithTag(HomeTags.STEPS).assertDoesNotExist()
    }

    @Test fun `RF-INI-PASSOS-003 C02 dispensar vale só para quem dispensou`() {
        // Guilherme dispensou nas preferências dele; Ana, com as próprias preferências (ADR-0070), ainda vê os passos.
        kotlinx.coroutines.runBlocking { MemberPreferencesStore { Instant.parse("2026-12-08T22:30:00Z") }.update(firstStepsDismissed = true) }
        show("familiaNova")
        compose.onNodeWithTag(HomeTags.STEPS).assertIsDisplayed()
        assertEquals(null, preferences.state.value.preferences.firstStepsDismissed?.value)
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
}
