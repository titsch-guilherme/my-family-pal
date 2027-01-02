package com.myfamilypal.feature.account.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.EmptyBody
import com.myfamilypal.core.contracts.FamilyContracts as C
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.contracts.RegisterUserAccountBody
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.domain.AccountReading
import javax.inject.Inject

/** Adaptador HTTP do [AccountGateway]. GetMyContext responde 404 `account-not-registered` sem conta, com a versão dos termos em vigor. */
class HttpAccountGateway @Inject constructor(private val api: ApiClient) : AccountGateway {
    override suspend fun getMyContext(): MfpResult<AccountContext?> = readAccount().map { it.account }

    override suspend fun readAccount(): MfpResult<AccountReading> =
        when (val r = api.query<MyContextDto>(C.getMyContextPath)) {
            is MfpResult.Success -> MfpResult.Success(AccountReading(AccountContext(r.value.userId, r.value.displayName, r.value.family?.name, r.value.family?.memberId, r.value.termsAcceptedVersion, r.value.currentTermsVersion)))
            is MfpResult.Failure -> (r.error as? MfpError.NotFound)?.let { MfpResult.Success(AccountReading(null, it.currentTermsVersion)) } ?: r
        }

    override suspend fun registerUserAccount(termsVersion: String) =
        api.command<RegisterUserAccountBody, CommandAck>(C.registerUserAccount, RegisterUserAccountBody(termsVersion)).map { }

    override suspend fun deleteUserAccount() = api.command<EmptyBody, CommandAck>(C.deleteUserAccount, EmptyBody()).map { }
}
