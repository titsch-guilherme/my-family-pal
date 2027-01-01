package com.myfamilypal.feature.menu.adapters.inbound

import android.content.res.Resources
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.nutrition.nameOf
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.FoodServing
import com.myfamilypal.feature.menu.domain.IngredientMeasure
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuItem
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.MenuWarning
import com.myfamilypal.feature.menu.domain.ShoppingAmount
import java.math.RoundingMode
import java.text.NumberFormat
import java.time.LocalDate
import java.time.format.TextStyle
import java.time.temporal.ChronoUnit
import java.util.Locale
import kotlin.math.ceil
import kotlin.math.roundToInt

// Words and numbers of the menu screens in the device language (RNF-I18N-001): meal and day names, the week range,
// servings, the macro bar and the service's warning codes (DEC-104), as the web-app's menu `format.ts`.

internal object MenuFormat {
    private fun locale() = Locale.getDefault()
    private fun capital(s: String) = s.replaceFirstChar { it.titlecase(locale()) }
    private fun lower(s: String) = s.lowercase(locale())

    fun num(value: Double, digits: Int = 2): String = NumberFormat.getNumberInstance(locale()).apply {
        maximumFractionDigits = digits
        minimumFractionDigits = 0
        roundingMode = RoundingMode.HALF_UP // as the web-app and the service; Java's default goes to the even neighbor
    }.format(value)

    fun kcal(value: Double) = num(value.roundToInt().toDouble(), 0)
    fun pct(value: Double?) = (value ?: 0.0).roundToInt().toString()

    fun mealName(res: Resources, meal: Meal): String = res.getString(
        when (meal) {
            Meal.Breakfast -> R.string.nutrition_breakfast
            Meal.Lunch -> R.string.nutrition_lunch
            Meal.AfternoonSnack -> R.string.nutrition_afternoon_snack
            Meal.Dinner -> R.string.nutrition_dinner
            Meal.LateSnack -> R.string.nutrition_late_snack
        },
    )

    /** Meal name inside a sentence ("o almoço"). */
    fun mealInText(res: Resources, meal: Meal) = lower(mealName(res, meal))

    private fun weekday(date: LocalDate, style: TextStyle) = date.dayOfWeek.getDisplayName(style, locale()).replace(".", "").replace("-feira", "")

    /** "Seg 7" (day chip). */
    fun dayChip(date: LocalDate) = "${capital(weekday(date, TextStyle.SHORT))} ${date.dayOfMonth}"

    /** "Sábado, 12" (day group, the adjust note and the repeat list). */
    fun dayLong(res: Resources, date: LocalDate) = res.getString(R.string.menu_day_group, capital(weekday(date, TextStyle.FULL)), date.dayOfMonth.toString())

    /** "sábado, 12" (inside a sentence). */
    fun dayInText(res: Resources, date: LocalDate) = lower(dayLong(res, date))

    /** "terça" (inside a sentence). */
    fun weekdayInText(date: LocalDate) = lower(weekday(date, TextStyle.FULL))

    private fun month(date: LocalDate, style: TextStyle) = lower(date.month.getDisplayName(style, locale()).replace(".", ""))

    /** "7 a 13 de dezembro" or "30 de novembro a 6 de dezembro". */
    fun weekRange(res: Resources, weekStart: LocalDate): String {
        val end = weekStart.plusDays(6)
        return if (weekStart.month == end.month) {
            res.getString(R.string.menu_range_same_month, weekStart.dayOfMonth.toString(), end.dayOfMonth.toString(), month(end, TextStyle.FULL_STANDALONE))
        } else {
            res.getString(R.string.menu_range_two_months, weekStart.dayOfMonth.toString(), month(weekStart, TextStyle.FULL_STANDALONE), end.dayOfMonth.toString(), month(end, TextStyle.FULL_STANDALONE))
        }
    }

    /** "14 a 20 dez" or "30 nov a 6 dez" (sheet titles and snackbars). */
    fun weekRangeShort(res: Resources, weekStart: LocalDate): String {
        val end = weekStart.plusDays(6)
        return if (weekStart.month == end.month) {
            res.getString(R.string.menu_range_short_same_month, weekStart.dayOfMonth.toString(), end.dayOfMonth.toString(), month(end, TextStyle.SHORT_STANDALONE))
        } else {
            res.getString(R.string.menu_range_short_two_months, weekStart.dayOfMonth.toString(), month(weekStart, TextStyle.SHORT_STANDALONE), end.dayOfMonth.toString(), month(end, TextStyle.SHORT_STANDALONE))
        }
    }

