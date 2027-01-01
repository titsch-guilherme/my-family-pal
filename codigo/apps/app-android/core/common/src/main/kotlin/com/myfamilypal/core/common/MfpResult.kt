package com.myfamilypal.core.common

/** Result of an operation that may fail in an expected way (no exceptions leaking to the UI). */
sealed interface MfpResult<out T> {
    data class Success<out T>(val value: T) : MfpResult<T>
    data class Failure(val error: MfpError) : MfpResult<Nothing>
}

/** Typed errors that cross the layers. Messages for the user are built in the UI. */
sealed interface MfpError {
    /** No connection, timeout or transport failure. */
    data class Network(val cause: Throwable? = null) : MfpError

    /** 401: missing/expired session. */
    data object Unauthorized : MfpError

    /** 403: the user is not allowed (role/family). */
    data class Forbidden(val code: String? = null) : MfpError

    /** 404; `currentTermsVersion` only comes when it is the account that does not exist yet (`account-not-registered`). */
    data class NotFound(val code: String? = null, val currentTermsVersion: String? = null) : MfpError

    /** 409; `details` are what the refusal names (problem+json `errors[].detail`), e.g. the recipes that use a food. */
    data class Conflict(val code: String? = null, val details: List<String> = emptyList()) : MfpError

    /** 400/422: invalid input, with per-field errors (RFC 9457 `errors`) and the `code` of the violated rule. */
    data class Validation(val fields: List<FieldError> = emptyList(), val code: String? = null) : MfpError

    /** Server error (5xx) or unmapped problem; `correlationId` helps support. */
    data class Server(val status: Int, val code: String? = null, val correlationId: String? = null) : MfpError

    data class Unknown(val cause: Throwable? = null) : MfpError
}

data class FieldError(val pointer: String, val detail: String)

/** problem+json `code`, when the server sent one. */
val MfpError.code: String?
    get() = when (this) {
        is MfpError.Forbidden -> code
        is MfpError.NotFound -> code
        is MfpError.Conflict -> code
        is MfpError.Validation -> code
        is MfpError.Server -> code
        else -> null
    }

inline fun <T, R> MfpResult<T>.map(transform: (T) -> R): MfpResult<R> = when (this) {
    is MfpResult.Success -> MfpResult.Success(transform(value))
    is MfpResult.Failure -> this
}

inline fun <T> MfpResult<T>.getOrElse(fallback: (MfpError) -> T): T = when (this) {
    is MfpResult.Success -> value
    is MfpResult.Failure -> fallback(error)
}
