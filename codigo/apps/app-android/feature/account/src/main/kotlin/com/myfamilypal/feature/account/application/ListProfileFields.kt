package com.myfamilypal.feature.account.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.account.domain.ProfileField
import com.myfamilypal.feature.account.domain.ProfileRepository

/** Caso de uso placeholder (ListProfileFields): uma intenção do usuário, dependendo só de `domain`. */
class ListProfileFields(private val repository: ProfileRepository) {
    suspend operator fun invoke(): MfpResult<List<ProfileField>> = repository.list()
}
