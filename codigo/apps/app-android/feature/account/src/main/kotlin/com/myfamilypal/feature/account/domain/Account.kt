package com.myfamilypal.feature.account.domain

import com.myfamilypal.core.common.MfpResult

// Conta da pessoa logada no servico-identidade-familia (RF-IDF-AUTH-005/-008/-010/-011). A família em si é do
// módulo família; aqui só importa saber se há uma.

/**
 * `memberId` é o perfil de membro na família, quando há uma. `termsAcceptedVersion` é a versão dos termos aceita
 * (`null` quando o serviço não informa).
 */
data class AccountContext(
    val userId: String,
    val displayName: String,
    val familyName: String?,
    val memberId: String? = null,
    val termsAcceptedVersion: String? = null,
)

/** Versão dos Termos de Uso e da Política de Privacidade aceita ao criar a conta (PQ-051: textos a definir). */
const val CURRENT_TERMS_VERSION = "terms-0.1+privacy-0.1"

/** Para onde a pessoa vai depois do login (RF-IDF-AUTH-005). */
enum class StartDestination { Terms, CreateFamily, Home }

object AccountRules {
    fun startDestination(context: AccountContext?): StartDestination = when {
        context == null -> StartDestination.Terms
        // RN-IDF-AUTH-011: uma versão nova dos termos pede novo aceite antes de continuar.
        context.termsAcceptedVersion != null && context.termsAcceptedVersion != CURRENT_TERMS_VERSION -> StartDestination.Terms
        context.familyName == null -> StartDestination.CreateFamily
        else -> StartDestination.Home
    }

    fun firstName(name: String): String = name.trim().split(Regex("\\s+")).firstOrNull().orEmpty()
}

/** Porta para o serviço. [getMyContext] devolve `null` quando ainda não há conta. */
interface AccountGateway {
    suspend fun getMyContext(): MfpResult<AccountContext?>
    suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit>
    suspend fun deleteUserAccount(): MfpResult<Unit>
}
