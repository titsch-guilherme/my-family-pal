package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpFoodItem
import com.myfamilypal.core.designsystem.components.MfpFoodMacro
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMacroSplit
import com.myfamilypal.core.designsystem.components.MfpMacroSplitRow
import com.myfamilypal.core.designsystem.components.MfpNutritionFacts
import com.myfamilypal.core.designsystem.components.MfpNutritionLevel
import com.myfamilypal.core.designsystem.components.MfpNutritionRow
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.MealStatus

// Detalhe da refeição (RF-ALI-DIARIO-016) and Nutrientes de hoje (RF-ALI-DIARIO-012): the items, the total against
// the recommended range, the calorie split and the nutrients summed in catalog order, marked partial when an item
// lacks the value. Prototype Diario, states `refeicao` and `nutrientes`.

private val CORE = setOf("energy", "carbohydrate", "protein", "fat")

/** Sum of a nutrient over the entries, with how many entries lack it (RN-ALI-DIARIO-007). */
internal data class NutrientSum(val id: String, val value: Double, val missing: Int)

internal fun sumNutrients(entries: List<DiaryEntry>): List<NutrientSum> {
    val counted = entries.filter { it.kind != EntryKind.Quick || it.nutrients.isNotEmpty() }
    val ids = counted.flatMap { it.nutrients.keys }.toSet()
    return NutritionNames.nutrients.filter { it.id in ids && it.id !in CORE }.map { n ->
        NutrientSum(n.id, counted.sumOf { it.nutrients[n.id] ?: 0.0 }, entries.count { it.nutrients[n.id] == null })
    }
}

private fun total(entries: List<DiaryEntry>) =
    Macros(entries.sumOf { it.values.kcal }, entries.sumOf { it.values.proteinG }, entries.sumOf { it.values.carbsG }, entries.sumOf { it.values.fatG })

@Composable
private fun nutrientRows(sums: List<NutrientSum>, totals: Macros): List<MfpNutritionRow> {
    fun row(s: NutrientSum, level: MfpNutritionLevel) =
        MfpNutritionRow(s.id, FoodsFormat.nutrientName(s.id), "${FoodsFormat.num(s.value)} ${FoodsFormat.nutrientUnit(s.id)}", level, partial = s.missing > 0)
    fun children(parent: String) = sums.filter { FoodsFormat.nutrientParent(it.id) == parent }.map { row(it, MfpNutritionLevel.Child) }
    val rows = mutableListOf(
        MfpNutritionRow("energy", stringResource(R.string.nutrition_calories), "${DiaryFormat.kcal(totals.kcal)} kcal", MfpNutritionLevel.Core),
        MfpNutritionRow("carbohydrate", stringResource(R.string.nutrition_carbs), "${FoodsFormat.grams(totals.carbsG)} g", MfpNutritionLevel.Core),
    )
    rows += children("carbohydrate")
    rows += MfpNutritionRow("protein", stringResource(R.string.nutrition_protein), "${FoodsFormat.grams(totals.proteinG)} g", MfpNutritionLevel.Core)
    rows += children("protein")
    rows += MfpNutritionRow("fat", stringResource(R.string.nutrition_fat), "${FoodsFormat.grams(totals.fatG)} g", MfpNutritionLevel.Core)
    rows += children("fat")
    sums.filter { FoodsFormat.nutrientParent(it.id) == null }.forEach { rows += row(it, MfpNutritionLevel.Normal) }
    return rows
}

/**
 * The notes under the starred values: how many items lack the data, per nutrient (RN-ALI-DIARIO-013, DIV-199, DIV-1302).
 * One note when all starred nutrients lack it in the same number of items; otherwise one per count, with its nutrients.
 */
internal fun partialNotes(res: Resources, sums: List<NutrientSum>): List<String> {
    val counts = sums.filter { it.missing > 0 }.groupBy { it.missing }.toSortedMap()
    if (counts.size == 1) {
        val n = counts.firstKey()
        return listOf(res.getString(if (n == 1) R.string.diary_partial_items else R.string.diary_partial_items_many, n.toString()))
    }
    return counts.map { (n, of) ->
        val names = FoodsFormat.joinNames(of.map { FoodsFormat.lower(FoodsFormat.nutrientName(it.id)) })
        if (n == 1) res.getString(R.string.diary_partial_item_of, names) else res.getString(R.string.diary_partial_items_of, n.toString(), names)
    }
}

@Composable
private fun partialNote(sums: List<NutrientSum>): String? =
    partialNotes(LocalContext.current.resources, sums).joinToString("\n").ifEmpty { null }

