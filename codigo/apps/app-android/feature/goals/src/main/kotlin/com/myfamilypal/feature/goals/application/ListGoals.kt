package com.myfamilypal.feature.goals.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalRepository

/** Caso de uso placeholder (ListGoals): uma intenção do usuário, dependendo só de `domain`. */
class ListGoals(private val repository: GoalRepository) {
    suspend operator fun invoke(): MfpResult<List<Goal>> = repository.list()
}
