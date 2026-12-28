package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-006, mocked layer (DEC-261): recording for a dependent and by himself, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso006Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso006ScreenTest {
    @get:Rule val compose = createComposeRule()

    private fun record(app: HealthScreens) {
        app.goal("g-theo-swim")
        app.tap("Registrar")
        app.type("Nado contínuo", "40")
        app.tap("Salvar registro")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C01 Responsável registra - with Guilherme as the author`() {
        val app = HealthScreens(compose)
        record(app)
        assertEquals("guilherme", app.state.entries.single { it.memberId == "theo" && it.value == 40.0 }.authorId)
        app.seesPart("Você é responsável por ele")
        app.sees("Hoje, 8 dez · registrado por você")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C02 Dependente com conta registra o próprio - with Theo as the author`() {
        val app = HealthScreens(compose, World(viewer = "theo"))
        record(app)
        assertEquals("theo", app.state.entries.single { it.memberId == "theo" && it.value == 40.0 }.authorId)
        app.sees("40 m", "Hoje, 8 dez")
        // Only him to choose: "De quem são os dados" is not there (RN-SAU-OBJETIVO-008).
        assertFalse(app.hasControl("Você"))
        app.measures()
        assertFalse(app.hasControl("Você"))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C03 Dependente não registra de outro - no one else is offered and the service refuses`() {
        val app = HealthScreens(compose, World(viewer = "theo"))
        app.measures("guilherme")
        assertFalse(app.hasControl("Guilherme"))
        assertFalse(app.hasControl("Marina"))
        val refused = runBlocking { app.world.gateway.recordProgress(RecordProgressCommand("guilherme", FakeState.WEIGHT, 80.0, app.state.today, null)) }
        assertIs<MfpError.Forbidden>(refused.error())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-006) C04 Quem não é da família - the dependent is not offered and nothing is recorded`() {
        val app = HealthScreens(compose, World { members.removeAll { it.id == "theo" } })
        val before = app.state.entries.size
        app.goals()
        app.sees("Chegar a 78 kg")
        assertFalse(app.hasControl("Theo"))
        val refused = runBlocking { app.world.gateway.recordProgress(RecordProgressCommand("theo", FakeState.SWIM_CONTINUOUS, 40.0, app.state.today, null)) }
        refused.error()
        assertEquals(before, app.state.entries.size)
    }
}
