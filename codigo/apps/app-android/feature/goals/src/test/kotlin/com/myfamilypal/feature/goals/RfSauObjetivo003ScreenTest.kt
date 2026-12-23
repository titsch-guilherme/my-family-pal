package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-OBJETIVO-003, mocked layer (DEC-261): the progress of a goal, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauObjetivo003Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauObjetivo003ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-OBJETIVO-003) C01 Andamento - current, target, percent, what is missing and the chart`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.sees("Chegar a 78 kg", "Atual", "81,4 kg", "Alvo", "78 kg", "58% concluído", "Faltam", "3,4 kg")
        app.seesLabel("Peso: de ")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-003) C02 Alvo ultrapassado - 100 percent and the offer to complete`() {
        val app = HealthScreens(compose, World { entry("m-guilherme", FakeState.WEIGHT, 77.5, "2026-12-08", time = "20:00") })
        app.goals()
        app.sees("Chegar a 78 kg", "100% concluído")
        app.tap("Chegar a 78 kg")
        app.sees("Você chegou a 78 kg!")
        assertTrue(app.hasControl("Concluir objetivo"))
    }

    @Test
    fun `(RF-SAU-OBJETIVO-003) C03 Prazo - the deadline and the days left`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.sees("Prazo", "31 mar", "faltam 113 dias")
    }
}
