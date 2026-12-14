package com.myfamilypal.core.storage

/**
 * Local key -> JSON cache of the last known state (offline reading, `03-arquitetura/02-por-componente/app-android`).
 * Sensitive data stays in the app's internal storage and is deleted when the session ends or changes hands
 * ([clearExcept], called by the app's session cleanup, cr01 CMP-001).
 */
interface LocalCache {
    suspend fun get(key: String): String?
    suspend fun put(key: String, json: String)
    suspend fun clear()

    /** Deletes every entry but [keep] (the work still waiting to be sent, kept per user, DEC-445). */
    suspend fun clearExcept(keep: Set<String>)
}
