package com.myfamilypal.feature.foods.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.feature.foods.domain.CompositeFoodInput
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.DailyAmount
import com.myfamilypal.feature.foods.domain.DailyFood
import com.myfamilypal.feature.foods.domain.DailyFoods
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodChanges
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.KcalRange
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.MealStatus
import com.myfamilypal.feature.foods.domain.MealSummary
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.MemberTargets
import com.myfamilypal.feature.foods.domain.NewMeasure
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.QuickItem
import com.myfamilypal.feature.foods.domain.RecentAndFavorites
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.domain.Targets
import com.myfamilypal.feature.foods.domain.TargetsHistoryItem
import com.myfamilypal.feature.foods.domain.TargetsInput
import com.myfamilypal.feature.foods.domain.TargetsOrigin
import java.text.Normalizer
import java.time.LocalDate
import kotlin.math.max
import kotlin.math.roundToLong

/** "Now" of the example data: 12 Dec 2026, 16:10 (the web-app's FAKE_NOW; the meal of the hour is the afternoon snack). */
val FAKE_DIARY_NOW: java.time.LocalDateTime = DIARY_TODAY.atTime(16, 10)

/** An entry of the fake store: whose diary and which day. */
data class FakeEntry(val memberId: String, val date: LocalDate, val entry: DiaryEntry)

data class FakeRecipe(val recipeId: String, val name: String, val perServing: Macros, val allergens: List<String>, val servings: Int)

data class FakeTargets(val targets: Targets?, val history: List<TargetsHistoryItem>)

/** Mutable diary state of the fake (inside [FakeFoodsState]). */
class FakeDiaryState {
    var today: LocalDate = DIARY_TODAY
    var entries: List<FakeEntry> = DIARY_ENTRIES
    var targets: MutableMap<String, FakeTargets> = TARGETS.toMutableMap()
    /** Kept without a target too: the list waits for the next one (RN-ALI-MACRO-017). */
    var dailyFoods: MutableMap<String, List<DailyFood>> = DAILY_FOODS.toMutableMap()
    var restrictions: MutableMap<String, DietaryRestrictions> = RESTRICTIONS.toMutableMap()
    var favorites: MutableMap<String, List<QuickItem>> = FAVORITES.toMutableMap()
    /** Approved menu per member and date (future days show it as planned). */
    var planned: MutableMap<String, Map<LocalDate, List<PlannedMeal>>> = mutableMapOf(
        "guilherme" to mapOf(DIARY_TODAY to PLANNED_TODAY, DIARY_TODAY.plusDays(1) to PLANNED_TOMORROW),
        "marina" to mapOf(DIARY_TODAY to PLANNED_TODAY_MARINA),
        "lia" to mapOf(DIARY_TODAY to PLANNED_TODAY_LIA),
    )
    var recipes: List<FakeRecipe> = FAKE_DIARY_RECIPES
    /** The family uses the late-night snack in the menu (RN-ALI-CARDAPIO-003). */
    var lateSnack = false
    var nextId = 1

    /** Marina past her target (prototype Diario, state `acima`): lunch out, pizza, juice and ice cream. */
    fun aboveTarget() {
        entries = entries + ABOVE_TARGET_ENTRIES
    }
}

private class Refused(val code: String, val details: List<String> = emptyList()) : Exception(code)

