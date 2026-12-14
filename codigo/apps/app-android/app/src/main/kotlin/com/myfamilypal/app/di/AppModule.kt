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

/**
 * O que vale para todas as variantes. Sessão, adaptadores de saída, destinos visíveis e opções de lançamento são ligados
 * por variante (ADR-0051): `src/live` (dev e prod: Cognito e HTTP) e `src/mock` (em memória, personas dos testes).
 */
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
        buildNumber = BuildConfig.VERSION_CODE.toString(),
    )

    /** Flags de produto (ADR-0013). Nenhuma flag escolhe adaptador: quem escolhe é a variante. */
    @Provides
    @Singleton
    fun provideFeatureFlags(): FeatureFlags = StaticFeatureFlags()

    @Provides
    @Singleton
    fun provideNavigationOrderStore(preferences: com.myfamilypal.core.storage.UserPreferences): com.myfamilypal.core.navigation.NavigationOrderStore =
        com.myfamilypal.app.ui.PreferencesNavigationOrderStore(preferences, kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.Default))
}

/** Opções lidas do intent que abriu o app. Em dev e prod não há nenhuma; na variante mock, as dos testes E2E. */
interface LaunchOptions {
    /** Chamado antes do `super.onCreate` (antes de o Hilt criar os adaptadores). */
    fun read(intent: android.content.Intent?)
}
