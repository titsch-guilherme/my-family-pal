package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.THEO
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertTrue

/** RF-SAU-TREINO-008: a dependent's workouts (TreinosPlano · dependente). */
class RfSauTreino008Test {
    @Test
    fun `(RF-SAU-TREINO-008) C01 Responsavel`() = runTest {
        val world = HealthWorld()
        val w = world.workouts.create(THEO, "Corpo todo C", listOf("push-up")).ok()
        assertEquals(THEO, w.memberId, "created for Theo, with no approval from him")
        assertTrue(world.workouts.overview(THEO).ok().member.dependent)
    }

    @Test
    fun `(RF-SAU-TREINO-008) C02 Nao responsavel`() = runTest {
        val world = HealthWorld().signInAs(MARINA)
        world.store.members.replaceAll { if (it.id == THEO) it.copy(guardedByViewer = false) else it }
        assertIs<MfpError.Forbidden>(world.workouts.overview(THEO).failed())
        assertFalse(world.workouts.overview(null).ok().members.any { it.id == THEO }, "no chip for Theo")
    }
}
