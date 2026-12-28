package com.myfamilypal.feature.foods.domain

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.typedNumber
import kotlin.math.floor
import kotlin.math.roundToLong

// Food catalog (capability catalogo-de-alimentos, RF-ALI-ALIMENTO-*): pure rules and the shapes of the nutrition
// contracts (QRY-SearchFoods, QRY-GetFood, CMD-CreateFood...), the same as the web-app's `domain/food.ts`.

data class Macros(val kcal: Double, val proteinG: Double, val carbsG: Double, val fatG: Double) {
    companion object {
        val Zero = Macros(0.0, 0.0, 0.0, 0.0)
    }
}

/** A measure of a food: `kind` from catalogo-de-medidas-de-porcao (`serving`, `unit`, `slice`... or `custom`). */
data class Measure(val measureId: String, val kind: String, val name: String? = null, val baseAmount: Double)

enum class FoodSource { Base, Family }

/** Line of QRY-SearchFoods. */
data class FoodSummary(
    val foodId: String,
    val source: FoodSource,
    val name: String,
    val brand: String? = null,
    val verified: Boolean,
    val defaultMeasure: String? = null,
    val defaultQuantity: Double? = null,
    val perDefault: Macros,
    val baseAmount: Double = 100.0,
    val liquid: Boolean = false,
    val nutrients: Map<String, Double> = emptyMap(),
)

data class FoodPage(val items: List<FoodSummary>, val nextCursor: String?)

/** Share of the calories per macro, whole percent adding up to 100 (RN-ALI-ALIMENTO-016). */
data class Split(val carbs: Int, val protein: Int, val fat: Int) {
    val any: Boolean get() = carbs + protein + fat > 0
}

/** Result of QRY-GetFood. */
data class FoodDetail(
    val foodId: String,
    val source: FoodSource,
    val name: String,
    val brand: String? = null,
    val liquid: Boolean,
    val category: String? = null,
    val per100: Macros,
    val nutrientsPer100: Map<String, Double> = emptyMap(),
    val measures: List<Measure>,
    val defaultMeasureId: String? = null,
    val split: Split,
    val allergens: List<String> = emptyList(),
    val notForDiets: List<String> = emptyList(),
    val verified: Boolean,
    val barcode: String? = null,
    /** A product of Open Food Facts, or the family's copy of one: its license asks for the source (RN-ALI-ALIMENTO-022). */
    val branded: Boolean = false,
    val createdBy: String? = null,
    val createdAt: String? = null,
    /** Meals where the generated menu may use the food, marked by the family (RF-ALI-ALIMENTO-019); empty: not used. */
    val menuMeals: List<Meal> = emptyList(),
    /** Only in a composite food (RF-ALI-ALIMENTO-018). */
    val composition: Composition? = null,
    /** Only in a base item: the family already copied it (RF-ALI-ALIMENTO-004 C02). */
    val inFamily: Boolean = false,
) {
    /** The groups of the screen that [menuMeals] touches (RN-ALI-ALIMENTO-021). */
    val menuGroups: Set<MenuMealGroup> get() = MenuMealGroup.of(menuMeals)

    /** The default measure (QRY-GetFood); older answers without it fall back to the first measure. */
    val defaultMeasure: Measure? get() = defaultMeasureId?.let { id -> measures.firstOrNull { it.measureId == id } } ?: measures.firstOrNull()
}

data class FamilyMember(val memberId: String, val displayName: String, val dependent: Boolean)

/** Who is using the catalog: adults edit, dependents only read (RF-ALI-ALIMENTO-003 C02). */
data class FoodsContext(
    val familyId: String,
    val memberId: String,
    val canEdit: Boolean,
    val memberNames: Map<String, String>,
    /** Members whose diary the user may open (all for an adult, only self for a dependent; DEC-101). */
    val members: List<FamilyMember> = emptyList(),
    /** Why [members] could not be read: an empty list then says nothing about who is in the family (DIV-2123). */
    val membersError: MfpError? = null,
) {
    /** Name of who recorded something; none once they left the family, when only their id is known (DIV-2121). */
    fun authorName(id: String): String? = memberNames[id]?.ifEmpty { null }
}

data class NewMeasure(val kind: String, val baseAmount: Double, val name: String? = null, val measureId: String? = null)

/** CMD-CreateFood body. `servingAmount` set means the values are per label serving (RN-ALI-ALIMENTO-018). */
data class FoodInput(
    val name: String,
    val liquid: Boolean,
    val values: Macros,
    val category: String? = null,
    val barcode: String? = null,
    val brand: String? = null,
    val servingAmount: Double? = null,
    val nutrients: Map<String, Double> = emptyMap(),
    val measures: List<NewMeasure> = emptyList(),
    val allergens: List<String> = emptyList(),
    val notForDiets: List<String> = emptyList(),
)

