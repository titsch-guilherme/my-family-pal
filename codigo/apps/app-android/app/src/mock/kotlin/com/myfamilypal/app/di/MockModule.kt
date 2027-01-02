package com.myfamilypal.app.di

import com.myfamilypal.core.auth.NoPasswordLogin
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.fake.InMemorySessionProvider
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.domain.NoPasswordGateway
import com.myfamilypal.feature.account.domain.PasswordGateway
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.domain.McpGateway
import com.myfamilypal.feature.assistant.fake.FakeAssistantGateway
import com.myfamilypal.feature.assistant.fake.FakeMcpGateway
import com.myfamilypal.feature.foods.domain.FoodsClock
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.fake.FAKE_DIARY_NOW
import com.myfamilypal.feature.foods.fake.FakeFoodsGateway
import com.myfamilypal.feature.foods.fake.FakeFoodsState
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.menu.domain.MenuClock
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.fake.FakeMenuGateway
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import com.myfamilypal.feature.menu.fake.FakeMenuState
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import com.myfamilypal.feature.recipes.fake.FakeRecipesGateway
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import com.myfamilypal.feature.recipes.fake.FakeRecipesState
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.fake.FakeFamilyGateway
import com.myfamilypal.feature.home.domain.HomeClock
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.HomeStore
import com.myfamilypal.feature.home.fake.FakeHomeGateway
import com.myfamilypal.feature.home.fake.InMemoryHomeStore
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.fake.FakeHealthGateway
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.session.SavedSessions
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.fake.FakeSavedSessions
import com.myfamilypal.feature.workouts.fake.FakeSessionArchive
import com.myfamilypal.feature.workouts.fake.SessionSeed
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

/**
 * Ligação da variante `mock` (ADR-0051): login simulado e adaptadores em memória com a família semente do web-app e do
 * iOS (dados sintéticos), no relógio dos protótipos. É o que os testes E2E (Maestro), as capturas e a auditoria de
 * desenvolvimento usam (ADR-0044). Nunca compila em dev ou prod.
 */
@Module
@InstallIn(SingletonComponent::class)
object MockModule {
    @Provides
    @Singleton
    fun provideSessionProvider(session: InMemorySessionProvider): SessionProvider = session

    /** O simulado não tem login por senha: os toggles ficam desligados (RF-IDF-SENHA-009 C01). */
    @Provides
    fun providePasswordLogin(): PasswordLogin = NoPasswordLogin

    @Provides
    fun providePasswordGateway(): PasswordGateway = NoPasswordGateway

    @Provides
    @Singleton
    fun provideAccountGateway(): AccountGateway = when (MockLaunch.persona) {
        // Conta sem termos aceitos e sem família.
        "nova" -> FakeAccountGateway(context = null)
        else -> FakeAccountGateway()
    }

    @Provides
    @Singleton
    fun provideFamilyGateway(): FamilyGateway {
        // O relógio dos protótipos (8 de dezembro de 2026), como no iOS: as datas dos convites batem com o MembroPendente.
        val state = FakeFamilyGateway.FakeState.seed(FakeFamilyGateway.FakeState.prototypeClock())
        when (MockLaunch.persona) {
            // Pessoa sem família (os termos ficam com o FakeAccountGateway).
            "nova" -> {
                state.users["u-nova"] = FakeFamilyGateway.FakeUser("u-nova", "Guilherme Silva", "nova@example.test")
                state.currentUserId = "u-nova"
            }
            // A Lia entra com a conta vinculada de dependente (RF-APP-NAV-008).
            "dependente" -> state.signInAsLinkedDependent()
        }
        return FakeFamilyGateway(state)
    }

    /** Início (07): os dados do protótipo Inicio, no dia dele (terça, 8 de dezembro, 19:30). */
    @Provides
    fun provideHomeGateway(): HomeGateway = FakeHomeGateway()

    @Provides
    @Singleton
    fun provideHomeStore(): HomeStore = InMemoryHomeStore()

    @Provides
    fun provideHomeClock(): HomeClock = HomeClock { FakeHomeGateway.timeOf(null) }

