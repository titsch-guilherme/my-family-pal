package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryRules
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.RecipeHit

// "Comi o planejado" (RF-ALI-DIARIO-006, RN-ALI-DIARIO-007, DEC-526; prototype Diario `registrarPlanejado` and
// `trocarItem`): the planned items checked with the member's portion; the member unchecks what they did not eat, changes
// the quantity or swaps an item, with the quantity that keeps the calories (RN-ALI-DIARIO-020).

private const val SERVING = "serving"

/** The most the service takes, as kept (CMD-LogPlannedMeal): the suggestion of a food with almost no calories may pass it. */
private const val MAX_QUANTITY = 10_000.0

/** One item "Registrar tudo" sends: [servings] when it is not the planned portion, or what was eaten instead. */
data class PlannedRecord(val name: String, val amount: String, val servings: Double? = null, val replacement: LogItem? = null)

/** What the member ate in place of the planned item: the measures it is logged in and the kcal of one of each. */
private data class Swap(val id: String, val name: String, val kcalPer: Map<String, Double>, val food: Boolean = false, val liquid: Boolean = false, val measures: List<Measure> = emptyList()) {
    companion object {
        fun of(r: RecipeHit) = Swap(r.recipeId, r.name, mapOf(SERVING to r.perServing.kcal))
        fun of(f: FoodDetail) = DiaryFormat.recordableMeasures(f).let { m -> Swap(f.foodId, f.name, m.associate { it.measureId to f.per100.kcal * it.baseAmount / 100 }, food = true, f.liquid, m) }
    }
}

/** [amount] is the quantity as kept, in g and mL; [quantity] is the text of the field, in the unit of the preferences (RN-ALI-ALIMENTO-011). */
private data class Line(val plan: PlannedMeal, val quantity: String, val amount: Double?, val checked: Boolean = true, val measureId: String = SERVING, val swap: Swap? = null) {
    val name get() = swap?.name ?: plan.recipeName
    private val kcalPerUnit get() = if (swap != null) swap.kcalPer[measureId] ?: 0.0 else if (plan.portion > 0) plan.kcal / plan.portion else 0.0
    val kcal get() = kcalPerUnit * (amount ?: 0.0)
    val valid get() = if (swap != null) amount != null && amount <= MAX_QUANTITY else DiaryRules.validServings(amount)

    fun typed(text: String) = copy(quantity = text, amount = DiaryFormat.parseQuantity(text)?.let { FoodUnits.storedQuantity(it, measureId) })

    /** The same amount in the units in use now: the account's choice may arrive with the sheet open. */
    fun inCurrentUnits() = if (amount == null) this else copy(quantity = FoodsFormat.fieldQuantity(FoodUnits.typedQuantity(amount, measureId)))

    /** RN-ALI-DIARIO-020: the new item (or measure) comes with the quantity that keeps the calories. */
    fun swapped(to: Swap, measure: String): Line {
        val q = DiaryRules.swapQuantity(kcal, to.kcalPer[measure] ?: 0.0, DiaryRules.quantityStep(measure), if (FoodUnits.plain(measure)) 100.0 else 1.0)
        return copy(swap = to, measureId = measure, amount = q, checked = true).inCurrentUnits()
    }

    fun record(res: Resources): PlannedRecord {
        val q = amount ?: 0.0
        return when {
            swap == null -> PlannedRecord(name, DiaryFormat.plannedPortion(res, q, plan.serving), servings = q.takeIf { it != plan.portion })
            !swap.food -> PlannedRecord(name, DiaryFormat.plannedPortion(res, q), replacement = LogItem.Recipe(swap.id, q))
            else -> {
                val m = swap.measures.firstOrNull { it.measureId == measureId }
                PlannedRecord(name, DiaryFormat.quantityText(res, q, m?.name ?: m?.kind), replacement = LogItem.Food(swap.id, measureId, q))
            }
        }
    }
}

