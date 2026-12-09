package com.myfamilypal.core.common

/** Resultado de uma operação que pode falhar de forma esperada (sem exceções vazando para a UI). */
sealed interface MfpResult<out T> {
    data class Success<out T>(val value: T) : MfpResult<T>
    data class Failure(val error: MfpError) : MfpResult<Nothing>
}

/** Erros tipados que atravessam as camadas. Mensagens para o usuário são montadas na UI. */
sealed interface MfpError {
    /** Sem conexão, timeout ou falha de transporte. */
    data class Network(val cause: Throwable? = null) : MfpError

    /** 401: sessão ausente/expirada. */
    data object Unauthorized : MfpError

    /** 403: o usuário não tem permissão (papel/família). */
    data class Forbidden(val code: String? = null) : MfpError

    data class NotFound(val code: String? = null) : MfpError

    data class Conflict(val code: String? = null) : MfpError

    /** 400/422: entrada inválida, com erros por campo (RFC 9457 `errors`) e o `code` da regra violada. */
    data class Validation(val fields: List<FieldError> = emptyList(), val code: String? = null) : MfpError

    /** Erro do servidor (5xx) ou problema não mapeado; `correlationId` ajuda o suporte. */
    data class Server(val status: Int, val code: String? = null, val correlationId: String? = null) : MfpError

    data class Unknown(val cause: Throwable? = null) : MfpError
}

data class FieldError(val pointer: String, val detail: String)

/** `code` do problem+json, quando o servidor mandou um. */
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
