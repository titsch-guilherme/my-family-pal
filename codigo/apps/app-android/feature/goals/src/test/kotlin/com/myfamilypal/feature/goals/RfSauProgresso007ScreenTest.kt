package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.junit4.createComposeRule
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-007, mocked layer (DEC-261): the body assessment, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso007Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2800dp")
class RfSauProgresso007ScreenTest {
    @get:Rule val compose = createComposeRule()

    private fun assess(protocol: String) = HealthScreens(compose).apply {
        assessment()
        tap(protocol)
        tap("Continuar")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C01 Avaliação de 3 dobras - three fields with how to measure and three entries of today`() {
        val app = HealthScreens(compose)
        app.assessment()
        app.control("3 dobras (Jackson e Pollock)").assertIsOn()
        app.tap("Continuar")
        app.sees("PASSO 2 DE 2 · 3 DOBRAS (HOMENS)", "Peitoral", "Abdominal", "Coxa")
        assertEquals(3, app.count("mm"))
        app.type("Peitoral", "12,0")
        app.type("Abdominal", "22,5")
        app.type("Coxa", "15,0")
        app.tap("Salvar avaliação")
        app.tap("Salvar")
        app.tap("Calcular e salvar")
        val saved = app.state.entries.filter { it.date == app.state.today && it.metric.key.startsWith("skinfold") && it.assessmentId != "a-dec8" }
        assertEquals(listOf(12.0, 22.5, 15.0), saved.map { it.value })
        assertEquals(1, saved.map { it.assessmentId }.toSet().size)
        app.sees("Dobra peitoral", "Dobra abdominal", "Dobra da coxa")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C02 Avaliação de 7 dobras - asks for the seven`() {
        val app = assess("7 dobras (Jackson e Pollock)")
        app.sees("Peitoral", "Axilar média", "Tríceps", "Subescapular", "Abdominal", "Supra-ilíaca", "Coxa")
        assertEquals(7, app.count("mm"))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C03 Circunferências - the sixteen, and the filled ones as a free assessment`() {
        val app = assess("Circunferências completas")
        app.tap("Mais 4 medidas: antebraços e panturrilhas")
        assertEquals(16, app.count("cm"))
        app.sees("Antebraço direito", "Antebraço esquerdo", "Panturrilha direita", "Panturrilha esquerda")
        app.type("Cintura", "90")
        app.type("Pescoço", "39")
        app.tap("Salvar avaliação")
        app.tap("Salvar como avaliação livre")
        app.tap("Salvar")
        assertEquals(setOf(90.0, 39.0), app.state.entries.filter { it.date == app.state.today && it.metric.key.startsWith("circumference") }.map { it.value }.toSet())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C04 Protocolo incompleto - the missing one is marked and the free assessment offered`() {
        val app = assess("3 dobras (Jackson e Pollock)")
        val before = app.state.entries.size
        app.type("Peitoral", "12,0")
        app.type("Abdominal", "22,5")
        app.tap("Salvar avaliação")
        assertEquals(1, app.count("Obrigatória no protocolo."))
        assertEquals(listOf("Coxa", "Obrigatória no protocolo."), app.order("Obrigatória no protocolo.", "Coxa"))
        assertTrue(app.hasControl("Salvar como avaliação livre"))
        assertEquals(before, app.state.entries.size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C05 Medida fora do limite - 120 mm is refused with the range`() {
        val app = assess("3 dobras (Jackson e Pollock)")
        app.type("Peitoral", "120")
        app.sees("Entre 2 e 80 mm. Confira se a medida está em milímetros.")
        app.control("Salvar avaliação").assertIsNotEnabled()
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos - the waist of the assessment moves the goal`() {
        val app = assess("Escolher as medidas")
        app.tap("Cintura")
        app.type("Cintura", "92")
        app.tap("Salvar avaliação")
        app.tap("Salvar")
        app.sees("conta para “Reduzir a cintura para 86 cm”")
        app.goal("g-waist")
        app.sees("92,0 cm", "6 cm")
    }
}
