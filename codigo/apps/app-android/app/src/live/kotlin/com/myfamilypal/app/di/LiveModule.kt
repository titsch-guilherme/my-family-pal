package com.myfamilypal.app.di

import android.app.Application
import android.util.Log
import com.myfamilypal.app.BuildConfig
import com.myfamilypal.app.session.ForgettingFamilyGateway
import com.myfamilypal.core.auth.CognitoConfig
import com.myfamilypal.core.auth.CognitoSessionProvider
import com.myfamilypal.core.auth.CustomTabBrowserLauncher
import com.myfamilypal.core.auth.HttpTokenEndpoint
import com.myfamilypal.core.auth.KeystoreTokenStore
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.feature.account.adapters.outbound.HttpAccountGateway
import com.myfamilypal.feature.account.adapters.outbound.HttpPasswordGateway
import com.myfamilypal.feature.assistant.adapters.outbound.HttpAssistantGateway
import com.myfamilypal.feature.assistant.adapters.outbound.HttpMcpGateway
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.McpGateway
import com.myfamilypal.feature.foods.adapters.outbound.HttpFoodsGateway
import com.myfamilypal.feature.foods.domain.FoodsClock
import com.myfamilypal.feature.foods.domain.FoodsGateway
import java.time.LocalDate
import java.time.LocalDateTime
import com.myfamilypal.feature.menu.adapters.outbound.HttpMenuGateway
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.ShoppingSnapshots
import com.myfamilypal.feature.recipes.adapters.outbound.HttpRecipesGateway
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.domain.PasswordGateway
import com.myfamilypal.feature.family.adapters.outbound.HttpFamilyGateway
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.home.adapters.outbound.DeviceHomeStore
import com.myfamilypal.feature.home.adapters.outbound.HttpHomeGateway
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.HomeStore
import com.myfamilypal.feature.goals.adapters.outbound.HttpHealthGateway
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSavedSessions
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.session.SavedSessions
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Singleton

/**
 * Ligação de dev e prod (ADR-0051): login Google pelo Cognito do ambiente (ADR-0015) e os serviços por HTTP. Nenhum
 * código simulado está no classpath destas variantes.
 */
@Module
@InstallIn(SingletonComponent::class)
object LiveModule {
    @Provides
    @Singleton
    fun provideSessionProvider(application: Application): SessionProvider {
        // Falha fechada: sem o Cognito do ambiente (só possível em debug; o release nem compila) o app não entra.
        if (BuildConfig.AUTH_DOMAIN.isEmpty() || BuildConfig.AUTH_CLIENT_ID.isEmpty()) return UnconfiguredSessionProvider
        val config = CognitoConfig(domain = BuildConfig.AUTH_DOMAIN, clientId = BuildConfig.AUTH_CLIENT_ID, redirectUri = BuildConfig.AUTH_REDIRECT_URI)
        return CognitoSessionProvider(
            config,
            HttpTokenEndpoint(config),
            KeystoreTokenStore(application),
            CustomTabBrowserLauncher(application),
            passwords = LivePasswordLogin.passwordApi(config),
        )
    }

    /** Login por e-mail e senha, igual em dev e prod (RF-IDF-SENHA-009 C03). */
    @Provides
    @Singleton
    fun providePasswordLogin(application: Application, session: SessionProvider): PasswordLogin = LivePasswordLogin.create(application, session)

    @Provides
    @Singleton
    fun provideAccountGateway(http: HttpAccountGateway): AccountGateway = http

    @Provides
    @Singleton
    fun providePasswordGateway(http: HttpPasswordGateway): PasswordGateway = http

    @Provides
    @Singleton
    fun provideFamilyGateway(http: HttpFamilyGateway, shopping: ShoppingSnapshots): FamilyGateway = ForgettingFamilyGateway(http, shopping)

    // Health (module 03, B1 of the PR 68 review): every port talks to the health service over HTTP.
    @Provides
    @Singleton
    fun provideHealthGateway(http: HttpHealthGateway): HealthGateway = http

