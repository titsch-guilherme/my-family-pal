package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpAmountField
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpEnergyMacro
import com.myfamilypal.core.designsystem.components.MfpEnergySummaryCompact
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpSlider
import com.myfamilypal.core.designsystem.components.MfpSliderScale
import com.myfamilypal.core.designsystem.components.mfpEnergyCompactStrong
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.DishIngredient
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.Macros

// The ingredients of a dish while it is logged or edited (RF-ALI-DIARIO-019, RN-ALI-DIARIO-022; prototypes Diario
// `registrarFlexivel`, `registrarOutros`, `editarFlexivel` and AdicionarAlimento `receitaFlexivel`): a bar for each
// flexible one and, closed, the list of the others to take out or change. It changes only the entry.

/** The day in one line, "Restam 953 kcal"; without a target, only what was eaten (RF-ALI-DIARIO-014 C05). */
@Composable
internal fun DaySummaryCompact(d: FoodDiary, inSheet: Boolean = false) {
    val res = LocalContext.current.resources
    val n = DiaryFormat.summaryNumbers(d.targets, d.totals)
    val strong = mfpEnergyCompactStrong()
    val label = stringResource(R.string.diary_day_summary)
    val padding = if (inSheet) 8.dp else 10.dp
    if (n.target == null) {
        val consumed = stringResource(R.string.diary_consumed)
        MfpEnergySummaryCompact(label = label, progress = 0f, verticalPadding = padding, main = buildAnnotatedString {
            append("$consumed ")
            withStyle(strong) { append(DiaryFormat.kcal(n.consumed)) }
            append(" kcal")
        })
        return
    }
    val remaining = n.remaining ?: 0.0
    val word = stringResource(if (n.over) R.string.diary_above else R.string.diary_remaining)
    MfpEnergySummaryCompact(
        label = label,
        progress = (n.consumed / n.target).toFloat(),
        over = n.over,
        ringLabel = stringResource(R.string.diary_consumed_of, DiaryFormat.kcal(n.consumed), DiaryFormat.kcal(n.target)),
        verticalPadding = padding,
        main = buildAnnotatedString {
            append("$word ")
            withStyle(strong) { append(if (n.over) "+${DiaryFormat.kcal(-remaining)}" else DiaryFormat.kcal(remaining)) }
            append(" kcal")
        },
        sub = stringResource(R.string.diary_kcal_of, DiaryFormat.kcal(n.consumed), DiaryFormat.kcal(n.target)),
        macros = DiaryFormat.macroLines(res, d.targets, d.totals).map { m ->
            MfpEnergyMacro(m.kind, m.label, "", m.percent, stringResource(R.string.diary_macro_of, m.label, DiaryFormat.kcal(m.consumed), DiaryFormat.kcal(m.target)), m.label.take(1))
        },
    )
}

/** The day as it will be: with what is being logged, and without what the entry had [before]. */
internal fun FoodDiary.with(added: Macros, before: Macros = Macros.Zero): FoodDiary = copy(
    totals = Macros(
        (totals.kcal + added.kcal - before.kcal).coerceAtLeast(0.0),
        (totals.proteinG + added.proteinG - before.proteinG).coerceAtLeast(0.0),
        (totals.carbsG + added.carbsG - before.carbsG).coerceAtLeast(0.0),
        (totals.fatG + added.fatG - before.fatG).coerceAtLeast(0.0),
    ),
)

/** What the menu has for the member, for the note of a bar whose amount is not the recipe's; [memberName] null in the person's own diary. */
internal data class PlannedDish(val dish: Dish, val memberName: String?)

/** What the menu has of the dish of an entry logged from it. */
internal fun FoodDiary.menuOf(entry: DiaryEntry): Dish? = plannedMeals.takeIf { entry.fromMenu }
    ?.flatMap { it.lines }?.firstOrNull { it.meal == entry.meal && it.recipeId == entry.sourceId }
    ?.let { p -> p.ingredients?.let { Dish(p.portion, it) } }

/** Where the last ingredient was about to leave the dish, which it cannot (RF-ALI-DIARIO-019 C13). */
private enum class Refused { Bars, Others }

