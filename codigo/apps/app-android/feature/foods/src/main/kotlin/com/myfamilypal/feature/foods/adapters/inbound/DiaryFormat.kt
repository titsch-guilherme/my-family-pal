package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import androidx.annotation.StringRes
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.typedNumber
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodServing
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.Targets
import java.time.LocalDate
import java.time.LocalTime
import java.time.OffsetDateTime
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle
import java.time.temporal.ChronoUnit
import java.util.Locale
import kotlin.math.roundToLong

// Words and numbers of the diary screens in the device language, as the web-app's `diary-format.ts`: meal names, the
// day title, an entry's line, the restriction warnings (the service sends codes) and the summary values
// (RN-ALI-DIARIO-003).

internal object DiaryFormat {
    private fun locale() = Locale.getDefault()
    private fun pt() = locale().language == "pt"

    /** "almoço", inside a sentence. */
    fun mealInText(res: Resources, meal: Meal) = FoodsFormat.lower(mealName(res, meal))

    /** "Segunda, 14", as the menu names its days. */
    fun menuDay(res: Resources, date: LocalDate): String {
        val weekday = date.dayOfWeek.getDisplayName(TextStyle.FULL, locale()).replace("-feira", "")
        return res.getString(R.string.menu_day_group, weekday.replaceFirstChar { it.uppercase(locale()) }, date.dayOfMonth.toString())
    }

    fun mealName(res: Resources, meal: Meal): String = res.getString(
        when (meal) {
            Meal.Breakfast -> R.string.nutrition_breakfast
            Meal.Lunch -> R.string.nutrition_lunch
            Meal.AfternoonSnack -> R.string.nutrition_afternoon_snack
            Meal.Dinner -> R.string.nutrition_dinner
            Meal.LateSnack -> R.string.nutrition_late_snack
        },
    )

    /** Whole kilocalories with the thousands separator ("1.247"). */
    fun kcal(value: Double): String = FoodsFormat.num(value.roundToLong().toDouble(), 0)

    private fun capitalize(text: String) = text.replaceFirstChar { it.titlecase(locale()) }

    /** "Hoje", "Ontem", "Amanhã" or the weekday ("Quinta"), and the long date under it ("sábado, 12 de dezembro"). */
    fun dayTitle(res: Resources, date: LocalDate, today: LocalDate): Pair<String, String> {
        val long = DateTimeFormatter.ofPattern(if (pt()) "EEEE, d 'de' MMMM" else "EEEE, MMMM d", locale()).format(date)
        val named = when (ChronoUnit.DAYS.between(today, date)) {
            0L -> res.getString(R.string.nutrition_today)
            -1L -> res.getString(R.string.nutrition_yesterday)
            1L -> res.getString(R.string.nutrition_tomorrow)
            else -> null
        }
        return (named ?: capitalize(DateTimeFormatter.ofPattern("EEEE", locale()).format(date))) to long
    }

    /** "Ontem" or "Quinta, 10 dez" (copy sources). */
    fun shortDay(res: Resources, date: LocalDate, today: LocalDate): String {
        val (title, _) = dayTitle(res, date, today)
        if (title == res.getString(R.string.nutrition_yesterday) || title == res.getString(R.string.nutrition_today)) return title
        val text = DateTimeFormatter.ofPattern(if (pt()) "EEEE, d MMM" else "EEEE, MMM d", locale()).format(date).replace(".", "").replace("-feira", "")
        return capitalize(text)
    }

    /** "7:42" in pt-BR, "7:42 AM" in en-US. */
    fun clock(time: LocalTime): String = DateTimeFormatter.ofPattern(if (pt()) "H:mm" else "h:mm a", locale()).format(time)

    /** Hour of a record on the clock of who reads it ("7:42"): the service writes it in UTC (DIV-1177, as the web-app). */
    fun timeOf(iso: String, zone: ZoneId = ZoneId.systemDefault()): String =
        runCatching { clock(OffsetDateTime.parse(iso).atZoneSameInstant(zone).toLocalTime()) }.getOrDefault(iso)

