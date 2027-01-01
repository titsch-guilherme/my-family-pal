package com.myfamilypal.feature.foods.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.BarcodeLookup
import com.myfamilypal.feature.foods.domain.CompositeFoodInput
import com.myfamilypal.feature.foods.domain.CompositeRules
import com.myfamilypal.feature.foods.domain.Composition
import com.myfamilypal.feature.foods.domain.FamilyMember
import com.myfamilypal.feature.foods.domain.FoodChanges
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodInput
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.FoodSource
import com.myfamilypal.feature.foods.domain.FoodSummary
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.NewMeasure
import java.text.Normalizer
import kotlin.math.roundToLong

/** A food of the fake store, as the service keeps it (values per 100 g or 100 mL). */
data class FakeFood(
    val foodId: String,
    val name: String,
    val brand: String?,
    val barcode: String?,
    val liquid: Boolean,
    val category: String?,
    val per100: Macros,
    val nutrientsPer100: Map<String, Double>,
    val measures: List<Measure>,
    val allergens: List<String>,
    val notForDiets: List<String>,
    val verified: Boolean,
    val createdBy: String? = null,
    val createdAt: String? = null,
    val fromBaseFoodId: String? = null,
    /** Display preference of the example data ("3 colheres de sopa"). */
    val defaultQuantity: Double? = null,
    val active: Boolean = true,
    /** Only in a composite food (RF-ALI-ALIMENTO-018). */
    val composition: Composition? = null,
    /** A product of Open Food Facts (RF-ALI-ALIMENTO-020); the family's copy keeps it. */
    val branded: Boolean = false,
)

/** Who uses the fake: the adult Guilherme, the dependent Lia, or an adult whose family has no foods yet. */
enum class FakePersona { Adult, Dependent, EmptyFamily }

/**
 * Mutable state of the fake (the same example family as the web-app fake: Guilherme, Marina and Lia). Tests read and
 * change it directly.
 */
class FakeFoodsState(persona: FakePersona = FakePersona.Adult) {
    var context: FoodsContext? = FoodsContext(
        familyId = FAMILY,
        memberId = if (persona == FakePersona.Dependent) "lia" else "guilherme",
        canEdit = persona != FakePersona.Dependent,
        memberNames = MEMBER_NAMES,
        members = if (persona == FakePersona.Dependent) MEMBERS.filter { it.memberId == "lia" } else MEMBERS,
    )
    var base: List<FakeFood> = BASE_FOODS
    var family: List<FakeFood> = if (persona == FakePersona.EmptyFamily) emptyList() else FAMILY_FOODS
    /** Base foods of the diary's example data, found only by text. */
    var extra: List<FakeFood> = DIARY_FOODS + PLATE_FOODS
    /** Family recipes that use a food, by food id: a food in use cannot be deleted (RF-ALI-ALIMENTO-007 C02). */
    var recipesUsing: Map<String, List<String>> = mapOf("alimento-pao-de-queijo-da-vo" to listOf("Café colonial de domingo"))
    var nextId = 1
    /** Meals of the generated menu marked by the family, by food id, base items included (RF-ALI-ALIMENTO-019). */
    var menuMeals: Map<String, List<Meal>> = mapOf("alimento-pao-de-queijo-da-vo" to listOf(Meal.Breakfast, Meal.AfternoonSnack, Meal.LateSnack))
    /** Diary, targets, restrictions and the approved menu of the example family. */
    val diary = FakeDiaryState()

    companion object {
        const val FAMILY = "familia-guilherme"
        val MEMBER_NAMES = mapOf("guilherme" to "Guilherme", "marina" to "Marina", "lia" to "Lia")
        val MEMBERS = listOf(FamilyMember("guilherme", "Guilherme", false), FamilyMember("marina", "Marina", false), FamilyMember("lia", "Lia", true))
    }
}

/** Page size of QRY-SearchFoods in the service (`queries.ts`). */
const val SEARCH_PAGE_SIZE = 25

