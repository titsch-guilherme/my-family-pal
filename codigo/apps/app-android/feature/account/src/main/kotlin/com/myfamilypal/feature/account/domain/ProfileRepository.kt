package com.myfamilypal.feature.account.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `account` (a implementação HTTP/cache entra com o serviço correspondente). */
interface ProfileRepository {
    suspend fun list(): MfpResult<List<ProfileField>>
}
