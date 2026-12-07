package com.myfamilypal.core.storage

/**
 * Cache local chave -> JSON do último estado conhecido (leitura offline, `03-arquitetura/02-por-componente/app-android`).
 * Dados sensíveis ficam no armazenamento interno do app e são apagados no logout (`clear()`).
 */
interface LocalCache {
    suspend fun get(key: String): String?
    suspend fun put(key: String, json: String)
    suspend fun clear()
}
