package com.myfamilypal.feature.home.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.domain.DayHighlight
import com.myfamilypal.feature.home.domain.DayHighlightRepository

/** In-memory adapter (placeholder). Will be replaced by an HTTP adapter through `:core:networking`. */
class FakeDayHighlightRepository : DayHighlightRepository {
    override suspend fun list(): MfpResult<List<DayHighlight>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            DayHighlight("1", "Almoço de hoje", "Frango com legumes (exemplo)"),
            DayHighlight("2", "Exercício", "Caminhada de 30 min (exemplo)"),
        )
    }
}
