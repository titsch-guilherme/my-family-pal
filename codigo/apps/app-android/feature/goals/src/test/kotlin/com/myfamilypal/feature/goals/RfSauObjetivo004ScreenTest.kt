package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.createComposeRule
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
 * RF-SAU-OBJETIVO-004, mocked layer (DEC-261): "Editar objetivo", drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauObjetivo004Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauObjetivo004ScreenTest {
    @get:Rule val compose = createComposeRule()

    private fun edit(): HealthScreens = HealthScreens(compose).apply {
        goal("g-weight")
        tap("Mais ações")
        tap("Editar nome, alvo ou prazo")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-004) C01 Alterar alvo - the percent follows the new target and the entries stay`() {
        val app = edit()
        val before = app.state.entries.toList()
        app.type("Alvo", "80")
        app.tap("Salvar")
        assertEquals(80.0, app.world.goal("g-weight").target)
        assertEquals(before, app.state.entries.toList())
        app.sees("Objetivo atualizado.")
        app.sees("77% concluído", "80 kg")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-004) C01 Alterar alvo - with the service still reading the old goal, the screen waits for the new target (DIV-225)`() {
        val app = edit()
        app.world.gateway.laggingReads = 2
        app.type("Alvo", "80")
        app.tap("Salvar")
        app.settle()
        app.sees("77% concluído", "80 kg")
    }

    @Test
    fun `(RF-SAU-OBJETIVO-004) C02 Tipo e unidade - not offered, and the start is locked`() {
        val app = edit()
        app.sees("Editar objetivo", "Valor de partida", "Para corrigir, edite o primeiro registro no histórico.")
        app.doesNotSee("Peso corporal", "Medida corporal", "Desempenho", "Unidade")
        assertFalse(app.accepts("Valor de partida"))
        assertTrue(app.accepts("Alvo"))
    }

    @Test
    fun `(RF-SAU-OBJETIVO-004) C03 Sair sem salvar - with the target changed it asks, and both answers hold`() {
        val app = edit()
        app.type("Alvo", "80")
        app.tap("Voltar")
        app.sees("Descartar o que você mudou?")
        app.tap("Continuar editando")
        app.field("Alvo").assertTextContains("80")
        app.tap("Voltar")
        app.tap("Descartar")
        app.doesNotSee("Editar objetivo")
        assertEquals(78.0, app.world.goal("g-weight").target)
    }

    @Test
    fun `(RF-SAU-OBJETIVO-004) C03 Sair sem salvar - with nothing changed it leaves at once`() {
        val app = edit()
        app.tap("Voltar")
        app.doesNotSee("Descartar o que você mudou?", "Editar objetivo")
    }
}
