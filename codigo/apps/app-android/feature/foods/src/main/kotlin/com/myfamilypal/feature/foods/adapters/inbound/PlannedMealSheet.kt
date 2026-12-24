package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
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
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.PlannedReplacement
import com.myfamilypal.feature.foods.domain.RecipeHit
import kotlin.math.max
import kotlin.math.roundToLong

// "Comi o planejado" (RF-ALI-DIARIO-006, RN-ALI-DIARIO-007, -020, DEC-526): the sheet "Registrar <refeição>" lists each
// item of the planned meal, checked, with the member's portion. The member unchecks what they did not eat, changes the
// quantity or swaps an item for another food or recipe, with the quantity that keeps the calories, and "Registrar tudo"
// logs one entry per checked item, each "do cardápio" (prototype Diario, `registrarPlanejado` and `trocarItem`; the
// web's `PlannedMealSheet`, the iPhone's `PlannedLog`).

/** The quantity rules of RN-ALI-DIARIO-020, the same on the three platforms. */
internal object PlannedSwap {
    /** 5 in grams or milliliters, else 0.25 (a serving, a unit, a cup). */
    fun step(measureId: String) = if (measureId == "gram" || measureId == "milliliter") 5.0 else 0.25

    /** The quantity of the new item that keeps [previousKcal], in steps of [step]; [fallback] when either has no calories. */
    fun quantity(previousKcal: Double, kcalPerUnit: Double, step: Double, fallback: Double): Double {
        if (previousKcal <= 0 || kcalPerUnit <= 0) return fallback
        val steps = max(1.0, Math.round(previousKcal / kcalPerUnit / step).toDouble())
        return (steps * step * 100).roundToLong() / 100.0
    }

    /** 0.25 to 3 servings in steps of 0.25. */
    fun validServings(q: Double?) = q != null && q >= 0.25 && q <= 3 && q * 4 == Math.rint(q * 4)
}

/** State of the sheet: its lines (one per planned item) and which one has the "Trocar" search open. */
@Stable
internal class PlannedLog(val meal: Meal, plans: List<PlannedMeal>) {
    /** What the member ate in place of the planned item: the measures it is logged in and the kcal of one of each. */
    data class Swap(val kind: ItemKind, val id: String, val name: String, val liquid: Boolean, val measures: List<Measure>, val kcalPer: Map<String, Double>)

    data class Line(val id: Int, val plan: PlannedMeal, val checked: Boolean = true, val quantity: String, val measureId: String = SERVING, val swap: Swap? = null) {
        val name get() = swap?.name ?: plan.recipeName
    }

    val lines = mutableStateListOf(*plans.mapIndexed { i, p -> Line(i, p, quantity = FoodsFormat.num(p.portion, 2)) }.toTypedArray())
    var swapping by mutableStateOf<Int?>(null)
    var submitted by mutableStateOf(false)
        private set

    val chosen get() = lines.filter { it.checked }

    fun update(i: Int, f: (Line) -> Line) {
        if (i in lines.indices) lines[i] = f(lines[i])
    }

    fun kcalPerUnit(l: Line): Double = l.swap?.let { it.kcalPer[l.measureId] ?: 0.0 } ?: if (l.plan.portion > 0) l.plan.kcal / l.plan.portion else 0.0
    fun qty(l: Line) = DiaryFormat.parseQuantity(l.quantity)
    fun lineKcal(l: Line) = kcalPerUnit(l) * (qty(l) ?: 0.0)

    /** The planned item takes 0.25 to 3 servings in steps of 0.25; a swapped item any valid quantity (RN-ALI-DIARIO-020). */
    fun invalid(l: Line) = if (l.swap == null) !PlannedSwap.validServings(qty(l)) else qty(l) == null
    fun showsError(l: Line) = submitted && l.checked && invalid(l)

    /** RN-ALI-DIARIO-020: the new item comes with the quantity that keeps the calories of the one it replaces. */
    fun pick(i: Int, swap: Swap, measureId: String) {
        val l = lines.getOrNull(i) ?: return
        val fallback = if (measureId == "gram" || measureId == "milliliter") 100.0 else 1.0
        val q = PlannedSwap.quantity(lineKcal(l), swap.kcalPer[measureId] ?: 0.0, PlannedSwap.step(measureId), fallback)
        lines[i] = l.copy(swap = swap, measureId = measureId, quantity = FoodsFormat.num(q, 2), checked = true)
        swapping = null
    }

