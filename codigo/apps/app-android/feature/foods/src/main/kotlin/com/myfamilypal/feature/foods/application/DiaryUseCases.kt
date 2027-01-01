package com.myfamilypal.feature.foods.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.ItemSource
import com.myfamilypal.feature.foods.domain.RestrictionConflict
import com.myfamilypal.feature.foods.domain.conflictOf
import com.myfamilypal.feature.foods.domain.none
import com.myfamilypal.feature.foods.domain.fitsMeal
import com.myfamilypal.feature.foods.domain.MemberConflict
import com.myfamilypal.feature.foods.domain.MenuConflict
import com.myfamilypal.feature.foods.domain.MenuWarning
import com.myfamilypal.feature.foods.domain.PlannedItemLog
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodsClock
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickChanges
import java.time.LocalDate

/**
 * Intents of the food diary (RF-ALI-DIARIO-*): the day of a member, records, copies and favorites. Whose diary the
 * user may open comes from the context (all members for an adult, only self for a dependent; DEC-101).
 */
class DiaryUseCases(val gateway: FoodsGateway, private val clock: FoodsClock) {
    fun now() = clock.now()
    fun today(): LocalDate = clock.now().toLocalDate()

    /**
     * The member asked for when the user may open their diary, else the user (as the web's `?member=`); an empty one is the
     * user too ("Registrar no diário" of a recipe). While the list of members could not be read there is no telling, and
     * the user's own data never stands in for another member's (DIV-2123).
     */
    fun memberOf(context: FoodsContext, asked: String?): MfpResult<String> {
        if (asked.isNullOrEmpty() || asked == context.memberId) return MfpResult.Success(context.memberId)
        context.membersError?.let { return MfpResult.Failure(it) }
        return MfpResult.Success(if (context.members.any { it.memberId == asked }) asked else context.memberId)
    }

    /**
     * The adult asked for someone who is not in the family anymore, and [memberOf] answered the user (DIV-2148). A dependent only
     * ever has the own data, whoever is asked for.
     */
    fun left(context: FoodsContext, asked: String?, member: String) = context.canEdit && !asked.isNullOrEmpty() && asked != member

    /** Records go up to tomorrow (the service refuses later days, `future-date`). */
    fun canLog(date: LocalDate) = date <= today()

    suspend fun day(context: FoodsContext, memberId: String, date: LocalDate): MfpResult<FoodDiary> = gateway.getFoodDiary(context.familyId, memberId, date)
    suspend fun favorites(context: FoodsContext, memberId: String) = gateway.listRecentAndFavoriteItems(context.familyId, memberId)
    suspend fun log(context: FoodsContext, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>) = gateway.logFood(context.familyId, memberId, date, meal, items)
    /** "Desfazer" of a removal: when the recipe no longer has an ingredient that was changed, the dish comes back as the recipe is now. */
    suspend fun relog(context: FoodsContext, memberId: String, date: LocalDate, meal: Meal, item: LogItem): MfpResult<LogResult> {
        val done = log(context, memberId, date, meal, listOf(item))
        val gone = ((done as? MfpResult.Failure)?.error as? MfpError.Validation)?.code == "ingredient-not-in-dish"
        return asRecipe(item)?.takeIf { gone }?.let { log(context, memberId, date, meal, listOf(it)) } ?: done
    }

