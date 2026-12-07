package com.myfamilypal.core.storage

import android.content.Context
import androidx.room.Room
import com.myfamilypal.core.storage.room.MfpDatabase
import com.myfamilypal.core.storage.room.RoomLocalCache
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object StorageModule {
    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): MfpDatabase =
        Room.databaseBuilder(context, MfpDatabase::class.java, "mfp.db").build()

    @Provides
    @Singleton
    fun provideLocalCache(db: MfpDatabase): LocalCache = RoomLocalCache(db.cacheDao())

    @Provides
    @Singleton
    fun provideUserPreferences(@ApplicationContext context: Context): UserPreferences = UserPreferences(context)
}
