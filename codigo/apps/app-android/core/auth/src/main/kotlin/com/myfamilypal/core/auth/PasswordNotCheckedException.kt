package com.myfamilypal.core.auth

import java.io.IOException

/** Cognito did not check the password: too many attempts, or a refusal that is not about it (sign-in turned off). */
class PasswordNotCheckedException(val tooManyAttempts: Boolean) : IOException("Cognito did not check the password") {
    internal companion object {
        private val TYPE = Regex(""""__type"\s*:\s*"(?:[^"]*#)?([^"]+)"""")
        private val LIMITS = setOf("LimitExceededException", "TooManyRequestsException", "TooManyFailedAttemptsException")
        private val WRONG = setOf("NotAuthorizedException", "UserNotFoundException", "PasswordResetRequiredException")

        /** The exception for a refusal [body] of `InitiateAuth`; `null` when it says that the password is wrong. */
        fun of(body: String): PasswordNotCheckedException? {
            val type = TYPE.find(body)?.groupValues?.get(1)
            // Cognito tells its lockout with the type of a wrong password and this message.
            val tooMany = type in LIMITS || body.contains("attempts exceeded", ignoreCase = true)
            return if (!tooMany && type in WRONG) null else PasswordNotCheckedException(tooMany)
        }
    }
}
