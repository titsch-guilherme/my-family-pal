package com.myfamilypal.feature.account.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.account.domain.AccountContext
import com.myfamilypal.feature.account.domain.AccountGateway

/**
 * In-memory account (`dev.fakeAdapters` flag and tests). Starts like the family module seed: the test person
 * already has an account and a family.
 */
class FakeAccountGateway(
    var context: AccountContext? = AccountContext("u-guilherme", "Guilherme Silva", "Família de Guilherme", "m-guilherme"),
    var recentSignIn: Boolean = true,
) : AccountGateway {
    var failNext: MfpError? = null
    var acceptedVersion: String? = null

    private fun <T> run(block: () -> T): MfpResult<T> {
        failNext?.let {
            failNext = null
            return MfpResult.Failure(it)
        }
        return MfpResult.Success(block())
    }

    override suspend fun getMyContext() = run { context }

    override suspend fun registerUserAccount(termsVersion: String) = run {
        acceptedVersion = termsVersion
        context = context?.copy(termsAcceptedVersion = termsVersion) ?: AccountContext("u-guilherme", "Guilherme Silva", null, termsAcceptedVersion = termsVersion)
    }

    override suspend fun deleteUserAccount(): MfpResult<Unit> {
        if (!recentSignIn) return MfpResult.Failure(MfpError.Forbidden("reauthentication-required"))
        return run { context = null }
    }
}
