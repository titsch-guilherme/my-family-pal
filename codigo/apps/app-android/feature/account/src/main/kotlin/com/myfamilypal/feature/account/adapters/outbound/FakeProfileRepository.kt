package com.myfamilypal.feature.account.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.account.domain.ProfileField
import com.myfamilypal.feature.account.domain.ProfileRepository

/** Adaptador em memória (placeholder). Será substituído por um adaptador HTTP via `:core:networking`. */
class FakeProfileRepository : ProfileRepository {
    override suspend fun list(): MfpResult<List<ProfileField>> = MfpResult.Success(sample)

    companion object {
        val sample = listOf(
            ProfileField("1", "Nome", "Marina (exemplo)"),
            ProfileField("2", "Entrada", "Conta Google"),
        )
    }
}
