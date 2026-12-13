package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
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

    /** DIV-015 (RN-IDF-MEMBRO-004): every active adult guards the family's dependents, admin or not. */
    @Test
    fun `(RF-SAU-TREINO-008) C02 Membro adulto tambem e responsavel`() = runTest {
        val world = HealthWorld().signInAs(MARINA)
        val w = world.workouts.create(THEO, "Corpo todo C", listOf("push-up")).ok()
        assertEquals(THEO, w.memberId, "Marina, an adult member without the admin role, creates Theo's workout")
        assertTrue(world.workouts.overview(null).ok().members.any { it.id == THEO }, "chip for Theo")
    }

    /** Whoever the server does not mark as Theo's guardian (another dependent with a linked account) does not reach him. */
    @Test
    fun `(RF-SAU-TREINO-008) C03 Quem nao e responsavel`() = runTest {
        val world = HealthWorld().signInAs(MARINA)
        world.store.members.replaceAll { if (it.id == THEO) it.copy(guardedByViewer = false) else it }
        assertIs<MfpError.Forbidden>(world.workouts.overview(THEO).failed())
        assertFalse(world.workouts.overview(null).ok().members.any { it.id == THEO }, "no chip for Theo")
    }
}