private class LatestDish(var dish: Dish)

/** [inSheet]: one after the other; on a page, a panel for the bars and one for the others. */
@Composable
internal fun DishIngredients(dish: Dish, onChange: (Dish) -> Unit, inSheet: Boolean = false, planned: PlannedDish? = null) {
    var refused by remember { mutableStateOf<Refused?>(null) }
    val focus = LocalFocusManager.current
    // One tap may bring two changes before the screen is drawn again: the zero of the field that loses the focus and the
    // tap itself. The second starts from the first.
    val latest = remember { LatestDish(dish) }.also { it.dish = dish }
    fun update(next: Dish) {
        if (next == latest.dish) return
        latest.dish = next
        onChange(next)
    }
    fun change(from: Refused, foodId: String, amount: Double) {
        val next = latest.dish.withAmounts(listOf(IngredientAmount(foodId, amount)))
        refused = if (next == null) from else null
        update(next ?: latest.dish.copy(leaving = null))
    }
    // The field that said zero left the screen with the dish, as when "Trocar" opens over it.
    LaunchedEffect(Unit) { update(latest.dish.settled) }
    val refusal: @Composable (Refused) -> Unit = { from ->
        if (refused == from) {
            Note(stringResource(if (inSheet) R.string.diary_uncheck_dish_instead else R.string.diary_keep_one_ingredient), Modifier.semantics { liveRegion = LiveRegionMode.Assertive })
        }
    }
    val (flexible, others) = dish.ingredients.partition { it.flexible }
    val inMenu = planned?.dish?.at(dish.portion)?.ingredients.orEmpty()
    val bars: @Composable () -> Unit = {
        flexible.forEach { i ->
            key(i.foodId, FoodUnits.us) {
                IngredientBar(i, inMenu.firstOrNull { it.foodId == i.foodId }?.takeIf { it.changed }?.amount, planned?.memberName) { change(Refused.Bars, i.foodId, it) }
            }
        }
        refusal(Refused.Bars)
    }
    val list: @Composable () -> Unit = {
        OtherIngredients(
            title = stringResource(if (flexible.isNotEmpty()) R.string.diary_other_ingredients else R.string.recipes_ingredients),
            ingredients = others,
            refusal = { refusal(Refused.Others) },
            onAmount = { foodId, amount -> change(Refused.Others, foodId, amount) },
            onZero = { foodId, zero -> if (zero) update(latest.dish.copy(leaving = foodId)) else if (latest.dish.leaving == foodId) update(latest.dish.copy(leaving = null)) },
            onReset = {
                // What is being typed goes too: the fields show the recipe again.
                focus.clearFocus()
                refused = null
                update(latest.dish.backToRecipe())
            },
        )
    }
    if (inSheet) {
        bars()
        if (others.isNotEmpty()) list()
        return
    }
    if (flexible.isNotEmpty()) {
        Panel(gap = 16.dp) {
            PanelHeading(stringResource(R.string.menu_flexible_ingredients))
            bars()
        }
    }
    if (others.isNotEmpty()) Panel { list() }
}

@Composable
private fun IngredientBar(i: DishIngredient, inTheMenu: Double?, memberName: String?, onAmount: (Double) -> Unit) {
    val res = LocalContext.current.resources
    val format = remember(res, i.liquid, i.measure) { IngredientFormat(res, i) }
    val mark = format.text(i.recipeAmount)
    val bar = i.bar
    Column {
        MfpSlider(
            label = i.name,
            value = i.amount,
            scale = MfpSliderScale(0.0, bar.max, bar.step, bar.mark),
            valueText = stringResource(R.string.menu_bar_value, format.text(i.amount), mark),
            format = format::number,
            parse = format::parse,
            unit = format.unit(i.amount),
            numberLabel = stringResource(R.string.menu_food_in_unit, i.name, format.unitName),
            reference = stringResource(R.string.menu_in_recipe, mark),
            onValueChange = onAmount,
            effect = if (i.amount > 0) stringResource(R.string.menu_kcal_amount, DiaryFormat.kcal(i.values.kcal)) else stringResource(R.string.menu_not_included),
        )
        if (inTheMenu != null) {
            val amount = format.text(inTheMenu)
            Note(if (memberName == null) stringResource(R.string.diary_planned_for_you, amount) else stringResource(R.string.diary_planned_for_member, memberName, amount))
        }
    }
}

