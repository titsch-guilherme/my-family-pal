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
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.retain.retain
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
import com.myfamilypal.core.designsystem.components.MfpShortFieldRow
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTrackChanged
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryRules
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.ItemSource
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.RecipeHit

// "Comi o planejado" (RF-ALI-DIARIO-006, RN-ALI-DIARIO-007, DEC-526; prototype Diario `registrarPlanejado` and
// `trocarItem`): the planned items checked with the member's portion; the member unchecks what they did not eat, changes
// the quantity or swaps an item, with the quantity that keeps the calories (RN-ALI-DIARIO-020).

private const val SERVING = "serving"

/** One item "Registrar tudo" sends: [servings] when it is not the planned portion, or what was eaten instead. */
data class PlannedRecord(
    /** What is eaten, planned or in its place: its allergens and diets are read before logging (RN-ALI-DIARIO-012). */
    val source: ItemSource,
    val amount: String,
    val servings: Double? = null,
    val replacement: LogItem? = null,
    /** The ingredients changed or taken out (RN-ALI-DIARIO-022); the others go as the menu or the recipe has them. */
    val ingredientAmounts: List<IngredientAmount> = emptyList(),
    /** The item of a meal with several (RF-ALI-CARDAPIO-021 C09); [servings] is then in its measure. */
    val itemId: String? = null,
) {
    val name get() = source.name
}

/** What the member ate in place of the planned item: the measures it is logged in and the kcal of one of each. */
private data class Swap(val id: String, val name: String, val kcalPer: Map<String, Double>, val food: Boolean = false, val liquid: Boolean = false, val measures: List<Measure> = emptyList(), val dish: Dish? = null) {
    companion object {
        fun of(r: RecipeHit) = Swap(r.recipeId, r.name, mapOf(SERVING to r.perServing.kcal), dish = Dish.of(r))
        fun of(f: FoodDetail) = DiaryFormat.recordableMeasures(f).let { m -> Swap(f.foodId, f.name, m.associate { it.measureId to f.per100.kcal * it.baseAmount / 100 }, food = true, f.liquid, m, Dish.of(f.composition)) }
    }
}

