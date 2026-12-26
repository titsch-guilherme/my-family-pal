package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performSemanticsAction
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.domain.NewWorkouts
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.DayOfWeek

/** "Novo treino" with the name first (RF-SAU-TREINO-003 C05 to C09) and "Criar plano de treino" (RF-SAU-TREINO-010 C09). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class NewWorkoutScreenTest {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }
    private fun plan(member: String = GUILHERME) = world.store.plans.getValue(member)

    private fun choose(vararg names: String) {
        x.tap("Escolher exercícios")
        x.follow()
        names.forEach(x::pick)
        x.tap("Adicionar ${names.size}")
    }

    @Test
    fun `(RF-SAU-TREINO-003) C05 Nome antes dos exercicios`() {
        x.plan()
        x.tap("Adicionar treino")
        x.sees("Treino A", "Entra no fim do plano de treino, como Dia 9.")
        x.fill("Nome do treino", " ")
        x.tap("Escolher exercícios")
        x.sees("Digite um nome de 1 a 60 caracteres.")
        assertTrue(x.navigated.isEmpty())
        x.fill("Nome do treino", "Braços e core")
        val before = world.store.workouts.size
        x.tap("Escolher exercícios")
        assertEquals(MfpRoute.ExerciseLibrary(mode = "pick", memberId = GUILHERME, newName = "Braços e core", placement = "end"), x.navigated.single())
        x.follow()
        // Not just "Braços": the library has a filter with that name.
        x.sees("Braços e core")
        assertEquals("nothing is made before the first exercise", before, world.store.workouts.size)
    }

    @Test
    fun `(RF-SAU-TREINO-003) C06 Entra no plano por estrutura`() {
        x.plan()
        x.tap("Adicionar treino")
        x.fill("Nome do treino", "Braços")
        choose("Prancha")
        assertEquals(9, plan().cycle.size)
        assertEquals("Braços", world.workout(plan().cycle.last()!!).name)
    }

    @Test
    fun `(RF-SAU-TREINO-003) C07 Entra no plano semanal`() {
        x.plan("Marina")
        x.tap("Adicionar treino")
        x.sees("Treino D")
        // Tuesday is today and a rest day.
        choose("Prancha")
        assertEquals("tue", (x.navigated.single() as MfpRoute.ExerciseLibrary).placement)
        assertEquals("Treino D", world.workout(plan(MARINA).weekly[DayOfWeek.TUESDAY]!!).name)
    }

    @Test
    fun `(RF-SAU-TREINO-003) C07 Dia ocupado troca o treino`() {
        x.plan("Marina")
        x.tap("Adicionar treino")
        x.tapLabel("Segunda · A — Peito e tríceps")
        choose("Prancha")
        assertEquals("Treino D", world.workout(plan(MARINA).weekly[DayOfWeek.MONDAY]!!).name)
        assertTrue("the replaced workout stays, free", "w-marina-a" in world.store.workouts)
    }

    @Test
    fun `(RF-SAU-TREINO-003) C08 Treino livre`() {
        val before = plan()
        x.plan()
        x.tap("Adicionar treino")
        x.tap("Treino livre")
        choose("Prancha")
        assertNull((x.navigated.single() as MfpRoute.ExerciseLibrary).placement)
        assertEquals(before, plan())
        assertTrue(world.store.workouts.values.any { it.name == "Treino A" })
    }

    @Test
    @Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h4000dp")
    fun `(RF-SAU-TREINO-010) DIV-2176 Ciclo cheio - so oferece o que cabe`() {
        fun cycleOf(days: Int) { world.store.plans[GUILHERME] = plan().copy(cycle = List(days) { "w-push1" }, lastDonePosition = null) }
        cycleOf(27)
        x.plan()
        x.sees("Adicionar folga")
        x.tap("Adicionar treino")
        x.sees("Usar um treino que já existe")
        x.tap("Usar um treino que já existe")
        x.tap("Pernas 1")
        assertEquals(28, plan().cycle.size)
        x.doesNotSee("Adicionar folga")
        x.tap("Adicionar treino")
        x.sees("O plano de treino já tem 28 dias. Este fica em Treinos livres.")
        x.doesNotSee("Usar um treino que já existe")
    }

    @Test
    fun `(RF-SAU-TREINO-006) DIV-2176 No plano semanal nao ha folga a adicionar`() {
        x.plan("Marina")
        x.sees("Adicionar treino")
        x.doesNotSee("Adicionar folga")
    }

    @Test
    fun `(RF-SAU-TREINO-003) C09 Sem plano de treino`() {
        world.store.archive(GUILHERME)
        x.plan()
        x.tap("Novo treino")
        x.sees("Você ainda não tem um plano de treino. Ele fica em Treinos livres.")
        x.doesNotSee("Treino livre")
        choose("Prancha")
        assertNull(world.store.plans[GUILHERME])
    }

    @Test
    fun `(RF-SAU-TREINO-003) C06 O plano mudou antes de salvar - avisa e guarda como livre`() {
        x.plan()
        x.tap("Adicionar treino")
        x.tap("Escolher exercícios")
        x.follow()
        x.pick("Prancha")
        world.store.plans[GUILHERME] = plan(MARINA).copy(id = "p-new", memberId = GUILHERME, weekly = mapOf(DayOfWeek.MONDAY to "w-push1"))
        val before = world.store.workouts.size
        x.tap("Adicionar 1")
        assertEquals(before, world.store.workouts.size)
        x.tap("Adicionar 1")
        assertEquals(before + 1, world.store.workouts.size)
        assertEquals(setOf(DayOfWeek.MONDAY), plan().weekly.keys)
    }

    @Test
    fun `(RF-SAU-TREINO-010) C09 Criar plano de treino com os treinos que ja existem`() {
        world.store.archive(GUILHERME)
        x.plan()
        x.tap("Criar plano de treino")
        x.fill("Nome", "Meu plano")
        x.tap("Salvar")
        assertEquals("Meu plano" to PlanModel.Cycle, plan().name to plan().model)
        assertEquals(world.store.workouts.values.filter { it.memberId == GUILHERME }.map { it.id }.toSet(), plan().cycle.toSet())
    }

    @Test
    fun `(RF-SAU-TREINO-010) C09 Nome do plano longo demais - diz o motivo e nao salva`() {
        world.store.archive(GUILHERME)
        x.plan()
        x.tap("Criar plano de treino")
        x.fill("Nome", "x".repeat(61))
        x.tap("Salvar")
        x.sees("Digite um nome de 1 a 60 caracteres.")
        assertNull(world.store.plans[GUILHERME])
        x.fill("Nome", "x".repeat(60))
        x.tap("Salvar")
        assertEquals("x".repeat(60), plan().name)
    }

    @Test
    fun `(RF-SAU-TREINO-003) Usar um treino que ja existe`() {
        x.plan()
        x.tap("Adicionar treino")
        x.tap("Usar um treino que já existe")
        // The sheet is over the overview, which shows the same name: the row in the sheet is the last one.
        val rows = compose.onAllNodes(androidx.compose.ui.test.hasText("Puxar 2") and androidx.compose.ui.test.hasClickAction())
        rows[rows.fetchSemanticsNodes().lastIndex].performClickNow()
        assertEquals(9 to "w-pull2", plan().cycle.size to plan().cycle.last())
    }

    private fun androidx.compose.ui.test.SemanticsNodeInteraction.performClickNow() {
        performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        compose.waitForIdle()
    }

    @Test
    fun `(RF-SAU-TREINO-003) C05 A proxima letra livre`() {
        assertEquals('D', NewWorkouts.nextLetter(listOf("Treino A", "treino b", "C — Costas e ombros"), "Treino"))
        assertEquals('A', NewWorkouts.nextLetter(listOf("Braços", "Abdômen", "Treino novo"), "Treino"))
        assertEquals('B', NewWorkouts.nextLetter(listOf("A", "C"), "Treino"))
        assertNull(NewWorkouts.nextLetter(('A'..'Z').map { "Treino $it" }, "Treino"))
    }

    @Test
    fun `(RF-SAU-TREINO-003) C07 O primeiro dia de folga a partir de hoje`() {
        assertEquals(DayOfWeek.TUESDAY, NewWorkouts.firstRestDay(mapOf(DayOfWeek.MONDAY to "a"), DayOfWeek.MONDAY))
        assertEquals(DayOfWeek.MONDAY, NewWorkouts.firstRestDay(mapOf(DayOfWeek.SUNDAY to "a"), DayOfWeek.SUNDAY))
        assertEquals("a full week keeps today", DayOfWeek.FRIDAY, NewWorkouts.firstRestDay(DayOfWeek.entries.associateWith { "a" }, DayOfWeek.FRIDAY))
        assertFalse(NewWorkouts.validName("x".repeat(61)))
    }
}