    fun pickFood(i: Int, food: FoodDetail) {
        val measures = DiaryFormat.recordableMeasures(food)
        val kcalPer = measures.associate { it.measureId to food.per100.kcal * it.baseAmount / 100 }
        val measureId = food.defaultMeasureId?.takeIf { id -> measures.any { it.measureId == id } } ?: measures.firstOrNull()?.measureId
            ?: if (food.liquid) "milliliter" else "gram"
        pick(i, Swap(ItemKind.Food, food.foodId, food.name, food.liquid, measures, kcalPer), measureId)
    }

    fun pickRecipe(i: Int, r: RecipeHit) = pick(i, Swap(ItemKind.Recipe, r.recipeId, r.name, false, emptyList(), mapOf(SERVING to r.perServing.kcal)), SERVING)

    /** The checked lines as commands, or null when none is checked or one is invalid (the fields say why). */
    fun picks(amount: (Line, Double) -> String): List<PlannedPick>? {
        submitted = true
        val c = chosen
        if (c.isEmpty() || c.any(::invalid)) return null
        return c.map { l ->
            val q = qty(l) ?: l.plan.portion
            val replacement = l.swap?.let { s ->
                if (s.kind == ItemKind.Food) PlannedReplacement.Food(s.id, l.measureId, q) else PlannedReplacement.Recipe(s.id, q)
            }
            PlannedPick(servings = if (replacement == null && q != l.plan.portion) q else null, replacement = replacement, name = l.name, amount = amount(l, q))
        }
    }

    companion object {
        const val SERVING = "serving"
    }
}

/** The sheet "Registrar <refeição>" and, in its place, the search of "Trocar". */
@Composable
internal fun PlannedMealSheet(
    meal: Meal,
    plans: List<PlannedMeal>,
    search: SwapSearch?,
    busy: Boolean,
    error: ActionError?,
    onSearch: (String) -> Unit,
    onClearSearch: () -> Unit,
    onFood: (String, (FoodDetail) -> Unit) -> Unit,
    onLog: (Meal, List<PlannedPick>) -> Unit,
    onClose: () -> Unit,
) {
    val res = LocalContext.current.resources
    val log = remember(meal, plans) { PlannedLog(meal, plans) }
    val swapping = log.swapping?.takeIf { it in log.lines.indices }
    when {
        swapping != null -> SwapSearchSheet(
            title = stringResource(R.string.diary_swap_for, log.lines[swapping].name),
            search = search,
            onSearch = onSearch,
            onRecipe = { log.pickRecipe(swapping, it); onClearSearch() },
            onFood = { id -> onFood(id) { f -> log.pickFood(swapping, f); onClearSearch() } },
            onClose = { log.swapping = null; onClearSearch() },
        )
        else -> MfpSheet(
            onDismiss = onClose,
            title = stringResource(R.string.diary_planned_sheet_title, FoodsFormat.lower(DiaryFormat.mealName(res, meal))),
            closeLabel = stringResource(R.string.common_close),
            busy = busy,
        ) {
            if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
            log.lines.forEach { l ->
                PlannedLine(log, l, onSwap = { log.swapping = l.id })
            }
            // Inside the sheet's content, under the items, as the prototype (not in a dock).
            MfpButton(
                stringResource(R.string.diary_log_all),
                { log.picks { l, q -> amount(res, l, q) }?.let { onLog(meal, it) } },
                modifier = Modifier.fillMaxWidth(),
                enabled = log.chosen.isNotEmpty(),
                busy = busy,
            )
        }
    }
}