    @Provides
    fun provideExerciseRepository(http: HttpHealthStore): ExerciseRepository = http.exercises

    @Provides
    fun provideWorkoutRepository(http: HttpHealthStore): WorkoutRepository = http.workoutRepository

    @Provides
    fun provideHealthMembers(http: HttpHealthStore): HealthMembers = http.healthMembers

    @Provides
    @Singleton
    fun provideSessionArchive(http: HttpHealthStore, cache: LocalCache, sessions: SessionProvider): SessionArchive =
        HttpSessionArchive(http, cache) { sessions.session.value?.userId }

    @Provides
    fun provideSavedSessions(http: HttpHealthStore): SavedSessions = HttpSavedSessions(http)

    /** Início (07): lê cada cartão do serviço dono por HTTP (RN-INI-RESUMO-009). */
    @Provides
    fun provideHomeGateway(gateway: HttpHomeGateway): HomeGateway = gateway

    @Provides
    @Singleton
    fun provideHomeStore(store: DeviceHomeStore): HomeStore = store

    @Provides
    fun provideHomeClock(): HomeClock = HomeClock { java.time.LocalDateTime.now() }

    /** Alimentação (02): servico-alimentacao por HTTP; visível em dev e em prod (VariantDestinations, DEC-2010). */
    @Provides
    @Singleton
    fun provideFoodsGateway(http: HttpFoodsGateway): FoodsGateway = http

    @Provides
    @Singleton
    fun provideRecipesGateway(http: HttpRecipesGateway): RecipesGateway = http

    @Provides
    fun provideFoodsClock(): FoodsClock = FoodsClock { LocalDateTime.now() }

    @Provides
    @Singleton
    fun provideMenuGateway(http: HttpMenuGateway): MenuGateway = http

    @Provides
    fun provideMenuClock(): MenuClock = MenuClock { LocalDate.now() }

    /** Assistente (04): api-agente over HTTP. The destination shows in dev (DEC-2671) and in prod (DEC-2790). */
    @Provides
    @Singleton
    fun provideAssistantGateway(http: HttpAssistantGateway): AssistantGateway = http

    /** Conectar outra IA: the family service, which keeps the account (ADR-0084). */
    @Provides
    @Singleton
    fun provideMcpGateway(http: HttpMcpGateway): McpGateway = http

    /**
     * Só o que está implementado de ponta a ponta (decisão 6 do ADR-0051 e pedido do responsável em 2026-12-13): o
     * Início, base da navegação, e Família (com conta e perfil). Alimentação e Assistente entram quando o serviço
     * e o adaptador HTTP de cada um existirem.
     * Health joins with module 03 (phase 2 of ADR-0051): the health service and its HTTP adapters exist.
     */
    /** Member preferences (ADR-0070). */
    @Provides
    @Singleton
    fun providePreferencesBackend(http: com.myfamilypal.app.preferences.HttpPreferencesBackend): com.myfamilypal.core.navigation.PreferencesBackend = http

    @Provides
    fun provideAvailableDestinations(): AvailableDestinations = AvailableDestinations(VariantDestinations.available)
}

/** Sessão de um build sem Cognito configurado: nunca entra e diz por quê no log. */
private object UnconfiguredSessionProvider : SessionProvider {
    override val session: StateFlow<Session?> = MutableStateFlow(null)
    override suspend fun accessToken(): String? = null
    override suspend fun signIn(): SignInOutcome {
        Log.e("MfpAuth", "Cognito não configurado para ${BuildConfig.FLAVOR}: AUTH_DOMAIN/AUTH_CLIENT_ID vazios (ADR-0051).")
        return SignInOutcome.Failed
    }
    override suspend fun signOut() = Unit
}

/** Dev e prod não leem opção nenhuma do intent (ADR-0051). */
object VariantLaunchOptions : LaunchOptions {
    override fun read(intent: android.content.Intent?) = Unit
}
