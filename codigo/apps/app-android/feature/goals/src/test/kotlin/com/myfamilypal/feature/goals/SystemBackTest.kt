package com.myfamilypal.feature.goals

import androidx.activity.ComponentActivity
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The other forms of Objetivos and Medidas; the new goal is in [RfSauObjetivo002ScreenTest]. The system back does what the arrow does in a form, and loses nothing (DIV-2656). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class SystemBackTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()

    private fun back() {
        compose.runOnIdle { compose.activity.onBackPressedDispatcher.onBackPressed() }
        compose.waitForIdle()
    }

    private fun handled() = compose.runOnIdle { compose.activity.onBackPressedDispatcher.hasEnabledCallbacks() }

    @Test
    fun `(RF-SAU-OBJETIVO-004) the system back closes the edit form and stays on the goal`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("Mais ações")
        app.tap("Editar nome, alvo ou prazo")
        app.sees("Salvar")
        back()
        app.doesNotSee("Salvar")
        assertEquals(0, app.backs)
        assertFalse(handled())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) the system back goes back one step of the assessment, with what was typed`() {
        val app = HealthScreens(compose)
        app.assessment()
        assertFalse(handled(), "the first step leaves the screen")
        app.tap("Continuar")
        app.type("Peitoral", "12,0")
        app.type("Abdominal", "22,5")
        app.type("Coxa", "15,0")
        app.tap("Salvar avaliação")
        app.tap("Salvar")
        app.sees("Calcular e salvar")
        back()
        app.field("Coxa").assertTextContains("15,0")
        back()
        app.sees("Continuar")
        app.tap("Continuar")
        app.field("Peitoral").assertTextContains("12,0")
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp", fontScale = 2f)
    fun `(RF-SAU-OBJETIVO-001)(RNF-USAB-005) with the font at 200 percent the texts under the progress bar break only between words`() {
        val app = HealthScreens(compose)
        app.goals()
        fun texts() = compose.onAllNodes(SemanticsMatcher("any") { true }, useUnmergedTree = true).fetchSemanticsNodes()
        fun progress(n: List<SemanticsNode>) = cutTexts(n).filter { "%" in it }
        assertEquals(emptyList(), progress(texts()))
        app.goal("g-weight")
        app.seesPart("concluído")
        assertEquals(emptyList(), progress(texts()))
    }
}
