package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.domain.GoalStatus
import kotlin.test.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-OBJETIVO-005, mocked layer (DEC-261): completing, archiving and reactivating, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauObjetivo005Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauObjetivo005ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-OBJETIVO-005) C01 Alvo atingido - the state only changes when the person accepts`() {
        val app = HealthScreens(compose)
        app.goals()
        app.tap("Nadar 2 km contínuos")
        app.sees("Você chegou a 2.000 m!")
        app.tap("Agora não")
        assertEquals(GoalStatus.Active, app.world.goal("g-swim-2k").status)
        app.tap("Nadar 2 km contínuos")
        app.tap("Concluir objetivo")
        assertEquals(GoalStatus.Completed, app.world.goal("g-swim-2k").status)
        app.sees("Objetivo concluído.")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-005) C01 Concluir - another goal opens with the notice still on the screen`() {
        val app = HealthScreens(compose)
        app.goals()
        app.tap("Nadar 2 km contínuos")
        app.tap("Concluir objetivo")
        app.sees("Objetivo concluído.")
        app.tap("Chegar a 78 kg")
        assertEquals("g-weight", (app.navigated.last() as MfpRoute.GoalDetail).goalId)
        app.sees("Objetivo concluído.")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-005) C02 Arquivar - leaves the list for Arquivados, with the history kept`() {
        val app = HealthScreens(compose)
        val entries = app.state.entries.toList()
        app.goal("g-weight")
        app.tap("Mais ações")
        app.tap("Arquivar")
        assertEquals(GoalStatus.Archived, app.world.goal("g-weight").status)
        assertEquals(entries, app.state.entries.toList())
        app.sees("Objetivo arquivado.")
        app.goals()
        app.doesNotSee("Chegar a 78 kg")
        app.tap("Arquivados")
        app.sees("Chegar a 78 kg", "Objetivos arquivados guardam o histórico. Abra um para reativar.")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-005) C03 Reativar - a completed and an archived goal go back to active`() {
        val app = HealthScreens(compose)
        for (id in listOf("g-weight-82", "g-bench")) {
            app.goal(id)
            app.tap("Mais ações")
            app.tap("Reativar")
            assertEquals(GoalStatus.Active, app.world.goal(id).status)
            app.sees("Objetivo reativado.")
        }
        app.goals()
        app.sees("Chegar a 82 kg", "Supino com 80 kg")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-005) C03 Reativar - the only archived goal goes back to the active list, with no closed tab left open (DIV-226)`() {
        val app = HealthScreens(compose, World(prepare = { goals.replaceAll { if (it.id == "g-weight-82") it.copy(status = GoalStatus.Active, statusChangedAt = null) else it } }))
        app.goals()
        app.tap("Arquivados")
        app.sees("Supino com 80 kg")
        // The card's "Mais ações" is an accessibility action, as TalkBack offers it.
        app.control("Supino com 80 kg").fetchSemanticsNode().config[androidx.compose.ui.semantics.SemanticsActions.CustomActions].first().action()
        app.settle()
        app.world.gateway.laggingReads = 1
        app.tap("Reativar")
        app.settle()
        assertEquals(GoalStatus.Active, app.world.goal("g-bench").status)
        app.sees("Supino com 80 kg", "Chegar a 78 kg")
        app.doesNotSee("Objetivos arquivados guardam o histórico. Abra um para reativar.")
    }
}
