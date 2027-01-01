package com.myfamilypal.feature.foods.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.SelectableDates
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpShortFieldRow
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.designsystem.components.rememberMfpChoice
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickChanges
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import kotlinx.coroutines.launch

// The diary's "Alterar registro" screen (RF-ALI-DIARIO-008), "Copiar de outro dia" (RF-ALI-DIARIO-010) and the
// calendar of RF-ALI-DIARIO-002 C02 (the platform date picker, DEC-107).

/** The only measure of a dish without measures of its own. */
private const val ONE = "one"

private fun scale(m: Macros, k: Double) = Macros(m.kcal * k, m.proteinG * k, m.carbsG * k, m.fatG * k)

/** "Alterar registro" of one entry (RF-ALI-DIARIO-008 C01, C02): its own route, without the tab bar (prototype Diario `editar`). */
@Composable
fun EditEntryRoute(memberId: String, date: String, entryId: String, viewModel: DiaryViewModel = hiltViewModel()) {
    LaunchedEffect(memberId, date) { viewModel.load(memberId, date, onlyThisMember = true) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val editFood by viewModel.editFood.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    val navigator = LocalMfpNavigator.current
    val day = (state as? Load.Ready)?.value
    val entry = ((day?.diary as? Load.Ready)?.value)?.entries?.firstOrNull { it.entryId == entryId }
    LaunchedEffect(entry?.entryId) { if (entry != null) viewModel.startEdit(entry) }
    // While the change is sent, going back keeps the screen (RF-APP-TELA-002 C05).
    BackHandler(enabled = busy) {}
    val close = {
        if (!busy) {
            viewModel.clearError()
            navigator.back()
        }
    }
    if (day == null || entry == null) {
        FoodsFrame(title = stringResource(R.string.diary_edit_entry), overline = stringResource(R.string.nav_nutrition), snackbar = snackbar, onBack = close) {
            if (state is Load.Failed || day?.diary is Load.Failed) FoodsLoadError(viewModel::retry) else FoodsLoading()
        }
        return
    }
    val who = if (entry.recordedBy == day.context.memberId) stringResource(R.string.diary_you_lower) else day.context.authorName(entry.recordedBy)
    val meal = DiaryFormat.mealName(LocalContext.current.resources, entry.meal)
    val where = if (entry.fromMenu) "$meal · ${stringResource(R.string.diary_from_menu)}" else meal
    val time = DiaryFormat.timeOf(entry.recordedAt)
    EditEntryScreen(
        entry,
        (day.diary as Load.Ready).value,
        if (who != null) stringResource(R.string.diary_entry_logged_by, where, who, time) else "$where · $time",
        editFood,
        day.memberName.takeUnless { day.self },
        busy,
        error,
        snackbar,
        onSave = { newMeal, measure, quantity, ingredients, quick -> viewModel.saveEdit(entry.entryId, newMeal, measure, quantity, ingredients, quick) { navigator.back() } },
        onClose = close,
    )
}

/**
 * "Alterar registro" (prototype Diario `editar`, the web's EditEntryPage): a screen of its own with the entry's panel —
 * quantity and measure side by side, the meal, and the calories recomputed while typing — and "Salvar" in the dock. Quick
 * calories have their values and description instead (RF-ALI-DIARIO-020, prototype `editarRapidas`).
 */
@Composable
internal fun EditEntryScreen(
    entry: DiaryEntry,
    diary: FoodDiary,
    meta: String,
    food: FoodDetail?,
    /** Null in the person's own diary. */
    memberName: String?,
    busy: Boolean,
    error: ActionError?,
    snackbar: SnackbarHostState,
    /** Only what the person changed; null or empty is what nobody touched. */
    onSave: (Meal?, String?, Double?, List<IngredientAmount>, QuickChanges?) -> Unit,
    onClose: () -> Unit,
) {
    val res = LocalContext.current.resources
    // As the screen opened: the day may be read again meanwhile, and what nobody touched must not undo a change made
    // elsewhere (RN-ALI-DIARIO-023).
    val opened = retain(entry.entryId) { entry }
    // Grams and milliliters are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
    val initialText = FoodsFormat.fieldQuantity(FoodUnits.typedQuantity(opened.quantity ?: 1.0, opened.measureId ?: opened.measureName))
    // The units are a key: when the account's choice arrives with the screen open, the typed number would change its meaning.
    var quantity by retain(entry.entryId, FoodUnits.us) { mutableStateOf(initialText) }
    var measureId by retain(entry.entryId, FoodUnits.us) { mutableStateOf(opened.measureId.orEmpty()) }
    var meal by retain(entry.entryId) { mutableStateOf(opened.meal) }
    val hasQuantity = entry.kind != EntryKind.Quick
    val quick = retain(entry.entryId) { QuickFieldsState(if (hasQuantity) QuickTexts() else QuickTexts.of(opened)) }
    val scope = rememberCoroutineScope()
    // Untouched, the kept quantity stays exact: 100 g shown as 3,5 oz does not come back as 99,22 g.
    val untouched = quantity == initialText && measureId == opened.measureId.orEmpty()
    val q = if (untouched) opened.quantity ?: 1.0 else DiaryFormat.parseQuantity(quantity, measureId.ifEmpty { opened.measureName })
    val foodOfEntry = food?.takeIf { entry.kind == EntryKind.Food && it.foodId == entry.sourceId }
    val measures = foodOfEntry?.let(DiaryFormat::recordableMeasures).orEmpty()
    val measure = measures.firstOrNull { it.measureId == measureId }
    // The ingredients of a dish follow the quantity, and each one can be changed (RN-ALI-DIARIO-022).
    val start = remember(opened) { opened.ingredients?.let { Dish(opened.baseAmount ?: opened.quantity ?: 1.0, it) } }
    var changed by retain(entry.entryId) { mutableStateOf<Dish?>(null) }
    val dish = (changed ?: start)?.let { kept ->
        when {
            q == null || start == null -> kept
            untouched -> kept.at(start.portion)
            foodOfEntry != null && measure != null -> kept.at(measure.baseAmount * q)
            else -> kept.at(start.portion * q / (opened.quantity ?: 1.0))
        }
    }
    val values = when {
        dish != null && q != null -> dish.values
        !hasQuantity || q == null -> opened.values
        foodOfEntry != null && measure != null -> scale(foodOfEntry.per100, measure.baseAmount * q / 100)
        else -> scale(opened.values, q / (opened.quantity ?: 1.0))
    }
    FoodsFrame(
        title = stringResource(R.string.diary_edit_entry),
        overline = stringResource(R.string.nav_nutrition),
        snackbar = snackbar,
        gap = 12.dp,
        onBack = onClose,
        dock = {
            MfpActionDock(nutri = true) {
                MfpButton(
                    stringResource(R.string.common_save),
                    {
                        val newMeal = meal.takeIf { it != opened.meal }
                        when {
                            hasQuantity -> {
                                val amounts = start?.let { dish?.settled?.changesFrom(it) }.orEmpty()
                                val newQuantity = q != (opened.quantity ?: 1.0)
                                val newMeasure = measureId != opened.measureId.orEmpty()
                                // A quantity only means something in its measure, and the amount of an ingredient in the portion of
                                // the dish: changing one also sends the others, as the person saw them, when they changed elsewhere.
                                val quantityToo = (newMeasure || amounts.isNotEmpty()) && q != entry.quantity
                                val measureToo = (newQuantity || amounts.isNotEmpty()) && measureId != entry.measureId.orEmpty()
                                onSave(newMeal, measureId.takeIf { it.isNotEmpty() && (newMeasure || measureToo) }, q.takeIf { newQuantity || quantityToo }, amounts, null)
                            }
                            quick.texts.valid -> onSave(newMeal, null, null, emptyList(), quick.texts.changesOf(opened))
                            else -> scope.launch { quick.showWrong() }
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    large = true,
                    enabled = !hasQuantity || q != null,
                    busy = busy,
                )
            }
        },
    ) {
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
        if (dish != null) DaySummaryCompact(diary.with(values, before = entry.values))
        Panel {
            PanelHeading(entry.name)
            Note(meta)
            // Above the quantity in a dish, whose bars come next (prototype `editarFlexivel`).
            if (dish != null) Box(Modifier.semantics { liveRegion = LiveRegionMode.Polite }) { BigCalories(values.kcal) }
            if (hasQuantity) {
                // .mfp-nutri-qty: the quantity 120 dp wide, the measure takes the rest.
                val quantityLabel = stringResource(R.string.diary_quantity)
                val measureLabel = stringResource(R.string.nutrition_measure)
                val quantityField = @Composable { m: Modifier ->
                    MfpField(
                        label = quantityLabel,
                        value = quantity,
                        onValueChange = { quantity = it },
                        kind = MfpFieldKind.Decimal,
                        error = if (q == null) stringResource(DiaryFormat.quantityError(quantity)) else null,
                        modifier = m,
                    )
                }
                val (chosen, options) = if (measures.isNotEmpty()) {
                    measureId to measures.map { it.measureId to DiaryFormat.measureOption(res, it, foodOfEntry!!.liquid) }
                } else {
                    ONE to listOf(ONE to DiaryFormat.measureLabel(res, opened.measureName, 1.0))
                }
                if (measures.isEmpty() && dish == null) quantityField(Modifier) else {
                    MfpShortFieldRow(quantityLabel to null, measureLabel to options.firstOrNull { it.first == chosen }?.second, narrow = quantityField, wide = { rest ->
                        PickerField(measureLabel, chosen, options, onPick = { if (measures.isNotEmpty()) measureId = it }, rest)
                    })
                }
            } else {
                QuickFields(quick, showErrors = true)
            }
            PickerField(
                label = stringResource(R.string.nutrition_meal),
                value = meal.wire,
                options = Meal.entries.map { it.wire to DiaryFormat.mealName(res, it) },
                onPick = { Meal.of(it)?.let { m -> meal = m } },
            )
            if (hasQuantity) {
                Column(Modifier.fillMaxWidth().semantics { liveRegion = LiveRegionMode.Polite }, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (dish == null) BigCalories(values.kcal)
                    Note(
                        listOf(
                            res.getString(R.string.foods_carbs_short, FoodsFormat.grams(values.carbsG)),
                            res.getString(R.string.foods_protein_short, FoodsFormat.grams(values.proteinG)),
                            res.getString(R.string.foods_fat_short, FoodsFormat.grams(values.fatG)),
                        ).joinToString(" · "),
                    )
                }
            }
        }
        if (dish != null) DishIngredients(dish, { changed = it }, planned = diary.menuOf(entry)?.let { PlannedDish(it, memberName) })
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
    var other by retain { mutableStateOf(false) }
    var otherDate by retain { mutableStateOf(day.date.minusDays(1)) }
    var otherMeal by retain { mutableStateOf(toMeal) }
    var picking by retain { mutableStateOf(false) }
    val mealLower = FoodsFormat.lower(DiaryFormat.mealName(res, toMeal))
    val title = if (day.date == day.today) stringResource(R.string.diary_copy_to_title, mealLower) else "${stringResource(R.string.diary_copy_meal_from_other_day)} · ${DiaryFormat.mealName(res, toMeal)}"
    MfpSheet(onDismiss = onClose, title = title, closeLabel = stringResource(R.string.common_close), busy = busy) {
        Note(stringResource(R.string.diary_copy_hint), Modifier.padding(start = 16.dp, end = 16.dp, bottom = 8.dp))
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
        } else MfpList {
            // One list, as the prototype `copiarRefeicao` (.mfp-list, 8 dp between the items).
            when (sources) {
                Load.Loading -> FoodsLoading(what = stringResource(R.string.nav_diary))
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
