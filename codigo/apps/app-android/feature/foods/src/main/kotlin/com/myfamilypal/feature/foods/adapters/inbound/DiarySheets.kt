package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.SelectableDates
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.rememberMfpChoice
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset

// Sheets of the diary: "Alterar registro" (RF-ALI-DIARIO-008), "Copiar de outro dia" (RF-ALI-DIARIO-010) and the
// calendar of RF-ALI-DIARIO-002 C02 (the platform date picker, DEC-107).

private fun scale(m: Macros, k: Double) = Macros(m.kcal * k, m.proteinG * k, m.carbsG * k, m.fatG * k)

/** "Alterar registro": quantity, measure and meal, with the calories recomputed while typing. */
@Composable
internal fun EditEntrySheet(
    entry: DiaryEntry,
    food: FoodDetail?,
    busy: Boolean,
    error: ActionError?,
    onSave: (DiaryEntry, Meal, String?, Double?, () -> Unit) -> Unit,
    onClose: () -> Unit,
) {
    val res = LocalContext.current.resources
    // Grams and millilitres are typed in oz and fl oz in US and kept in g and mL (RN-ALI-ALIMENTO-011).
    var quantity by remember(entry.entryId) { mutableStateOf(FoodsFormat.num(FoodsFormat.typedQuantity(entry.quantity ?: 1.0, entry.measureId), 2)) }
    var measureId by remember(entry.entryId) { mutableStateOf(entry.measureId.orEmpty()) }
    var meal by remember(entry.entryId) { mutableStateOf(entry.meal) }
    val hasQuantity = entry.kind != EntryKind.Quick
    val q = DiaryFormat.parseQuantity(quantity)?.let { FoodsFormat.storedQuantity(it, measureId.ifEmpty { entry.measureId }) }
    val foodOfEntry = food?.takeIf { entry.kind == EntryKind.Food && it.foodId == entry.sourceId }
    val measures = foodOfEntry?.let(DiaryFormat::recordableMeasures).orEmpty()
    val measure = measures.firstOrNull { it.measureId == measureId }
    val values = when {
        !hasQuantity || q == null -> entry.values
        foodOfEntry != null && measure != null -> scale(foodOfEntry.per100, measure.baseAmount * q / 100)
        else -> scale(entry.values, q / (entry.quantity ?: 1.0))
    }
    MfpSheet(onDismiss = onClose, title = entry.name, closeLabel = stringResource(R.string.common_close), busy = busy, actions = {
        MfpButton(
            stringResource(R.string.common_save),
            { onSave(entry, meal, measureId.ifEmpty { null }, if (hasQuantity) q else null, onClose) },
            modifier = Modifier.fillMaxWidth(),
            enabled = !hasQuantity || q != null,
            busy = busy,
        )
    }) {
        if (hasQuantity) {
            MfpField(
                label = stringResource(R.string.diary_quantity),
                value = quantity,
                onValueChange = { quantity = it },
                kind = MfpFieldKind.Decimal,
                error = if (q == null) stringResource(R.string.add_food_quantity_invalid) else null,
            )
            if (measures.isNotEmpty()) {
                PickerField(
                    label = stringResource(R.string.nutrition_measure),
                    value = measureId,
                    options = measures.map { it.measureId to DiaryFormat.measureOption(res, it, foodOfEntry!!.liquid) },
                    onPick = { measureId = it },
                )
            }
        }
        PickerField(
            label = stringResource(R.string.nutrition_meal),
            value = meal.wire,
            options = Meal.entries.map { it.wire to DiaryFormat.mealName(res, it) },
            onPick = { Meal.of(it)?.let { m -> meal = m } },
        )
        Column(Modifier.fillMaxWidth().semantics { liveRegion = LiveRegionMode.Polite }) {
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(DiaryFormat.kcal(values.kcal), color = MfpTheme.colors.textPrimary, fontSize = 32.sp, fontWeight = FontWeight.Bold)
                Text("kcal", color = MfpTheme.colors.textSecondary, fontSize = 15.sp, modifier = Modifier.semantics { })
            }
            Note(
                listOf(
                    res.getString(R.string.foods_carbs_short, FoodsFormat.grams(values.carbsG)),
                    res.getString(R.string.foods_protein_short, FoodsFormat.grams(values.proteinG)),
                    res.getString(R.string.foods_fat_short, FoodsFormat.grams(values.fatG)),
                ).joinToString(" · "),
            )
        }
        if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
    }
}

