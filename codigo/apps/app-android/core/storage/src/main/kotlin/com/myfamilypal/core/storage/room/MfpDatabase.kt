package com.myfamilypal.core.storage.room

import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase
import androidx.room.Upsert

@Entity(tableName = "cache_entry")
data class CacheEntryEntity(
    @PrimaryKey val key: String,
    val json: String,
    val updatedAtEpochMs: Long,
)

@Dao
interface CacheDao {
    @Query("SELECT json FROM cache_entry WHERE `key` = :key")
    suspend fun get(key: String): String?

    @Upsert
    suspend fun put(entry: CacheEntryEntity)

    @Query("DELETE FROM cache_entry")
    suspend fun clear()

    @Query("DELETE FROM cache_entry WHERE `key` NOT IN (:keep)")
    suspend fun clearExcept(keep: List<String>)
}

@Database(entities = [CacheEntryEntity::class], version = 1, exportSchema = false)
abstract class MfpDatabase : RoomDatabase() {
    abstract fun cacheDao(): CacheDao
}
