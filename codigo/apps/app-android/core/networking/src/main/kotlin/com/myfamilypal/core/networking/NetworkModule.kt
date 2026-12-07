package com.myfamilypal.core.networking

import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.config.AppConfig
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import io.ktor.client.HttpClient
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    @Provides
    @Singleton
    fun provideHttpClient(config: AppConfig, session: SessionProvider): HttpClient =
        MfpHttpClient.create(config, session)

    @Provides
    @Singleton
    fun provideApiClient(http: HttpClient): ApiClient = ApiClient(http)
}