data class FoodChanges(val name: String? = null, val category: String? = null, val values: Macros? = null, val nutrients: Map<String, Double>? = null)

object FoodRules {
    const val ENERGY_CARBS = 4.0
    const val ENERGY_PROTEIN = 4.0
    const val ENERGY_FAT = 9.0

    fun round1(n: Double): Double = (n * 10).roundToLong() / 10.0
    fun round2(n: Double): Double = (n * 100).roundToLong() / 100.0

    /** RN-ALI-ALIMENTO-005: calories left blank are computed from the macros (4/4/9). */
    fun kcalFromMacros(proteinG: Double, carbsG: Double, fatG: Double): Double = round1(carbsG * ENERGY_CARBS + proteinG * ENERGY_PROTEIN + fatG * ENERGY_FAT)

    /** RN-ALI-ALIMENTO-016: share of calories per macro, largest remainder so they add up to 100; zeros without calories. */
    fun calorieSplit(per: Macros): Split {
        val kcal = doubleArrayOf(per.carbsG * ENERGY_CARBS, per.proteinG * ENERGY_PROTEIN, per.fatG * ENERGY_FAT)
        val total = kcal.sum()
        if (total <= 0) return Split(0, 0, 0)
        val raw = kcal.map { it / total * 100 }
        val floors = raw.map { floor(it).toInt() }.toMutableList()
        var left = 100 - floors.sum()
        val order = raw.indices.sortedWith(compareByDescending<Int> { raw[it] - floor(raw[it]) }.thenBy { it })
        for (i in order) {
            if (left <= 0) break
            floors[i] += 1
            left -= 1
        }
        return Split(floors[0], floors[1], floors[2])
    }

    /** Values of `amount` g (or mL) of a food stored per 100. */
    fun scale(per100: Macros, amount: Double) = Macros(
        round1(per100.kcal * amount / 100),
        round1(per100.proteinG * amount / 100),
        round1(per100.carbsG * amount / 100),
        round1(per100.fatG * amount / 100),
    )

    /** RN-ALI-ALIMENTO-018: values of a label serving become values per 100. */
    fun servingToPer100(values: Macros, serving: Double): Macros = scale(values, 100 * 100 / serving)

    /** "4,2" and "4.2" are both 4.2; blank is null; anything else is NaN. */
    fun parseDecimal(text: String): Double? {
        val t = typedNumber(text)
        if (t.isEmpty()) return null
        return if (Regex("""^\d+(\.\d+)?$""").matches(t)) t.toDouble() else Double.NaN
    }

    /**
     * RN-ALI-ALIMENTO-005 as the service checks it: the values that go in the body (one decimal), converted to per 100
     * with the serving that goes in the body (two decimals), each rounded to one decimal, add up to at most 100.
     */
    fun macrosPer100Over100(macros: List<Double>, amount: Double): Boolean = macros.sumOf { round1(round1(it) * 100 / amount) } > 100 + 1e-9
}

// ------------------------------------------------------------------------------------------- form rules

enum class FieldError { Required, Name, Positive, MacrosOver100, Barcode, Servings, ServingName }

enum class FormField { Name, Kcal, ProteinG, CarbsG, FatG, ServingAmount, Barcode, Servings, ServingName }

/** How the values of a food are given; [Ingredients] makes a composite one (RF-ALI-ALIMENTO-018). */
enum class FormBasis { Per100, PerServing, Ingredients }

data class FoodForm(
    val name: String = "",
    val category: String = "",
    val basis: FormBasis = FormBasis.Per100,
    val liquid: Boolean = false,
    val kcal: String = "",
    val carbsG: String = "",
    val proteinG: String = "",
    val fatG: String = "",
    val nutrients: Map<String, String> = emptyMap(),
    val barcode: String = "",
    val servingAmount: String = "",
    val servingName: String = "",
    /** "Rende (porções)" of a composite food (RF-ALI-ALIMENTO-021). */
    val servings: String = "1",
    val ingredients: List<FoodIngredient> = emptyList(),
    val menuGroups: Set<MenuMealGroup> = emptySet(),
) {
    val perServing get() = basis == FormBasis.PerServing
    val composite get() = basis == FormBasis.Ingredients

    companion object {
        /** Form filled from a family food (edit, RF-ALI-ALIMENTO-006): per 100, or by its ingredients if it is a composite one. */
        fun from(food: FoodDetail): FoodForm {
            // Two decimals, as the form is saved: three after the mark would be read back as thousands (DEC-2011).
            fun text(n: Double) = FoodRules.round2(n).let { if (it == floor(it)) it.toLong().toString() else it.toString() }.replace('.', ',')
            return FoodForm(
                name = food.name,
                category = food.category.orEmpty(),
                liquid = food.liquid,
                kcal = text(food.per100.kcal),
                carbsG = text(food.per100.carbsG),
                proteinG = text(food.per100.proteinG),
                fatG = text(food.per100.fatG),
                nutrients = food.nutrientsPer100.mapValues { text(it.value) },
                barcode = food.barcode.orEmpty(),
                basis = if (food.composition != null) FormBasis.Ingredients else FormBasis.Per100,
                servingName = food.composition?.servingName.orEmpty(),
                servings = (food.composition?.servings ?: 1).toString(),
                ingredients = food.composition?.ingredients.orEmpty(),
            )
        }
    }
}

