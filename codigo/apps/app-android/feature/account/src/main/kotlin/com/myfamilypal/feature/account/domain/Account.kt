package com.myfamilypal.feature.account.domain

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map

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
    /** Version in force on the service (GetMyContext, cr01 IDF-003); `null` from services older than that field. */
    val currentTermsVersion: String? = null,
)

/**
 * What a read of the account says of the terms: the version in force also comes when there is no account yet, so a build
 * older than that version can still create one (DIV-2765). `null` from services older than that field.
 */
data class AccountReading(val account: AccountContext?, val currentTermsVersion: String? = account?.currentTermsVersion)

/**
 * Version of the legal texts this build knows (`legal-versions.json`). Only a fallback: the service says which version is in
 * force (GetMyContext.currentTermsVersion, cr01 IDF-003), also before the account exists; this one is used against an older service.
 */
const val CURRENT_TERMS_VERSION = "terms-0.1+privacy-0.1"

/** The service refuses an acceptance of a version that is no longer in force (`POST /v1/users`, 422). */
const val TERMS_OUTDATED = "terms-version-outdated"

/** Version of each legal document inside the version the person accepts (`terms-0.1+privacy-0.1`). */
data class LegalVersions(val terms: String, val privacy: String)

/** Where the person goes after login (RF-IDF-AUTH-005). */
enum class StartDestination { Terms, CreateFamily, Home }

object AccountRules {
    private val LEGAL = Regex("^terms-([^+]+)\\+privacy-(.+)$")

    /** What the terms screen says of each document: the numbers of the version that accepting records (RN-LND-LEGAL-004). */
    fun legalVersions(version: String): LegalVersions? = LEGAL.matchEntire(version)?.let { LegalVersions(it.groupValues[1], it.groupValues[2]) }

    /** The version in force (RN-IDF-AUTH-011): the service's, or this build's when it does not say. */
    fun termsInForce(reading: AccountReading?): String = reading?.currentTermsVersion?.takeIf { it.isNotBlank() } ?: CURRENT_TERMS_VERSION

    fun startDestination(context: AccountContext?): StartDestination = when {
        context == null -> StartDestination.Terms
        // RN-IDF-AUTH-011: a new version of the terms asks for a new acceptance before continuing.
        needsNewAcceptance(context) -> StartDestination.Terms
        else -> afterTerms(context)
    }

    /** A newer version of the terms is in force than the one the account accepted (RF-IDF-AUTH-011 C03). */
    fun needsNewAcceptance(context: AccountContext): Boolean =
        context.termsAcceptedVersion != null && context.termsAcceptedVersion != termsInForce(AccountReading(context))

    /** Where the person goes once the terms in force are accepted. */
    fun afterTerms(context: AccountContext?): StartDestination =
        if (context?.familyName == null) StartDestination.CreateFamily else StartDestination.Home

    fun firstName(name: String): String = name.trim().split(Regex("\\s+")).firstOrNull().orEmpty()
}

/** Port to the service. [getMyContext] returns `null` when there is no account yet. */
interface AccountGateway {
    suspend fun getMyContext(): MfpResult<AccountContext?>

    /** [getMyContext] with the version of the terms in force, also when there is no account yet. */
    suspend fun readAccount(): MfpResult<AccountReading> = getMyContext().map { AccountReading(it) }
    suspend fun registerUserAccount(termsVersion: String): MfpResult<Unit>
    suspend fun deleteUserAccount(): MfpResult<Unit>
}
