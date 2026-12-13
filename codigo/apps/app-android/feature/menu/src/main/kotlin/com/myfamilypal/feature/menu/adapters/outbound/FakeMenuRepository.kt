package com.myfamilypal.feature.menu.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.PlannedMeal
import com.myfamilypal.feature.menu.domain.MenuRepository

/** In-memory adapter (placeholder). Will be replaced by an HTTP adapter through `:core:networking`. */
class FakeMenuRepository : MenuRepository {
    override suspend fun list(): MfpResult<List<PlannedMeal>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            PlannedMeal("1", "Segunda, almoço", "Frango com legumes (exemplo)"),
            PlannedMeal("2", "Terça, jantar", "Sopa de abóbora (exemplo)"),
        )
    }
}
