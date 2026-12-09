package com.myfamilypal.app.di

import com.myfamilypal.app.BuildConfig
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.config.FeatureFlags
import com.myfamilypal.core.config.StaticFeatureFlags
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {
    /** Única ponte entre os flavors (BuildConfig) e o resto do app. */
    @Provides
    @Singleton
    fun provideAppConfig(): AppConfig = AppConfig(
        environment = if (BuildConfig.ENVIRONMENT == "prod") Environment.Prod else Environment.Dev,
        baseUrl = BuildConfig.API_BASE_URL,
        versionName = BuildConfig.VERSION_NAME,
        debug = BuildConfig.DEBUG,
    )

    @Provides
    @Singleton
    fun provideFeatureFlags(): FeatureFlags = StaticFeatureFlags(
        // Debug do ambiente dev roda com os adaptadores em memória (o mesmo seed do web-app), sem serviço.
        mapOf(FAKE_ADAPTERS to (BuildConfig.DEBUG && BuildConfig.ENVIRONMENT == "dev")),
    )

    const val FAKE_ADAPTERS = "dev.fakeAdapters"
}
