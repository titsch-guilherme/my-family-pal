package com.myfamilypal.feature.menu.fake

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.PlannedMeal
import com.myfamilypal.feature.menu.domain.MenuRepository

/** Adaptador em memória da variante `mock` e dos testes (ADR-0051). Em dev e prod a porta é ligada pelo :app. */
class FakeMenuRepository : MenuRepository {
    override suspend fun list(): MfpResult<List<PlannedMeal>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            PlannedMeal("1", "Segunda, almoço", "Frango com legumes (exemplo)"),
            PlannedMeal("2", "Terça, jantar", "Sopa de abóbora (exemplo)"),
        )
    }
}