    /** O "agora" dos dados de exemplo: 12 de dezembro de 2026, 16:10. */
    @Provides
    fun provideFoodsClock(): FoodsClock = FoodsClock { FAKE_DIARY_NOW }

    /** Alimentação (02): a família semente; a Lia vê só o próprio diário e não edita o catálogo (DEC-101). */
    @Provides
    @Singleton
    fun provideFoodsGateway(): FoodsGateway = FakeFoodsGateway(
        FakeFoodsState(
            when (MockLaunch.persona) {
                "dependente" -> FakePersona.Dependent
                "familia-sem-alimentos" -> FakePersona.EmptyFamily
                else -> FakePersona.Adult
            },
        ),
    )

    @Provides
    @Singleton
    fun provideRecipesGateway(): RecipesGateway = FakeRecipesGateway(
        FakeRecipesState(
            when (MockLaunch.persona) {
                "dependente" -> FakeRecipesPersona.Dependent
                "familia-sem-alimentos" -> FakeRecipesPersona.EmptyFamily
                else -> FakeRecipesPersona.Adult
            },
        ),
    )

    @Provides
    @Singleton
    fun provideMenuGateway(): MenuGateway = FakeMenuGateway(
        FakeMenuState(
            when (MockLaunch.persona) {
                "dependente" -> FakeMenuPersona.Dependent
                "familia-sem-alimentos" -> FakeMenuPersona.EmptyFamily
                else -> FakeMenuPersona.Adult
            },
        ),
    )

    @Provides
    fun provideMenuClock(): MenuClock = MenuClock { FAKE_MENU_TODAY }

    @Provides
    fun provideAssistantGateway(): AssistantGateway = FakeAssistantGateway()

    @Provides
    @Singleton
    fun provideMcpGateway(): McpGateway = FakeMcpGateway()

    // Health (module 03): the prototypes' family and data in memory, "today" = 8 December 2026.
    @Provides
    @Singleton
    fun provideHealthGateway(): HealthGateway = FakeHealthGateway()

    /** One store backs the workout ports and the session archive (a finished session shows up in the history). */
    @Provides
    @Singleton
    fun provideHealthStore(): FakeHealthStore = FakeHealthStore.prototype()

    @Provides
    fun provideExerciseRepository(store: FakeHealthStore): ExerciseRepository = store.exercises

    @Provides
    fun provideWorkoutRepository(store: FakeHealthStore): WorkoutRepository = store.workoutRepository

    @Provides
    fun provideHealthMembers(store: FakeHealthStore): HealthMembers = store.healthMembers

    @Provides
    @Singleton
    fun provideSessionArchive(store: FakeHealthStore): SessionArchive = FakeSessionArchive(SessionSeed.apply(store))

    @Provides
    @Singleton
    fun provideSavedSessions(store: FakeHealthStore): SavedSessions = FakeSavedSessions(store)

    /** Todos os destinos, como nos protótipos aprovados. */
    /** Member preferences (ADR-0070). */
    @Provides
    @Singleton
    fun providePreferencesBackend(connectivity: com.myfamilypal.core.networking.ConnectivityMonitor): com.myfamilypal.core.navigation.PreferencesBackend =
        InMemoryPreferencesBackend(connectivity)

    @Provides
    fun provideAvailableDestinations(): AvailableDestinations = AvailableDestinations.All

}

/**
 * Opções de lançamento dos testes E2E (Maestro, ADR-0044): `mfp.persona` = `admin` (padrão), `nova` (conta sem termos
 * aceitos e sem família) ou `dependente` (a Lia, com a conta vinculada de dependente, RF-APP-NAV-008).
 */
object MockLaunch {
    @Volatile var persona: String = "admin"
}

/** Lida pela MainActivity antes de o Hilt criar os adaptadores. */
object VariantLaunchOptions : LaunchOptions {
    override fun read(intent: android.content.Intent?) {
        intent?.getStringExtra("mfp.persona")?.let { MockLaunch.persona = it }
    }
}
