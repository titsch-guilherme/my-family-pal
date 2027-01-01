package com.myfamilypal.app.session

import com.myfamilypal.app.di.AppModule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.PickedFood
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.core.navigation.AppNotice
import com.myfamilypal.core.navigation.AppNotices
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.family.adapters.inbound.LeftFamily
import com.myfamilypal.feature.foods.adapters.inbound.FoodsChanges
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.menu.adapters.inbound.MenuChanges
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesChanges
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesNotice
import com.myfamilypal.feature.recipes.domain.RecipeForm
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import java.lang.reflect.Proxy
import java.time.Clock
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withTimeoutOrNull

/** DIV-2090: the cleanup the app builds reaches what each health adapter keeps in memory for the account. */
class SessionCleanupWiringTest {
    private val cache = object : LocalCache {
        val map = mutableMapOf<String, String>()
        override suspend fun get(key: String) = map[key]
        override suspend fun put(key: String, json: String) { map[key] = json }
        override suspend fun clear() = map.clear()
        override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
    }
    private val signedOut = mutableListOf<String>()

    private val members = object : HealthMembers {
        override fun signedOut() { signedOut += "workouts" }
        override suspend fun viewer(refresh: Boolean): MfpResult<HealthViewer> = MfpResult.Failure(MfpError.Network())
    }
    private val goals = port<HealthGateway> { if (it == "signedOut") signedOut += "goals" }

    /** A port whose calls only reach [called]: nothing here reads an answer. */
    private inline fun <reified T : Any> port(crossinline called: (String) -> Unit = {}): T =
        Proxy.newProxyInstance(T::class.java.classLoader, arrayOf(T::class.java)) { _, method, _ -> called(method.name) } as T

    private val foods = FoodsChanges()
    private val recipes = RecipesChanges()
    private val menu = MenuChanges()
    private val createdFood = CreatedFood()
    private val pickedFoods = PickedFoods()
    private val notices = AppNotices()

    private fun cleanup() = AppModule.provideSessionDataCleanup(
        cache,
        HealthUseCases(goals),
        SessionUseCases(port(), port(), members, port(), port(), port(), Clock.systemUTC()) { "id" },
        ReadYourWrites(),
        foods,
        recipes,
        menu,
        createdFood,
        pickedFoods,
        notices,
    )

    @Test
    fun `DIV-2090 signing out reaches the workouts and the goals kept in memory`() = runTest {
        val cleanup = cleanup()
        cleanup.onSession("u-a")
        signedOut.clear()
        cleanup.onSession(null)
        assertEquals(setOf("workouts", "goals"), signedOut.toSet())
    }

    @Test
    fun `DIV-2212 the recipe being written does not wait for the next account`() = runTest {
        val cleanup = cleanup()
        cleanup.onSession("u-a")
        recipes.saveDraft("new", RecipeForm(name = "Panqueca da Marina"))
        recipes.saveDraft("r-1", RecipeForm(name = "Curry"))
        recipes.created("r-2")
        recipes.changed(RecipesNotice.Saved)
        foods.viewDay("m-a", LocalDate.of(2026, 12, 26))
        foods.keepStale("m-a:70")
        IngredientFor.entries.forEach { createdFood.give("food-1", it) }
        pickedFoods.give(PickedFoods.Picked("2026-12-28", "lunch", listOf(PickedFood(true, "food-1", null, 1.0, "Arroz"))))
        createdFood.giveCode("7891000100103")

        notices.show(AppNotice({ "Iogurte registrado" }))

        // The same account coming back to the app keeps what it was writing.
        cleanup.onSession("u-a")
        assertEquals("Panqueca da Marina", recipes.draft("new")?.name)

        cleanup.onSession(null)
        assertNull(recipes.draft("new"))
        assertNull(recipes.draft("r-1"))
        assertFalse(recipes.awaitingFirstRead("r-2"))
        assertNull(recipes.take())
        assertNull(foods.takeDay())
        assertEquals(emptySet(), foods.keptStale.value)
        IngredientFor.entries.forEach { assertNull(createdFood.foodId(it).value) }
        assertNull(pickedFoods.waiting.value)
        assertNull(createdFood.scannedCode.value)
        assertNull(withTimeoutOrNull(1) { notices.notices.first() }, "the message of who left")
    }

    @Test
    fun `(RN-IDF-AUTH-007) the next account is not told the name of the family the one before left`() = runTest {
        val cleanup = cleanup()
        cleanup.onSession("u-a")
        LeftFamily.name = "Silva"
        LeftFamily.familyId = "f-1"
        // The same account coming back to the app still sees which family it left.
        cleanup.onSession("u-a")
        assertEquals("Silva", LeftFamily.name)

        cleanup.onSession(null)
        assertNull(LeftFamily.name)
        assertNull(LeftFamily.familyId)
    }
}