private fun round1(n: Double) = (n * 10).roundToLong() / 10.0
private fun round2(n: Double) = (n * 100).roundToLong() / 100.0
private fun round10(n: Double) = (n / 10).roundToLong() * 10.0
private fun scale(m: Macros, k: Double) = Macros(round1(m.kcal * k), round1(m.proteinG * k), round1(m.carbsG * k), round1(m.fatG * k))
private operator fun Macros.plus(o: Macros) = Macros(kcal + o.kcal, proteinG + o.proteinG, carbsG + o.carbsG, fatG + o.fatG)
private fun sum(items: List<DiaryEntry>) = scale(items.fold(Macros.Zero) { a, e -> a + e.values }, 1.0)
private fun normalize(text: String) = Normalizer.normalize(text, Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase().trim()

private val SHARES_WITHOUT = mapOf(Meal.Breakfast to 25, Meal.Lunch to 35, Meal.AfternoonSnack to 10, Meal.Dinner to 30, Meal.LateSnack to 0)
private val SHARES_WITH = mapOf(Meal.Breakfast to 25, Meal.Lunch to 30, Meal.AfternoonSnack to 10, Meal.Dinner to 25, Meal.LateSnack to 10)

/** Units the diary records a food in: its own measures, then grams or milliliters (and the other universal ones). */
fun recordableMeasures(food: FakeFood): List<Measure> =
    food.measures + NutritionNames.universalMeasures.filter { it.volume == food.liquid }.map { Measure(it.id, "custom", it.id, it.baseAmount) }

/**
 * Diary, targets and restrictions of the fake, following servico-alimentacao's rules (values frozen at record time,
 * meal ranges, partial nutrients, recents of 30 days) over the prototypes' example data; the catalog methods live in
 * [FakeFoodsGateway].
 */
internal class FakeDiaryGateway(private val state: FakeFoodsState) : FoodsGateway {
    private val d get() = state.diary
    private fun foods() = state.family + state.base + state.extra

    private suspend fun <T> guard(block: suspend () -> T): MfpResult<T> = try {
        MfpResult.Success(block())
    } catch (e: Refused) {
        MfpResult.Failure(
            when (e.code) {
                "entry-not-found", "recipe-not-found", "food-not-found", "planned-meal-not-found", "targets-not-found" -> MfpError.NotFound(e.code)
                "adult-required", "dependent-own-data-only", "not-a-family-member" -> MfpError.Forbidden(e.code)
                else -> MfpError.Validation(code = e.code)
            },
        )
    }

    private fun access(memberId: String, adultOnly: Boolean = false): FoodsContext {
        val me = state.context ?: throw Refused("not-a-family-member")
        if (!me.canEdit && adultOnly) throw Refused("adult-required")
        if (!me.canEdit && me.memberId != memberId) throw Refused("dependent-own-data-only")
        return me
    }

    private fun restrictionsOf(memberId: String) = d.restrictions[memberId] ?: DietaryRestrictions(null, emptyList(), emptyList())

    private fun warningsOf(e: DiaryEntry, memberId: String): List<String> {
        val r = restrictionsOf(memberId)
        val food = if (e.kind == EntryKind.Food) foods().firstOrNull { it.foodId == e.sourceId } else null
        val allergens = food?.allergens ?: d.recipes.firstOrNull { it.recipeId == e.sourceId }?.allergens.orEmpty()
        val notFor = food?.notForDiets.orEmpty()
        return allergens.filter { it in r.excludedAllergens }.map { "allergen:$it" } + listOfNotNull(r.diet?.takeIf { it in notFor }?.let { "diet:$it" })
    }

    private fun view(e: FakeEntry) = e.entry.copy(warnings = warningsOf(e.entry, e.memberId))
    private fun id() = "fake-entry-${d.nextId++}"
    private fun findEntry(entryId: String) = d.entries.firstOrNull { it.entry.entryId == entryId } ?: throw Refused("entry-not-found")
    private fun assertNotFuture(date: LocalDate) {
        if (date > d.today.plusDays(1)) throw Refused("future-date")
    }
    private fun recordedAt() = "${d.today}T16:10:00-03:00"

    private fun mealSummaries(totals: Map<Meal, Double>, target: Double?, estimated: Boolean): List<MealSummary> {
        val shares = if (d.lateSnack) SHARES_WITH else SHARES_WITHOUT
        return Meal.entries.map { meal ->
            val total = round1(totals[meal] ?: 0.0)
            val share = shares.getValue(meal)
            if (target == null || share == 0) return@map MealSummary(meal, total, null, null)
            val range = KcalRange(round10(target * max(0, share - 5) / 100), round10(target * (share + 5) / 100))
            val status = when {
                estimated -> null
                total < range.minKcal -> MealStatus.Below
                total > range.maxKcal -> MealStatus.Above
                else -> MealStatus.Within
            }
            MealSummary(meal, total, range, status)
        }
    }

    private fun foodEntry(item: LogItem, memberId: String, date: LocalDate, meal: Meal, recordedBy: String): FakeEntry {
        val entry = when (item) {
            is LogItem.Quick -> {
                if (item.values.kcal < 1 || item.values.kcal > 5000) throw Refused("invalid-quick-calories")
                DiaryEntry(id(), meal, EntryKind.Quick, item.name?.trim()?.ifEmpty { null } ?: "Calorias rápidas", item.values, recordedBy, recordedAt())
            }
            is LogItem.Recipe -> {
                val recipe = d.recipes.firstOrNull { it.recipeId == item.recipeId } ?: throw Refused("recipe-not-found")
                if (item.quantity <= 0) throw Refused("invalid-quantity")
                DiaryEntry(id(), meal, EntryKind.Recipe, recipe.name, scale(recipe.perServing, item.quantity), recordedBy, recordedAt(), recipe.recipeId, item.quantity, "serving")
            }
            is LogItem.Food -> {
                val food = foods().firstOrNull { it.foodId == item.foodId } ?: throw Refused("food-not-found")
                val measures = recordableMeasures(food)
                val measure = (if (item.measureId != null) measures.firstOrNull { it.measureId == item.measureId } else food.measures.firstOrNull() ?: measures.firstOrNull())
                    ?: throw Refused("invalid-measure")
                val quantity = item.quantity ?: if (item.measureId != null || food.measures.isNotEmpty()) 1.0 else 100.0
                if (quantity <= 0 || quantity > 9999) throw Refused("invalid-quantity")
                val amount = measure.baseAmount * quantity
                DiaryEntry(
                    entryId = id(),
                    meal = meal,
                    kind = EntryKind.Food,
                    name = food.name,
                    values = scale(food.per100, amount / 100),
                    recordedBy = recordedBy,
                    recordedAt = recordedAt(),
                    sourceId = food.foodId,
                    quantity = quantity,
                    measureName = measure.name ?: measure.kind,
                    measureId = measure.measureId,
                    nutrients = food.nutrientsPer100.mapValues { round2(it.value * amount / 100) },
                    baseAmount = round2(amount),
                    liquid = food.liquid,
                )
            }
        }
        return FakeEntry(memberId, date, entry)
    }

    override suspend fun getContext(): MfpResult<FoodsContext?> = MfpResult.Success(state.context)

    override suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate): MfpResult<FoodDiary> = guard {
        access(memberId)
        val targets = d.targets[memberId]?.targets
        val target = targets?.effectiveKcal
        val planned = d.planned[memberId]?.get(date)
        if (date > d.today) {
            val plan = planned.orEmpty()
            val kcal = plan.sumOf { it.kcal }
            FoodDiary(
                date = date,
                entries = emptyList(),
                totals = Macros.Zero.copy(
                    kcal = kcal,
                    proteinG = plan.sumOf { (PLANNED_RECIPE_MACROS[it.recipeId]?.proteinG ?: 0.0) * it.portion },
                    carbsG = plan.sumOf { (PLANNED_RECIPE_MACROS[it.recipeId]?.carbsG ?: 0.0) * it.portion },
                    fatG = plan.sumOf { (PLANNED_RECIPE_MACROS[it.recipeId]?.fatG ?: 0.0) * it.portion },
                ),
                targets = targets,
                remainingKcal = target?.let { (it - kcal).roundToLong().toDouble() },
                meals = mealSummaries(Meal.entries.associateWith { m -> plan.filter { it.meal == m }.sumOf { it.kcal } }, target, estimated = true),
                estimated = true,
                plannedMeals = plan,
            )
        } else {
            val day = d.entries.filter { it.memberId == memberId && it.date == date }.sortedWith(compareBy({ it.entry.recordedAt }, { it.entry.entryId })).map { it.entry }
            val totals = sum(day)
            val ids = day.flatMap { it.nutrients.keys }.toSortedSet().toList()
            FoodDiary(
                date = date,
                entries = d.entries.filter { it.memberId == memberId && it.date == date }.sortedWith(compareBy({ it.entry.recordedAt }, { it.entry.entryId })).map(::view),
                totals = totals,
                targets = targets,
                remainingKcal = target?.let { (it - totals.kcal).roundToLong().toDouble() },
                meals = mealSummaries(Meal.entries.associateWith { m -> sum(day.filter { it.meal == m }).kcal }, target, estimated = false),
                nutrients = ids.associateWith { n -> round2(day.sumOf { it.nutrients[n] ?: 0.0 }) },
                partialNutrients = ids.filter { n -> day.any { it.nutrients[n] == null } },
                // Any day the menu covers comes with its plan, so today offers "Comi o planejado" (DEC-105 item 10).
                plannedMeals = planned.orEmpty(),
            )
        }
    }

    /** Favorites belong to the family (RN-ALI-DIARIO-009, DEC-1563); the data keeps who marked each one. */
    private fun familyFavorites(): List<QuickItem> = d.favorites.values.flatten().distinctBy { it.itemKind to it.itemId }

    override suspend fun listRecentAndFavoriteItems(familyId: String, memberId: String): MfpResult<RecentAndFavorites> = guard {
        access(memberId)
        val since = d.today.minusDays(31)
        val seen = mutableSetOf<String>()
        val recent = mutableListOf<QuickItem>()
        d.entries.filter { it.memberId == memberId && it.date >= since && it.entry.kind != EntryKind.Quick && it.entry.sourceId != null }
            .sortedByDescending { it.entry.recordedAt }
            .forEach { fe ->
                val e = fe.entry
                val kind = if (e.kind == EntryKind.Food) ItemKind.Food else ItemKind.Recipe
                val key = "${kind.wire}#${e.sourceId}"
                if (key in seen || recent.size >= 20) return@forEach
                seen += key
                val food = if (kind == ItemKind.Food) foods().firstOrNull { it.foodId == e.sourceId } else null
                recent += QuickItem(kind, e.sourceId!!, e.name, e.values, food?.verified == true, e.quantity, e.measureId, e.measureName, e.baseAmount, e.liquid, e.nutrients)
            }
        RecentAndFavorites(recent, familyFavorites())
    }

    override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult> = guard {
        val me = access(memberId)
        assertNotFuture(date)
        if (items.isEmpty() || items.size > 20) throw Refused("invalid-items")
        // All or nothing, as the service's transaction.
        val created = items.map { foodEntry(it, memberId, date, meal, me.memberId) }
        d.entries = d.entries + created
        LogResult(created.map { it.entry.entryId }, created.flatMap { warningsOf(it.entry, memberId) }.distinct())
    }

    override suspend fun logPlannedMeal(familyId: String, memberId: String, date: LocalDate, meal: Meal): MfpResult<LogResult> = guard {
        val me = access(memberId)
        assertNotFuture(date)
        val plan = d.planned[memberId]?.get(date)?.firstOrNull { it.meal == meal } ?: throw Refused("planned-meal-not-found")
        val per = d.recipes.firstOrNull { it.recipeId == plan.recipeId }?.perServing ?: Macros(plan.kcal / plan.portion, 0.0, 0.0, 0.0)
        val entry = DiaryEntry(id(), meal, EntryKind.Planned, plan.recipeName, scale(per, plan.portion), me.memberId, recordedAt(), plan.recipeId, plan.portion, "serving")
        d.entries = d.entries + FakeEntry(memberId, date, entry)
        LogResult(listOf(entry.entryId))
    }

    override suspend fun updateDiaryEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?): MfpResult<Unit> = guard {
        val fe = findEntry(entryId)
        access(fe.memberId)
        val e = fe.entry
        var next = e.copy(meal = meal ?: e.meal)
        if (quantity != null || measureId != null) {
            val q = quantity ?: e.quantity ?: 1.0
            if (q <= 0 || q > 9999) throw Refused("invalid-quantity")
            val food = if (e.kind == EntryKind.Food) foods().firstOrNull { it.foodId == e.sourceId } else null
            val mid = measureId ?: e.measureId
            next = if (food != null && mid != null) {
                foodEntry(LogItem.Food(food.foodId, mid, q), fe.memberId, fe.date, next.meal, e.recordedBy).entry.copy(entryId = e.entryId, recordedAt = e.recordedAt)
            } else {
                // Frozen basis: the values scale with the quantity (RN-ALI-DIARIO-001).
                val k = q / (e.quantity ?: 1.0)
                next.copy(quantity = q, values = scale(e.values, k), baseAmount = e.baseAmount?.let { round2(it * k) }, nutrients = e.nutrients.mapValues { round2(it.value * k) })
            }
        }
        d.entries = d.entries.map { if (it.entry.entryId == entryId) it.copy(entry = next) else it }
    }

    override suspend fun deleteDiaryEntry(familyId: String, entryId: String): MfpResult<Unit> = guard {
        val fe = findEntry(entryId)
        access(fe.memberId)
        d.entries = d.entries.filter { it.entry.entryId != entryId }
    }

    override suspend fun copyDiaryMeal(familyId: String, memberId: String, fromDate: LocalDate, fromMeal: Meal, toDate: LocalDate, toMeal: Meal): MfpResult<LogResult> = guard {
        val me = access(memberId)
        assertNotFuture(toDate)
        val from = d.entries.filter { it.memberId == memberId && it.date == fromDate && it.entry.meal == fromMeal }
        if (from.isEmpty()) throw Refused("nothing-to-copy")
        val copies = from.map { it.copy(date = toDate, entry = it.entry.copy(entryId = id(), meal = toMeal, recordedBy = me.memberId, recordedAt = recordedAt())) }
        d.entries = d.entries + copies
        LogResult(copies.map { it.entry.entryId })
    }

    override suspend fun setFavoriteItem(familyId: String, memberId: String, itemKind: ItemKind, itemId: String, favorite: Boolean): MfpResult<Unit> = guard {
        access(memberId)
        val same = { item: QuickItem -> item.itemKind == itemKind && item.itemId == itemId }
        if (!favorite) {
            d.favorites.keys.toList().forEach { who -> d.favorites[who] = d.favorites.getValue(who).filterNot(same) }
        } else if (familyFavorites().none(same)) {
            val food = if (itemKind == ItemKind.Food) foods().firstOrNull { it.foodId == itemId } else null
            val recipe = if (itemKind == ItemKind.Recipe) d.recipes.firstOrNull { it.recipeId == itemId } else null
            if (food == null && recipe == null) throw Refused(if (itemKind == ItemKind.Food) "food-not-found" else "recipe-not-found")
            val item = if (food != null) {
                val m = food.measures.firstOrNull()
                val amount = m?.baseAmount ?: 100.0
                QuickItem(itemKind, itemId, food.name, scale(food.per100, amount / 100), food.verified, if (m != null) 1.0 else null, null, m?.let { it.name ?: it.kind }, amount, food.liquid)
            } else {
                QuickItem(itemKind, itemId, recipe!!.name, recipe.perServing, measureName = "serving", lastQuantity = 1.0)
            }
            d.favorites[memberId] = listOf(item) + d.favorites[memberId].orEmpty()
        }
    }

    override suspend fun getMemberMacroTargets(familyId: String, memberId: String, includeHistory: Boolean): MfpResult<MemberTargets> = guard {
        access(memberId)
        val t = d.targets[memberId] ?: FakeTargets(null, emptyList())
        val daily = d.dailyFoods[memberId].orEmpty()
        MemberTargets(
            t.targets,
            false,
            if (includeHistory) t.history else emptyList(),
            if (t.targets != null && daily.isNotEmpty()) DailyFoods(scale(daily.fold(Macros.Zero) { a, f -> a + f.values }, 1.0), daily) else null,
        )
    }

    override suspend fun setMemberMacroTargets(familyId: String, memberId: String, targets: TargetsInput): MfpResult<Unit> = guard {
        val me = access(memberId)
        if (targets.proteinG == null && targets.carbsG == null && targets.fatG == null) throw Refused("macro-required")
        val p = targets.percent
        if (targets.percentMode && p != null && p.carbs + p.protein + p.fat != 100) throw Refused("percent-not-100")
        val stored = Targets(targets.kcal, targets.proteinG, targets.carbsG, targets.fatG, targets.percentMode, if (targets.percentMode) p else null, targets.origin ?: TargetsOrigin.Manual)
        val current = d.targets[memberId] ?: FakeTargets(null, emptyList())
        d.targets[memberId] = FakeTargets(stored, listOf(TargetsHistoryItem(stored, me.memberId, recordedAt())) + current.history)
    }

    override suspend fun deleteMemberMacroTargets(familyId: String, memberId: String): MfpResult<Unit> = guard {
        access(memberId)
        val current = d.targets[memberId]
        if (current?.targets == null) throw Refused("targets-not-found")
        d.targets[memberId] = FakeTargets(null, current.history)
    }

    override suspend fun setDailyFood(familyId: String, memberId: String, foodId: String, amount: DailyAmount?): MfpResult<Unit> = guard {
        access(memberId)
        val list = d.dailyFoods[memberId].orEmpty()
        if (amount == null) {
            d.dailyFoods[memberId] = list.filter { it.foodId != foodId }
            return@guard
        }
        if (d.targets[memberId]?.targets == null) throw Refused("targets-required")
        val food = foods().firstOrNull { it.foodId == foodId } ?: throw Refused("food-not-found")
        val measure = recordableMeasures(food).firstOrNull { it.measureId == amount.measureId } ?: throw Refused("invalid-measure")
        val base = round2(measure.baseAmount * amount.quantity)
        val item = DailyFood(foodId, food.name, food.composition != null, measure.measureId, measure.name ?: measure.kind, amount.quantity, base, food.liquid, scale(food.per100, base / 100))
        val known = list.any { it.foodId == foodId }
        if (!known && list.size >= 20) throw Refused("too-many-daily-foods")
        d.dailyFoods[memberId] = if (known) list.map { if (it.foodId == foodId) item else it } else list + item
    }

    override suspend fun searchRecipes(familyId: String, text: String): MfpResult<List<RecipeHit>> = guard {
        val needle = normalize(text)
        d.recipes.filter { normalize(it.name).contains(needle) }.map { RecipeHit(it.recipeId, it.name, it.perServing, it.servings, it.allergens) }
    }

    override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeHit> = guard {
        val r = d.recipes.firstOrNull { it.recipeId == recipeId } ?: throw Refused("recipe-not-found")
        RecipeHit(r.recipeId, r.name, r.perServing, r.servings, r.allergens)
    }

    override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> = guard {
        access(memberId)
        restrictionsOf(memberId)
    }

    override suspend fun setDietaryRestrictions(familyId: String, memberId: String, diet: String?, restrictions: List<String>): MfpResult<Unit> = guard {
        access(memberId)
        val excluded = restrictions.flatMap { r -> NutritionNames.restrictions.firstOrNull { it.id == r }?.allergens.orEmpty() }.toSortedSet().toList()
        d.restrictions[memberId] = DietaryRestrictions(diet, restrictions, excluded)
    }

    // The catalog methods are implemented by FakeFoodsGateway.
    private val catalog: Nothing get() = throw UnsupportedOperationException("catalog method of FakeFoodsGateway")
    override suspend fun searchFoods(familyId: String, text: String?, category: String?, cursor: String?): MfpResult<FoodPage> = catalog
    override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> = catalog
    override suspend fun lookupFoodByBarcode(familyId: String, barcode: String): MfpResult<com.myfamilypal.feature.foods.domain.BarcodeLookup> = catalog
    override suspend fun createFood(familyId: String, input: FoodInput): MfpResult<String> = catalog
    override suspend fun createCompositeFood(familyId: String, input: CompositeFoodInput): MfpResult<String> = catalog
    override suspend fun updateCompositeFood(familyId: String, foodId: String, input: CompositeFoodInput): MfpResult<Unit> = catalog
    override suspend fun addFoodToFamilyCatalog(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure?): MfpResult<String> = catalog
    override suspend fun updateFood(familyId: String, foodId: String, changes: FoodChanges): MfpResult<Unit> = catalog
    override suspend fun deleteFood(familyId: String, foodId: String): MfpResult<Unit> = catalog
    override suspend fun addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure): MfpResult<Unit> = catalog
    override suspend fun setFoodAllergens(familyId: String, foodId: String, allergens: List<String>, notForDiets: List<String>): MfpResult<Unit> = catalog
    override suspend fun setFoodMenuMeals(familyId: String, foodId: String, meals: List<com.myfamilypal.feature.foods.domain.Meal>): MfpResult<Unit> = catalog
}
