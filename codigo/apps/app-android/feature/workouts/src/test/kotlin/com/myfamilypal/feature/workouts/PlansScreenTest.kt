package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performSemanticsAction
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.STRENGTH_PLAN
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.WHOLE_BODY_PLAN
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

/** Out of the plan (RF-SAU-TREINO-017) and the plans of the family (RF-SAU-TREINO-018), over the in-memory store. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class PlansScreenTest {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }
    private fun plan(member: String = GUILHERME) = world.store.plans.getValue(member)

    private fun takeOut(workout: String) {
        x.tap(workout)
        x.tapLabel("Ações do treino")
        x.tap("Tirar do plano")
    }

    private fun plans(member: String = GUILHERME) { world.store.seedSavedPlans(); x.open(MfpRoute.WorkoutPlans(member)) }

    @Test
    fun `(RF-SAU-TREINO-017) C01 Tirar do plano por estrutura`() {
        x.plan()
        takeOut("Pernas 1")
        x.sees("Tirar “Pernas 1” do plano?", "O ciclo fica com 7 dias e os dias seguintes mudam de número. O treino e as sessões ficam, em Treinos livres.")
        x.tap("Tirar do plano")
        assertEquals(listOf("w-push1", "w-pull1", null, "w-push2", "w-pull2", "w-legs2", null), plan().cycle)
        assertTrue(LEGS1 in world.store.workouts)
        x.sees("Pernas 1 saiu do plano e está em Treinos livres.")
        x.doesNotSee("Outros treinos")
    }

    @Test
    fun `(RF-SAU-TREINO-017) C01 Tirar do plano por estrutura, o ciclo fica com 1 dia (DIV-224)`() {
        world.store.plans[GUILHERME] = plan().copy(cycle = listOf("w-push1", "w-pull1"), lastDonePosition = null)
        x.plan()
        takeOut("Empurrar 1")
        x.seesPart("O ciclo fica com 1 dia e os dias seguintes")
    }

    @Test
    fun `(RF-SAU-TREINO-017) C02 Tirar do plano semanal`() {
        x.plan("Marina")
        takeOut("B — Pernas e glúteos")
        x.sees("Esse dia passa a ser folga. O treino e as sessões ficam, em Treinos livres.")
        x.tap("Tirar do plano")
        assertNull(plan(MARINA).weekly[DayOfWeek.WEDNESDAY])
        assertTrue("w-marina-b" in world.store.workouts)
    }

    @Test
    fun `(RF-SAU-TREINO-017) C03 Ultimo treino do ciclo`() {
        world.store.plans[GUILHERME] = plan().copy(cycle = listOf("w-push1", null), lastDonePosition = null)
        x.plan()
        takeOut("Empurrar 1")
        x.tap("Tirar do plano")
        x.sees("O plano precisa de ao menos um treino", "Para deixar de seguir o plano de treino, arquive-o. Os treinos continuam em Treinos livres.")
        assertEquals(2, plan().cycle.size)
        x.tap("Arquivar plano de treino")
        x.tap("Arquivar")
        assertNull(world.store.plans[GUILHERME])
        x.sees("Sem plano de treino")
    }

    @Test
    fun `(RF-SAU-TREINO-017) C04 O proximo continua certo`() {
        fun last(cycle: List<String?>, last: Int?, removed: Int) = Plans.removeDay(WorkoutPlan("p", "m", "P", PlanModel.Cycle, cycle = cycle, lastDonePosition = last), removed)!!.lastDonePosition
        val cycle = listOf("a", "b", "c", null)
        assertEquals("the last done moves with its workout", 0, last(cycle, 1, 0))
        assertEquals(1, last(cycle, 1, 2))
        assertEquals("the removed one was the last done: the one before", 0, last(cycle, 1, 1))
        assertEquals("the first one: the end of the cycle", 2, last(cycle, 0, 0))
        assertNull(last(cycle, null, 0))
        assertNull(Plans.removeDay(WorkoutPlan("p", "m", "P", PlanModel.Cycle, cycle = listOf("a", null)), 0))
    }

    @Test
    fun `(RF-SAU-TREINO-018) C01 Tela de planos de treino`() {
        x.plan()
        x.tapLabel("Ações do plano de treino")
        x.tap("Planos de treino")
        assertEquals(MfpRoute.WorkoutPlans(GUILHERME), x.navigated.single())
        plans()
        x.sees("Empurrar, puxar e pernas", "Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas", "Força em 5 dias", "Corpo todo 3 vezes", "Mobilidade de quadril")
        x.seesPart("Você · Por estrutura · Ciclo de 6 dias · 5 treinos, 1 folga · guardado em 2 de nov", "Marina · Por dia da semana · 3 treinos")
        compose.onNodeWithText("5 exercícios · cerca de 20 min · há 9 dias", substring = true, useUnmergedTree = true).performScrollTo().assertIsDisplayed()
    }

    @Test
    fun `(RF-SAU-TREINO-018) C02 Arquivar o plano ativo`() {
        plans()
        x.tap("Arquivar")
        x.sees("Arquivar “Empurrar, puxar e pernas”?", "Ele fica nos planos guardados da família, e você pode voltar a ele quando quiser. Os 6 treinos continuam em Treinos livres.")
        val buttons = compose.onAllNodes(androidx.compose.ui.test.hasText("Arquivar") and androidx.compose.ui.test.hasClickAction())
        buttons[buttons.fetchSemanticsNodes().lastIndex].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        compose.waitForIdle()
        assertNull(world.store.plans[GUILHERME])
        assertEquals("back to Treinos", 1, x.backs)
        x.plan()
        x.sees("Empurrar, puxar e pernas foi guardado. Os treinos dele estão em Treinos livres.", "Sem plano de treino", "Criar plano de treino", "Escolher plano de treino", "Empurrar 1")
    }

    @Test
    fun `(RF-SAU-TREINO-018) C03 Escolher um plano guardado proprio`() {
        plans()
        x.tap("Força em 5 dias")
        x.sees("Dia 4 · Folga", "Dia 1 · Supino e ombros · 7 exercícios", "Ele volta como estava, com o histórico. O plano de treino de agora fica guardado.")
        x.tap("Usar este plano de treino")
        assertEquals(STRENGTH_PLAN, plan().id)
        assertTrue(world.store.savedPlans.any { it.first.name == "Empurrar, puxar e pernas" })
        assertEquals(1, x.backs)
    }

    @Test
    fun `(RF-SAU-TREINO-018) C04 Escolher o plano guardado de outra pessoa`() {
        plans()
        val original = world.store.savedPlans.first { it.first.id == WHOLE_BODY_PLAN }
        x.tap("Corpo todo 3 vezes")
        x.sees("Seg · Corpo todo A · 6 exercícios", "Você recebe uma cópia independente, sem o histórico de Marina. O plano original não muda, e o seu de agora fica guardado.")
        x.doesNotSee("Excluir plano de treino")
        x.tap("Usar uma cópia")
        assertEquals("Corpo todo 3 vezes" to WHOLE_BODY_PLAN, plan().name to plan().copiedFrom)
        assertTrue(original in world.store.savedPlans)
        assertTrue(plan().weekly.values.filterNotNull().all { world.workout(it).memberId == GUILHERME })
    }

    @Test
    fun `(RF-SAU-TREINO-018) C05 Excluir um plano guardado`() {
        plans()
        x.tap("Força em 5 dias")
        x.tap("Excluir plano de treino")
        x.sees("Excluir “Força em 5 dias”?", "O plano de treino some dos planos guardados. Os 5 treinos e as sessões ficam, em Treinos livres.")
        x.tap("Excluir")
        assertFalse(world.store.savedPlans.any { it.first.id == STRENGTH_PLAN })
        assertTrue("w-f-1" in world.store.workouts)
        x.doesNotSee("Força em 5 dias")
        x.sees("Supino e ombros")
    }

    @Test
    fun `(RF-SAU-TREINO-018) C06 Dependente`() {
        world.store.archive(THEO)
        plans(THEO)
        x.seesPart("Theo · Por estrutura · Ciclo de 3 dias")
        // A dependent sees only their own.
        world.signInAs(THEO)
        x.open(MfpRoute.WorkoutPlans(THEO))
        x.doesNotSee("Força em 5 dias", "Corpo todo 3 vezes")
    }
}
