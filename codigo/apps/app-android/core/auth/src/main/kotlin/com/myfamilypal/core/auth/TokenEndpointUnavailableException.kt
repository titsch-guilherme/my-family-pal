package com.myfamilypal.core.auth

import java.io.IOException

/**
 * Cognito did not answer whether the token is valid (DIV-2142): too many requests or a failure of its own. It says
 * nothing about the session, which goes on; the call that needed the token fails and can be retried.
 */
class TokenEndpointUnavailableException(status: Int) : IOException("Cognito token request answered $status") {
    internal companion object {
        /** `InitiateAuth` tells its throttling with a 400 and this type in the body. */
        private const val THROTTLED = "TooManyRequestsException"

        /** Only 400 and 401 are an answer about the code or the token (RFC 6749, 5.2). */
        fun isRefusal(status: Int, body: String): Boolean = (status == 400 || status == 401) && !body.contains(THROTTLED)
    }
}
