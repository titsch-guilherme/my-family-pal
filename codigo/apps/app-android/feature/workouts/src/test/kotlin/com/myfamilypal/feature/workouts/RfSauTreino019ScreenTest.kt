package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performClick
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.TrainingDefaults
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-TREINO-019, mocked layer (DEC-261): the exercise picked in the library enters with the defaults of the owner of
 * the workout. Changing them (Preferências and the dependent's profile) is in `:feature:family`, `RfSauTreino019Test`.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauTreino019ScreenTest {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }
    private val mine = TrainingDefaults(sets = 4, reps = 10, durationSeconds = 45, restSeconds = 120)

    /** Searches and picks each exercise, adds them, and opens the workout to edit, where the targets show. */
    private fun add(workoutId: String, memberId: String, vararg names: String) {
        x.open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = workoutId, memberId = memberId))
        pick(*names)
        x.open(MfpRoute.WorkoutEdit(workoutId))
    }

    private fun pick(vararg names: String) {
        names.forEach { x.fill("Buscar exercício", it); x.pick(it) }
        addSelected()
    }

    private fun addSelected() {
        compose.onNode(hasText("Adicionar", substring = true) and hasClickAction()).performClick()
        compose.waitForIdle()
    }

    private fun workoutOf(memberId: String): String = world.store.workouts.values.first { it.memberId == memberId }.id

    @Test
    fun `(RF-SAU-TREINO-019) C01 Mudar os padroes na tela - o proximo entra com 4 x 10 e 2min, e os que ja estavam nao mudam`() {
        world.store.trainingDefaults[GUILHERME] = mine
        val before = world.workout(LEGS1).exercises
        add(LEGS1, GUILHERME, "Remada curvada com barra")
        val after = world.workout(LEGS1).exercises
        assertEquals(before, after.dropLast(1))
        assertEquals(List(4) { SetTarget(reps = 10) }, after.last().sets)
        assertEquals(120, after.last().restSeconds)
        assertEquals(1, x.count("4 × 10"))
    }

    @Test
    fun `(RF-SAU-TREINO-019) C02 Exercicio por tempo na tela - Prancha entra com 4 x 45 s`() {
        world.store.trainingDefaults[GUILHERME] = mine
        add(LEGS1, GUILHERME, "Prancha")
        assertEquals(1, x.count("4 × 45 s"))
    }

    @Test
    fun `(RF-SAU-TREINO-019) C03 Sem preferencia na tela - 3 x 12, 3 x 60 s por tempo e descanso de 1min30`() {
        assertTrue(world.store.trainingDefaults.isEmpty())
        add(LEGS1, GUILHERME, "Remada curvada com barra", "Prancha")
        val added = world.workout(LEGS1).exercises.takeLast(2)
        assertEquals(List(3) { SetTarget(reps = 12) }, added[0].sets)
        assertEquals(1, x.count("3 × 60 s"))
        assertEquals(listOf(90, 90), added.map { it.restSeconds })
    }

    @Test
    fun `(RF-SAU-TREINO-019) C04 Padroes de quem monta para outro na tela - o treino da Marina usa os da Marina`() {
        world.store.trainingDefaults[GUILHERME] = mine
        world.store.trainingDefaults[MARINA] = TrainingDefaults(sets = 5, reps = 8, durationSeconds = 30, restSeconds = 60)
        // A new workout for her, built by Guilherme.
        x.open(MfpRoute.ExerciseLibrary(mode = "pick", memberId = MARINA))
        val before = world.store.workouts.keys.toSet()
        pick("Prancha")
        val made = world.store.workouts.getValue((world.store.workouts.keys - before).single())
        assertEquals(MARINA, made.memberId)
        assertEquals(List(5) { SetTarget(durationSeconds = 30) }, made.exercises.single().sets)
        assertEquals(60, made.exercises.single().restSeconds)
        x.open(MfpRoute.WorkoutEdit(made.id))
        x.sees("5 × 30 s")
    }

    @Test
    fun `(RF-SAU-TREINO-019) C05 Responsavel define os do dependente na tela - o treino do Theo entra com 2 series`() {
        world.store.trainingDefaults[THEO] = TrainingDefaults.App.copy(sets = 2)
        add(workoutOf(THEO), THEO, "Prancha")
        assertEquals(1, x.count("2 × 60 s"))
    }

    @Test
    fun `(RF-SAU-TREINO-019) C08 Exercicio com cronometro na tela - Corrida entra com 1 x 20min`() {
        world.store.trainingDefaults[GUILHERME] = mine
        add(LEGS1, GUILHERME, "Corrida")
        x.sees("1 × 20:00")
    }

    @Test
    fun `(RF-SAU-TREINO-019) C01 sem conseguir ler os padroes nada entra com outro valor - a tela avisa e deixa tentar de novo`() {
        var fail = true
        val real = world.store.workoutRepository
        val repository = object : WorkoutRepository by real {
            override suspend fun trainingDefaults(memberId: String): MfpResult<TrainingDefaults> = if (fail) MfpResult.Failure(MfpError.Network()) else MfpResult.Success(mine)
        }
        var seq = 0
        val failing = WorkoutUseCases(repository, world.store.exercises, world.store.healthMembers, world.store.sessionProbe, world.store.clock) { "n-${++seq}" }
        val before = world.workout(LEGS1).exercises
        val x = LibraryScreens(compose, world, failing)
        x.open(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = LEGS1, memberId = GUILHERME))
        x.fill("Buscar exercício", "Remada curvada com barra")
        x.pick("Remada curvada com barra")
        addSelected()
        x.sees("Não foi possível concluir. Verifique a conexão e tente de novo.")
        assertEquals(before, world.workout(LEGS1).exercises)
        assertEquals(0, x.backs)
        fail = false
        addSelected()
        assertEquals(List(4) { SetTarget(reps = 10) }, world.workout(LEGS1).exercises.last().sets)
        assertEquals(1, x.backs)
    }
}
