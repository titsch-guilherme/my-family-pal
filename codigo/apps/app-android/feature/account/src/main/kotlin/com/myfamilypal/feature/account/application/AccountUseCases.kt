package com.myfamilypal.feature.account.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.NewAccount
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.domain.AccountRules
import com.myfamilypal.feature.account.domain.StartDestination
import com.myfamilypal.feature.account.domain.TERMS_OUTDATED
import kotlinx.coroutines.delay

/** Pausas entre leituras do GetMyContext depois de criar a conta (consistência eventual). */
val ACCOUNT_SETTLE_DELAYS_MS: List<Long> = listOf(250, 500, 750, 1_000, 1_500, 2_000)

class AccountUseCases(
    val gateway: AccountGateway,
    /** Pausa entre leituras enquanto a projeção alcança a conta nova (os testes trocam). */
    private val wait: suspend (Long) -> Unit = { delay(it) },
) {
    /** RF-IDF-AUTH-005 */
    suspend fun start(): MfpResult<StartDestination> = when (val r = gateway.getMyContext()) {
        is MfpResult.Success -> MfpResult.Success(AccountRules.startDestination(r.value))
        is MfpResult.Failure -> r
    }

    /**
     * RF-IDF-AUTH-011: cria a conta com a versão aceita. The command answers before GetMyContext sees the account, and
     * "Criar sua família" sent the person back to the terms (manual test of 2026-12-13, B8): wait until the read model
     * has the account, then go on anyway, leaving word that the account exists ([NewAccount]). Answers where the person goes
     * next: who already had a family and accepted a new version goes to the home (C03).
     * [shown] is the version the terms screen showed: what is recorded is what the person read. If another one came into
     * force meanwhile, the service refuses it ([TERMS_OUTDATED]) and the screen shows the new number (DIV-2842).
     * The destination comes from the read that shows the acceptance; the one before it may have failed (DIV-2764).
     */
    suspend fun acceptTerms(shown: String? = null): MfpResult<StartDestination> {
        val before = (gateway.readAccount() as? MfpResult.Success)?.value
        val accepted = shown ?: AccountRules.termsInForce(before)
        val r = gateway.registerUserAccount(accepted)
        if (r is MfpResult.Failure) return r
        // Until a read shows the account, the next screen knows it exists and waits for it (see NewAccount).
        NewAccount.awaitingRead = true
        var account = before?.account
        for (pause in ACCOUNT_SETTLE_DELAYS_MS) {
            val now = gateway.getMyContext()
            if (now is MfpResult.Success && now.value?.let { (it.termsAcceptedVersion ?: accepted) == accepted } == true) {
                NewAccount.awaitingRead = false
                account = now.value
                break
            }
            wait(pause)
        }
        return MfpResult.Success(AccountRules.afterTerms(account))
    }

    /** RF-IDF-AUTH-010 (pede login recente; o serviço responde `reauthentication-required`). */
    suspend fun deleteAccount() = gateway.deleteUserAccount()
}
