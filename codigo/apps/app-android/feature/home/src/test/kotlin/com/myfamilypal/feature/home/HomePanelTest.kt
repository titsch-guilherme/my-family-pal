package com.myfamilypal.feature.home

import androidx.compose.foundation.layout.Column
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.designsystem.components.MfpWidgetGrid
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.home.adapters.inbound.HomePanel
import com.myfamilypal.feature.home.adapters.inbound.HomeTags
import com.myfamilypal.feature.home.adapters.inbound.Load
import com.myfamilypal.feature.home.adapters.inbound.PanelEnergy
import com.myfamilypal.feature.home.adapters.inbound.PanelFirstLoad
import com.myfamilypal.feature.home.adapters.inbound.PanelTags
import com.myfamilypal.feature.home.adapters.inbound.PanelUiState
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.fake.FakePanel
import java.time.LocalDate
import java.util.Locale
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

// The panel drawn with the prototype's sample data: what each widget says and where it goes.
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2400dp")
class HomePanelTest {
    @get:Rule val compose = createComposeRule()

    private val opened = mutableListOf<MfpRoute>()
    private var generated = 0
    private var retried = 0

    @Before fun portuguese() = Locale.setDefault(Locale.forLanguageTag("pt-BR"))

    private fun show(panel: PanelUiState) = compose.setContent {
        MfpTheme {
            MfpWidgetGrid {
                PanelEnergy(panel, opened::add)
                HomePanel(panel, opened::add, onGenerate = { generated++ }, retry = { retried++ })
            }
        }
    }

    /** [tag] says each of [texts], drawn or read out. */
    private fun says(tag: String, vararg texts: String) = texts.forEach { text ->
        val spoken = SemanticsMatcher("$tag diz \"$text\"") { node ->
            node.config.any { (_, value) -> value.toString().contains(text) }
        }
        val inside = hasTestTag(tag) or hasAnyAncestor(hasTestTag(tag))
        assertTrue("$tag não diz \"$text\"", compose.onAllNodes(inside and spoken, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
    }

    @Test fun `RF-INI-PAINEL-001 C01 o painel em andamento`() {
        show(panelOf("andamento"))
        says(PanelTags.ENERGY, "Restam 860 kcal", "1.240 de 2.100 kcal")
        says(PanelTags.DIARY, "Guilherme", "Marina", "Lia")
        says(PanelTags.MENU_TODAY, "Rascunho", "Salada de grão-de-bico")
        says(PanelTags.WORKOUT_TODAY, "18:00", "1 de 2")
        says(PanelTags.FULL_DAY, "3 de 5", "Falta o jantar e o treino")
        says(PanelTags.STREAK, "6 dias", "Família: 1 de 7 dias")
        says(PanelTags.MENU_WEEK, "7 a 13 de dezembro", "7 de 28 refeições registradas", "Escondidinho de abóbora", "Sopa de lentilha")
        says(PanelTags.WORKOUT_WEEK, "3 treinos")
        says(PanelTags.GOALS, "60%", "Chegar a 80 kg", "+1 da família")
        compose.onNodeWithTag(PanelTags.CELEBRATION).assertDoesNotExist()
    }

    @Test fun `RF-INI-PAINEL-001 C04, RF-INI-PAINEL-003 C04, RF-INI-PAINEL-005 C02 e RF-INI-PAINEL-012 C05 cada widget leva ao módulo dono`() {
        show(panelOf("andamento"))
        val owners = mapOf(
            PanelTags.MENU_TODAY to MfpRoute.MenuToday,
            PanelTags.WORKOUT_TODAY to MfpRoute.Workouts,
            PanelTags.FULL_DAY to MfpRoute.Diary(),
            PanelTags.MENU_WEEK to MfpRoute.Menu,
            PanelTags.WORKOUT_WEEK to MfpRoute.Workouts,
            PanelTags.GOALS to MfpRoute.Goals,
        )
        owners.keys.forEach { compose.onNodeWithTag(it).performClick() }
        assertEquals(owners.values.toList(), opened)
        // The section that the navigation marks.
        assertEquals(MfpDestination.Nutrition, MfpDestination.of(MfpRoute.MenuToday))
    }

    @Test fun `RF-INI-PAINEL-002 C01 e C04 um anel por membro, lido com o estado dele`() {
        show(panelOf("andamento"))
        says(PanelTags.DIARY, "59%", "meta atingida", "Guilherme, 1.240 de 2.100 calorias", "Marina, 1.800 de 1.800 calorias", "Lia, 2 de 4 refeições")
    }

    @Test fun `RF-INI-PAINEL-002 C03 tocar no membro abre o diário dele`() {
        show(panelOf("andamento"))
        compose.onNode(hasContentDescription("Marina, 1.800 de 1.800 calorias", substring = true) and hasClickAction()).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Diary(memberId = "M-MARINA")), opened)
    }

