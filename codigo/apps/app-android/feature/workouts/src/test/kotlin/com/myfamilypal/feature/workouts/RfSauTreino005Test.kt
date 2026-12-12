package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.LEGS1
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse

/** RF-SAU-TREINO-005: delete a workout. TreinosPlano has no delete action; the use case serves the workout editor. */
class RfSauTreino005Test {
    @Test
    fun `(RF-SAU-TREINO-005) C01 Exclusao`() = runTest {
        val world = HealthWorld()
        val sessions = world.store.history.toMap()
        world.workouts.delete(LEGS1).ok()
        val o = world.workouts.overview(GUILHERME).ok()
        assertFalse(o.workouts.any { it.id == LEGS1 }, "out of the list")
        assertFalse(LEGS1 in o.plan!!.cycle, "out of the plan")
        assertEquals(sessions, world.store.history.toMap(), "the session history stays")
    }
}