    /** "Sábado", the start of a title. */
    fun weekdayName(date: LocalDate) = capital(weekday(date, TextStyle.FULL))

    /** "Hoje", "Amanhã", "Ontem" or null. */
    fun relativeDay(res: Resources, date: LocalDate, today: LocalDate): String? = when (ChronoUnit.DAYS.between(today, date)) {
        0L -> res.getString(R.string.nutrition_today)
        1L -> res.getString(R.string.nutrition_tomorrow)
        -1L -> res.getString(R.string.nutrition_yesterday)
        else -> null
    }

    fun servingText(servings: Double) = num(servings)

    /** Portuguese takes the plural from 2 on ("1,5 porção"); English, for anything but 1 (DIV-215, as the web-app). */
    fun servingUnit(res: Resources, servings: Double): String {
        val one = if (locale().language == "pt") servings < 2 else servings == 1.0
        return res.getString(if (one) R.string.nutrition_serving else R.string.nutrition_servings)
    }

    /** One serving of a food of the menu: "1 xícara", "2 fatias", "100 g", or "3,5 oz" in the units of the preferences (RF-ALI-ALIMENTO-019, RN-ALI-ALIMENTO-011). */
    fun foodPortion(res: Resources, s: FoodServing): String {
        if (FoodUnits.plain(s.measureName)) {
            val liquid = s.measureName == "milliliter"
            val unit = when {
                FoodUnits.us -> res.getString(if (liquid) R.string.nutrition_unit_fl_oz else R.string.nutrition_unit_oz)
                liquid -> "mL"
                else -> "g"
            }
            return "${num(FoodUnits.shown(s.quantity, liquid))} $unit"
        }
        return measureText(res, s.quantity, s.measureName)
    }

    /** "2 fatias", "3 escumadeiras", "2 un": a kind or a universal measure comes as an id, in the language of the app; a measure of the food has its own name. */
    fun measureText(res: Resources, quantity: Double, measureName: String): String {
        // The measure without a name is "porção", as in the foods and in the diary, and not the "Porção padrão" of the catalog (DIV-2224).
        if (measureName == "serving") return "${num(quantity)} ${servingUnit(res, quantity)}"
        val known = NutritionNames.measureKinds.associate { it.id to lower(it.name(locale())) } + NutritionNames.universalMeasures.associate { it.id to lower(it.name(locale())) }
        val name = known[measureName] ?: measureName
        val one = if (locale().language == "pt") quantity < 2 else quantity == 1.0
        return "${num(quantity)} ${if (one || !(lower(name) in known.values || MeasurePlural.applies(name, locale().language == "pt"))) name else MeasurePlural.of(name, locale().language == "pt")}"
    }

    /** Rounded up to a multiple of [step]; the noise of adding decimals does not count as more. */
    private fun upTo(value: Double, step: Double) = ceil(value / step - 1e-6) * step

    /**
     * An amount easy to buy, always rounded up (RN-ALI-COMPRAS-006): "2 grandes", "325 g", "1,4 kg", or "30,9 oz" in the
     * [us] units of the preferences.
     */
    fun shoppingAmount(res: Resources, amount: ShoppingAmount, us: Boolean): String {
        amount.measure?.let { return measureText(res, upTo(it.quantity, 1.0), it.measureName) }
        if (us) {
            val shown = UnitConversion.fromSi(amount.value, if (amount.liquid) UnitConversion.Shown.FlOz else UnitConversion.Shown.Oz)
            return "${num(upTo(shown, 0.1), 1)} ${res.getString(if (amount.liquid) R.string.nutrition_unit_fl_oz else R.string.nutrition_unit_oz)}"
        }
        val rounded = upTo(amount.value, 5.0)
        return if (rounded < 1000) "${num(rounded)} ${if (amount.liquid) "mL" else "g"}" else "${num(upTo(amount.value / 1000, 0.01))} ${if (amount.liquid) "L" else "kg"}"
    }

    /** The unit a flexible ingredient is shown and typed in: g or mL, or oz and fl oz in the [us] units of the preferences. */
    fun ingredientUnit(liquid: Boolean, us: Boolean): UnitConversion.Shown = when {
        us -> if (liquid) UnitConversion.Shown.FlOz else UnitConversion.Shown.Oz
        else -> if (liquid) UnitConversion.Shown.Ml else UnitConversion.Shown.G
    }