@Composable
internal fun PlannedMealSheet(planned: List<PlannedMeal>, results: DiaryViewModel.SwapResults, busy: Boolean, error: ActionError?, actions: DiaryActions, onClose: () -> Unit) {
    val res = LocalContext.current.resources
    val meal = planned.first().meal
    var lines by remember { mutableStateOf(planned.map { Line(it, FoodsFormat.fieldQuantity(it.portion), it.portion) }) }
    var swapping by remember { mutableStateOf<Int?>(null) }
    var tried by remember { mutableStateOf(false) }
    val us = FoodUnits.us
    var shownIn by remember { mutableStateOf(us) }
    if (shownIn != us) {
        shownIn = us
        lines = lines.map { it.inCurrentUnits() }
    }
    fun change(i: Int, next: (Line) -> Line) {
        lines = lines.mapIndexed { k, l -> if (k == i) next(l) else l }
    }
    fun pick(i: Int, swap: Swap, measure: String) {
        change(i) { it.swapped(swap, measure) }
        swapping = null
        actions.searchSwap("")
    }
    swapping?.let { i ->
        SwapSheet(lines[i].name, results, busy, error, actions.searchSwap, onRecipe = { pick(i, Swap.of(it), SERVING) }, onFood = { id ->
            actions.swapFood(id) { f -> pick(i, Swap.of(f), f.defaultMeasure?.measureId ?: if (f.liquid) "milliliter" else "gram") }
        }, onBack = {
            swapping = null
            actions.searchSwap("")
        })
        return
    }
    val chosen = lines.filter { it.checked }
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.diary_planned_sheet_title, FoodsFormat.lower(DiaryFormat.mealName(res, meal))), closeLabel = stringResource(R.string.common_close), busy = busy) {
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
            lines.forEachIndexed { i, line -> PlannedLine(line, tried, onChange = { next -> change(i) { next } }, onSwap = { swapping = i }) }
            MfpButton(stringResource(R.string.diary_log_all), {
                tried = true
                if (chosen.all { it.valid }) actions.logPlanned(meal, chosen.map { it.record(res) }, onClose)
            }, Modifier.fillMaxWidth(), enabled = chosen.isNotEmpty(), busy = busy)
        }
    }
}

@Composable
private fun PlannedLine(line: Line, tried: Boolean, onChange: (Line) -> Unit, onSwap: () -> Unit) {
    val res = LocalContext.current.resources
    val swap = line.swap
    val kcal = DiaryFormat.kcal(line.kcal)
    MfpCheckbox(
        line.name,
        line.checked,
        { onChange(line.copy(checked = it)) },
        description = if (swap != null) stringResource(R.string.diary_instead_of, line.plan.recipeName, kcal) else stringResource(R.string.diary_from_menu_item, kcal),
    )
    if (!line.checked) return
    // .mfp-nutri-qty: the quantity 120 dp wide, the measure takes the rest.
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        MfpField(
            label = stringResource(R.string.diary_quantity),
            value = line.quantity,
            onValueChange = { onChange(line.typed(it)) },
            kind = MfpFieldKind.Decimal,
            error = if (tried && !line.valid) stringResource(if (swap != null) R.string.add_food_quantity_invalid else R.string.diary_servings_invalid) else null,
            modifier = Modifier.width(120.dp),
        )
        val options = if (swap?.food == true) {
            swap.measures.map { it.measureId to if (FoodUnits.plain(it.measureId)) DiaryFormat.measureOption(res, it, swap.liquid) else DiaryFormat.measureLabel(res, it.name ?: it.kind, 1.0) }
        } else {
            listOf(SERVING to DiaryFormat.plannedUnit(res, if (swap == null) line.plan.serving else null))
        }
        PickerField(stringResource(R.string.nutrition_measure), line.measureId, options, onPick = { if (swap != null) onChange(line.swapped(swap, it)) }, Modifier.weight(1f))
    }
    if (swap != null) Note(stringResource(R.string.diary_swap_suggested))
    val swapFor = stringResource(R.string.diary_swap_for, line.name)
    MfpButton(stringResource(R.string.diary_swap), onSwap, Modifier.smallInColumn().fillMaxWidth().semantics { contentDescription = swapFor }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small, icon = FoodIcons.Swap)
}

/** The search of "Trocar": the family's recipes, then the foods. */
@Composable
private fun SwapSheet(name: String, results: DiaryViewModel.SwapResults, busy: Boolean, error: ActionError?, onSearch: (String) -> Unit, onRecipe: (RecipeHit) -> Unit, onFood: (String) -> Unit, onBack: () -> Unit) {
    var text by remember { mutableStateOf("") }
    MfpSheet(onDismiss = onBack, title = stringResource(R.string.diary_swap_for, name), closeLabel = stringResource(R.string.common_back), busy = busy, unsaved = false) {
        val placeholder = stringResource(R.string.add_food_search_placeholder)
        MfpField(label = placeholder, value = text, onValueChange = {
            text = it
            onSearch(it)
        }, placeholder = placeholder, kind = MfpFieldKind.Search, leadingIcon = FoodIcons.Search, hideLabel = true)
        if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
        MfpList {
            results.recipes.forEach { r -> MfpListItem(r.name, meta = "${FoodsFormat.num(1.0)} ${stringResource(R.string.nutrition_serving)} · ${DiaryFormat.kcal(r.perServing.kcal)} kcal", onClick = { onRecipe(r) }) }
            results.foods.forEach { f -> MfpListItem(f.name, meta = foodMeta(f), onClick = { onFood(f.foodId) }) }
        }
    }
}
