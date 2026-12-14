package com.myfamilypal.core.storage.room

import com.myfamilypal.core.storage.LocalCache

internal class RoomLocalCache(
    private val dao: CacheDao,
    private val nowMs: () -> Long = System::currentTimeMillis,
) : LocalCache {
    override suspend fun get(key: String): String? = dao.get(key)

    override suspend fun put(key: String, json: String) {
        dao.put(CacheEntryEntity(key = key, json = json, updatedAtEpochMs = nowMs()))
    }

    override suspend fun clear() = dao.clear()

    override suspend fun clearExcept(keep: Set<String>) = if (keep.isEmpty()) dao.clear() else dao.clearExcept(keep.toList())
}
