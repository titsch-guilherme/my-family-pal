package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-005, mocked layer (DEC-261): a measure without a goal, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso005Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso005ScreenTest {
    @get:Rule val compose = createComposeRule()

    private fun withoutWaistGoal() = HealthScreens(compose, World { goals.removeAll { it.id == "g-waist" } })

    @Test
    fun `(RF-SAU-PROGRESSO-005) C01 Registro só no histórico - Agora não keeps the entry`() {
        val app = withoutWaistGoal()
        app.measure("circumference-waist")
        app.tap("Registrar cintura")
        app.type("Cintura", "89,8")
        app.tap("Salvar registro")
        assertEquals(1, app.state.entries.count { it.metric == FakeState.WAIST && it.value == 89.8 })
        app.sees("89,8 cm")
        assertTrue(app.hasControl("Criar objetivo de cintura"))
        app.tap("Agora não")
        assertFalse(app.hasControl("Criar objetivo de cintura"))
        assertEquals(1, app.state.entries.count { it.metric == FakeState.WAIST && it.value == 89.8 })
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C02 Objetivo criado depois - starts from the latest entry and shows the earlier ones`() {
        val app = withoutWaistGoal()
        app.goals()
        app.tap("Novo objetivo")
        app.tap("Medida corporal")
        app.tap("Continuar")
        app.tap("Cintura")
        app.tap("Continuar")
        app.field("Valor de partida").assertTextContains("90,5")
        app.sees("Os 2 registros anteriores de cintura aparecem no histórico do objetivo.")
        app.type("Alvo", "88")
        app.tap("Criar objetivo")
        app.goal(app.state.goals.single { it.metric == FakeState.WAIST }.id)
        app.sees("Reduzir a cintura para 88 cm", "92,0 cm", "91,2 cm")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C02 Objetivo criado depois - the entry it started from does not show twice`() {
        val app = HealthScreens(compose, World {
            entries.removeAll { it.metric == FakeState.WEIGHT && it.id != "e-weight-start" }
            entries += entries.single { it.id == "e-weight-start" }.let { it.copy(id = "e-weight-before", createdAt = it.createdAt.minusSeconds(60)) }
        })
        app.goal("g-weight")
        app.sees("Registre mais valores para ver a evolução")
        app.seesLabel("Peso: um registro, 86,0 kg em 6 out")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C03 Com objetivo ativo da mesma medida - one entry counts for both goals, without asking`() {
        val app = HealthScreens(compose, World { goals += goals.first { it.id == "g-weight" }.copy(id = "g-weight-80", title = "Chegar a 80 kg", target = 80.0) })
        app.goal("g-weight")
        app.tap("Registrar peso")
        app.type("Peso", "81")
        app.tap("Salvar registro")
        assertEquals(1, app.state.entries.count { it.value == 81.0 })
        app.sees("63% concluído")
        app.goal("g-weight-80")
        app.sees("81,0 kg", "83% concluído")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C02 Objetivo criado depois - Criar objetivo on the measure opens the creation from the latest entry`() {
        val app = withoutWaistGoal()
        app.measure("circumference-waist")
        app.tap("Criar objetivo de cintura")
        app.follow()
        app.field("Valor de partida").assertTextContains("90,5")
        app.type("Alvo", "88")
        app.tap("Criar objetivo")
        assertEquals(88.0, app.state.goals.single { it.metric == FakeState.WAIST }.target)
    }

}
