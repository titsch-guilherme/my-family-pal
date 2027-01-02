package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import kotlinx.coroutines.CompletableDeferred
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
    fun `(RN-APP-DADOS-007) Planos de treino sem leitura, tentar de novo`() = triesAgain("Planos de treino") { x.open(MfpRoute.WorkoutPlans(GUILHERME)) }

    @Test
    fun `(RN-APP-DADOS-007) Editar treino sem leitura, tentar de novo`() = triesAgain("Salvar") { x.open(MfpRoute.WorkoutEdit(PULL1)) }

    @Test
    fun `(RN-APP-DADOS-007) Biblioteca sem leitura, tentar de novo`() = triesAgain("Pullover com halter") { x.open(MfpRoute.ExerciseLibrary(memberId = GUILHERME)) }

    @Test
    fun `(RN-APP-DADOS-007) Exercicio sem leitura, tentar de novo`() = triesAgain("Duplicar como exercício da família") { x.detail(PULLOVER, GUILHERME) }

    @Test
    fun `(RN-APP-DADOS-007) Historico sem leitura, tentar de novo`() = triesAgain { x.history(PULLOVER, GUILHERME) }

    @Test
    fun `(RN-APP-DADOS-007) Criar exercicio sem leitura, tentar de novo`() = triesAgain("Como registrar") { x.open(MfpRoute.ExerciseCreate(name = "Prancha")) }

    @Test
    fun `(RN-APP-DADOS-007) Criar exercicio mostra o carregamento enquanto tenta de novo`() {
        world.readsFail = true
        x.open(MfpRoute.ExerciseCreate(name = "Prancha"))
        x.sees(ERROR, RETRY)
        world.readsFail = false
        val read = CompletableDeferred<Unit>().also { world.slowRead = it }
        x.tap(RETRY)
        x.doesNotSee(ERROR)
        compose.waitUntil(5_000) { compose.onAllNodesWithContentDescription("Carregando", substring = true).fetchSemanticsNodes().isNotEmpty() }
        read.complete(Unit)
        x.sees("Como registrar")
    }

    /** Opened with no connection, the screen says so and, when the connection returns, it shows [then] without a tap. */
    private fun opensWhenItReturns(vararg then: String, open: () -> Unit) {
        world.readsFail = true
        x.online = false
        open()
        x.sees(OFFLINE, RETRY)
        x.doesNotSee(ERROR)
        world.readsFail = false
        x.online = true
        compose.waitForIdle()
        x.doesNotSee(OFFLINE)
        x.doesNotSee(ERROR)
        x.sees(*then)
    }

    @Test
    fun `(RF-SAU-TREINO-001) C04 Abrir sem conexão e sem nada guardado`() = opensWhenItReturns("Empurrar 1", "Puxar 1") { x.plan() }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - Treinos diz que falta conexão e abre sozinho (DIV-2768)`() = opensWhenItReturns("Empurrar 1", "Puxar 1") { x.plan() }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - Planos de treino diz que falta conexão e abre sozinho (DIV-2768)`() = opensWhenItReturns("Planos de treino") { x.open(MfpRoute.WorkoutPlans(GUILHERME)) }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - Editar treino diz que falta conexão e abre sozinho (DIV-2768)`() = opensWhenItReturns("Salvar") { x.open(MfpRoute.WorkoutEdit(PULL1)) }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - a Biblioteca diz que falta conexão e abre sozinha (DIV-2768)`() = opensWhenItReturns("Pullover com halter") { x.open(MfpRoute.ExerciseLibrary(memberId = GUILHERME)) }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - o exercício diz que falta conexão e abre sozinho (DIV-2768)`() = opensWhenItReturns("Duplicar como exercício da família") { x.detail(PULLOVER, GUILHERME) }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - o histórico do exercício diz que falta conexão e abre sozinho (DIV-2768)`() = opensWhenItReturns() { x.history(PULLOVER, GUILHERME) }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - Criar exercício diz que falta conexão e abre sozinho (DIV-2768)`() = opensWhenItReturns("Como registrar") { x.open(MfpRoute.ExerciseCreate(name = "Prancha")) }

    private companion object {
        const val OFFLINE = "Sem conexão. Tente quando estiver online"
        const val ERROR = "Não foi possível carregar. Tente de novo em instantes."
        const val RETRY = "Tentar de novo"
    }
}
