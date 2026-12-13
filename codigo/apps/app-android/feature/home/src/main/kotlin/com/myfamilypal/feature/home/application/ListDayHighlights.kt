package com.myfamilypal.feature.home.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.domain.DayHighlight
import com.myfamilypal.feature.home.domain.DayHighlightRepository

/** Placeholder use case (ListDayHighlights): one user intent, depending only on `domain`. */
class ListDayHighlights(private val repository: DayHighlightRepository) {
    suspend operator fun invoke(): MfpResult<List<DayHighlight>> = repository.list()
}
