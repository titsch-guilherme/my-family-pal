package com.myfamilypal.feature.workouts

import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.workouts.adapters.inbound.Load
import com.myfamilypal.feature.workouts.adapters.inbound.PlanUi
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutsPlanViewModel
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/** RF-APP-NAV-007 in Saúde: the member chosen in one section is the one the other sections show (RN-APP-NAV-008). */
class RfAppNav007Test {
    @get:Rule val main = MainDispatcherRule()

    private fun WorkoutsPlanViewModel.member(): String = assertIs<Load.Ready<PlanUi>>(state.value).value.overview.member.id

    @Test
    fun `(RF-APP-NAV-007) C02 O membro escolhido acompanha a troca de secao`() = runTest(main.dispatcher) {
        val world = HealthWorld()
        val vm = WorkoutsPlanViewModel(world.workouts, world.exercises)
        vm.load()
        advanceUntilIdle()
        val viewer = vm.member()

        // Chosen in Treinos: the other sections read it.
        vm.selectMember("m-theo")
        advanceUntilIdle()
        assertEquals("m-theo", vm.member())
        assertEquals("m-theo", MfpDestinationMember.selected.value)

        // Chosen in another section: Treinos shows that member when the person comes back to it.
        MfpDestinationMember.select(viewer)
        vm.load()
        advanceUntilIdle()
        assertEquals(viewer, vm.member())
    }
}
