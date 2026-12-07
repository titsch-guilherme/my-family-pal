package com.myfamilypal.feature.workouts

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.adapters.outbound.FakeWorkoutRepository
import com.myfamilypal.feature.workouts.application.ListWorkouts
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListWorkoutsTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListWorkouts(FakeWorkoutRepository())()

        assertEquals(FakeWorkoutRepository.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
