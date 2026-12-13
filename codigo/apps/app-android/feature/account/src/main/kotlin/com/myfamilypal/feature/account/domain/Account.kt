package com.myfamilypal.feature.account.domain

import com.myfamilypal.core.common.MfpResult

// Account of the signed-in person in servico-identidade-familia (RF-IDF-AUTH-005/-008/-010/-011). The family itself belongs to the
// family module; here it only matters whether there is one.

/**
 * `memberId` is the member profile in the family, when there is one. `termsAcceptedVersion` is the accepted terms version
 * (`null` when the service does not report it).
 */
data class AccountContext(
    val userId: String,
    val displayName: String,
    val familyName: String?,
    val memberId: String? = null,
    val termsAcceptedVersion: String? = null,
)

/** Version of the Terms of Use and Privacy Policy accepted when creating the account (PQ-051: texts to be defined). */
const val CURRENT_TERMS_VERSION = "terms-0.1+privacy-0.1"

/** Where the person goes after login (RF-IDF-AUTH-005). */
enum class StartDestination { Terms, CreateFamily, Home }

object AccountRules {
    fun startDestination(context: AccountContext?): StartDestination = when {
        context == null -> StartDestination.Terms
        // RN-IDF-AUTH-011: a new version of the terms asks for a new acceptance before continuing.
        context.termsAcceptedVersion != null && context.termsAcceptedVersion != CURRENT_TERMS_VERSION -> StartDestination.Terms
        context.familyName == null -> StartDestination.CreateFamily
        else -> StartDestination.Home
    }

    fun firstName(name: String): String = name.trim().split(Regex("\\s+")).firstOrNull().orEmpty()
}

/** Port to the service. [getMyContext] returns `null` when there is no account yet. */
interface AccountGateway {
    suspend fun getMyContext(): MfpResult<AccountContext?>
    suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit>
    suspend fun deleteUserAccount(): MfpResult<Unit>
}
