package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.adapters.outbound.FakeGoalRepository
import com.myfamilypal.feature.goals.application.ListGoals
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class ListGoalsTest {
    @Test
    fun `devolve os itens do repositorio`() = runTest {
        val result = ListGoals(FakeGoalRepository())()

        assertEquals(FakeGoalRepository.sample, assertIs<MfpResult.Success<*>>(result).value)
    }
}
