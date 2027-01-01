package com.myfamilypal.feature.menu.adapters.outbound

import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuPlans
import com.myfamilypal.feature.menu.domain.PickedItem
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * The menu being made step by step, on this device and for whoever started it (RN-ALI-CARDAPIO-022). Deleted with the rest
 * of the cache when the session ends or another account signs in.
 */
class MenuPlanStore @Inject constructor(private val cache: LocalCache) : MenuPlans {
    private fun key(ctx: MenuContext, weekStart: LocalDate) = "menu.plan.v1.${ctx.familyId}.${ctx.memberId}.$weekStart"

    /** Null also when what was kept is not a plan (another version of the app). */
    override suspend fun read(ctx: MenuContext, weekStart: LocalDate): MenuPlan? = runCatching {
        cache.get(key(ctx, weekStart))?.ifEmpty { null }?.let { json.decodeFromString(Stored.serializer(), it).toDomain() }
    }.getOrNull()

    override suspend fun write(ctx: MenuContext, plan: MenuPlan) = cache.put(key(ctx, plan.weekStart), json.encodeToString(Stored.serializer(), Stored(plan)))

    /** The cache deletes everything or nothing, so the plan is emptied. */
    override suspend fun remove(ctx: MenuContext, weekStart: LocalDate) = cache.put(key(ctx, weekStart), "")

    @Serializable
    private data class StoredItem(val food: Boolean, val id: String, val measureId: String?, val quantity: Double, val name: String)

    @Serializable
    private data class StoredChoice(val date: String, val meal: String, val recipeId: String?, val items: List<StoredItem> = emptyList())

    @Serializable
    private data class Stored(val weekStart: String, val meals: List<String>, val choices: List<StoredChoice>, val accepted: List<String>, val savedOn: String) {
        constructor(p: MenuPlan) : this(p.weekStart.toString(), p.meals.map { it.wire }, p.choices.map { StoredChoice(it.date.toString(), it.meal.wire, it.recipeId, it.items.map { i -> StoredItem(i.isFood, i.itemId, i.measureId, i.quantity, i.name) }) }, p.accepted.toList(), p.savedOn.toString())

        fun toDomain() = MenuPlan(
            LocalDate.parse(weekStart),
            meals.map { requireNotNull(Meal.of(it)) },
            choices.map { MenuChoice(LocalDate.parse(it.date), requireNotNull(Meal.of(it.meal)), it.recipeId, it.items.map { i -> PickedItem(i.food, i.id, i.measureId, i.quantity, i.name) }) },
            accepted.toSet(),
            LocalDate.parse(savedOn),
        )
    }

    private companion object {
        val json = Json { ignoreUnknownKeys = true }
    }
}
