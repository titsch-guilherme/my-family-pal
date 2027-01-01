package com.myfamilypal.feature.account.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.domain.AccountReading
import com.myfamilypal.feature.account.domain.AccountRules
import com.myfamilypal.feature.account.domain.TERMS_OUTDATED

/**
 * Conta em memória (variante `mock` e testes, ADR-0051). Começa igual à semente do módulo família: a pessoa de teste
 * já tem conta e família.
 */
class FakeAccountGateway(
    var context: AccountContext? = AccountContext("u-guilherme", "Guilherme Silva", "Família de Guilherme", "m-guilherme"),
    var recentSignIn: Boolean = true,
) : AccountGateway {
    var failNext: MfpError? = null
    var acceptedVersion: String? = null

    /** What the service says is in force to who has no account yet; `null` as an older service. */
    var termsWithoutAccount: String? = null

    private fun <T> run(block: () -> T): MfpResult<T> {
        failNext?.let {
            failNext = null
            return MfpResult.Failure(it)
        }
        return MfpResult.Success(block())
    }

    override suspend fun getMyContext() = run { context }

    override suspend fun readAccount() = getMyContext().map(::reading)

    private fun reading(account: AccountContext?) = if (account == null) AccountReading(null, termsWithoutAccount) else AccountReading(account)

    override suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit> {
        // As the service: only the version in force is accepted.
        if (termsVersion != AccountRules.termsInForce(reading(context))) return MfpResult.Failure(MfpError.Validation(code = TERMS_OUTDATED))
        return run {
            acceptedVersion = termsVersion
            context = context?.copy(termsAcceptedVersion = termsVersion) ?: AccountContext("u-guilherme", "Guilherme Silva", null, termsAcceptedVersion = termsVersion)
        }
    }

    override suspend fun deleteUserAccount(): MfpResult<Unit> {
        if (!recentSignIn) return MfpResult.Failure(MfpError.Forbidden("reauthentication-required"))
        return run { context = null }
    }
}