/** "Copiar de outro dia": the last days with the same meal, with their items and total, plus "Escolher outra data". */
@Composable
internal fun CopyMealSheet(
    day: DiaryViewModel.Day,
    toMeal: Meal,
    sources: Load<List<CopySource>>,
    busy: Boolean,
    error: ActionError?,
    onCopy: (LocalDate, Meal, Meal, () -> Unit) -> Unit,
    onClose: () -> Unit,
) {
    val res = LocalContext.current.resources
    var other by remember { mutableStateOf(false) }
    var otherDate by remember { mutableStateOf(day.date.minusDays(1)) }
    var otherMeal by remember { mutableStateOf(toMeal) }
    var picking by remember { mutableStateOf(false) }
    val mealLower = FoodsFormat.lower(DiaryFormat.mealName(res, toMeal))
    val title = if (day.date == day.today) stringResource(R.string.diary_copy_to_title, mealLower) else "${stringResource(R.string.diary_copy_meal_from_other_day)} · ${DiaryFormat.mealName(res, toMeal)}"
    MfpSheet(onDismiss = onClose, title = title, closeLabel = stringResource(R.string.common_close), busy = busy) {
        Note(stringResource(R.string.diary_copy_hint))
        if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
        if (other) {
            val (dayTitle, subtitle) = DiaryFormat.dayTitle(res, otherDate, day.today)
            val choosing = rememberMfpChoice(otherDate)
            PickerButton(stringResource(R.string.diary_date), "$dayTitle, $subtitle") { choosing(); picking = true }
            PickerField(
                label = stringResource(R.string.nutrition_meal),
                value = otherMeal.wire,
                options = Meal.entries.map { it.wire to DiaryFormat.mealName(res, it) },
                onPick = { Meal.of(it)?.let { m -> otherMeal = m } },
            )
            MfpButton(stringResource(R.string.diary_copy_to), { onCopy(otherDate, otherMeal, toMeal, onClose) }, modifier = Modifier.fillMaxWidth(), busy = busy)
        } else {
            when (sources) {
                Load.Loading -> FoodsLoading()
                is Load.Failed -> Unit
                is Load.Ready -> sources.value.forEach { s ->
                    val names = s.entries.mapIndexed { i, e -> if (i == 0) e.name else FoodsFormat.lower(e.name) }.joinToString(", ")
                    MfpListItem(
                        title = "${DiaryFormat.shortDay(res, s.date, day.today)} · ${DiaryFormat.mealName(res, toMeal)}",
                        meta = "$names · ${DiaryFormat.kcal(s.entries.sumOf { it.values.kcal })} kcal",
                        onClick = { onCopy(s.date, toMeal, toMeal, onClose) },
                    )
                }
            }
            MfpListItem(title = stringResource(R.string.diary_pick_another_date), onClick = { other = true })
        }
    }
    if (picking) DiaryDatePicker(otherDate, max = day.today, onPick = { otherDate = it }, onDismiss = { picking = false })
}

/** A field-looking button that opens a picker (the date of "Escolher outra data"). */
@Composable
private fun PickerButton(label: String, value: String, onClick: () -> Unit) {
    PickerField(label = label, value = "v", options = listOf("v" to value), onPick = {}, onOpen = onClick)
}

/** The platform calendar (RF-ALI-DIARIO-002 C02); [max] limits the days that can be picked. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun DiaryDatePicker(date: LocalDate, max: LocalDate?, onPick: (LocalDate) -> Unit, onDismiss: () -> Unit) {
    val millis = date.atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli()
    val limit = max?.atStartOfDay(ZoneOffset.UTC)?.toInstant()?.toEpochMilli()
    val state = rememberDatePickerState(
        initialSelectedDateMillis = millis,
        selectableDates = object : SelectableDates {
            override fun isSelectableDate(utcTimeMillis: Long) = limit == null || utcTimeMillis <= limit
        },
    )
    DatePickerDialog(
        onDismissRequest = onDismiss,
        confirmButton = {
            MfpButton(stringResource(R.string.add_food_choose_one), {
                state.selectedDateMillis?.let { onPick(Instant.ofEpochMilli(it).atZone(ZoneOffset.UTC).toLocalDate()) }
                onDismiss()
            }, style = MfpButtonStyle.Text)
        },
        dismissButton = { MfpButton(stringResource(R.string.common_cancel), onDismiss, style = MfpButtonStyle.Text) },
    ) {
        DatePicker(state = state, title = { Text(stringResource(R.string.diary_pick_another_date), Modifier.semantics { }) })
    }
}
