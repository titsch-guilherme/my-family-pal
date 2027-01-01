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
        agentBaseUrl = BuildConfig.AGENT_BASE_URL,
    )

    /** How the own account confirms who it is before "Excluir conta" (RN-IDF-SENHA-014). */
    @Provides
    fun provideReauthentication(
        session: com.myfamilypal.core.auth.SessionProvider,
        passwords: com.myfamilypal.core.auth.PasswordLogin,
    ): com.myfamilypal.core.auth.Reauthentication = com.myfamilypal.core.auth.Reauthentication(session, passwords)

    /** One for the whole app: "Trocar senha" tells the own profile that the password changed (RF-IDF-SENHA-007). */
    @Provides
    @Singleton
    fun providePasswordChange(
        session: com.myfamilypal.core.auth.SessionProvider,
        passwords: com.myfamilypal.core.auth.PasswordLogin,
    ): com.myfamilypal.core.auth.PasswordChange = com.myfamilypal.core.auth.PasswordChange(session, passwords)

    /** Flags de produto (ADR-0013). Nenhuma flag escolhe adaptador: quem escolhe é a variante. */
    @Provides
    @Singleton
    fun provideFeatureFlags(): FeatureFlags = StaticFeatureFlags()

    /** Preferences of the signed-in member (ADR-0070): navigation order, Home shortcuts, first steps and notices. */
    @Provides
    @Singleton
    fun provideMemberPreferencesStore(@dagger.hilt.android.qualifiers.ApplicationContext context: android.content.Context): com.myfamilypal.core.navigation.MemberPreferencesStore =
        com.myfamilypal.core.navigation.MemberPreferencesStore(com.myfamilypal.app.preferences.SharedPreferencesPendingStorage(context))

    @Provides
    @Singleton
    fun provideMemberPreferencesSync(
        store: com.myfamilypal.core.navigation.MemberPreferencesStore,
        backend: com.myfamilypal.core.navigation.PreferencesBackend,
        connectivity: com.myfamilypal.core.networking.ConnectivityMonitor,
    ): com.myfamilypal.app.preferences.MemberPreferencesSync =
        com.myfamilypal.app.preferences.MemberPreferencesSync(store, backend, connectivity, appScope)

    @Provides
    @Singleton
    fun provideAppLanguageSync(
        @dagger.hilt.android.qualifiers.ApplicationContext context: android.content.Context,
        store: com.myfamilypal.core.navigation.MemberPreferencesStore,
    ): com.myfamilypal.app.preferences.AppLanguageSync = com.myfamilypal.app.preferences.AppLanguageSync(context, store, appScope)

    @Provides
    @Singleton
    fun provideNavigationOrderStore(store: com.myfamilypal.core.navigation.MemberPreferencesStore): com.myfamilypal.core.navigation.NavigationOrderStore =
        com.myfamilypal.app.preferences.MemberPreferencesNavigationOrderStore(store, appScope)

    /** The device's data follows the signed-in account (cr01 CMP-001, DEC-445). */
    @Provides
    @Singleton
    fun provideSessionDataCleanup(
        cache: com.myfamilypal.core.storage.LocalCache,
        health: com.myfamilypal.feature.goals.application.HealthUseCases,
        workouts: com.myfamilypal.feature.workouts.application.session.SessionUseCases,
        versions: com.myfamilypal.core.networking.ReadYourWrites,
        foods: com.myfamilypal.feature.foods.adapters.inbound.FoodsChanges,
        recipes: com.myfamilypal.feature.recipes.adapters.inbound.RecipesChanges,
        menu: com.myfamilypal.feature.menu.adapters.inbound.MenuChanges,
        createdFood: com.myfamilypal.core.navigation.CreatedFood,
        pickedFoods: com.myfamilypal.core.navigation.PickedFoods,
        notices: com.myfamilypal.core.navigation.AppNotices,
    ): com.myfamilypal.app.session.SessionDataCleanup =
        com.myfamilypal.app.session.SessionDataCleanup(cache) {
            // Items just created and not yet read belong to the account that leaves (RN-APP-DADOS-008, DEC-531).
            health.forgetSaved()
            // Who was looking, their family and what was read of their workouts (DIV-2090).
            workouts.signedOut()
            versions.clear()
            // The recipe being written, and what the food screens were about to show (DIV-2212).
            foods.signedOut()
            recipes.signedOut()
            menu.signedOut()
            createdFood.signedOut()
            pickedFoods.signedOut()
            notices.signedOut()
            com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel.forgetAdded()
            // "Criar sua família" names the family just left: not to the next account (RN-IDF-AUTH-007).
            com.myfamilypal.feature.family.adapters.inbound.LeftFamily.clear()
            // The notification of a workout in progress names the workout and the exercise (RN-IDF-AUTH-015): without a
            // session to follow, its worker takes it away and ends.
            com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts.ongoing.value = null
        }

    /** The Home shows the workout open on this device, which only the workout module knows (RN-INI-PAINEL-005, ADR-0038). */
    @Provides
    fun provideDeviceWorkout(
        sessions: com.myfamilypal.feature.workouts.domain.ActiveSessionProbe,
    ): com.myfamilypal.feature.home.domain.DeviceWorkout = com.myfamilypal.feature.home.domain.DeviceWorkout { memberId ->
        sessions.active(memberId)?.let { com.myfamilypal.feature.home.domain.OpenWorkout(it.sessionId, it.workoutId) }
    }

    /** The assistant goes along with the same session, which lives on this device (RF-IA-TREINO, ADR-0065). */
    @Provides
    @Singleton
    fun provideWorkoutOnDevice(
        sessions: com.myfamilypal.feature.workouts.application.session.SessionUseCases,
    ): com.myfamilypal.feature.assistant.domain.WorkoutOnDevice = com.myfamilypal.app.assistant.SessionOnDevice(sessions)

    /** Finished workouts saved offline go when the app comes back or the network returns (cr01 SAU-003). */
    @Provides
    @Singleton
    fun providePendingWorkSync(
        sessions: com.myfamilypal.feature.workouts.application.session.SessionUseCases,
        connectivity: com.myfamilypal.core.networking.ConnectivityMonitor,
    ): com.myfamilypal.app.session.PendingWorkSync = com.myfamilypal.app.session.PendingWorkSync(sessions, connectivity, appScope)

    private val appScope = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.Default)
}

/** Opções lidas do intent que abriu o app. Em dev e prod não há nenhuma; na variante mock, as dos testes E2E. */
interface LaunchOptions {
    /** Chamado antes do `super.onCreate` (antes de o Hilt criar os adaptadores). */
    fun read(intent: android.content.Intent?)
}
