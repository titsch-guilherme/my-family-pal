package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.common.typedNumber
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFieldPlace
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpFieldPlace
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.QuickChanges
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlin.math.roundToLong

// The fields of quick calories (RN-ALI-DIARIO-011), shared by "Calorias rápidas" (RF-ALI-DIARIO-007) and "Alterar
// registro" (RF-ALI-DIARIO-020). Each value is typed on its own: none is recomputed from the others (RN-ALI-DIARIO-023).

private const val MAX_NAME = 60

/** What is typed in the fields. */
internal data class QuickTexts(val name: String = "", val kcal: String = "", val carbs: String = "", val protein: String = "", val fat: String = "") {
    val kcalOk get() = number(kcal).let { it != null && it == floor(it) && it >= 1 && it <= 5000 }
    val valid get() = kcalOk && macroOk(carbs) && macroOk(protein) && macroOk(fat) && name.trim().length <= MAX_NAME

    /** Only of [valid] texts. */
    val values get() = Macros(number(kcal) ?: 0.0, tenths(protein) / 10.0, tenths(carbs) / 10.0, tenths(fat) / 10.0)

    /**
     * What the macros would give (4, 4 and 9 kcal per gram), rounded to 10, only when it is more than the calories typed
     * by over 10% and over 10 kcal. Counted in tenths of a gram, so that the limit is exact.
     */
    val kcalOfMacrosAbove: Double?
        get() {
            if (!valid) return null
            val typed = number(kcal) ?: return null
            val macros = (tenths(carbs) * 4 + tenths(protein) * 4 + tenths(fat) * 9) / 10.0
            val over = macros - typed
            return if (over > 10 && over > typed / 10) (macros / 10).roundToLong() * 10.0 else null
        }

    /** Only what the person changed: a value left out stays as it is. */
    fun changesOf(entry: DiaryEntry): QuickChanges {
        val start = of(entry)
        val now = values
        fun change(typed: String, before: String, value: Double, kept: Double) = value.takeIf { typed != before && it != kept }
        return QuickChanges(
            kcal = change(kcal, start.kcal, now.kcal, entry.values.kcal),
            proteinG = change(protein, start.protein, now.proteinG, entry.values.proteinG),
            carbsG = change(carbs, start.carbs, now.carbsG, entry.values.carbsG),
            fatG = change(fat, start.fat, now.fatG, entry.values.fatG),
            name = name.trim().takeIf { it != entry.name },
        )
    }

    companion object {
        /** The recorded values; a macro kept as 0 shows blank (RN-ALI-DIARIO-023). */
        fun of(entry: DiaryEntry): QuickTexts {
            fun macro(value: Double) = if (value == 0.0) "" else FoodsFormat.fieldQuantity(value)
            val v = entry.values
            return QuickTexts(entry.name, FoodsFormat.fieldQuantity(v.kcal), macro(v.carbsG), macro(v.proteinG), macro(v.fatG))
        }

        /** Null in a blank field, NaN in one that is not a number. */
        private fun number(text: String): Double? = if (text.isBlank()) null else typedNumber(text).toDoubleOrNull() ?: Double.NaN

        fun macroOk(text: String) = number(text).let { it == null || (it >= 0 && it <= 500) }

        /** Grams with one decimal, as the contract keeps them; blank is a macro without a value, kept as 0. */
        private fun tenths(text: String) = ((number(text) ?: 0.0) * 10).roundToInt()
    }
}

/** The fields' texts and places on the page; keep it with `retain`, as the text of any form. */
internal class QuickFieldsState(start: QuickTexts = QuickTexts()) {
    var texts by mutableStateOf(start)
    val kcal = MfpFieldPlace()
    val carbs = MfpFieldPlace()
    val protein = MfpFieldPlace()
    val fat = MfpFieldPlace()

    /** Brings the first field to correct into view, which may be off the screen (DIV-2651). */
    suspend fun showWrong() = when {
        !texts.kcalOk -> kcal
        !QuickTexts.macroOk(texts.carbs) -> carbs
        !QuickTexts.macroOk(texts.protein) -> protein
        else -> fat
    }.show()
}

/** Prototype order: the calories first, the description under them, then the macros. */
@Composable
internal fun QuickFields(state: QuickFieldsState, showErrors: Boolean) {
    val texts = state.texts
    val optional = stringResource(R.string.nutrition_optional)
    val macroError = stringResource(R.string.add_food_macro_limit)
    MfpField(
        label = stringResource(R.string.nutrition_calories),
        value = texts.kcal,
        onValueChange = { state.texts = state.texts.copy(kcal = it) },
        modifier = Modifier.mfpFieldPlace(state.kcal),
        kind = MfpFieldKind.Integer,
        unit = "kcal",
        error = if (showErrors && !texts.kcalOk) stringResource(R.string.add_food_quick_limit) else null,
    )
    MfpField(
        label = stringResource(R.string.add_food_description),
        value = texts.name,
        onValueChange = { state.texts = state.texts.copy(name = it) },
        optionalLabel = optional,
        help = stringResource(R.string.add_food_description_hint),
        maxLength = MAX_NAME,
    )
    val macroField = @Composable { label: Int, value: String, place: MfpFieldPlace, m: Modifier, set: QuickTexts.(String) -> QuickTexts ->
        MfpField(
            label = stringResource(label),
            value = value,
            onValueChange = { state.texts = state.texts.set(it) },
            modifier = m.mfpFieldPlace(place),
            optionalLabel = optional,
            kind = MfpFieldKind.Decimal,
            unit = "g",
            error = if (showErrors && !QuickTexts.macroOk(value)) macroError else null,
        )
    }
    val carbs = @Composable { m: Modifier -> macroField(R.string.nutrition_carbs, texts.carbs, state.carbs, m) { copy(carbs = it) } }
    val protein = @Composable { m: Modifier -> macroField(R.string.nutrition_protein, texts.protein, state.protein, m) { copy(protein = it) } }
    val fat = @Composable { m: Modifier -> macroField(R.string.nutrition_fat, texts.fat, state.fat, m) { copy(fat = it) } }
    // Prototype `sx-fields`: the macros 16 dp apart, more than the 12 dp of the page.
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        if (mfpCompactWindow()) {
            carbs(Modifier)
            protein(Modifier)
            fat(Modifier)
        } else {
            // From 600 px, in two columns.
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.Top) {
                carbs(Modifier.weight(1f))
                protein(Modifier.weight(1f))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                fat(Modifier.weight(1f))
                Spacer(Modifier.weight(1f))
            }
        }
    }
    // It only tells: the calories typed count, and nothing stops saving (RN-ALI-DIARIO-023).
    texts.kcalOfMacrosAbove?.let {
        Box(Modifier.semantics { liveRegion = LiveRegionMode.Polite }) { Note(stringResource(R.string.add_food_macros_above, DiaryFormat.kcal(it))) }
    }
}
