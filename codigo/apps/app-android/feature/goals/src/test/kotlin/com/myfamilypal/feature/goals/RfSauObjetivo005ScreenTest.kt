package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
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
        }
        app.goals()
        app.sees("Chegar a 82 kg", "Supino com 80 kg")
    }
}
