package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.get
import io.ktor.client.request.parameter
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.http.ContentType
import io.ktor.http.contentType
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.SerializationException
import java.io.IOException

/**
 * Fachada usada pelos adaptadores outbound dos módulos `feature`: faz queries/commands e devolve
 * `MfpResult` com erro tipado (nada de exceções vazando para o domínio).
 */
class ApiClient(val http: HttpClient) {

    /** `GET <path>?<params>`: queries do CQRS (consistência eventual; ver `03-cqrs-e-eventos`). */
    suspend inline fun <reified T> query(path: String, params: Map<String, String> = emptyMap()): MfpResult<T> =
        safeCall {
            http.get(path) { params.forEach { (k, v) -> parameter(k, v) } }.body<T>()
        }

    /**
     * `POST <path>`: commands. `Idempotency-Key` é gerado pelo plugin; para repetir a MESMA ação do usuário
     * (retry), gere a chave uma vez por tentativa e passe em [key].
     */
    suspend inline fun <reified B : Any, reified T> command(
        path: String,
        body: B,
        key: String? = null,
    ): MfpResult<T> = safeCall {
        http.post(path) {
            contentType(ContentType.Application.Json)
            key?.let { idempotencyKey(it) }
            setBody(body)
        }.body<T>()
    }
}

/** Executa [block] convertendo exceções de rede/HTTP/serialização em [MfpResult.Failure]. */
suspend fun <T> safeCall(block: suspend () -> T): MfpResult<T> =
    try {
        MfpResult.Success(block())
    } catch (e: CancellationException) {
        throw e
    } catch (e: ApiProblemException) {
        MfpResult.Failure(e.problem.toMfpError())
    } catch (e: IOException) {
        MfpResult.Failure(MfpError.Network(e))
    } catch (e: SerializationException) {
        MfpResult.Failure(MfpError.Unknown(e))
    } catch (e: Exception) {
        MfpResult.Failure(MfpError.Unknown(e))
    }
