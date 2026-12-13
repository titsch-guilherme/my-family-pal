package com.myfamilypal.feature.home.fake

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.domain.DayHighlight
import com.myfamilypal.feature.home.domain.DayHighlightRepository

/** Adaptador em memória da variante `mock` e dos testes (ADR-0051). Em dev e prod a porta é ligada pelo :app. */
class FakeDayHighlightRepository : DayHighlightRepository {
    override suspend fun list(): MfpResult<List<DayHighlight>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            DayHighlight("1", "Almoço de hoje", "Frango com legumes (exemplo)"),
            DayHighlight("2", "Exercício", "Caminhada de 30 min (exemplo)"),
        )
    }
}