/** [amount] is the quantity as kept, in g and mL; [quantity] is the text of the field, in the unit of the preferences (RN-ALI-ALIMENTO-011). */
private data class Line(
    val plan: PlannedMeal,
    val quantity: String,
    val amount: Double?,
    val checked: Boolean = true,
    val measureId: String = SERVING,
    val swap: Swap? = null,
    /** The ingredients as the member changes them, and as they came; null without the list (RN-ALI-DIARIO-022). */
    val adjusted: Dish? = null,
    val start: Dish? = null,
) {
    val name get() = swap?.name ?: plan.recipeName
    private val kcalPerUnit get() = if (swap != null) swap.kcalPer[measureId] ?: 0.0 else if (plan.portion > 0) plan.kcal / plan.portion else 0.0

    /** The ingredients in the quantity typed; while it cannot be read, in the last one. */
    val dish: Dish?
        get() = if (amount == null) adjusted else adjusted?.at(amount * (swap?.measures?.firstOrNull { it.measureId == measureId }?.baseAmount ?: 1.0))
    val values get() = dish?.takeIf { amount != null }?.values ?: Macros(kcalPerUnit * (amount ?: 0.0), 0.0, 0.0, 0.0)
    val kcal get() = values.kcal

    /** Whether it is no longer what the menu brought (RN-APP-TELA-006). */
    val touched get() = swap != null || !checked || amount != plan.portion || changes.isNotEmpty()
    private val changes get() = start?.let { dish?.settled?.changesFrom(it) }.orEmpty()
    /** An item of a meal with several is in its own measure, as what was eaten in place of one; a planned dish is in servings. */
    val anyQuantity get() = swap != null || plan.itemId != null

    /** The suggestion of a food with almost no calories may pass the limit. */
    val valid get() = if (anyQuantity) amount != null && amount <= DiaryFormat.MAX_QUANTITY else DiaryRules.validServings(amount)

    fun typed(text: String) = copy(quantity = text, amount = DiaryFormat.parseQuantity(text, measureId))

    /** The same amount in the units in use now: the account's choice may arrive with the sheet open. */
    fun inCurrentUnits() = if (amount == null) this else copy(quantity = FoodsFormat.fieldQuantity(FoodUnits.typedQuantity(amount, measureId)))

    /** RN-ALI-DIARIO-020: the new item comes with the quantity that keeps the calories. */
    fun swapped(to: Swap, measure: String): Line {
        return copy(swap = to, measureId = measure, amount = sameCalories(kcal, to, measure), checked = true, adjusted = to.dish, start = to.dish).inCurrentUnits()
    }

    /** The same amount in another measure: what was changed in the ingredients stays. */
    fun measuredIn(measure: String): Line =
        if (swap == null) this else copy(measureId = measure, amount = sameCalories(kcalPerUnit * (amount ?: 0.0), swap, measure)).inCurrentUnits()

    private fun sameCalories(kcal: Double, of: Swap, measure: String) =
        DiaryRules.swapQuantity(kcal, of.kcalPer[measure] ?: 0.0, DiaryRules.quantityStep(measure), if (FoodUnits.plain(measure)) 100.0 else 1.0)

    private val source
        get() = when {
            swap != null -> ItemSource(if (swap.food) ItemKind.Food else ItemKind.Recipe, swap.id, swap.name)
            // A food the family marked for the meal comes with what one serving of it is (RF-ALI-ALIMENTO-019).
            else -> ItemSource(if (plan.food) ItemKind.Food else ItemKind.Recipe, plan.recipeId, plan.recipeName, menuParts = plan.ingredients.orEmpty().map { it.foodId })
        }

    fun record(res: Resources): PlannedRecord {
        val q = amount ?: 0.0
        val changed = changes
        val record = when {
            swap == null -> PlannedRecord(source, DiaryFormat.plannedPortion(res, q, plan.serving), servings = q.takeIf { it != plan.portion }, ingredientAmounts = changed)
            !swap.food -> PlannedRecord(source, DiaryFormat.plannedPortion(res, q), replacement = LogItem.Recipe(swap.id, q), ingredientAmounts = changed)
            else -> {
                val m = swap.measures.firstOrNull { it.measureId == measureId }
                PlannedRecord(source, DiaryFormat.quantityText(res, q, m?.name ?: m?.kind), replacement = LogItem.Food(swap.id, measureId, q), ingredientAmounts = changed)
            }
        }
        return record.copy(itemId = plan.itemId)
    }

    companion object {
        fun of(plan: PlannedMeal): Line {
            val dish = plan.ingredients?.let { Dish(plan.portion, it) }
            val measureId = plan.serving?.takeIf { plan.itemId != null }?.measureId ?: SERVING
            return Line(plan, FoodsFormat.fieldQuantity(plan.portion), plan.portion, measureId = measureId, adjusted = dish, start = dish).inCurrentUnits()
        }
    }
}

/** [diary]: the day so far, for what is left of it while the bars move; [memberName]: whose diary it is, and [self] when it is the person's own. */
@Composable
internal fun PlannedMealSheet(planned: List<PlannedMeal>, diary: FoodDiary, memberName: String, self: Boolean, results: DiaryViewModel.SwapResults, busy: Boolean, step: PlannedStep?, error: ActionError?, actions: DiaryActions, onClose: () -> Unit) {
    val res = LocalContext.current.resources
    val meal = planned.first().meal
    var lines by retain { mutableStateOf(planned.flatMap { it.lines }.map(Line::of)) }
    var swapping by retain { mutableStateOf<Int?>(null) }
    var tried by retain { mutableStateOf(false) }
    var asking by retain { mutableStateOf<Pair<List<PlannedRecord>, RestrictionWarning>?>(null) }
    val us = FoodUnits.us
    var shownIn by retain { mutableStateOf(us) }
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
        SwapSheet(lines[i].name, results, busy, error, actions.searchSwap, onRecipe = { hit -> actions.swapRecipe(hit.recipeId) { pick(i, Swap.of(it), SERVING) } }, onFood = { id ->
            actions.swapFood(id) { f -> pick(i, Swap.of(f), f.defaultMeasure?.measureId ?: if (f.liquid) "milliliter" else "gram") }
        }, onBack = {
            swapping = null
            actions.searchSwap("")
        })
        return
    }
    val chosen = lines.filter { it.checked }
    // While it reads, the sheet may close, without asking: what was typed goes to the diary (RN-ALI-DIARIO-024).
    val reading = step == PlannedStep.Reading
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.diary_planned_sheet_title, FoodsFormat.lower(DiaryFormat.mealName(res, meal))), closeLabel = stringResource(R.string.common_close), busy = busy && !reading, unsaved = if (reading) false else null) {
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (chosen.any { it.adjusted?.hasFlexible == true }) DaySummaryCompact(chosen.fold(diary) { day, line -> day.with(line.values) }, inSheet = true)
            if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
            lines.forEachIndexed { i, line ->
                key(i) {
                    PlannedLine(line, memberName.takeUnless { self }, tried, onChange = { next -> change(i, next) }, onSwap = {
                        actions.giveUpPlanned()
                        swapping = i
                    })
                }
            }
            MfpButton(stringResource(R.string.diary_log_all), {
                tried = true
                // What counts is what is checked, and in which quantity, when the reads of the warning end.
                fun records() = lines.filter { it.checked }.let { now -> if (now.all { it.valid }) now.map { it.record(res) } else emptyList() }
                actions.logPlanned(meal, ::records, false, { records, warning -> asking = records to warning }, onClose)
            }, Modifier.fillMaxWidth(), enabled = chosen.isNotEmpty(), busy = busy)
        }
    }
    asking?.let { (records, warning) ->
        RestrictionDialog(warning, memberName, onConfirm = {
            asking = null
            actions.logPlanned(meal, { records }, true, { _, _ -> }, onClose)
        }, onDismiss = { asking = null })
    }
}

