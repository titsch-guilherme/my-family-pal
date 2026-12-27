package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** DIV-2098: a screen of Objetivos or Medidas that could not be read offers "Tentar de novo" (RN-APP-DADOS-007), which reads it again. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class LoadFailedScreenTest {
    @get:Rule val compose = createComposeRule()

    private var offline = true
    private var answer: CompletableDeferred<Unit>? = null
    private val app by lazy {
        HealthScreens(compose, World(service = { real ->
            object : HealthGateway by real {
                override suspend fun snapshot(): MfpResult<HealthSnapshot> {
                    answer?.await()
                    return if (offline) MfpResult.Failure(MfpError.Network()) else real.snapshot()
                }
            }
        }))
    }

    /** The first read fails, "Tentar de novo" fails once more, and then it works and shows [then]. */
    private fun triesAgain(vararg then: String, open: () -> Unit) {
        open()
        app.sees(ERROR)
        app.tap(RETRY)
        app.sees(ERROR)
        offline = false
        app.tap(RETRY)
        app.doesNotSee(ERROR)
        app.sees(*then)
    }

    @Test
    fun `(RN-APP-DADOS-007) Objetivos sem leitura, tentar de novo`() = triesAgain("Chegar a 78 kg") { app.goals() }

    @Test
    fun `(RN-APP-DADOS-007) Um objetivo sem leitura, tentar de novo`() = triesAgain("Chegar a 78 kg") { app.goal("g-weight") }

    @Test
    fun `(RN-APP-DADOS-007) Uma medida sem leitura, tentar de novo`() = triesAgain("Registrar cintura") { app.measure("circumference-waist") }

    @Test
    fun `(RN-APP-DADOS-007) Medidas sem leitura, tentar de novo`() = triesAgain("Peso") { app.measures() }

    @Test
    fun `(RN-APP-DADOS-007) Avaliacao corporal sem leitura, tentar de novo`() = triesAgain("Nova avaliação") { app.assessment() }

    @Test
    fun `(RN-APP-DADOS-007) Avaliacao corporal mostra o carregamento enquanto le de novo`() {
        app.assessment()
        offline = false
        val reading = CompletableDeferred<Unit>().also { answer = it }
        app.tap(RETRY)
        compose.mainClock.advanceTimeBy(400)
        app.doesNotSee(ERROR)
        app.seesLabel("Carregando")
        reading.complete(Unit)
        compose.waitForIdle()
        app.sees("Nova avaliação")
        assertEquals(0, app.labels("Carregando"))
    }

    private companion object {
        const val ERROR = "Não foi possível carregar. Tente de novo em instantes."
        const val RETRY = "Tentar de novo"
    }
}
