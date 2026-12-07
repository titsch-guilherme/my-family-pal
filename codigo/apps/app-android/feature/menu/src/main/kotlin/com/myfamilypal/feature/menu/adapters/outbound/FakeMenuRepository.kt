package com.myfamilypal.feature.menu.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.PlannedMeal
import com.myfamilypal.feature.menu.domain.MenuRepository

/** Adaptador em memória (placeholder). Será substituído por um adaptador HTTP via `:core:networking`. */
class FakeMenuRepository : MenuRepository {
    override suspend fun list(): MfpResult<List<PlannedMeal>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            PlannedMeal("1", "Segunda, almoço", "Frango com legumes (exemplo)"),
            PlannedMeal("2", "Terça, jantar", "Sopa de abóbora (exemplo)"),
        )
    }
}
