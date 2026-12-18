package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.domain.GoalStatus
import java.time.LocalDate
import kotlin.test.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-001, mocked layer (DEC-261): recording an entry of a goal, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso001Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso001ScreenTest {
    @get:Rule val compose = createComposeRule()

    private fun record(goal: String = "g-weight"): HealthScreens = HealthScreens(compose).apply {
        goal(goal)
        tap("Registrar peso")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C01 Registro válido - saved today, and the current value and percent follow`() {
        val app = record()
        app.sees("Conta para “Chegar a 78 kg”.")
        app.type("Peso", "81")
        app.tap("Salvar registro")
        assertEquals(app.state.today, app.state.entries.single { it.value == 81.0 }.date)
        app.sees("81,0 kg", "63% concluído", "3 kg", "Hoje, 8 dez")
        app.seesPart("Registro salvo.")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C02 Data futura - refused, asking for a date up to today`() {
        val app = record()
        val before = app.state.entries.size
        app.type("Peso", "81")
        app.date("Data", LocalDate.of(2026, 12, 9))
        app.sees("A data não pode ser no futuro.")
        app.control("Salvar registro").assertIsNotEnabled()
        assertEquals(before, app.state.entries.size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C03 Valor inválido - zero, negative and empty are refused`() {
        val app = record()
        val before = app.state.entries.size
        app.control("Salvar registro").assertIsNotEnabled()
        for (value in listOf("0", "-2")) {
            app.type("Peso", value)
            app.sees("Informe um valor maior que 0.")
            app.control("Salvar registro").assertIsNotEnabled()
        }
        app.type("Peso", "")
        app.control("Salvar registro").assertIsNotEnabled()
        assertEquals(before, app.state.entries.size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C04 Registro em data anterior - placed by its date, and the latest is still the current`() {
        val app = record()
        app.type("Peso", "82")
        app.date("Data", LocalDate.of(2026, 11, 26))
        app.tap("Salvar registro")
        assertEquals(LocalDate.of(2026, 11, 26), app.state.entries.single { it.value == 82.0 }.date)
        app.sees("58% concluído")
        assertEquals(listOf("81,6 kg", "82,0 kg", "82,1 kg"), app.order("82,1 kg", "82,0 kg", "81,6 kg"))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) C05 Alvo atingido - the app says so and offers to complete`() {
        val app = record()
        app.type("Peso", "77,5")
        app.tap("Salvar registro")
        app.sees("Você chegou a 78 kg!")
        assertEquals(GoalStatus.Active, app.world.goal("g-weight").status)
        app.tap("Concluir objetivo")
        assertEquals(GoalStatus.Completed, app.world.goal("g-weight").status)
    }
}
