package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** RF-SAU-TREINO-001: the member's workouts (TreinosPlano · visaoGeral, vazio). */
class RfSauTreino001Test {
    @Test
    fun `(RF-SAU-TREINO-001) C01 Lista`() = runTest {
        val o = HealthWorld().workouts.overview(GUILHERME).ok()
        assertEquals(6, o.days.count { it.workout != null })
        o.days.mapNotNull { it.workout }.forEach { w ->
            assertTrue(w.exercises.isNotEmpty(), "number of exercises")
            assertTrue(Workouts.estimatedMinutes(w) > 0, "estimated duration")
            assertNotNull(w.lastSessionOn, "how long ago it was done")
        }
    }

    @Test
    fun `(RF-SAU-TREINO-001) C02 Sem treinos`() = runTest {
        val world = HealthWorld()
        world.store.workouts.values.removeAll { it.memberId == MARINA }
        world.store.plans.remove(MARINA)
        val o = world.workouts.overview(MARINA).ok()
        assertTrue(o.empty, "\"Nenhum treino ainda\" with \"Novo treino\"")
    }

    @Test
    fun `(RF-SAU-TREINO-001) C03 Outro adulto`() = runTest {
        val world = HealthWorld().signInAs(MARINA)
        val o = world.workouts.overview(GUILHERME).ok()
        assertEquals(GUILHERME, o.member.id)
        assertTrue(o.workouts.isNotEmpty())
    }
}
