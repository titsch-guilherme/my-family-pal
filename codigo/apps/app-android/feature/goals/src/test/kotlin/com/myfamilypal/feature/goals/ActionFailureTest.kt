package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertTrue

/** A command the service refuses or does not answer is never silent, and what was typed stays (DIV-2178). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class ActionFailureTest {
    @get:Rule val compose = createComposeRule()

    /** Reads answer; writes fail while [down]. */
    private class Failing(private val real: HealthGateway) : HealthGateway by real {
        var down = true
        private fun failed() = MfpResult.Failure(MfpError.Network())
        override suspend fun createGoal(command: CreateGoalCommand) = if (down) failed() else real.createGoal(command)
        override suspend fun updateGoal(command: UpdateGoalCommand) = if (down) failed() else real.updateGoal(command)
        override suspend fun recordProgress(command: RecordProgressCommand) = if (down) failed() else real.recordProgress(command)
    }

    private lateinit var service: Failing
    private fun app(viewer: String = "guilherme") = HealthScreens(compose, World(viewer = viewer, service = { Failing(it).also { f -> service = f } }))

    @Test
    fun `(RF-SAU-OBJETIVO-002) creating a goal that fails says so, keeps the form and works on the next touch`() {
        val app = app("marina")
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Peso corporal")
        app.tap("Continuar")
        app.type("Valor de partida", "86")
        app.type("Alvo", "78")
        app.tap("Criar objetivo")
        app.sees(NOTICE)
        app.field("Alvo").assertExists()
        assertTrue(app.state.goals.none { it.memberId == "marina" })
        service.down = false
        app.tap("Criar objetivo")
        app.settle()
        assertTrue(app.state.goals.any { it.memberId == "marina" })
    }

    @Test
    fun `(RF-SAU-OBJETIVO-002) an empty start value is asked for, not swallowed`() {
        val app = app("marina")
        app.goals()
        app.tap("Criar o primeiro objetivo")
        app.tap("Peso corporal")
        app.tap("Continuar")
        app.type("Alvo", "78")
        app.tap("Criar objetivo")
        app.sees("Informe um valor maior que 0.")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-001) an entry that fails says so inside the sheet, and the notice leaves with the next one`() {
        val app = app()
        app.goal("g-weight")
        app.tap("Registrar peso")
        app.type("Peso", "80")
        app.tap("Salvar registro")
        app.sees(NOTICE)
        app.field("Peso").assertExists()
        service.down = false
        app.tap("Salvar registro")
        app.settle()
        app.doesNotSee(NOTICE)
        assertTrue(app.state.entries.any { it.value == 80.0 && it.memberId == "guilherme" })
    }

    private companion object {
        const val NOTICE = "Não foi possível concluir. Verifique a conexão e tente de novo."
    }
}
