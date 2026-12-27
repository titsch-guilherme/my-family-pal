package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-004, mocked layer (DEC-261): deleting an entry, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso004Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso004ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-PROGRESSO-004) C01 Exclusão confirmada - removed, and the current value and the chart follow`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("81,4 kg")
        app.tap("Excluir registro")
        app.sees("Excluir o registro de 8 dez?", "81,4 kg sai do histórico, e o andamento do objetivo é recalculado.")
        app.tap("Excluir")
        assertTrue(app.state.entries.none { it.metric == FakeState.WEIGHT && it.date == app.state.today })
        app.sees("81,6 kg", "55% concluído")
        app.seesLabel("a 81,6 kg em 1 dez; alvo 78,0 kg")
        app.doesNotSee("81,4 kg")
        app.sees("Registro excluído.")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-004) C01 Exclusão confirmada - with the service still reading the entry, the screen waits for it to go (DIV-225)`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("81,4 kg")
        app.tap("Excluir registro")
        app.world.gateway.laggingReads = 2
        app.tap("Excluir")
        app.settle()
        app.sees("81,6 kg", "55% concluído")
        app.doesNotSee("81,4 kg")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-004) C02 Registro inicial - only corrected here, with the way to delete the goal`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("86,0 kg")
        app.sees("Partida do objetivo · 6 out")
        app.seesPart("para apagá-lo, exclua o objetivo")
        assertFalse(app.hasControl("Excluir registro"))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-004) C02 Registro inicial - the start of another goal of the measure is corrected, not deleted`() {
        val app = HealthScreens(compose)
        runBlocking { app.world.gateway.createGoal(CreateGoalCommand("guilherme", GoalType.BodyWeight, FakeState.WEIGHT, "Chegar a 76 kg", 81.0, 76.0, null)) }
        app.goal("g-weight")
        app.tap("81,0 kg")
        app.sees("Salvar")
        app.doesNotSee("Partida do objetivo")
        assertFalse(app.hasControl("Excluir registro"))
    }
}