private fun normalize(text: String) = Normalizer.normalize(text, Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase().replace(Regex("\\s+"), " ").trim()

private fun FakeFood.summary(source: FoodSource): FoodSummary {
    val m = measures.firstOrNull()
    val amount = m?.baseAmount ?: 100.0
    return FoodSummary(
        foodId = foodId,
        source = source,
        name = name,
        brand = brand,
        verified = verified,
        defaultMeasure = m?.let { it.name ?: it.kind },
        defaultQuantity = if (m != null) defaultQuantity ?: 1.0 else null,
        perDefault = FoodRules.scale(per100, amount),
        baseAmount = amount,
        liquid = liquid,
        nutrients = nutrientsPer100.mapValues { (it.value * amount / 100).roundToLong().toDouble() },
    )
}

private fun FakeFood.detail(source: FoodSource) = FoodDetail(
    foodId = foodId,
    source = source,
    name = name,
    brand = brand,
    liquid = liquid,
    category = category,
    per100 = per100,
    nutrientsPer100 = nutrientsPer100,
    measures = measures,
    defaultMeasureId = measures.firstOrNull()?.measureId,
    split = FoodRules.calorieSplit(per100),
    allergens = allergens,
    notForDiets = notForDiets,
    verified = verified,
    barcode = barcode,
    createdBy = createdBy,
    createdAt = createdAt,
    composition = composition,
    branded = branded,
)

private fun fail(code: String, details: List<String> = emptyList()): MfpResult.Failure = MfpResult.Failure(
    when (code) {
        "food-not-found", "base-food-not-found", "entry-not-found", "recipe-not-found", "planned-meal-not-found" -> MfpError.NotFound(code)
        "adult-required", "dependent-own-data-only", "not-a-family-member" -> MfpError.Forbidden(code)
        "already-in-family", "barcode-in-family", "food-in-recipe", "food-in-composite", "composite-cycle" -> MfpError.Conflict(code, details)
        else -> MfpError.Validation(code = code)
    },
)

/**
 * In-memory [FoodsGateway] of the `mock` variant, the tests and the captures (ADR-0051). It follows the service's rules
 * (search, family first, split, per-100 storage) over the prototypes' example data.
 */
class FakeFoodsGateway(val state: FakeFoodsState = FakeFoodsState()) : FoodsGateway by FakeDiaryGateway(state) {
    private fun id() = "fake-food-${state.nextId++}"
    private fun familyFood(foodId: String) = state.family.firstOrNull { it.foodId == foodId }
    private fun edit(foodId: String, change: (FakeFood) -> FakeFood): MfpResult<Unit> {
        val f = familyFood(foodId) ?: return fail("food-not-found")
        if (state.context?.canEdit != true) return fail("adult-required")
        state.family = state.family.map { if (it.foodId == foodId) change(it).copy(verified = false) else it }
        return MfpResult.Success(Unit)
    }

    override suspend fun getContext(): MfpResult<FoodsContext?> = MfpResult.Success(state.context)

    override suspend fun searchFoods(familyId: String, text: String?, category: String?, cursor: String?): MfpResult<FoodPage> {
        val needle = text?.let(::normalize).orEmpty()
        if (!text.isNullOrEmpty() && needle.length < 2) return fail("search-too-short")
        fun ok(f: FakeFood) = (category == null || f.category == category) && (normalize(f.name).contains(needle) || (f.brand != null && normalize(f.brand).contains(needle)))
        val copied = state.family.mapNotNull { it.fromBaseFoodId }.toSet()
        // Same order as the service: family first, then base, each by name without accents.
        val base = if (needle.isNotEmpty()) state.base + state.extra else state.base
        val items = state.family.filter(::ok).sortedBy { normalize(it.name) }.map { it.summary(FoodSource.Family) } +
            base.filter { it.active && it.foodId !in copied && ok(it) }.sortedBy { normalize(it.name) }.map { it.summary(FoodSource.Base) }
        val offset = cursor?.toIntOrNull() ?: 0
        val next = offset + SEARCH_PAGE_SIZE
        return MfpResult.Success(FoodPage(items.drop(offset).take(SEARCH_PAGE_SIZE), if (next < items.size) next.toString() else null))
    }

    override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> {
        val marked = state.menuMeals[foodId].orEmpty()
        familyFood(foodId)?.let { return MfpResult.Success(it.detail(FoodSource.Family).copy(menuMeals = marked)) }
        val b = (state.base + state.extra).firstOrNull { it.foodId == foodId } ?: return fail("food-not-found")
        return MfpResult.Success(b.detail(FoodSource.Base).copy(menuMeals = marked, inFamily = state.family.any { it.fromBaseFoodId == foodId }))
    }

    override suspend fun lookupFoodByBarcode(familyId: String, barcode: String): MfpResult<BarcodeLookup> {
        state.family.firstOrNull { it.barcode == barcode }?.let { return MfpResult.Success(BarcodeLookup(it.foodId, false)) }
        (state.base + state.extra).firstOrNull { it.active && it.barcode == barcode }?.let { return MfpResult.Success(BarcodeLookup(it.foodId, false)) }
        // RF-ALI-ALIMENTO-008: an unknown code leads adults to the form; dependents cannot create (as the service).
        return MfpResult.Success(BarcodeLookup(null, state.context?.canEdit == true))
    }

    override suspend fun createFood(familyId: String, input: FoodInput): MfpResult<String> {
        if (state.context?.canEdit != true) return fail("adult-required")
        if (input.barcode != null && state.family.any { it.barcode == input.barcode }) return fail("barcode-in-family")
        val serving = input.servingAmount
        val per100 = if (serving != null) FoodRules.servingToPer100(input.values, serving) else input.values
        val food = FakeFood(
            foodId = id(),
            name = input.name,
            brand = input.brand,
            barcode = input.barcode,
            liquid = input.liquid,
            category = input.category,
            per100 = per100,
            nutrientsPer100 = input.nutrients.mapValues { if (serving != null) FoodRules.round2(it.value * 100 / serving) else it.value },
            measures = input.measures.map { Measure(id(), it.kind, it.name, it.baseAmount) },
            allergens = input.allergens,
            notForDiets = input.notForDiets,
            verified = false,
            createdBy = state.context?.memberId ?: "guilherme",
            createdAt = "2026-12-08T12:00:00.000Z",
        )
        state.family = state.family + food
        return MfpResult.Success(food.foodId)
    }

    /** What a composite food takes from its ingredients (RN-ALI-ALIMENTO-020); [servingId] is its default measure's id. */
    private fun FakeFood.composedOf(input: CompositeFoodInput, servingId: String): FakeFood? {
        val foods = input.ingredients.map { i -> (state.family + state.base + state.extra).firstOrNull { it.foodId == i.foodId } ?: return null }
        val ingredients = input.ingredients.zip(foods).map { (i, f) ->
            val measure = recordableMeasures(f).firstOrNull { it.measureId == i.measureId } ?: return null
            CompositeRules.ingredient(f.detail(FoodSource.Base), measure, i.quantity)
        }
        val serving = CompositeRules.serving(ingredients, input.servings)
        fun per100(value: Double) = FoodRules.round2(value * 100 / serving.amount)
        return copy(
            name = input.name,
            category = input.category ?: category,
            per100 = with(serving.values) { Macros(per100(kcal), per100(proteinG), per100(carbsG), per100(fatG)) },
            measures = listOf(Measure(servingId, "serving", input.servingName.replace(Regex("^1\\s+"), ""), serving.amount)) + measures.drop(1),
            allergens = foods.flatMap { it.allergens }.distinct(),
            notForDiets = foods.flatMap { it.notForDiets }.distinct(),
            composition = Composition(input.servingName, serving.amount, ingredients, input.servings),
        )
    }

    override suspend fun createCompositeFood(familyId: String, input: CompositeFoodInput): MfpResult<String> {
        if (state.context?.canEdit != true) return fail("adult-required")
        val servingId = id()
        val food = FakeFood(
            foodId = id(), name = input.name, brand = null, barcode = null, liquid = false, category = input.category,
            per100 = Macros.Zero, nutrientsPer100 = emptyMap(), measures = emptyList(), allergens = emptyList(), notForDiets = emptyList(),
            verified = false, createdBy = state.context?.memberId ?: "guilherme", createdAt = "2026-12-08T12:00:00.000Z",
        ).composedOf(input, servingId) ?: return fail("food-not-found")
        state.family = state.family + food
        if (input.menuMeals.isNotEmpty()) state.menuMeals = state.menuMeals + (food.foodId to input.menuMeals)
        return MfpResult.Success(food.foodId)
    }

    override suspend fun updateCompositeFood(familyId: String, foodId: String, input: CompositeFoodInput): MfpResult<Unit> {
        if (input.ingredients.any { it.foodId == foodId }) return fail("composite-cycle")
        val current = familyFood(foodId) ?: return fail("food-not-found")
        val changed = current.composedOf(input, current.measures.first().measureId) ?: return fail("food-not-found")
        return edit(foodId) { changed }
    }

    override suspend fun addFoodToFamilyCatalog(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure?): MfpResult<String> {
        if (state.context?.canEdit != true) return fail("adult-required")
        val b = (state.base + state.extra).firstOrNull { it.foodId == baseFoodId } ?: return fail("base-food-not-found")
        if (state.family.any { it.fromBaseFoodId == baseFoodId }) return fail("already-in-family")
        val picked = defaultMeasure?.measureId?.let { mid -> b.measures.firstOrNull { it.measureId == mid } }
        val ordered = when {
            picked != null -> listOf(picked) + b.measures.filter { it != picked }
            defaultMeasure != null -> listOf(Measure(id(), defaultMeasure.kind, defaultMeasure.name, defaultMeasure.baseAmount)) + b.measures
            else -> b.measures
        }
        val food = b.copy(foodId = id(), measures = ordered, fromBaseFoodId = baseFoodId, createdBy = state.context?.memberId ?: "guilherme", createdAt = "2026-12-08T12:00:00.000Z")
        state.family = state.family + food
        return MfpResult.Success(food.foodId)
    }

    override suspend fun updateFood(familyId: String, foodId: String, changes: FoodChanges): MfpResult<Unit> = edit(foodId) { f ->
        f.copy(
            name = changes.name ?: f.name,
            category = changes.category ?: f.category,
            per100 = changes.values ?: f.per100,
            nutrientsPer100 = changes.nutrients ?: f.nutrientsPer100,
        )
    }

    override suspend fun deleteFood(familyId: String, foodId: String): MfpResult<Unit> {
        familyFood(foodId) ?: return fail("food-not-found")
        if (state.context?.canEdit != true) return fail("adult-required")
        val using = state.recipesUsing[foodId].orEmpty()
        if (using.isNotEmpty()) return fail("food-in-recipe", using)
        val composites = state.family.filter { f -> f.composition?.ingredients.orEmpty().any { it.foodId == foodId } }.map { it.name }
        if (composites.isNotEmpty()) return fail("food-in-composite", composites)
        state.family = state.family.filter { it.foodId != foodId }
        return MfpResult.Success(Unit)
    }

    override suspend fun addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure): MfpResult<Unit> {
        if (measure.baseAmount <= 0) return fail("invalid-measure")
        return edit(foodId) { it.copy(measures = it.measures + Measure(id(), measure.kind, measure.name, measure.baseAmount)) }
    }

    override suspend fun setFoodAllergens(familyId: String, foodId: String, allergens: List<String>, notForDiets: List<String>): MfpResult<Unit> =
        edit(foodId) { it.copy(allergens = allergens, notForDiets = notForDiets) }

    /** As the service: a base item already copied to the family answers 409 `already-in-family`. */
    override suspend fun setFoodMenuMeals(familyId: String, foodId: String, meals: List<Meal>): MfpResult<Unit> {
        if (familyFood(foodId) == null) {
            if ((state.base + state.extra).none { it.foodId == foodId }) return fail("food-not-found")
            if (state.family.any { it.fromBaseFoodId == foodId }) return fail("already-in-family")
        }
        state.menuMeals = state.menuMeals + (foodId to Meal.entries.filter { it in meals })
        return MfpResult.Success(Unit)
    }
}
