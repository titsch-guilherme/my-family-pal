package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-003, mocked layer (DEC-261): correcting an entry, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso003Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso003ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-PROGRESSO-003) C01 Correção - the history and the current value follow`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("81,4 kg")
        app.sees("Registro de 8 dez")
        app.type("Peso", "80,8")
        app.tap("Salvar")
        assertEquals(80.8, app.state.entries.single { it.metric == FakeState.WEIGHT && it.date == app.state.today }.value)
        app.sees("80,8 kg", "65% concluído")
        app.doesNotSee("81,4 kg")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-003) C01 Correção - with the service still reading the old entry, the screen waits for it (DIV-225)`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("81,4 kg")
        app.world.gateway.laggingReads = 2
        app.type("Peso", "80,8")
        app.tap("Salvar")
        app.settle()
        app.sees("80,8 kg", "65% concluído")
        app.doesNotSee("81,4 kg")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-003) C02 Dependente com conta vinculada - reads his entries and does not open them`() {
        val app = HealthScreens(compose, World(viewer = "m-theo"))
        app.goal("g-theo-swim")
        app.sees("Registros", "Você pode registrar o seu progresso. Para corrigir ou excluir um registro, peça ao seu responsável.")
        assertFalse(app.hasControl("35 m"))
        assertFalse(app.hasControl("30 m"))
    }
}
