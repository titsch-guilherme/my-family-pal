package com.myfamilypal.core.networking

import com.myfamilypal.core.common.FieldError
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.contracts.ProblemDetails

/** HTTP error response already interpreted (RFC 9457 when the body is `application/problem+json`). */
class ApiProblemException(val problem: ProblemDetails) : RuntimeException("${problem.status} ${problem.title}")

/** Blocked account or blocked family: the only refusal that ends the session as blocked (RF-IDF-AUTH-012 C01, C03, C07). */
internal val ProblemDetails.isAccountBlocked: Boolean get() = status == 403 && code == "account-blocked"

/** Maps the problem+json to the typed error of the inner layers. */
fun ProblemDetails.toMfpError(): MfpError = when (status) {
    401 -> MfpError.Unauthorized
    403 -> MfpError.Forbidden(code)
    404 -> MfpError.NotFound(code, currentTermsVersion)
    409 -> MfpError.Conflict(code, errors.map { it.detail })
    400, 422 -> MfpError.Validation(errors.map { FieldError(it.pointer, it.detail) }, code)
    else -> MfpError.Server(status, code, correlationId)
}