    /**
     * Amount of a flexible ingredient without its unit, as its field shows it: "46", or "1,6" in oz. Without the thousands
     * separator, which the field would read back as a decimal ("1.250" as 1,25).
     */
    fun ingredientQuantity(value: Double, liquid: Boolean, us: Boolean): String = NumberFormat.getNumberInstance(locale()).apply {
        maximumFractionDigits = if (us) 1 else 0
        roundingMode = RoundingMode.HALF_UP
        isGroupingUsed = false
    }.format(UnitConversion.shown(value, ingredientUnit(liquid, us)))

    /** "46 g", "1,6 oz". */
    fun ingredientAmount(res: Resources, value: Double, liquid: Boolean, us: Boolean): String {
        val unit = if (us) res.getString(if (liquid) R.string.nutrition_unit_fl_oz else R.string.nutrition_unit_oz) else if (liquid) "mL" else "g"
        return "${ingredientQuantity(value, liquid, us)} $unit"
    }

    /** "gramas", "mililitros", "onças". */
    fun ingredientUnitName(res: Resources, liquid: Boolean, us: Boolean): String =
        if (us) {
            res.getString(if (liquid) R.string.nutrition_fluid_ounces else R.string.nutrition_ounces)
        } else {
            lower(NutritionNames.universalMeasures.first { it.id == if (liquid) "milliliter" else "gram" }.name(locale()))
        }

    private val ACRONYM = Regex("""^\p{Lu}{2}""")

    /** A name inside a sentence: "arroz integral"; an acronym stays as it is. */
    fun nameInText(name: String) = if (ACRONYM.containsMatchIn(name)) name else name.replaceFirstChar { it.lowercase(locale()) }

    /** The items by name: up to three, or two and how many are left (RN-ALI-CARDAPIO-026 d). */
    fun plateName(res: Resources, names: List<String>): String {
        val inside = names.mapIndexed { i, name -> if (i > 0 && locale().language == "pt") nameInText(name) else name }
        return if (inside.size > 3) res.getString(R.string.menu_plate_more, inside[0], inside[1], (inside.size - 2).toString()) else listText(inside)
    }

    fun mealTitle(res: Resources, meal: MenuMeal) = if (meal.items.isEmpty()) meal.recipeName else plateName(res, meal.items.map { it.name })

    /** How an item is measured: grams and milliliters as an ingredient, and any other in its own measure ("1,75 concha", "1 porção"). */
    fun itemAmount(res: Resources, item: MenuItem, us: Boolean): AmountFormat {
        val serving = item.serving
        val measure = IngredientMeasure(serving?.measureId ?: "serving", serving?.measureName ?: "serving", 1.0).takeIf { it.measureId != "gram" && it.measureId != "milliliter" }
        return AmountFormat(res, if (measure == null) serving?.measureId == "milliliter" else serving?.liquid == true, measure, us, MenuRules.ITEM_QUANTITY_MAX)
    }

    private fun amountOf(res: Resources, amount: String, name: String) = res.getString(R.string.menu_amount_of_food, amount, nameInText(name))

    /** What a member eats of an item: "265 g de arroz", and only the number when it is counted in units ("1,75 ovo"). */
    private fun ownItem(res: Resources, quantity: Double, item: MenuItem, us: Boolean) = itemAmount(res, item, us).let {
        if (item.serving?.measureName == "unit") "${it.number(quantity)} ${nameInText(item.name)}" else amountOf(res, it.text(quantity), item.name)
    }

    /**
     * RN-ALI-CARDAPIO-018: "Para você: 60 g de arroz branco cru", only what differs from the recipe, and every item of a meal
     * that has them (RN-ALI-CARDAPIO-026 d); `null` without any.
     */
    fun ownAmounts(res: Resources, meal: MenuMeal, memberId: String, us: Boolean): String? {
        val items = meal.items.mapNotNull { i ->
            (i.members.firstOrNull { it.memberId == memberId }?.quantity ?: i.quantity).takeIf { it > 0 }?.let { ownItem(res, it, i, us) }
        }
        val ingredients = (meal.flexibleIngredients + meal.items.flatMap { it.flexibleIngredients }).mapNotNull { i ->
            i.members.firstOrNull { it.memberId == memberId && it.adjusted }?.let { amountOf(res, AmountFormat(res, i, us).text(it.amount), i.name) }
        }
        return (items + ingredients).takeIf { it.isNotEmpty() }?.let { res.getString(R.string.menu_own_amounts, listText(it)) }
    }

