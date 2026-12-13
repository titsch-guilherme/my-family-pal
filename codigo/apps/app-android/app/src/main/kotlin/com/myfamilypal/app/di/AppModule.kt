package com.myfamilypal.app.di

import android.app.Application
import com.myfamilypal.app.BuildConfig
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
        // A persona simulada (argumento de lançamento `mfp.persona`, ADR-0044) só vale com os adaptadores em memória.
        mapOf(
            FAKE_ADAPTERS to useFakes,
            PERSONA_NOVA to (useFakes && DevLaunch.persona == "nova"),
            PERSONA_DEPENDENTE to (useFakes && DevLaunch.persona == "dependente"),
        ),
    )

    /** Sessão: em memória com os adaptadores falsos; senão o Cognito do ambiente (ADR-0015). */
    @Provides
    @Singleton
    fun provideSessionProvider(application: Application, fake: dagger.Lazy<InMemorySessionProvider>): SessionProvider {
        if (useFakes || BuildConfig.AUTH_DOMAIN.isEmpty()) return fake.get()
        val config = CognitoConfig(domain = BuildConfig.AUTH_DOMAIN, clientId = BuildConfig.AUTH_CLIENT_ID, redirectUri = BuildConfig.AUTH_REDIRECT_URI)
        return CognitoSessionProvider(config, HttpTokenEndpoint(config), KeystoreTokenStore(application), CustomTabBrowserLauncher(application))
    }

    @Provides
    @Singleton
    fun provideNavigationOrderStore(preferences: com.myfamilypal.core.storage.UserPreferences): com.myfamilypal.core.navigation.NavigationOrderStore =
        com.myfamilypal.app.ui.PreferencesNavigationOrderStore(preferences, kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.Default))

    private val useFakes: Boolean get() = useFakes(BuildConfig.DEBUG, BuildConfig.ENVIRONMENT, BuildConfig.FAKE_ADAPTERS_DEFAULT)

    /**
     * Adaptadores em memória (incluindo os `Fake*` de saúde) só no debug do ambiente dev com `-Pmfp.fakeAdapters`
     * (padrão true); devRelease, prodRelease e devDebug com `-Pmfp.fakeAdapters=false` falam com os serviços.
     */
    fun useFakes(debug: Boolean, environment: String, fakeAdaptersDefault: Boolean): Boolean = debug && environment == "dev" && fakeAdaptersDefault

    const val FAKE_ADAPTERS = "dev.fakeAdapters"
    const val PERSONA_NOVA = "dev.persona.nova"
    const val PERSONA_DEPENDENTE = "dev.persona.dependente"
}

/**
 * Opções de lançamento dos testes E2E (Maestro, ADR-0044): `mfp.persona` = `admin` (padrão), `nova` (conta sem
 * termos aceitos e sem família) ou `dependente` (a Lia, com a conta vinculada de dependente, RF-APP-NAV-008). Lida pela [com.myfamilypal.app.MainActivity] só em debug, antes do Hilt criar os
 * adaptadores; em release e fora dos adaptadores simulados não tem efeito.
 */
object DevLaunch {
    @Volatile var persona: String = "admin"
}
