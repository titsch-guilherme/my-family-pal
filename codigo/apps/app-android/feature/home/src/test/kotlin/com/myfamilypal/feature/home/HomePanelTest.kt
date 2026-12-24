package com.myfamilypal.feature.home

import androidx.compose.foundation.layout.Column
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.designsystem.components.MfpWidgetGrid
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.home.adapters.inbound.HomePanel
import com.myfamilypal.feature.home.adapters.inbound.HomeTags
import com.myfamilypal.feature.home.adapters.inbound.Load
import com.myfamilypal.feature.home.adapters.inbound.PanelEnergy
import com.myfamilypal.feature.home.adapters.inbound.PanelFirstLoad
import com.myfamilypal.feature.home.adapters.inbound.PanelTags
import com.myfamilypal.feature.home.adapters.inbound.PanelUiState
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
        assertEquals(listOf(MfpRoute.Diary(), MfpRoute.Goals), opened)
    }

    @Test fun `RF-INI-PAINEL-004 C02 voltar ao treino em andamento`() {
        show(panelOf("treinoEmAndamento"))
        compose.onNodeWithTag(PanelTags.WORKOUT_TODAY).performClick()
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutSession(workoutId = "W-TREINO-A")), opened)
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