@Composable
private fun PlannedLine(log: PlannedLog, l: PlannedLog.Line, onSwap: () -> Unit) {
    val res = LocalContext.current.resources
    val total = DiaryFormat.kcal(log.lineKcal(l))
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        MfpCheckbox(
            label = l.name,
            checked = l.checked,
            onCheckedChange = { c -> log.update(l.id) { it.copy(checked = c) } },
            description = if (l.swap != null) stringResource(R.string.diary_instead_of, l.plan.recipeName, total) else stringResource(R.string.diary_from_menu_item, total),
        )
        if (l.checked) {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Top) {
                MfpField(
                    label = stringResource(R.string.diary_quantity),
                    value = l.quantity,
                    onValueChange = { v -> log.update(l.id) { it.copy(quantity = v) } },
                    modifier = Modifier.weight(1f),
                    kind = MfpFieldKind.Decimal,
                    error = when {
                        !log.showsError(l) -> null
                        l.swap == null -> stringResource(R.string.diary_servings_invalid)
                        else -> stringResource(R.string.add_food_quantity_invalid)
                    },
                )
                // A swapped food changes its measure, keeping the calories; the planned item and a recipe are in servings.
                val swap = l.swap?.takeIf { it.kind == ItemKind.Food }
                PickerField(
                    label = stringResource(R.string.nutrition_measure),
                    value = l.measureId,
                    options = measureOptions(res, l),
                    onPick = { id -> swap?.let { log.pick(l.id, it, id) } },
                    modifier = Modifier.weight(1f),
                    onOpen = if (swap == null) ({}) else null,
                )
            }
            if (l.swap != null) Note(stringResource(R.string.diary_swap_suggested))
            val swapFor = stringResource(R.string.diary_swap_for, l.name)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                MfpButton(
                    stringResource(R.string.diary_swap),
                    onSwap,
                    modifier = Modifier.semantics { contentDescription = swapFor },
                    style = MfpButtonStyle.Text,
                    size = MfpButtonSize.Small,
                    icon = FoodIcons.Swap,
                )
            }
        }
    }
}

/** The search of "Trocar": family recipes first, then foods of the catalog, as "Adicionar alimento" (RF-ALI-DIARIO-005). */
@Composable
private fun SwapSearchSheet(
    title: String,
    search: SwapSearch?,
    onSearch: (String) -> Unit,
    onRecipe: (RecipeHit) -> Unit,
    onFood: (String) -> Unit,
    onClose: () -> Unit,
) {
    val res = LocalContext.current.resources
    val placeholder = stringResource(R.string.add_food_search_placeholder)
    MfpSheet(onDismiss = onClose, title = title, closeLabel = stringResource(R.string.common_back)) {
        MfpField(label = placeholder, value = search?.text.orEmpty(), onValueChange = onSearch, placeholder = placeholder, kind = MfpFieldKind.Search, leadingIcon = FoodIcons.Search, hideLabel = true)
        when (val r = search?.result) {
            null, is Load.Failed -> Unit
            Load.Loading -> FoodsLoading()
            is Load.Ready -> {
                r.value.recipes.forEach { h ->
                    MfpListItem(title = h.name, meta = "${DiaryFormat.plannedPortion(res, 1.0)} · ${DiaryFormat.kcal(h.perServing.kcal)} kcal", onClick = { onRecipe(h) })
                }
                r.value.foods.forEach { f -> MfpListItem(title = f.name, meta = foodMeta(f), onClick = { onFood(f.foodId) }) }
            }
        }
    }
}

/** The measure as the prototype's select shows it ("escumadeira", "gramas"), without the amount of the edit screen. */
private fun measureOptions(res: android.content.res.Resources, l: PlannedLog.Line): List<Pair<String, String>> {
    val s = l.swap?.takeIf { it.kind == ItemKind.Food } ?: return listOf(PlannedLog.SERVING to res.getString(R.string.nutrition_serving))
    return s.measures.map { m ->
        m.measureId to if (m.measureId == "gram" || m.measureId == "milliliter") DiaryFormat.measureOption(res, m, s.liquid) else DiaryFormat.measureLabel(res, m.name ?: m.kind, 1.0)
    }
}

/** "1,5 porção", "2 conchas", "150 g" of the Snackbar. */
private fun amount(res: android.content.res.Resources, l: PlannedLog.Line, q: Double): String {
    val s = l.swap?.takeIf { it.kind == ItemKind.Food } ?: return DiaryFormat.plannedPortion(res, q)
    if (l.measureId == "gram" || l.measureId == "milliliter") return FoodsFormat.amount(q, FoodsFormat.unit(s.liquid))
    val m = s.measures.firstOrNull { it.measureId == l.measureId }
    return "${FoodsFormat.num(q, 2)} ${m?.let { DiaryFormat.measureLabel(res, it.name ?: it.kind, q) }.orEmpty()}".trim()
}