    /**
     * RN-ALI-DIARIO-012: which of the [items] have something the member avoids, read from each food and recipe, since the lists
     * do not always bring it. Any read that fails fails it all, and then nothing is logged: not knowing is not having nothing. A planned dish that left the
     * catalog does not fail, since trying again would not help: it comes as [RestrictionConflict.gone]. [items] is asked again after
     * the reads, because the person may change them meanwhile: the answer is about the items it returns.
     */
    suspend fun <T> conflicts(context: FoodsContext, avoids: DietaryRestrictions, items: () -> List<T>, source: (T) -> ItemSource): MfpResult<Pair<List<T>, List<RestrictionConflict>>> {
        if (avoids.none) return MfpResult.Success(items() to emptyList())
        val read = mutableMapOf<Pair<ItemKind, String>, RestrictionConflict?>()
        while (true) {
            val now = items()
            val sources = now.map(source)
            val missing = sources.filter { it.kind to it.id !in read }.distinctBy { it.kind to it.id }
            if (missing.isEmpty()) return MfpResult.Success(now to sources.mapNotNull { s -> read[s.kind to s.id]?.copy(name = s.name) })
            val answers = coroutineScope { missing.map { s -> async { conflictOf(context, avoids, s) } }.awaitAll() }
            missing.zip(answers).forEach { (s, answer) ->
                when (answer) {
                    is MfpResult.Success -> read[s.kind to s.id] = answer.value
                    is MfpResult.Failure -> return answer
                }
            }
        }
    }

    private suspend fun conflictOf(context: FoodsContext, avoids: DietaryRestrictions, item: ItemSource): MfpResult<RestrictionConflict?> {
        val read = when (item.kind) {
            ItemKind.Food -> gateway.getFood(context.familyId, item.id).map { avoids.conflictOf(item.name, it.allergens, it.notForDiets) }
            ItemKind.Recipe -> gateway.getRecipe(context.familyId, item.id).map { avoids.conflictOf(item.name, it.allergens, it.notForDiets) }
        }
        val gone = (read as? MfpResult.Failure)?.error is MfpError.NotFound
        return if (gone && item.menuParts != null) partsConflict(context, avoids, item, item.menuParts) else read
    }

    /** The dish is gone, the menu's copy is not: what its foods have, and whether one of them is gone too. */
    private suspend fun partsConflict(context: FoodsContext, avoids: DietaryRestrictions, item: ItemSource, parts: List<String>): MfpResult<RestrictionConflict?> {
        val foods = coroutineScope { parts.distinct().map { async { gateway.getFood(context.familyId, it) } }.awaitAll() }.map {
            when (it) {
                is MfpResult.Failure -> if (it.error is MfpError.NotFound) null else return it
                is MfpResult.Success -> it.value
            }
        }
        val known = foods.filterNotNull()
        val conflict = avoids.conflictOf(item.name, known.flatMap { it.allergens }.distinct(), known.flatMap { it.notForDiets })
        val unchecked = foods.isEmpty() || known.size < foods.size
        return MfpResult.Success(if (unchecked) (conflict ?: RestrictionConflict(item.name, emptyList())).copy(gone = true) else conflict)
    }

    /** What each person who eats avoids, by member; who could not be read is not in it (RN-ALI-RESTRICAO-006). */
    suspend fun everyone(context: FoodsContext, known: Map<String, DietaryRestrictions> = emptyMap()): Map<String, DietaryRestrictions> = coroutineScope {
        known + context.members.filter { it.memberId !in known }
            .map { m -> async { (gateway.getDietaryRestrictions(context.familyId, m.memberId) as? MfpResult.Success)?.value?.let { m.memberId to it } } }
            .awaitAll().filterNotNull()
    }

    /**
     * RF-ALI-CARDAPIO-021 C07: what to ask before the [items] go into [meal] of the menu, for [everyone] in the family. An item
     * that cannot be read fails it all: nothing is added without knowing what it has.
     */
    suspend fun menuWarning(context: FoodsContext, meal: Meal, everyone: Map<String, DietaryRestrictions>, items: List<ItemSource>): MfpResult<MenuWarning> {
        val read = coroutineScope { items.map { async { menuConflict(context, meal, everyone, it) } }.awaitAll() }
        val conflicts = read.mapNotNull {
            when (it) {
                is MfpResult.Failure -> return it
                is MfpResult.Success -> it.value
            }
        }
        val noList = context.members.isEmpty() || context.membersError != null
        return MfpResult.Success(MenuWarning(conflicts, items.size, if (noList) emptyList() else context.members.filter { it.memberId !in everyone }.map { it.displayName }, noList))
    }

