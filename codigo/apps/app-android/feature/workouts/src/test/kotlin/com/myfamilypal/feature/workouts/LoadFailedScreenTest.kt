package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * DIV-2162: a screen of Treinos that could not be read offers "Tentar de novo" (RN-APP-DADOS-007), which reads it again.
 * The error had no way out, and editing a workout or creating an exercise showed an empty screen.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class LoadFailedScreenTest {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }

    /** The first read fails, "Tentar de novo" fails once more, and then it works and shows [then]. */
    private fun triesAgain(vararg then: String, open: () -> Unit) {
        world.readsFail = true
        open()
        x.sees(ERROR, RETRY)
        x.tap(RETRY)
        x.sees(ERROR, RETRY)
        world.readsFail = false
        x.tap(RETRY)
        x.doesNotSee(ERROR)
        x.sees(*then)
    }

    @Test
    fun `(RF-SAU-TREINO-001) C01 Treinos sem leitura, tentar de novo`() = triesAgain("Empurrar 1", "Puxar 1") { x.plan() }

    @Test
    fun `(RF-SAU-TREINO-018) C01 Planos de treino sem leitura, tentar de novo`() = triesAgain("Planos de treino") { x.open(MfpRoute.WorkoutPlans(GUILHERME)) }

    @Test
    fun `(RF-SAU-TREINO-004) C01 Editar treino sem leitura, tentar de novo`() = triesAgain("Salvar") { x.open(MfpRoute.WorkoutEdit(PULL1)) }

    @Test
    fun `(RF-SAU-EXERCICIO-001) C01 Biblioteca sem leitura, tentar de novo`() = triesAgain("Pullover com halter") { x.open(MfpRoute.ExerciseLibrary(memberId = GUILHERME)) }

    @Test
    fun `(RF-SAU-EXERCICIO-002) C01 Exercicio sem leitura, tentar de novo`() = triesAgain("Adicionar ao treino") { x.detail(PULLOVER, GUILHERME) }

    @Test
    fun `(RF-SAU-EXERCICIO-005) C01 Historico sem leitura, tentar de novo`() = triesAgain { x.history(PULLOVER, GUILHERME) }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C01 Criar exercicio sem leitura, tentar de novo`() = triesAgain("Como registrar") { x.open(MfpRoute.ExerciseCreate(name = "Prancha")) }

    private companion object {
        const val ERROR = "Não foi possível carregar. Tente de novo em instantes."
        const val RETRY = "Tentar de novo"
    }
}
