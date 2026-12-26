package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performSemanticsAction
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.INVERTED_ROW
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.LocalDate

/** The exercise screens (RF-SAU-EXERCICIO-002 to -006), mocked layer (DEC-261): drawn over the in-memory store, on a tall phone. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2400dp")
class ExerciseScreenTest {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }
    private val name = "Pullover com halter"

    @Test
    fun `(RF-SAU-EXERCICIO-002) C01 Detalhe de um exercicio base na tela`() {
        x.detail(PULLOVER, GUILHERME)
        x.label("Ilustração do exercício").assertExists()
        x.sees(name, "Músculos", "Principal: costas, peito", "Equipamento", "Como fazer", "Este app não substitui orientação de um profissional de educação física.")
        x.sees(*world.exercise(PULLOVER).steps.toTypedArray())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-002) C02 Atalho para o historico na tela`() {
        x.detail(PULLOVER, GUILHERME)
        x.sees("Sua última vez", "1RM estimado: 19,5 kg")
        x.tap("Ver histórico")
        assertEquals(MfpRoute.ExerciseHistory(PULLOVER, GUILHERME), x.navigated.single())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C01 Criar na tela`() {
        x.open(MfpRoute.ExerciseCreate(name = "Subida no degrau com mochila"))
        x.tap("Mais…")
        x.tap("Quadríceps")
        x.sees("Outro", "Carga e repetições")
        x.tap("Salvar e adicionar")
        val made = world.store.family.single { it.name == "Subida no degrau com mochila" }
        assertEquals(ExerciseOrigin.Family to LogType.WeightReps, made.origin to made.logType)
        // For everybody at home, with the badge.
        world.signInAs(MARINA)
        x.open(MfpRoute.ExerciseLibrary(memberId = MARINA))
        x.fill("Buscar exercício", "Subida no degrau")
        x.sees("Subida no degrau com mochila", "Da família")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C02 Campos minimos na tela`() {
        val before = world.store.family.toList()
        x.open(MfpRoute.ExerciseCreate())
        // Without a name there is nothing to save; "Como registrar" always has a value on this screen.
        compose.onNode(hasText("Salvar e adicionar") and hasClickAction()).assertIsNotEnabled()
        x.fill("Nome", "   ")
        compose.onNode(hasText("Salvar e adicionar") and hasClickAction()).assertIsNotEnabled()
        assertEquals(before, world.store.family.toList())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C03 Sem grupo muscular na tela`() {
        x.open(MfpRoute.ExerciseCreate())
        x.fill("Nome", "Alongamento livre")
        x.tap("Salvar e adicionar")
        val made = world.store.family.single { it.name == "Alongamento livre" }
        assertTrue(made.primaryMuscles.isEmpty())
        x.detail(made.id, GUILHERME)
        x.sees("Alongamento livre", "Exercício da família")
        x.doesNotSee("Músculos", "Principal")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-003) C05 Exercicio por tempo na tela`() {
        x.open(MfpRoute.ExerciseCreate(name = "Cadeirinha na parede"))
        x.tapLabel("Como registrar")
        x.tap("Tempo com contagem regressiva")
        x.sees("O tempo é a meta: conta para baixo e avisa no fim, como a prancha.")
        x.tap("Salvar e adicionar")
        val made = world.store.family.single { it.name == "Cadeirinha na parede" }
        assertEquals(LogType.Duration to TimerMode.Countdown, made.logType to made.timer)
        x.detail(made.id, GUILHERME)
        x.sees("Tempo com contagem regressiva")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C01 Editar na tela`() {
        runBlocking { world.workouts.addExercises(PULL1, listOf(INVERTED_ROW)).ok() }
        val sessions = world.store.history.toMap()
        x.detail(INVERTED_ROW, GUILHERME)
        x.tapLabel("Editar")
        x.follow()
        x.sees("Editar exercício")
        x.fill("Nome", "Remada invertida")
        x.tap("Salvar")
        x.plan()
        x.tap("Puxar 1")
        x.sees("Remada invertida")
        assertEquals(sessions, world.store.history.toMap())
    }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C02 Excluir em uso na tela`() {
        runBlocking { listOf(PULL1, LEGS1).forEach { world.workouts.addExercises(it, listOf(INVERTED_ROW)).ok() } }
        x.detail(INVERTED_ROW, GUILHERME)
        x.tapLabel("Excluir")
        x.sees("Excluir “Remada invertida na mesa”?", "Ele sai de 2 treinos. As sessões já registradas ficam.")
        x.tap("Excluir")
        assertEquals(1, x.backs)
        assertTrue(world.store.workouts.values.none { w -> w.exercises.any { it.exerciseId == INVERTED_ROW } })
    }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C02 Excluir em uso - sem a contagem avisa e o toque seguinte conta de novo`() {
        runBlocking { world.workouts.addExercises(PULL1, listOf(INVERTED_ROW)).ok() }
        world.countUnavailable = true
        x.detail(INVERTED_ROW, GUILHERME)
        x.tapLabel("Excluir")
        x.sees("Não foi possível carregar. Tente de novo em instantes.")
        compose.onNodeWithText("Excluir “Remada invertida na mesa”?").assertDoesNotExist()
        world.countUnavailable = false
        x.tapLabel("Excluir")
        x.sees("Excluir “Remada invertida na mesa”?", "Ele sai de 1 treino. As sessões já registradas ficam.")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-004) C03 Exercicio base nao e editavel na tela`() {
        x.detail(PULLOVER, GUILHERME)
        x.noLabel("Editar")
        x.noLabel("Excluir")
        x.tap("Duplicar como exercício da família")
        assertEquals(MfpRoute.ExerciseCreate(copyOf = PULLOVER), x.navigated.single())
        x.follow()
        x.tap("Salvar e adicionar")
        assertEquals(PULLOVER, world.store.family.last().duplicatedFrom)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-005) C01 Historico na tela`() {
        x.history(PULLOVER, GUILHERME)
        x.sees("Sessões", "Volume")
        assertEquals("the chart option and the record", 2, x.count("Maior carga"))
        listOf("4 de nov", "11 de nov", "18 de nov", "25 de nov", "28 de nov", "2 de dez").forEach { d ->
            assertTrue(d, compose.onAllNodes(hasText(d, substring = true), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        }
        x.seesPart("14 × 12 · 14 × 12 · 14 × 12 · 14 × 10")
        compose.onNode(androidx.compose.ui.test.hasContentDescription("1RM estimado por sessão", substring = true)).assertExists()
        compose.onNode(hasText("Volume") and hasClickAction()).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        compose.waitForIdle()
        compose.onNode(androidx.compose.ui.test.hasContentDescription("Volume por sessão", substring = true)).assertExists()
    }

    private fun marinaDid(vararg sets: LoggedSet) {
        world.store.history[MARINA to PULLOVER] = mutableListOf(ExerciseSession("s-m1", LocalDate.of(2026, 12, 1), "Treino A", sets.toList()))
    }

    @Test
    fun `(RF-SAU-EXERCICIO-005) C03 Historico de outro membro na tela`() {
        marinaDid(LoggedSet(reps = 10, loadKg = 9.0))
        x.history(PULLOVER, MARINA)
        x.seesPart("Marina", "Treino A", "9 × 10")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-005) C03 Historico de outro membro na tela, dependente so o proprio`() {
        world.signInAs(THEO)
        x.history(PULLOVER, GUILHERME)
        x.doesNotSee("Sessões", "Puxar 1")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-006) C02 Lista de recordes na tela`() {
        x.history(PULLOVER, GUILHERME)
        x.sees("Recordes", "Mais repetições", "Maior volume")
        assertEquals("the chart option and the record", 2, x.count("Maior carga"))
        assertEquals(2, x.count("1RM estimado"))
        x.seesPart("numa sessão · ")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-006) C03 Primeira vez nao e recorde na tela`() {
        marinaDid(LoggedSet(reps = 10, loadKg = 9.0))
        x.history(PULLOVER, MARINA)
        x.seesPart("9 × 10")
        x.doesNotSee("Recorde")
    }
}
