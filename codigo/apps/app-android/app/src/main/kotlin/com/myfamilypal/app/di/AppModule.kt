package com.myfamilypal.app.di

import com.myfamilypal.app.BuildConfig
import android.app.Application
import com.myfamilypal.core.auth.CognitoConfig
import com.myfamilypal.core.auth.CognitoSessionProvider
import com.myfamilypal.core.auth.CustomTabBrowserLauncher
import com.myfamilypal.core.auth.HttpTokenEndpoint
import com.myfamilypal.core.auth.InMemorySessionProvider
import com.myfamilypal.core.auth.KeystoreTokenStore
import com.myfamilypal.core.auth.SessionProvider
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
        mapOf(FAKE_ADAPTERS to useFakes),
    )

    /** Sessão: em memória com os adaptadores falsos; senão o Cognito do ambiente (ADR-0015). */
    @Provides
    @Singleton
    fun provideSessionProvider(application: Application, fake: dagger.Lazy<InMemorySessionProvider>): SessionProvider {
        if (useFakes || BuildConfig.AUTH_DOMAIN.isEmpty()) return fake.get()
        val config = CognitoConfig(domain = BuildConfig.AUTH_DOMAIN, clientId = BuildConfig.AUTH_CLIENT_ID, redirectUri = BuildConfig.AUTH_REDIRECT_URI)
        return CognitoSessionProvider(config, HttpTokenEndpoint(config), KeystoreTokenStore(application), CustomTabBrowserLauncher(application))
    }

    private val useFakes: Boolean get() = BuildConfig.DEBUG && BuildConfig.ENVIRONMENT == "dev" && BuildConfig.FAKE_ADAPTERS_DEFAULT

    const val FAKE_ADAPTERS = "dev.fakeAdapters"
}