    private suspend fun menuConflict(context: FoodsContext, meal: Meal, everyone: Map<String, DietaryRestrictions>, item: ItemSource): MfpResult<MenuConflict?> {
        fun of(allergens: List<String>, notForDiets: List<String>, meals: List<Meal> = emptyList()): MenuConflict? {
            val members = context.members.mapNotNull { m ->
                val avoids = everyone[m.memberId] ?: return@mapNotNull null
                avoids.conflictOf(item.name, allergens, notForDiets)?.let { MemberConflict(m.displayName, avoids, it) }
            }
            val otherMeals = if (fitsMeal(meals, meal)) emptyList() else meals
            return if (members.isEmpty() && otherMeals.isEmpty()) null else MenuConflict(item.name, otherMeals, members)
        }
        // A food of any meal serves (RN-ALI-CARDAPIO-027): only a recipe is of some.
        return when (item.kind) {
            ItemKind.Food -> gateway.getFood(context.familyId, item.id).map { of(it.allergens, it.notForDiets) }
            ItemKind.Recipe -> gateway.getRecipe(context.familyId, item.id).map { of(it.allergens, it.notForDiets, it.meals) }
        }
    }

    suspend fun logPlanned(context: FoodsContext, memberId: String, date: LocalDate, meal: Meal, servings: Double?, replacement: LogItem?, ingredientAmounts: List<IngredientAmount> = emptyList()) =
        gateway.logPlannedMeal(context.familyId, memberId, date, meal, servings, replacement, ingredientAmounts)
    suspend fun logPlannedItems(context: FoodsContext, memberId: String, date: LocalDate, meal: Meal, items: List<PlannedItemLog>) = gateway.logPlannedItems(context.familyId, memberId, date, meal, items)
    suspend fun update(context: FoodsContext, entryId: String, meal: Meal?, measureId: String?, quantity: Double?, ingredientAmounts: List<IngredientAmount> = emptyList(), quick: QuickChanges? = null) =
        gateway.updateDiaryEntry(context.familyId, entryId, meal, measureId, quantity, ingredientAmounts, quick)
    suspend fun remove(context: FoodsContext, entryId: String) = gateway.deleteDiaryEntry(context.familyId, entryId)
    suspend fun copy(context: FoodsContext, memberId: String, fromDate: LocalDate, fromMeal: Meal, toDate: LocalDate, toMeal: Meal): MfpResult<LogResult> =
        gateway.copyDiaryMeal(context.familyId, memberId, fromDate, fromMeal, toDate, toMeal)

    suspend fun setFavorite(context: FoodsContext, memberId: String, entry: DiaryEntry, favorite: Boolean): MfpResult<Unit> =
        gateway.setFavoriteItem(context.familyId, memberId, if (entry.kind == EntryKind.Food) ItemKind.Food else ItemKind.Recipe, entry.sourceId.orEmpty(), favorite)

    companion object {
        /**
         * The entry as RF-ALI-DIARIO-008 "Desfazer" logs it again (values recomputed from the source, DEC-102), with what
         * was changed in the ingredients (RF-ALI-DIARIO-018 C07).
         */
        fun relogItem(e: DiaryEntry): LogItem? {
            val changed = e.ingredients.orEmpty().filter { it.changed }.map { IngredientAmount(it.foodId, it.amount) }
            return when {
                e.kind == EntryKind.Quick -> LogItem.Quick(e.values, e.name)
                e.sourceId == null -> null
                e.kind == EntryKind.Food -> LogItem.Food(e.sourceId, e.measureId, e.quantity, changed)
                else -> LogItem.Recipe(e.sourceId, e.quantity ?: 1.0, changed)
            }
        }

        /** The same item with the ingredients as the recipe has them. */
        private fun asRecipe(item: LogItem): LogItem? = when (item) {
            is LogItem.Food -> item.copy(ingredientAmounts = emptyList()).takeIf { item.ingredientAmounts.isNotEmpty() }
            is LogItem.Recipe -> item.copy(ingredientAmounts = emptyList()).takeIf { item.ingredientAmounts.isNotEmpty() }
            is LogItem.Quick -> null
        }
    }
}