    @Test fun `RF-INI-PAINEL-003 C01 a próxima refeição em destaque`() {
        show(panelOf("andamento"))
        says(PanelTags.MENU_TODAY, "Próxima · Jantar · Salada de grão-de-bico", "Café", "Almoço", "Lanche")
    }

    @Test fun `RF-INI-PAINEL-004 C01 o treino do dia por membro`() {
        show(panelOf("andamento"))
        says(PanelTags.WORKOUT_TODAY, "1 de 2 feitos", "Guilherme 18:00", "Marina feito", "Lia folga")
    }

    /** The rose circle of the brand art is drawn in the widget. */
    private fun hasArt(tag: String): Boolean {
        val image = compose.onNodeWithTag(tag).captureToImage().toPixelMap()
        return (0 until image.width).any { x -> (0 until image.height).any { y -> image[x, y].let { it.red > 0.86f && it.red - it.blue > 0.13f && it.red - it.green > 0.1f } } }
    }

    @Test fun `RF-INI-PAINEL-005 C03 a semana sem treinos não tem a arte da marca sobre os dias, como no protótipo`() {
        show(panelOf("vazio"))
        assertTrue("o cardápio da semana vazio tem a arte", hasArt(PanelTags.MENU_WEEK))
        assertFalse("a arte cobre os dias da semana", hasArt(PanelTags.WORKOUT_WEEK))
    }

    @Test fun `RF-INI-PAINEL-005 C01 os treinos da semana`() {
        show(panelOf("andamento"))
        says(PanelTags.WORKOUT_WEEK, "3 treinos nesta semana")
    }

    @Test fun `RF-INI-PAINEL-006 C01 o andamento do objetivo`() {
        show(panelOf("andamento"))
        says(PanelTags.GOALS, "60%", "Chegar a 80 kg", "+1 da família")
    }

    @Test fun `RF-INI-PAINEL-007 C03 o dia completo diz o que falta`() {
        show(panelOf("andamento"))
        says(PanelTags.FULL_DAY, "3 de 5", "Falta o jantar e o treino")
    }

    @Test fun `RF-INI-PAINEL-007 C05 e RF-INI-PAINEL-008 C08 sem Saúde, dia e sequência dizem a falha em vez de zero`() {
        show(panelOf("erroSaude").copy(celebrating = true))
        says(PanelTags.FULL_DAY, "Não foi possível carregar o dia completo", "Tentar de novo")
        says(PanelTags.STREAK, "Não foi possível carregar a sequência", "Tentar de novo")
        compose.onAllNodesWithText("0 dias", useUnmergedTree = true).assertCountEquals(0)
        compose.onNodeWithTag(PanelTags.CELEBRATION).assertDoesNotExist()
    }

    @Test fun `RF-INI-PAINEL-009 C02 em andamento, o progresso parcial e a próxima ação`() {
        show(panelOf("andamento"))
        says(PanelTags.DIARY, "59%")
        says(PanelTags.WORKOUT_TODAY, "1 de 2 feitos")
        says(PanelTags.FULL_DAY, "3 de 5", "Falta o jantar e o treino")
        says(PanelTags.STREAK, "Complete hoje para chegar a 7")
    }

    @Test fun `RF-INI-PAINEL-009 C03 feito no dia`() {
        show(panelOf("feito"))
        says(PanelTags.DIARY, "Guilherme, 2.050 de 2.100 calorias, dia completo", "Marina, 1.790 de 1.800 calorias, dia completo")
        says(PanelTags.WORKOUT_TODAY, "2 de 2 feitos")
        says(PanelTags.FULL_DAY, "Completo")
        says(PanelTags.STREAK, "Hoje completo")
    }

    @Test fun `RF-INI-PAINEL-011 C03 o resumo do dia é só de quem está usando`() {
        show(panelOf("andamento").copy(me = "M-MARINA"))
        says(PanelTags.ENERGY, "Restam 0 kcal", "1.800 de 1.800 kcal")
        compose.onAllNodesWithText("Restam 860 kcal", useUnmergedTree = true).assertCountEquals(0)
    }

    @Test fun `RF-INI-PAINEL-011 C04 sem meta não há resumo do dia`() {
        show(panelOf("andamento").copy(me = "M-LIA"))
        compose.onNodeWithTag(PanelTags.ENERGY).assertDoesNotExist()
        compose.onNodeWithTag(PanelTags.DIARY).assertExists()
    }

    @Test fun `RF-INI-PAINEL-012 C01 e C03 o cardápio da semana, com o selo de rascunho`() {
        show(panelOf("andamento"))
        says(PanelTags.MENU_WEEK, "Rascunho", "7 a 13 de dezembro", "7 de 28 refeições registradas")
    }

