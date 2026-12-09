package com.myfamilypal.feature.account.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.domain.AccountRules
import com.myfamilypal.feature.account.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.account.domain.StartDestination

class AccountUseCases(val gateway: AccountGateway) {
    /** RF-IDF-AUTH-005 */
    suspend fun start(): MfpResult<StartDestination> = when (val r = gateway.getMyContext()) {
        is MfpResult.Success -> MfpResult.Success(AccountRules.startDestination(r.value))
        is MfpResult.Failure -> r
    }

    /** RF-IDF-AUTH-011: cria a conta com a versão aceita. */
    suspend fun acceptTerms() = gateway.registerUserAccount(CURRENT_TERMS_VERSION)

    /** RF-IDF-AUTH-010 (pede login recente; o serviço responde `reauthentication-required`). */
    suspend fun deleteAccount() = gateway.deleteUserAccount()
}