data class FormValidation(val errors: Map<FormField, FieldError>, val input: FoodInput?)

/** Validates the form (RF-ALI-ALIMENTO-005 C02/C03, -016) and builds the CMD-CreateFood body when valid. */
fun FoodForm.validate(): FormValidation {
    val errors = linkedMapOf<FormField, FieldError>()
    val cleanName = cleanName(name)
    if (cleanName.isEmpty() || cleanName.length > 80) errors[FormField.Name] = FieldError.Name
    fun macro(field: FormField, text: String): Double {
        val v = FoodRules.parseDecimal(text)
        if (v == null || v.isNaN()) errors[field] = FieldError.Required
        return v?.takeUnless { it.isNaN() } ?: 0.0
    }
    val kcalTyped = FoodRules.parseDecimal(kcal)
    if (kcalTyped != null && kcalTyped.isNaN()) errors[FormField.Kcal] = FieldError.Required
    val carbs = macro(FormField.CarbsG, carbsG)
    val protein = macro(FormField.ProteinG, proteinG)
    val fat = macro(FormField.FatG, fatG)
    var serving: Double? = null
    if (perServing) {
        serving = FoodRules.parseDecimal(servingAmount)
        if (serving == null || serving.isNaN() || serving <= 0) errors[FormField.ServingAmount] = FieldError.Positive
    }
    val amount = if (perServing) FoodRules.round2(serving?.takeUnless { it.isNaN() } ?: 0.0) else 100.0
    if (FormField.CarbsG !in errors && FormField.ProteinG !in errors && FormField.FatG !in errors && amount > 0 && FoodRules.macrosPer100Over100(listOf(carbs, protein, fat), amount)) {
        errors[FormField.FatG] = FieldError.MacrosOver100
    }
    val code = barcode.trim()
    if (code.isNotEmpty() && !Regex("^[0-9]{8,14}$").matches(code)) errors[FormField.Barcode] = FieldError.Barcode
    if (errors.isNotEmpty()) return FormValidation(errors, null)
    val values = Macros(
        FoodRules.round1(kcalTyped ?: FoodRules.kcalFromMacros(protein, carbs, fat)),
        FoodRules.round1(protein),
        FoodRules.round1(carbs),
        FoodRules.round1(fat),
    )
    val extra = nutrients.mapNotNull { (id, text) -> FoodRules.parseDecimal(text)?.takeUnless { it.isNaN() }?.let { id to FoodRules.round2(it) } }.toMap()
    val servingClean = servingName.trim()
    val servingValue = serving?.let { FoodRules.round2(it) }
    return FormValidation(
        errors,
        FoodInput(
            name = cleanName,
            liquid = liquid,
            values = values,
            category = category.ifEmpty { null },
            barcode = code.ifEmpty { null },
            servingAmount = if (perServing) servingValue else null,
            nutrients = extra,
            measures = if (perServing && servingValue != null) listOf(NewMeasure("serving", servingValue, servingClean.ifEmpty { null })) else emptyList(),
        ),
    )
}

/**
 * The meal groups of "Usar ao gerar o cardápio" (RN-ALI-ALIMENTO-021): the same as the recipes'
 * (RN-ALI-RECEITA-002). "Almoço e jantar" is lunch and dinner, "Lanches" both snacks.
 */
enum class MenuMealGroup(val meals: List<Meal>) {
    Breakfast(listOf(Meal.Breakfast)),
    LunchAndDinner(listOf(Meal.Lunch, Meal.Dinner)),
    Snacks(listOf(Meal.AfternoonSnack, Meal.LateSnack)),
    ;

    companion object {
        fun of(meals: Collection<Meal>): Set<MenuMealGroup> = entries.filter { g -> g.meals.any { it in meals } }.toSet()

        /** The meals sent to CMD-SetFoodMenuMeals, in the day's order; none takes the food out of the generated menu. */
        fun meals(groups: Set<MenuMealGroup>): List<Meal> = Meal.entries.filter { m -> groups.any { m in it.meals } }
    }
}
