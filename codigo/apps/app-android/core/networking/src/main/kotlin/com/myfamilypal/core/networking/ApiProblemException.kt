package com.myfamilypal.core.networking

import com.myfamilypal.core.common.FieldError
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.contracts.ProblemDetails

/** Resposta de erro HTTP já interpretada (RFC 9457 quando o corpo for `application/problem+json`). */
class ApiProblemException(val problem: ProblemDetails) : RuntimeException("${problem.status} ${problem.title}")

/** Mapeia o problem+json para o erro tipado das camadas internas. */
fun ProblemDetails.toMfpError(): MfpError = when (status) {
    401 -> MfpError.Unauthorized
    403 -> MfpError.Forbidden(code)
    404 -> MfpError.NotFound(code)
    409 -> MfpError.Conflict(code)
    400, 422 -> MfpError.Validation(errors.map { FieldError(it.pointer, it.detail) }, code)
    else -> MfpError.Server(status, code, correlationId)
}
