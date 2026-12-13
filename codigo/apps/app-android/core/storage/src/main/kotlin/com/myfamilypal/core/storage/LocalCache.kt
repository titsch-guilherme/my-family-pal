package com.myfamilypal.core.storage

/**
 * Local key -> JSON cache of the last known state (offline reading, `03-arquitetura/02-por-componente/app-android`).
 * Sensitive data stays in the app's internal storage and is deleted on logout (`clear()`).
 */
interface LocalCache {
    suspend fun get(key: String): String?
    suspend fun put(key: String, json: String)
    suspend fun clear()
}