/** Loads the day of the diary for a detail page and shows [content] once it is there. */
@Composable
private fun DiaryDetail(title: String, memberId: String, date: String, viewModel: DiaryViewModel, content: @Composable (DiaryViewModel.Day, FoodDiary) -> Unit) {
    LaunchedEffect(memberId, date) { viewModel.load(memberId, date) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    FoodsFrame(title = title, snackbar = snackbar) {
        when (val s = state) {
            Load.Loading -> FoodsLoading()
            is Load.Failed -> FoodsLoadError(viewModel::retry)
            is Load.Ready -> when (val d = s.value.diary) {
                Load.Loading -> FoodsLoading()
                is Load.Failed -> FoodsLoadError(viewModel::retry)
                is Load.Ready -> content(s.value, d.value)
            }
        }
    }
}

/** RF-ALI-DIARIO-016. */
@Composable
fun MealDetailRoute(memberId: String, date: String, meal: String, viewModel: DiaryViewModel = hiltViewModel()) {
    val res = LocalContext.current.resources
    val m = Meal.of(meal)
    if (m == null) {
        FoodsFrame(title = stringResource(R.string.nav_diary), snackbar = remember { SnackbarHostState() }) { FoodsLoadError(null) }
        return
    }
    DiaryDetail(DiaryFormat.mealName(res, m), memberId, date, viewModel) { day, diary -> MealDetail(day, diary, m, viewModel::canChange) }
}

@Composable
private fun MealDetail(day: DiaryViewModel.Day, diary: FoodDiary, meal: Meal, canChange: () -> Boolean) {
    val res = LocalContext.current.resources
    val navigator = LocalMfpNavigator.current
    val entries = diary.entries.filter { it.meal == meal }
    val summary = diary.meals.firstOrNull { it.meal == meal }
    val sum = total(entries)
    val split = FoodRules.calorieSplit(sum)
    val sums = sumNutrients(entries)
    val totalLabel = stringResource(R.string.diary_meal_total)
    Panel(Modifier.semantics { contentDescription = totalLabel }) {
        Note(totalLabel)
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(DiaryFormat.kcal(sum.kcal), color = MfpTheme.colors.textPrimary, fontSize = 34.sp, fontWeight = FontWeight.Bold, lineHeight = 38.sp)
                Text("kcal", Modifier.padding(bottom = 5.dp), color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
            }
            summary?.status?.let {
                val text = stringResource(
                    when (it) {
                        MealStatus.Within -> R.string.diary_within_range
                        MealStatus.Below -> R.string.diary_below_range
                        MealStatus.Above -> R.string.diary_above_range
                    },
                )
                MfpBadge(text, tone = if (it == MealStatus.Within) MfpTone.Success else MfpTone.Neutral)
            }
        }
        summary?.range?.let { Note(stringResource(R.string.diary_recommended_range, DiaryFormat.kcal(it.minKcal), DiaryFormat.kcal(it.maxKcal))) }
    }
    if (split.any) {
        Panel {
            PanelHeading(stringResource(R.string.diary_calorie_split))
            MfpMacroSplit(
                label = stringResource(R.string.nutrition_split_label, split.carbs.toString(), split.protein.toString(), split.fat.toString()),
                rows = listOf(
                    MfpMacroSplitRow(MfpMacro.Kind.Carboidrato, stringResource(R.string.nutrition_carbs), split.carbs, FoodsFormat.percent(split.carbs), "${FoodsFormat.grams(sum.carbsG)} g"),
                    MfpMacroSplitRow(MfpMacro.Kind.Proteina, stringResource(R.string.nutrition_protein), split.protein, FoodsFormat.percent(split.protein), "${FoodsFormat.grams(sum.proteinG)} g"),
                    MfpMacroSplitRow(MfpMacro.Kind.Gordura, stringResource(R.string.nutrition_fat), split.fat, FoodsFormat.percent(split.fat), "${FoodsFormat.grams(sum.fatG)} g"),
                ),
            )
        }
    }
    GroupHeading(stringResource(R.string.diary_items))
    entries.forEach { e ->
        MfpFoodItem(
            name = e.name,
            meta = listOf(DiaryFormat.entryMeta(res, e), "${DiaryFormat.kcal(e.values.kcal)} kcal").filter { it.isNotEmpty() }.joinToString(" · "),
            macros = listOf(
                MfpFoodMacro(stringResource(R.string.foods_carbs_short, FoodsFormat.num(e.values.carbsG, 0)), MfpMacro.Kind.Carboidrato),
                MfpFoodMacro(stringResource(R.string.foods_protein_short, FoodsFormat.num(e.values.proteinG, 0)), MfpMacro.Kind.Proteina),
                MfpFoodMacro(stringResource(R.string.foods_fat_short, FoodsFormat.num(e.values.fatG, 0)), MfpMacro.Kind.Gordura),
            ),
        )
    }
    if (day.canLog) {
        MfpButton(
            stringResource(R.string.diary_add_to_meal),
            { if (canChange()) navigator.navigate(MfpRoute.DiaryAdd(day.memberId, day.date.toString(), meal.wire)) },
            Modifier.fillMaxWidth(),
            style = MfpButtonStyle.Outline,
        )
    }
    Panel {
        PanelHeading(stringResource(R.string.diary_meal_nutrients))
        MfpNutritionFacts(nutrientRows(sums, sum), note = partialNote(sums))
    }
}

/** RF-ALI-DIARIO-012. */
@Composable
fun NutrientsRoute(memberId: String, date: String, viewModel: DiaryViewModel = hiltViewModel()) {
    val title = stringResource(R.string.diary_nutrients_today)
    DiaryDetail(title, memberId, date, viewModel) { _, diary ->
        val sums = sumNutrients(diary.entries)
        Panel {
            PanelHeading(title)
            MfpNutritionFacts(nutrientRows(sums, diary.totals), note = partialNote(sums))
            Note(stringResource(R.string.diary_values_frozen))
        }
    }
}