    /** Name of the measure of an entry: the custom name, a kind ("fatia") or a universal one ("g", "xícara"). */
    fun measureLabel(res: Resources, measureName: String?, quantity: Double?): String {
        if (measureName.isNullOrEmpty()) return ""
        // The language decides where the plural starts: 2 in pt-BR ("1,25 porção", RF-ALI-DIARIO-006 C01; DIV-215),
        // anything but 1 in en-US ("1.5 servings"), as the web's Intl.PluralRules.
        val many = quantity != null && android.icu.text.PluralRules.forLocale(locale()).select(quantity) != "one"
        if (measureName == "serving") return if (many) FoodsFormat.lower(res.getString(R.string.nutrition_servings)) else res.getString(R.string.nutrition_serving)
        NutritionNames.measureKinds.firstOrNull { it.id == measureName }?.let { kind ->
            val name = FoodsFormat.lower(kind.name(locale()))
            return if (many) MeasurePlural.of(name, pt()) else name
        }
        NutritionNames.universalMeasures.firstOrNull { it.id == measureName }?.let { u ->
            if (FoodUnits.plain(u.id)) return FoodUnits.label(res, u.id == "milliliter")
            // "3 colheres de sopa", "2 xícaras": the universal measures take the plural too (DIV-215).
            return FoodsFormat.lower(u.name(locale())).let { if (many) MeasurePlural.of(it, pt()) else it }
        }
        // A food names its own measures; one written as a known measure ("colher de chá") takes the plural as it does.
        val known = NutritionNames.universalMeasures.any { it.name(locale()).equals(measureName, ignoreCase = true) } ||
            NutritionNames.measureKinds.any { it.name(locale()).equals(measureName, ignoreCase = true) }
        return if (many && (known || MeasurePlural.applies(measureName, pt()))) MeasurePlural.of(measureName, pt()) else measureName
    }

    /** "2 fatias", "80 g" or "2,8 oz": a kept quantity in its measure, plain amounts in the unit of the preferences. */
    fun quantityText(res: Resources, quantity: Double, measureName: String?): String =
        "${FoodsFormat.num(FoodUnits.typedQuantity(quantity, measureName), 2)} ${measureLabel(res, measureName, quantity)}".trim()

    /** "2 fatias · 100 g", "1 porção · do cardápio", "80 g"; nothing for quick calories. */
    fun entryMeta(res: Resources, e: DiaryEntry): String {
        if (e.kind == EntryKind.Quick) return ""
        val q = e.quantity ?: 1.0
        val parts = mutableListOf(quantityText(res, q, e.measureName))
        if (e.fromMenu) {
            parts += res.getString(R.string.diary_from_menu)
        } else if (e.baseAmount != null && !FoodUnits.plain(e.measureName)) {
            parts += FoodUnits.baseAmount(res, e.baseAmount, e.liquid)
        }
        return parts.joinToString(" · ")
    }

    /** Restriction warning of an entry, in words (codes `allergen:<id>` and `diet:<id>` from the service). */
    fun warningText(res: Resources, code: String, memberName: String): String {
        val kind = code.substringBefore(':')
        val id = code.substringAfter(':', "")
        return when (kind) {
            "allergen" -> res.getString(R.string.diary_allergy_warning, FoodsFormat.lower(FoodsFormat.allergenName(id)), memberName)
            "diet" -> res.getString(R.string.diary_diet_warning, FoodsFormat.lower(FoodsFormat.dietName(id)), memberName)
            else -> code
        }
    }

    /** Banner of a warned entry: "Paçoca: Contém amendoim, que está nas alergias de Lia. O aviso apareceu ao registrar…". */
    fun warningNote(res: Resources, entryName: String, code: String, memberName: String): String =
        if (code.startsWith("allergen:")) {
            res.getString(R.string.diary_allergy_note, entryName, FoodsFormat.lower(FoodsFormat.allergenName(code.substringAfter(':'))), memberName)
        } else {
            "$entryName: ${warningText(res, code, memberName)}."
        }

    /** "1,25 porção" of the menu strip and the Snackbar. */
    fun plannedPortion(res: Resources, portion: Double, serving: FoodServing? = null): String {
        if (serving == null) return "${FoodsFormat.num(portion, 2)} ${measureLabel(res, "serving", portion)}"
        // A food of the menu: its servings in its default measure, "2 xícaras" or "150 g" (RF-ALI-ALIMENTO-019).
        val q = Math.round(portion * serving.quantity * 100) / 100.0
        return quantityText(res, q, serving.measureName)
    }

    /** The measure of a planned item: "porção", "xícara" or "porção (150 g)". */
    fun plannedUnit(res: Resources, serving: FoodServing?): String {
        val one = res.getString(R.string.nutrition_serving)
        return if (serving == null) one else if (serving.quantity == 1.0) measureLabel(res, serving.measureName, 1.0) else "$one (${plannedPortion(res, 1.0, serving)})"
    }

