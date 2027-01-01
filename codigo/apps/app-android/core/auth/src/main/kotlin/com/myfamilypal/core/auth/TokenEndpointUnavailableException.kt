package com.myfamilypal.core.auth

import java.io.IOException

/**
 * Cognito did not answer whether the token is valid (DIV-2142): too many requests, a failure of its own, or of the
 * trigger that issues the tokens (DIV-2785). It says nothing about the session, which goes on; the call that needed the
 * token fails and can be retried.
 */
class TokenEndpointUnavailableException(status: Int) : IOException("Cognito token request answered $status") {
    internal companion object {
        /** The errors that answer about the token, of `InitiateAuth` (`__type`) and of `/oauth2/token` (`error`). */
        private val REFUSALS = Regex(
            """"(?:__type|error)"\s*:\s*"(?:[^"]*#)?(?:NotAuthorizedException|UserNotFoundException|PasswordResetRequiredException|""" +
                """UserNotConfirmedException|invalid_grant|invalid_client|unauthorized_client)"""",
        )

        /** What the token trigger says when it refuses on purpose: a flag turned off, an e-mail not invited any more. */
        private val REFUSED_BY_TRIGGER = Regex("(?:disabled in|not invited to) this environment", RegexOption.IGNORE_CASE)

        /**
         * How Cognito tells any other error of a trigger, such as a database that did not answer. The documentation of
         * `/oauth2/token` does not say under which `error` it comes, so there the text counts more than the code.
         */
        private val TRIGGER_FAILED = Regex("""failed with error|\blambda\b""", RegexOption.IGNORE_CASE)

        /** Only 400 and 401 are an answer about the code or the token (RFC 6749, 5.2), and not all of them. */
        fun isRefusal(status: Int, body: String): Boolean = (status == 400 || status == 401) &&
            (REFUSED_BY_TRIGGER.containsMatchIn(body) || (REFUSALS.containsMatchIn(body) && !TRIGGER_FAILED.containsMatchIn(body)))
    }
}
