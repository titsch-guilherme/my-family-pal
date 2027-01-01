package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.domain.GoalStatus
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowDialog

/**
 * RF-SAU-OBJETIVO-006, mocked layer (DEC-261): deleting a goal, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauObjetivo006Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauObjetivo006ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-OBJETIVO-006) C01 Objetivo sem registros além do inicial - a simple confirmation removes the goal and its entry`() {
        val app = HealthScreens(compose, World { entries.removeAll { it.metric == FakeState.WAIST && it.id != "e-waist-start" } })
        app.goal("g-waist")
        app.tap("Mais ações")
        app.tap("Excluir")
        app.sees("Excluir “Reduzir a cintura para 86 cm”?", "O objetivo só tem o registro de partida, que também será apagado.")
        app.doesNotSee("Entendo que")
        app.tap("Excluir")
        assertTrue(app.state.goals.none { it.id == "g-waist" })
        assertTrue(app.state.entries.none { it.id == "e-waist-start" })
        // The goal's screen closed: the app says it, once, over the one the person goes back to (DIV-2655).
        assertEquals(1, app.backs)
        assertEquals(listOf("Objetivo excluído."), app.notices)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) C02 Objetivo com histórico - says how many entries go, offers to archive and asks to acknowledge`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("Mais ações")
        app.tap("Excluir")
        app.sees("Excluir “Chegar a 78 kg”?")
        app.seesPart("Os 10 registros de peso", "não pode ser desfeito")
        assertTrue(app.hasControl("Arquivar"))
        app.control("Excluir").assertIsNotEnabled()
        app.tap("Entendo que os 10 registros serão apagados")
        app.tap("Excluir")
        assertTrue(app.state.goals.none { it.id == "g-weight" })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) C02 Objetivo com histórico - the system back gives up without deleting or archiving`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("Mais ações")
        app.tap("Excluir")
        app.sees("Excluir “Chegar a 78 kg”?")
        compose.runOnIdle { @Suppress("DEPRECATION") ShadowDialog.getShownDialogs().last { it.isShowing }.onBackPressed() }
        compose.waitForIdle()
        app.doesNotSee("Excluir “Chegar a 78 kg”?")
        assertEquals(GoalStatus.Active, app.state.goals.single { it.id == "g-weight" }.status)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) C02 Objetivo com histórico - Cancelar closes without deleting or archiving`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("Mais ações")
        app.tap("Excluir")
        app.tap("Cancelar")
        app.doesNotSee("Excluir “Chegar a 78 kg”?")
        assertEquals(GoalStatus.Active, app.state.goals.single { it.id == "g-weight" }.status)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-006) C01 Objetivo sem registros além do inicial - deleted from the list, the list says it`() {
        val app = HealthScreens(compose, World { entries.removeAll { it.metric == FakeState.WAIST && it.id != "e-waist-start" } })
        app.goals()
        app.control("Reduzir a cintura para 86 cm").fetchSemanticsNode().config[androidx.compose.ui.semantics.SemanticsActions.CustomActions].first().action()
        app.settle()
        app.tap("Excluir")
        app.tap("Excluir")
        assertTrue(app.state.goals.none { it.id == "g-waist" })
        app.sees("Objetivo excluído.")
    }
}
