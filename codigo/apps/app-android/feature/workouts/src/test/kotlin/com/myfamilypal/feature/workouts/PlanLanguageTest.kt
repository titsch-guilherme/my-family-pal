package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.testing.EN_US
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.core.testing.PT_BR
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.Muscles
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals

/** DIV-2295: Treinos stays in memory while the person changes the language in Preferências, and follows it when it is back on screen. */
class PlanLanguageTest {
    @get:Rule val main = MainDispatcherRule()
    @get:Rule val portuguese = PortugueseRule()

    private val world = HealthWorld()
    private var reads = 0
    private val exercises = object : ExerciseRepository by world.store.exercises {
        override suspend fun catalog(): MfpResult<ExerciseCatalog> = MfpResult.Success(ExerciseCatalogSource.load()).also { reads++ }
    }
    private val vm = WorkoutsPlanViewModel(world.workouts, ExerciseUseCases(exercises, world.store.healthMembers))

    private fun back() = (vm.state.value as Load.Ready).value.vocabulary.muscles[Muscles.BACK]

    @Test
    fun `(RF-SAU-EXERCICIO-001) C03 os musculos do plano seguem o idioma do app`() = runTest(main.dispatcher) {
        Locale.setDefault(PT_BR)
        vm.load()
        advanceUntilIdle()
        assertEquals("Costas", back())
        val before = reads
        vm.load()
        advanceUntilIdle()
        assertEquals(before, reads, "the same language does not read the catalog again")
        Locale.setDefault(EN_US)
        vm.load()
        advanceUntilIdle()
        assertEquals("Back", back())
    }
}