    /** "+72", "−120", with the sign always. */
    fun signed(value: Double) = "${if (value > 0) "+" else "−"}${kcal(kotlin.math.abs(value))}"

    /** Share of the calories of protein, carbs and fat (the meal card's bar). */
    data class Shares(val protein: Int, val carbs: Int, val fat: Int)

    fun macroShares(m: Macros): Shares {
        val p = m.proteinG * 4
        val c = m.carbsG * 4
        val f = m.fatG * 9
        val total = (p + c + f).takeIf { it > 0 } ?: 1.0
        val pp = (p / total * 100).roundToInt()
        val cp = (c / total * 100).roundToInt()
        return Shares(pp, cp, maxOf(0, 100 - pp - cp))
    }

    fun macroName(res: Resources, macro: String) = lower(
        res.getString(
            when (macro) {
                "protein" -> R.string.nutrition_protein
                "carbs" -> R.string.nutrition_carbs
                "fat" -> R.string.nutrition_fat
                else -> R.string.nutrition_calories
            },
        ),
    )

    fun allergenName(id: String) = lower(NutritionNames.allergens.nameOf(id, locale()))
    fun dietName(id: String) = lower(NutritionNames.diets.nameOf(id, locale()))
    fun restrictionName(id: String) = lower(NutritionNames.restrictions.firstOrNull { it.id == id }?.name(locale()) ?: id)

    /** The restriction of the member that excludes the allergen ("lactose-intolerance"). */
    fun restrictionFor(allergen: String, restrictions: List<String>) =
        restrictions.firstOrNull { id -> NutritionNames.restrictions.firstOrNull { it.id == id }?.allergens?.contains(allergen) == true }

    /** "alergia a amendoim", "dieta vegetariana" of `restrictions:allergen:x,diet:y`. */
    fun restrictionCodeName(code: String): String {
        val kind = code.substringBefore(':')
        val id = code.substringAfter(':', "")
        return when (kind) {
            "allergen" -> allergenName(id)
            "diet" -> dietName(id)
            else -> code
        }
    }

    /** "a, b e c" in the language of the device. */
    fun listText(items: List<String>): String = android.icu.text.ListFormatter.getInstance(locale()).format(items)

    /** "Não foi possível ler as restrições de Lia." (RN-ALI-RESTRICAO-006). */
    fun unreadText(res: Resources, members: List<Member>): String =
        res.getString(if (members.size == 1) R.string.menu_restrictions_unread else R.string.menu_restrictions_unread_many, listText(members.map { it.displayName }))

    /** What the generator respects, per member (prototype Cardapio, `gerando`): "sem leite para Guilherme, dieta
     * vegetariana para Marina e sem amendoim para Lia", as the web's `tableRestrictionsText`. */
    fun tableRestrictionsText(res: Resources, members: List<Member>, restrictions: List<MemberRestrictions>): String {
        val parts = members.flatMap { m ->
            val r = restrictions.firstOrNull { it.memberId == m.memberId } ?: return@flatMap emptyList()
            listOfNotNull(
                if (r.excludedAllergens.isNotEmpty()) res.getString(R.string.menu_without_for, listText(r.excludedAllergens.map(::allergenName)), m.displayName) else null,
                r.diet?.let { res.getString(R.string.menu_diet_for, dietName(it), m.displayName) },
            )
        }
        return if (parts.isNotEmpty()) listText(parts) else res.getString(R.string.menu_no_restrictions_at_table)
    }

    /**
     * Whose diet or allergy a dish does not respect, by its [warnings], for the list to say it before the choice
     * (RN-ALI-CARDAPIO-021). Null without any.
     */
    fun dishNotice(res: Resources, warnings: List<String>, members: List<Member>, restrictions: List<MemberRestrictions>): String? {
        fun names(matches: (MemberRestrictions) -> Boolean) = listText(members.filter { m -> restrictions.any { it.memberId == m.memberId && matches(it) } }.map { it.displayName })
        return warnings.sortedByDescending { it.startsWith("diet:") }.joinToString(" ") { code ->
            val id = code.substringAfter(':', "")
            val diet = code.startsWith("diet:")
            val who = names { if (diet) it.diet == id else id in it.excludedAllergens }
            when {
                // Without everyone's restrictions, still loading or not read, the code alone says what the dish has.
                who.isEmpty() -> "${restrictionCodeName(code).replaceFirstChar { it.titlecase(locale()) }}."
                diet -> res.getString(R.string.menu_plan_diet_of, who)
                else -> res.getString(R.string.menu_plan_contains_for, allergenName(id), who)
            }
        }.ifEmpty { null }
    }

