package com.myfamilypal.core.networking

import android.content.Context
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.common.TraceObserver
import com.myfamilypal.core.config.AppConfig
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import io.ktor.client.HttpClient
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    @Provides
    @Singleton
    fun provideHttpClient(config: AppConfig, session: SessionProvider, traceObserver: TraceObserver, connectivity: ConnectivityMonitor): HttpClient =
        MfpHttpClient.create(config, session, traceObserver = traceObserver, isOnline = { connectivity.online.value })

    @Provides
    @Singleton
    fun provideApiClient(http: HttpClient): ApiClient = ApiClient(http)

    @Provides
    @Singleton
    fun provideConnectivityMonitor(@ApplicationContext context: Context): ConnectivityMonitor = AndroidConnectivityMonitor(context)
}
