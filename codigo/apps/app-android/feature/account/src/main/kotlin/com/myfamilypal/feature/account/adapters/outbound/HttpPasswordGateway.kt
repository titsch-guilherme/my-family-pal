package com.myfamilypal.feature.account.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.contracts.ChangePasswordBody
import com.myfamilypal.core.contracts.ConfirmPasswordResetBody
import com.myfamilypal.core.contracts.EmailBody
import com.myfamilypal.core.contracts.FamilyContracts as C
import com.myfamilypal.core.contracts.SignUpWithPasswordBody
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.feature.account.domain.PasswordGateway
import com.myfamilypal.feature.account.domain.PasswordProblem
import kotlinx.serialization.json.JsonElement
import javax.inject.Inject

/**
 * HTTP adapter of [PasswordGateway]: commands of servico-identidade-familia, public but for `ChangePassword`, sent
 * without an `Idempotency-Key` (ADR-0071).
 */
class HttpPasswordGateway @Inject constructor(private val api: ApiClient) : PasswordGateway {
    override suspend fun signUp(name: String, email: String, password: String, locale: String) =
        problemOf(api.keylessCommand<SignUpWithPasswordBody, JsonElement>(C.signUpWithPassword, SignUpWithPasswordBody(email.trim(), password, name.trim(), locale)))

    override suspend fun resendSignUpCode(email: String) = problemOf(api.keylessCommand<EmailBody, JsonElement>(C.resendSignUpCode, EmailBody(email.trim())))

    override suspend fun requestPasswordCode(email: String) = problemOf(api.keylessCommand<EmailBody, JsonElement>(C.requestPasswordCode, EmailBody(email.trim())))

    override suspend fun confirmPasswordReset(email: String, code: String, password: String) =
        problemOf(api.keylessCommand<ConfirmPasswordResetBody, JsonElement>(C.confirmPasswordReset, ConfirmPasswordResetBody(email.trim(), code, password)))

    override suspend fun changePassword(current: String, new: String) =
        problemOf(api.keylessCommand<ChangePasswordBody, JsonElement>(C.changePassword, ChangePasswordBody(current, new)))

    companion object {
        private fun problemOf(answer: MfpResult<JsonElement>): PasswordProblem? = (answer as? MfpResult.Failure)?.let { problemOf(it.error) }

        fun problemOf(error: MfpError): PasswordProblem = when (error.code) {
            "dev-not-invited" -> PasswordProblem.NotInvited
            "too-many-attempts" -> PasswordProblem.TooManyAttempts
            "password-length" -> PasswordProblem.PasswordLength
            "password-equals-email" -> PasswordProblem.PasswordEqualsEmail
            "password-common" -> PasswordProblem.PasswordCommon
            "current-password-incorrect" -> PasswordProblem.CurrentWrong
            "code-mismatch" -> PasswordProblem.CodeMismatch
            "code-expired" -> PasswordProblem.CodeExpired
            else -> when {
                // The gateway limits requests without a code of the service.
                error is MfpError.Server && error.status == 429 -> PasswordProblem.TooManyAttempts
                error is MfpError.Validation && error.fields.any { it.pointer.endsWith("/email") } -> PasswordProblem.EmailInvalid
                else -> PasswordProblem.Failed
            }
        }
    }
}
