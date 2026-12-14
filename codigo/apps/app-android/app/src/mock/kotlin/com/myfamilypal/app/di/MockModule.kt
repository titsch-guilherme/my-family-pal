package com.myfamilypal.app.di

import com.myfamilypal.core.auth.NoTestSignIn
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.TestSignIn
import com.myfamilypal.core.auth.fake.InMemorySessionProvider
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.feature.account.domain.AccountGateway
import com.myfamilypal.feature.account.fake.FakeAccountGateway
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import com.myfamilypal.feature.assistant.fake.FakeAssistantGateway
import com.myfamilypal.feature.foods.domain.FoodRepository
import com.myfamilypal.feature.foods.fake.FakeFoodRepository
import com.myfamilypal.feature.menu.domain.MenuRepository
import com.myfamilypal.feature.menu.fake.FakeMenuRepository
import com.myfamilypal.feature.recipes.domain.RecipeRepository
import com.myfamilypal.feature.recipes.fake.FakeRecipeRepository
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.fake.FakeFamilyGateway
import com.myfamilypal.feature.home.domain.DayHighlightRepository
import com.myfamilypal.feature.home.fake.FakeDayHighlightRepository
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.fake.FakeHealthGateway
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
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

    /** O simulado não tem login por senha (ADR-0066): o formulário de conta de teste é só da variante dev. */
    @Provides
    fun provideTestSignIn(): TestSignIn = NoTestSignIn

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

    @Provides
    fun provideDayHighlightRepository(): DayHighlightRepository = FakeDayHighlightRepository()

    @Provides
    fun provideFoodRepository(): FoodRepository = FakeFoodRepository()

    @Provides
    fun provideRecipeRepository(): RecipeRepository = FakeRecipeRepository()

    @Provides
    fun provideMenuRepository(): MenuRepository = FakeMenuRepository()

    @Provides
    fun provideAssistantGateway(): AssistantGateway = FakeAssistantGateway()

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

    /** Todos os destinos, como nos protótipos aprovados. */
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
