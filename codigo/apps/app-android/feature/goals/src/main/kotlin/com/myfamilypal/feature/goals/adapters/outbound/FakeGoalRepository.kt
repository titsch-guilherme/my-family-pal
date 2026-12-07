package com.myfamilypal.feature.goals.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalRepository

/** Adaptador em memória (placeholder). Será substituído por um adaptador HTTP via `:core:networking`. */
class FakeGoalRepository : GoalRepository {
    override suspend fun list(): MfpResult<List<Goal>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            Goal("1", "Beber mais água", "2 L por dia (exemplo)"),
            Goal("2", "Caminhar", "3 vezes por semana (exemplo)"),
        )
    }
}