@Composable
private fun PlannedLine(line: Line, memberName: String?, tried: Boolean, onChange: ((Line) -> Line) -> Unit, onSwap: () -> Unit) {
    val res = LocalContext.current.resources
    val swap = line.swap
    val kcal = DiaryFormat.kcal(line.kcal)
    MfpTrackChanged(line.touched)
    MfpCheckbox(
        line.name,
        line.checked,
        { checked -> onChange { it.copy(checked = checked) } },
        description = if (swap != null) stringResource(R.string.diary_instead_of, line.plan.recipeName, kcal) else stringResource(R.string.diary_from_menu_item, kcal),
    )
    if (!line.checked) return
    // .mfp-nutri-qty: the quantity 120 dp wide, the measure takes the rest.
    val quantityLabel = stringResource(R.string.diary_quantity)
    val measureLabel = stringResource(R.string.nutrition_measure)
    val options = if (swap?.food == true) {
        swap.measures.map { it.measureId to if (FoodUnits.plain(it.measureId)) DiaryFormat.measureOption(res, it, swap.liquid) else DiaryFormat.measureLabel(res, it.name ?: it.kind, 1.0) }
    } else {
        listOf(line.measureId to if (swap == null && line.plan.itemId != null) DiaryFormat.itemUnit(res, line.plan.serving) else DiaryFormat.plannedUnit(res, if (swap == null) line.plan.serving else null))
    }
    MfpShortFieldRow(quantityLabel to null, measureLabel to options.firstOrNull { it.first == line.measureId }?.second, narrow = { short ->
        MfpField(
            label = quantityLabel,
            value = line.quantity,
            onValueChange = { text -> onChange { it.typed(text) } },
            kind = MfpFieldKind.Decimal,
            error = if (tried && !line.valid) stringResource(if (line.anyQuantity) DiaryFormat.quantityError(line.quantity) else R.string.diary_servings_invalid) else null,
            modifier = short,
        )
    }, wide = { rest ->
        PickerField(measureLabel, line.measureId, options, onPick = { measure -> onChange { it.measuredIn(measure) } }, rest)
    })
    if (swap != null) Note(stringResource(R.string.diary_swap_suggested))
    line.dish?.let { dish ->
        key(swap?.id) {
            DishIngredients(dish, { next -> onChange { it.copy(adjusted = next) } }, inSheet = true, planned = line.start?.takeIf { swap == null }?.let { PlannedDish(it, memberName) })
        }
    }
    val swapFor = stringResource(R.string.diary_swap_for, line.name)
    MfpButton(stringResource(R.string.diary_swap), onSwap, Modifier.smallInColumn().fillMaxWidth().semantics { contentDescription = swapFor }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small, icon = FoodIcons.Swap)
}

/** The search of "Trocar": the family's recipes, then the foods. */
@Composable
private fun SwapSheet(name: String, results: DiaryViewModel.SwapResults, busy: Boolean, error: ActionError?, onSearch: (String) -> Unit, onRecipe: (RecipeHit) -> Unit, onFood: (String) -> Unit, onBack: () -> Unit) {
    var text by retain { mutableStateOf("") }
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