    @Test fun `RF-INI-PAINEL-011 C02 acima da meta, sem o jantar faltando`() {
        show(panelOf("acimaDaMeta"))
        says(PanelTags.ENERGY, "Acima +150 kcal")
        says(PanelTags.FULL_DAY, "4 de 5", "Falta o treino")
    }

    @Test fun `RF-INI-PAINEL-007 C01 e C04 o dia feito comemora`() {
        show(panelOf("feito"))
        says(PanelTags.FULL_DAY, "Completo")
        says(PanelTags.CELEBRATION, "Dia completo!", "Sua sequência chegou a 7 dias")
        says(PanelTags.STREAK, "7 dias", "Hoje completo")
    }

    @Test fun `RF-INI-PAINEL-008 C03 a sequência zerada mostra o recorde`() {
        show(panelOf("sequenciaZerada"))
        says(PanelTags.STREAK, "0 dias", "Recorde: 12 dias")
    }

    @Test fun `RF-INI-PAINEL-009 C01 tudo vazio, com a ação que enche cada widget`() {
        show(panelOf("vazio"))
        compose.onNodeWithTag(PanelTags.ENERGY).assertDoesNotExist()
        says(PanelTags.DIARY, "Registre a primeira refeição")
        says(PanelTags.MENU_TODAY, "Sem cardápio esta semana")
        says(PanelTags.FULL_DAY, "0 de 3", "Registre 3 refeições")
        says(PanelTags.STREAK, "0 dias", "Complete o primeiro dia")
        says(PanelTags.GOALS, "Nenhum objetivo", "Criar objetivo")
        compose.onNodeWithTag(PanelTags.MENU_TODAY).performClick()
        assertEquals(1, generated)
        compose.onNodeWithTag(PanelTags.DIARY).performClick()
        compose.onNodeWithTag(PanelTags.GOALS).performClick()
        assertEquals(listOf(MfpRoute.Diary(), MfpRoute.GoalCreate), opened)
    }

    @Test fun `RF-INI-PAINEL-004 C02 voltar ao treino em andamento`() {
        show(panelOf("treinoEmAndamento"))
        compose.onNodeWithTag(PanelTags.WORKOUT_TODAY).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutSession(workoutId = "W-TREINO-A")), opened)
    }

    @Test fun `RF-INI-PAINEL-004 C02 a sessão aberta no web ou pelo assistente aparece, sem começar outra neste aparelho`() {
        val elsewhere = Load.Ready(FakePanel("treinoEmAndamento").health(SummaryPeriod.of(LocalDate.of(2026, 12, 8))))
        show(panelOf("treinoEmAndamento").copy(health = elsewhere))
        says(PanelTags.WORKOUT_TODAY, "Em andamento")
        compose.onNodeWithTag(PanelTags.WORKOUT_TODAY).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.Workouts), opened)
    }

    @Test fun `RF-INI-RESUMO-007 C01 Saúde com erro não derruba a Alimentação`() {
        show(panelOf("erroSaude"))
        says(PanelTags.WORKOUT_TODAY, "Não foi possível carregar")
        says(PanelTags.STREAK, "Não foi possível carregar a sequência")
        says(PanelTags.DIARY, "Marina")
        says(PanelTags.MENU_WEEK, "7 de 28 refeições registradas")
        compose.onNodeWithTag(PanelTags.WORKOUT_WEEK).assertDoesNotExist()
        compose.onNode(hasText("Tentar de novo") and hasAnyAncestor(hasTestTag(PanelTags.WORKOUT_TODAY)), useUnmergedTree = true).performClick()
        assertEquals(1, retried)
    }

    @Test fun `RF-APP-DADOS-001 C02 e C04 o primeiro carregamento só aparece depois de 300 ms e anuncia uma vez`() {
        compose.mainClock.autoAdvance = false
        compose.setContent { MfpTheme { Column { PanelFirstLoad(panelOf("andamento").order) } } }
        compose.mainClock.advanceTimeBy(200)
        compose.onNodeWithTag(HomeTags.LOADING).assertDoesNotExist()
        compose.mainClock.advanceTimeBy(200)
        compose.onNodeWithTag(HomeTags.LOADING).assertExists()
        val spoken = compose.onAllNodesWithContentDescription("Carregando o Início").fetchSemanticsNodes().size + compose.onAllNodesWithText("Carregando o Início").fetchSemanticsNodes().size
        assertEquals(1, spoken)
    }

    @Test fun `um widget que demora não anuncia nem mostra número`() {
        show(panelOf("andamento").copy(health = Load.Loading))
        compose.onNodeWithTag(PanelTags.FULL_DAY).assertDoesNotExist()
        compose.onNodeWithTag(PanelTags.DIARY).assertExists()
        compose.onAllNodesWithText("Carregando", substring = true).assertCountEquals(0)
    }
}