    /** "380 kcal · P 28 g · C 43 g · G 11 g". */
    fun macrosLine(res: Resources, m: Macros): String = res.getString(R.string.menu_plan_macros_line, kcal(m.kcal), kcal(m.proteinG), kcal(m.carbsG), kcal(m.fatG))

    /** What a member eats of a dish being planned: "80 g de arroz", or "1,25 porção" without flexible ingredients. */
    fun plannedAmount(res: Resources, meal: MenuMeal, memberId: String, us: Boolean): String =
        flexibleAmounts(res, meal.flexibleIngredients, memberId, us) ?: MenuRules.servingOf(meal, memberId).let { "${servingText(it)} ${servingUnit(res, it)}" }

    /** The same of an item of the meal: "265 g", "1,75 concha". */
    fun plannedItem(res: Resources, item: MenuItem, memberId: String, us: Boolean): String =
        flexibleAmounts(res, item.flexibleIngredients, memberId, us) ?: itemAmount(res, item, us).text(item.members.firstOrNull { it.memberId == memberId }?.quantity ?: item.quantity)

    private fun flexibleAmounts(res: Resources, flexible: List<FlexibleIngredient>, memberId: String, us: Boolean): String? =
        if (flexible.isEmpty()) null else listText(flexible.map { i -> amountOf(res, AmountFormat(res, i, us).text(i.members.firstOrNull { it.memberId == memberId }?.amount ?: i.amountPerServing), i.name) })

    fun memberName(res: Resources, members: List<Member>, memberId: String, me: String) =
        if (memberId == me) res.getString(R.string.nutrition_you) else members.firstOrNull { it.memberId == memberId }?.displayName ?: memberId

    /** One banner per kind of warning, the coverage ones grouped by member and macro (prototype Cardapio, `avisos`);
     * [codes] are the service's codes it stands for, dismissed together (RN-ALI-CARDAPIO-015). */
    data class WarningView(
        val key: String,
        val title: String,
        val body: String,
        val codes: List<String>,
        val targetOf: String? = null,
        val recipes: Boolean = false,
        val setTargets: Boolean = false,
        /** "Gerar cardápio" again, over the draft (RN-ALI-MACRO-009). */
        val generate: Boolean = false,
    )