/** What changed among the others, in the closed line: "Sem creme de leite. Azeite em outra quantidade". */
private fun changesText(res: Resources, ingredients: List<DishIngredient>): String? {
    val gone = ingredients.filterNot { it.eaten }.map { FoodsFormat.lowerFirst(it.name) }
    val moved = ingredients.filter { it.eaten && it.changed }.map { it.name }
    return listOfNotNull(
        gone.takeIf { it.isNotEmpty() }?.let { res.getString(R.string.diary_without_ingredients, FoodsFormat.joinNames(it)) },
        when (moved.size) {
            0 -> null
            1 -> res.getString(R.string.diary_ingredient_changed, moved.single())
            else -> res.getString(R.string.diary_ingredients_changed, FoodsFormat.joinNames(moved))
        },
    ).joinToString(". ").ifEmpty { null }
}

@Composable
private fun OtherIngredients(title: String, ingredients: List<DishIngredient>, refusal: @Composable () -> Unit, onAmount: (String, Double) -> Unit, onZero: (String, Boolean) -> Unit, onReset: () -> Unit) {
    val res = LocalContext.current.resources
    val c = MfpTheme.colors
    var open by retain { mutableStateOf(false) }
    val focus = LocalFocusManager.current
    // Closing leaves the field, so the closed line counts the zero typed in it.
    val show = { next: Boolean ->
        if (!next) focus.clearFocus()
        open = next
    }
    val changes = changesText(res, ingredients)
    val turn by animateFloatAsState(if (open) 180f else 0f, label = "others")
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 48.dp)
                .clickable(role = Role.Button) { show(!open) }
                .semantics { if (open) collapse { show(false); true } else expand { show(true); true } }
                .padding(vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, color = c.textPrimary, fontSize = 15.sp, lineHeight = 20.25.sp, fontWeight = FontWeight.Bold)
                Note(changes ?: stringResource(R.string.diary_ingredient_missing))
            }
            Icon(MfpIcons.ChevronDown, contentDescription = null, tint = c.textPrimary, modifier = Modifier.size(20.dp).rotate(turn))
        }
        if (open) {
            Column {
                ingredients.forEach { i -> key(i.foodId, FoodUnits.us) { OtherIngredient(i, onZero = { onZero(i.foodId, it) }) { onAmount(i.foodId, it) } } }
            }
            Note(stringResource(R.string.diary_only_this_entry))
        }
        refusal()
        if (changes != null) {
            // .mfp-nutri-others > .mfp-button: the text lines up with the list, its padding goes out of the column.
            MfpButton(stringResource(R.string.diary_back_to_recipe), onReset, Modifier.offset(x = (-12).dp).smallInColumn(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
        }
    }
}

@Composable
private fun OtherIngredient(i: DishIngredient, onZero: (Boolean) -> Unit, onAmount: (Double) -> Unit) {
    val res = LocalContext.current.resources
    Box(Modifier.fillMaxWidth().height(1.dp).background(MfpTheme.colors.borderDefault))
    Row(Modifier.fillMaxWidth().heightIn(min = 51.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        MfpCheckbox(
            i.name,
            i.eaten,
            { onAmount(if (i.eaten) 0.0 else i.recipeAmount) },
            Modifier.weight(1f),
            description = if (i.eaten) stringResource(R.string.menu_kcal_amount, DiaryFormat.kcal(i.values.kcal)) else stringResource(R.string.diary_not_used),
            enabled = i.recipeAmount > 0,
        )
        if (i.eaten && i.recipeAmount > 0) {
            val format = remember(res, i.liquid, i.measure) { IngredientFormat(res, i) }
            MfpAmountField(
                value = i.amount,
                format = format::number,
                parse = format::parse,
                unit = format.unit(i.amount),
                label = stringResource(R.string.diary_amount_of_ingredient, FoodsFormat.lowerFirst(i.name)),
                onValueChange = onAmount,
                onZero = onZero,
            )
        }
    }
}