    /** The measure of an item of a planned meal, in which its quantity is typed: "g", "concha" or "porção" of a recipe. */
    fun itemUnit(res: Resources, serving: FoodServing?): String = when {
        serving == null -> plannedUnit(res, null)
        FoodUnits.plain(serving.measureId) -> measureOption(res, Measure(serving.measureId, serving.measureName, null, serving.baseAmount), serving.liquid)
        else -> measureLabel(res, serving.measureName, 1.0)
    }

    /** "1,5 porções · Planejado" (or "2 xícaras · Planejado") of a planned meal on a future day. */
    fun plannedMeta(res: Resources, portion: Double, serving: FoodServing? = null) = "${plannedPortion(res, portion, serving)} · ${res.getString(R.string.diary_planned)}"

    data class SummaryNumbers(val target: Double?, val consumed: Double, val remaining: Double?, val over: Boolean)

    fun summaryNumbers(targets: Targets?, totals: Macros): SummaryNumbers {
        val target = targets?.effectiveKcal
        val consumed = totals.kcal.roundToLong().toDouble()
        val remaining = target?.let { it - consumed }
        return SummaryNumbers(target, consumed, remaining, remaining != null && remaining < 0)
    }

    data class MacroLine(val kind: MfpMacro.Kind, val label: String, val consumed: Double, val target: Double) {
        val percent: Int get() = if (target > 0) (consumed / target * 100).roundToLong().toInt() else 0
    }

    /** One line per macro the target defines (RN-ALI-MACRO-002: a partial target shows only its macros). */
    fun macroLines(res: Resources, targets: Targets?, totals: Macros): List<MacroLine> {
        if (targets == null) return emptyList()
        return listOfNotNull(
            targets.carbsG?.let { MacroLine(MfpMacro.Kind.Carboidrato, res.getString(R.string.nutrition_carbs), totals.carbsG, it) },
            targets.proteinG?.let { MacroLine(MfpMacro.Kind.Proteina, res.getString(R.string.nutrition_protein), totals.proteinG, it) },
            targets.fatG?.let { MacroLine(MfpMacro.Kind.Gordura, res.getString(R.string.nutrition_fat), totals.fatG, it) },
        )
    }

    /** Units a food is recorded in: its own measures, then the universal ones of its unit (grams or milliliters first). */
    fun recordableMeasures(food: FoodDetail): List<Measure> =
        food.measures + NutritionNames.universalMeasures.filter { it.volume == food.liquid }.map { Measure(it.id, "custom", it.id, it.baseAmount) }

    /** "pote (170 g)", "gramas"; "pote (6 oz)", "onças" in US (RN-ALI-ALIMENTO-011). */
    fun measureOption(res: Resources, m: Measure, liquid: Boolean): String {
        if (FoodUnits.plain(m.measureId)) {
            if (FoodUnits.us) return FoodsFormat.lower(res.getString(if (liquid) R.string.nutrition_fluid_ounces else R.string.nutrition_ounces))
            return FoodsFormat.lower(NutritionNames.universalMeasures.first { it.id == m.measureId }.name(locale()))
        }
        return "${measureLabel(res, m.name ?: m.kind, 1.0)} (${FoodsFormat.amount(res, m.baseAmount, liquid)})"
    }

    /**
     * A quantity typed with comma or point, as it is kept: grams and milliliters even when typed in ounces. Null unless above 0
     * and up to [MAX_QUANTITY].
     */
    fun parseQuantity(text: String, measureId: String? = null): Double? =
        typedQuantity(text)?.let { FoodUnits.storedQuantity(it, measureId) }?.takeIf { it > 0 && it <= MAX_QUANTITY }

    /** With two decimals at most. */
    private fun typedQuantity(text: String) = typedNumber(text).toDoubleOrNull()?.takeIf { it > 0 }?.let { (it * 100).roundToLong() / 100.0 }

    /** Why [parseQuantity] refuses the text: past the limit, a greater number would not help (RF-ALI-DIARIO-003 C05). */
    @StringRes
    fun quantityError(text: String): Int =
        if ((typedQuantity(text) ?: 0.0) > 0) R.string.add_food_quantity_too_large else R.string.add_food_quantity_invalid

    /** The most the service takes of one item, as kept (CMD-LogFood, CMD-LogPlannedMeal). */
    const val MAX_QUANTITY = 9_999.0
}
