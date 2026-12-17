package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanOverlay
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsRoute
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowDialog
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** RF-APP-TELA-002 in the plan: the sets sheet while "Pronto" is being sent (RN-APP-TELA-006). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
class RfAppTela002Test {
    @get:Rule(order = 0) val main = MainDispatcherRule(UnconfinedTestDispatcher())
    @get:Rule(order = 1) val compose = createComposeRule()

    /** The service takes its time: each save waits for [answer]. */
    private class SlowRepository(private val real: WorkoutRepository) : WorkoutRepository by real {
        val answer = CompletableDeferred<Unit>()
        var saves = 0
        override suspend fun save(workout: Workout) = run { saves++; answer.await(); real.save(workout) }
    }

    @Test
    fun `(RF-APP-TELA-002) C05 Enviando as series do plano`() {
        val world = HealthWorld()
        val slow = SlowRepository(world.store.workoutRepository)
        val workouts = WorkoutUseCases(slow, world.store.exercises, world.store.healthMembers, world.store.sessionProbe, world.store.clock) { "id" }
        val vm = WorkoutsPlanViewModel(workouts, world.exercises)
        fun overlay() = (vm.state.value as Load.Ready).value.overlay
        compose.setContent { MfpTheme { WorkoutsRoute(vm) } }
        compose.waitForIdle()
        val press = world.workout(LEGS1).exercises.first { it.exerciseId == "leg-press-45" }
        compose.runOnIdle { vm.openDay(2); vm.editSets(press.id); vm.setLoad(0, "160") }
        compose.waitForIdle()

        compose.runOnIdle { vm.saveSets(); vm.saveSets() }
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Fechar").assertIsNotEnabled()
        compose.runOnIdle { @Suppress("DEPRECATION") ShadowDialog.getShownDialogs().last { it.isShowing }.onBackPressed() }
        compose.waitForIdle()
        assertEquals(true, (overlay() as? PlanOverlay.Sets)?.saving)
        assertEquals(0, compose.onAllNodesWithText("Descartar o que você mudou?").fetchSemanticsNodes().size)

        compose.runOnIdle { slow.answer.complete(Unit) }
        compose.waitForIdle()
        assertNull(overlay())
        assertEquals(1, slow.saves, "a second tap does not send again")
        assertEquals(160.0, world.workout(LEGS1).exercises.first { it.id == press.id }.sets.first().loadKg)
    }
}
