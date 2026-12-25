package com.myfamilypal.core.auth

/**
 * Cognito refused the sign-in or the refresh because the account is blocked (RN-IDF-AUTH-013): the trigger that issues
 * the tokens fails with a fixed message, which Cognito passes on inside its own error text.
 */
class AccountBlockedException : RuntimeException("The account is blocked") {
    companion object {
        private const val REFUSAL = "The account is blocked."

        fun isRefusal(text: String): Boolean = text.contains(REFUSAL, ignoreCase = true)
    }
}