    /**
     * The banners in the order of RN-ALI-CARDAPIO-015: nobody has a target, target changed after the draft, empty meal,
     * target not met (by day and member), few recipes for the restrictions, few recipes to vary. Codes the app does not know are left out,
     * and so are the ones about someone who left the family (DIV-2121).
     */
    fun warningViews(res: Resources, codes: List<String>, members: List<Member>, me: String): List<WarningView> {
        val all = codes.mapNotNull { code -> MenuRules.parseWarning(code)?.let { code to it } }.filter { (_, w) ->
            val about = when (w) {
                is MenuWarning.TargetChanged -> w.memberId
                is MenuWarning.Low -> w.memberId
                else -> null
            }
            about == null || members.any { it.memberId == about }
        }
        val few = res.getString(R.string.menu_few_compatible_recipes)
        val out = mutableListOf<WarningView>()
        val noTargets = all.filter { it.second == MenuWarning.NoTargets }.map { it.first }
        if (noTargets.isNotEmpty()) {
            out += WarningView("no-targets", res.getString(R.string.menu_no_targets_title), res.getString(R.string.menu_no_targets_body), noTargets, setTargets = true)
        }
        all.forEach { (code, w) ->
            if (w is MenuWarning.TargetChanged) {
                out += WarningView(code, res.getString(R.string.menu_target_changed_title, memberName(res, members, w.memberId, "")), res.getString(R.string.menu_target_changed_body), listOf(code), generate = true)
            }
        }
        val empty = all.mapNotNull { (code, w) -> (w as? MenuWarning.EmptyMeal)?.let { code to it } }.sortedWith(compareBy({ it.second.date }, { it.second.meal }))
        if (empty.isNotEmpty()) {
            val (meal, day) = empty.first().second.let { mealInText(res, it.meal) to weekdayInText(it.date) }
            out += WarningView(
                "empty-meals",
                res.getString(if (empty.size == 1) R.string.menu_empty_meal_title else R.string.menu_empty_meals_title),
                if (empty.size == 1) res.getString(R.string.menu_empty_meal_body, day, meal) else res.getString(R.string.menu_empty_meals_body, empty.size.toString(), meal, day),
                empty.map { it.first },
            )
        }
        all.forEach { (code, w) ->
            if (w is MenuWarning.NoRecipes) out += WarningView("no-recipes:${w.meal.wire}", few, res.getString(R.string.menu_no_recipes_for_meal, mealInText(res, w.meal)), listOf(code), recipes = true)
        }
        all.mapNotNull { (code, w) -> (w as? MenuWarning.Low)?.let { code to it } }
            .sortedWith(compareBy<Pair<String, MenuWarning.Low>> { it.second.date }.thenBy { (_, w) -> members.indexOfFirst { it.memberId == w.memberId } })
            .groupBy { (_, w) -> "${w.memberId}:${w.macro}" }
            .forEach { (key, list) ->
                val first = list.first().second
                val name = memberName(res, members, first.memberId, "")
                val macro = macroName(res, first.macro)
                val body = listOfNotNull(
                    res.getString(R.string.menu_target_not_met_body, macro, name, first.percent.roundToInt().toString(), dayLong(res, first.date)),
                    if (list.size > 1) res.getString(R.string.menu_more_days_not_met, (list.size - 1).toString()) else null,
                    res.getString(R.string.menu_target_not_met_hint),
                ).joinToString(" ")
                out += WarningView("coverage:$key", res.getString(R.string.menu_target_not_met_title, macro, name), body, list.map { it.first }, first.memberId.takeIf { it != me }, recipes = true)
            }
        all.forEach { (code, w) ->
            if (w is MenuWarning.Restrictions) out += WarningView("restrictions", few, res.getString(R.string.menu_restrictions_limited, w.codes.joinToString(", ") { restrictionCodeName(it) }), listOf(code), recipes = true)
        }
        val repeated = all.filter { it.second == MenuWarning.RepeatedRecipes }.map { it.first }
        if (repeated.isNotEmpty()) out += WarningView("repeated", few, res.getString(R.string.menu_repeated_recipes), repeated, recipes = true)
        return out
    }
}

/**
 * The amount of a flexible ingredient on its bar: in g or mL, in oz or fl oz with the [us] units of the preferences, or in
 * the food's own measure when the recipe uses one ("1,5 fatia").
 */
internal class AmountFormat(
    private val res: Resources,
    private val liquid: Boolean,
    private val measure: IngredientMeasure?,
    private val us: Boolean,
    private val max: Double = MenuRules.AMOUNT_MAX,
) {
    constructor(res: Resources, ingredient: FlexibleIngredient, us: Boolean) : this(res, ingredient.liquid, ingredient.measure, us)

    private fun inMeasure(value: Double, measure: IngredientMeasure) = Math.round(value / measure.baseAmount * 100) / 100.0

    /** "80 g", "1,6 oz", "1,5 fatia". */
    fun text(value: Double): String =
        measure?.let { MenuFormat.measureText(res, inMeasure(value, it), it.measureName) } ?: MenuFormat.ingredientAmount(res, value, liquid, us)

    /** Only the number, as the field shows it: without the thousands separator, which it would read back as a decimal. */
    fun number(value: Double): String = measure?.let {
        NumberFormat.getNumberInstance(Locale.getDefault()).apply {
            maximumFractionDigits = 2
            isGroupingUsed = false
        }.format(inMeasure(value, it))
    } ?: MenuFormat.ingredientQuantity(value, liquid, us)

    /** Only the unit: "g", "fatia". */
    fun unit(value: Double): String = text(value).substringAfter(' ')

    /** Spoken with the field: "gramas", "fatias". */
    val unitName: String get() = if (measure == null) MenuFormat.ingredientUnitName(res, liquid, us) else unit(2 * measure.baseAmount)

    /** What was typed, in g or mL; null when invalid. The limit is what the service stores: 400 oz fits the field and does not fit it. */
    fun parse(text: String): Double? = MenuRules.parseAmount(text)
        ?.let { if (measure == null) UnitConversion.toSi(it, MenuFormat.ingredientUnit(liquid, us)) else Math.round(it * measure.baseAmount * 100) / 100.0 }
        ?.takeIf { it <= max }
}
