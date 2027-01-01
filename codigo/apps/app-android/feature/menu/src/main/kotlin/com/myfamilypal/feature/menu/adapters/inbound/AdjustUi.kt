package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpMiniAvatar
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEnergyMacro
import com.myfamilypal.core.designsystem.components.MfpEnergySummaryCompact
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpSlider
import com.myfamilypal.core.designsystem.components.MfpSliderScale
import com.myfamilypal.core.designsystem.components.mfpEnergyCompactStrong
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.Adjust
import com.myfamilypal.feature.menu.domain.BarScale
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.MacroTargets
import com.myfamilypal.feature.menu.domain.Member
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuIngredient
import com.myfamilypal.feature.menu.domain.MenuItem
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.Portion
import com.myfamilypal.feature.menu.domain.flexibleKey
import kotlin.math.roundToInt
import kotlinx.coroutines.delay

// The parts of "Ajustar refeição" (prototype Cardapio, states refeicao, refeicaoFlexivel and refeicaoVarios): who is being
// adjusted, the effect on that person's day and one bar for each thing that can change. RF-ALI-CARDAPIO-015.

/** A chip for each person of the family; one is being adjusted. */
@Composable
internal fun PeopleChips(context: MenuContext, selected: String, onSelect: (memberId: String) -> Unit) {
    val res = LocalContext.current.resources
    val label = stringResource(R.string.menu_adjust_for)
    FlowRow(Modifier.fillMaxWidth().trimVertical(4.dp).selectableGroup().semantics { contentDescription = label }, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        context.members.forEach { m ->
            MfpFilterChip(
                MenuFormat.memberName(res, context.members, m.memberId, context.memberId),
                selected = m.memberId == selected,
                onClick = { onSelect(m.memberId) },
                radio = true,
                avatar = { MfpMiniAvatar(m.displayName, tone = toneOf(context, m.memberId)) },
            )
        }
    }
}

/** A macro of the day against its target. */
private class DayMacro(val kind: MfpMacro.Kind, val name: Int, val coverage: Int, val value: Double, val target: Double) {
    val percent = (value / target * 100).roundToInt()
}

private fun dayMacros(now: Macros, targets: MacroTargets?): List<DayMacro> = listOf(
    Triple(MfpMacro.Kind.Proteina, R.string.nutrition_protein to R.string.menu_protein_coverage, now.proteinG to targets?.proteinG),
    Triple(MfpMacro.Kind.Carboidrato, R.string.nutrition_carbs to R.string.menu_carbs_coverage, now.carbsG to targets?.carbsG),
    Triple(MfpMacro.Kind.Gordura, R.string.nutrition_fat to R.string.menu_fat_coverage, now.fatG to targets?.fatG),
).mapNotNull { (kind, texts, values) ->
    val (value, target) = values
    if (target == null || target <= 0) null else DayMacro(kind, texts.first, texts.second, value, target)
}

/** The day of who is being adjusted, before and after: stays in sight while the bars move (RN-ALI-CARDAPIO-020 a). */
@Composable
internal fun DayImpact(s: MenuMealViewModel.State, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val now = s.dayNow
    val kcal = now.kcal.roundToInt()
    val was = s.dayBefore.kcal.roundToInt()
    val change = when {
        kcal != was -> stringResource(R.string.menu_kcal_change, MenuFormat.kcal(was.toDouble()), MenuFormat.kcal(kcal.toDouble()), MenuFormat.signed((kcal - was).toDouble()))
        s.swapped -> stringResource(R.string.menu_same_kcal)
        else -> stringResource(R.string.menu_drag_to_see)
    }
    val targets = s.targets[s.member.memberId]
    val goal = targets?.kcal ?: 0.0
    val macros = dayMacros(now, targets)
    val day = MenuFormat.weekdayName(s.meal.date)
    val label = stringResource(R.string.menu_day_impact)
    ImpactPanel(label, modifier) {
        Text(
            if (s.member.memberId == s.context.memberId) stringResource(R.string.menu_your_day, day) else stringResource(R.string.menu_day_of_member, day, s.member.displayName),
            Modifier.semantics { heading() },
            color = c.textPrimary, fontSize = 14.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Bold,
        )
        if (goal > 0) {
            val left = goal - kcal
            val over = left < 0
            val ofTarget = stringResource(R.string.diary_kcal_of, MenuFormat.kcal(kcal.toDouble()), MenuFormat.kcal(goal))
            val word = stringResource(if (over) R.string.diary_above else R.string.diary_remaining)
            val strong = mfpEnergyCompactStrong()
            MfpEnergySummaryCompact(
                label = label,
                progress = (kcal / goal).toFloat(),
                main = buildAnnotatedString {
                    append("$word ")
                    withStyle(strong) { append(if (over) "+${MenuFormat.kcal(-left)}" else MenuFormat.kcal(left)) }
                    append(" kcal")
                },
                ringLabel = ofTarget,
                sub = ofTarget,
                over = over,
                // The bars start with the carbs, as in the diary; the text below starts with the protein (prototype Cardapio).
                macros = macros.sortedBy { it.kind != MfpMacro.Kind.Carboidrato }.map { m ->
                    val name = stringResource(m.name)
                    MfpEnergyMacro(m.kind, name, "", m.percent, stringResource(R.string.diary_macro_of, name, MenuFormat.kcal(m.value), MenuFormat.kcal(m.target)), name.take(1))
                },
                surface = false,
            )
        } else {
            Text(stringResource(R.string.menu_day_total_kcal, MenuFormat.kcal(kcal.toDouble())), color = c.textPrimary, style = MaterialTheme.typography.headlineSmall)
        }
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Box {
                Text(change, color = c.textSecondary, fontSize = 13.sp, lineHeight = 18.sp, fontWeight = FontWeight.Bold)
                Announced(if (kcal == was) "" else change)
            }
            if (macros.isNotEmpty()) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    macros.forEach { MacroCoverage(listOf(stringResource(it.coverage, it.percent.toString()) to MenuRules.isMet(it.percent.toDouble()))) }
                }
            }
            if (targets == null && s.member.memberId in s.targets) Note(stringResource(R.string.menu_no_target_total))
        }
    }
}

/** `mfp-menu-impact`: the raised panel of what a choice does to the day; [label] names the region. */
@Composable
internal fun ImpactPanel(label: String, modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Column(
        modifier
            .fillMaxWidth()
            .shadow(3.dp, shape, ambientColor = Color(0x59000000), spotColor = Color(0x59000000))
            .background(c.bgSurface, shape)
            .border(1.dp, c.borderDefault, shape)
            .semantics { contentDescription = label }
            .padding(13.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        content = content,
    )
}

/** Says [text] once it stops changing: a screen reader hears the end of the drag, not each step. */
@Composable
private fun Announced(text: String) {
    var heard by remember { mutableStateOf("") }
    LaunchedEffect(text) {
        delay(SETTLED_MS)
        heard = text
    }
    Box(Modifier.size(0.dp).semantics { liveRegion = LiveRegionMode.Polite; if (heard.isNotEmpty()) contentDescription = heard })
}

private const val SETTLED_MS = 600L

private fun BarScale.slider() = MfpSliderScale(min, max, step, mark)

/** The new portion and the amount of it whose bar was moved; null for the bar of the serving, which the others follow. */
internal typealias ChangePortion = (portion: Portion, touched: String?) -> Unit

/** "Quantidade": a bar for each item or flexible ingredient and one for the serving, or for the whole plate (RN-ALI-CARDAPIO-020 b, -026 e). */
@Composable
internal fun AmountBars(s: MenuMealViewModel.State, previewing: Boolean, onChange: ChangePortion, onBack: () -> Unit, onSwap: (itemId: String) -> Unit, onRemove: (itemId: String) -> Unit) {
    val units by UnitsInUse.state.collectAsStateWithLifecycle()
    val us = units.food == UnitChoice.Food.Us
    val meal = s.shown
    val title = stringResource(R.string.diary_quantity)
    // A field keeps what was typed while it has the focus, which a button does not take.
    val focus = LocalFocusManager.current
    Panel(title, gap = 16.dp) {
        PanelHeading(title)
        if (meal.items.isEmpty()) {
            meal.flexibleIngredients.forEach { i -> key(i.foodId, us) { IngredientBar(s, i, meal.ingredients, i.foodId, s.portion.servings, picked = 1.0, us = us, onChange = onChange) } }
        } else {
            meal.items.forEach { item -> key(item.itemId, us) { ItemBar(s, item, us, previewing, onChange, onSwap, onRemove) } }
        }
        if (meal.items.size != 1) ServingBar(s, onChange)
        if (meal.flexibleIngredients.isNotEmpty()) Note(stringResource(R.string.menu_others_follow))
        if (s.canGoBack) MfpButton(stringResource(R.string.menu_back_to_calculated), { focus.clearFocus(); onBack() }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small, busy = previewing)
    }
}

/** The serving of the dish or, with items, "Porção do prato". */
@Composable
private fun ServingBar(s: MenuMealViewModel.State, onChange: ChangePortion) {
    val res = LocalContext.current.resources
    val portion = s.portion
    val items = s.shown.items
    val one = "${MenuFormat.servingText(1.0)} ${MenuFormat.servingUnit(res, 1.0)}"
    val unit = MenuFormat.servingUnit(res, portion.servings)
    val name = stringResource(if (items.isEmpty()) R.string.menu_portion else R.string.menu_plate_portion)
    BarBlock(
        note = when {
            items.isNotEmpty() -> stringResource(R.string.menu_plate_portion_hint)
            !s.servingCalculated -> null
            s.swapped -> stringResource(R.string.menu_serving_suggested)
            else -> stringResource(R.string.menu_serving_calculated)
        },
    ) {
        MfpSlider(
            label = name,
            value = portion.servings,
            scale = Adjust.SERVING_BAR.slider(),
            valueText = stringResource(R.string.menu_bar_value, "${MenuFormat.servingText(portion.servings)} $unit", one),
            format = MenuFormat::servingText,
            parse = MenuRules::parseServing,
            unit = unit,
            numberLabel = stringResource(R.string.menu_food_in_unit, name, MenuFormat.servingUnit(res, 2.0)),
            reference = stringResource(if (items.isEmpty()) R.string.menu_in_recipe else R.string.menu_picked_portion, one),
            onValueChange = { onChange(portion.withServings(it, items), null) },
            effect = stringResource(R.string.menu_kcal_amount, MenuFormat.kcal(Adjust.valuesOf(s.shown, portion).kcal)),
        )
    }
}

@Composable
private fun BarBlock(note: String?, bar: @Composable () -> Unit) {
    Column {
        bar()
        if (note != null) Note(note)
    }
}

/** What there is to prepare of something: [total] also has who is not in [eaters]. */
private class ToPrepare(val eaters: List<Pair<Member, Double>>, val total: Double)

/**
 * Who left the family is not named, and still counts in what the menu, and so the shopping list, asks for (DIV-2121).
 * Someone who joined after the menu was made only counts once their amount is not the [usual] one.
 */
private fun toPrepare(s: MenuMealViewModel.State, key: String, amounts: Map<String, Double>, usual: Double): ToPrepare {
    val away = amounts.filterKeys { id -> s.people.none { it.memberId == id } }.values.sum()
    val eaters = s.people.map { it to (s.portionFor(it.memberId).amounts[key] ?: 0.0) }.filter { (m, amount) -> m.memberId in amounts || amount != usual }
    return ToPrepare(eaters, away + eaters.sumOf { it.second })
}

/** The bar of an item of the meal, in its measure, with "Trocar" and "Tirar" (RN-ALI-CARDAPIO-026 e). */
@Composable
private fun ItemBar(s: MenuMealViewModel.State, item: MenuItem, us: Boolean, previewing: Boolean, onChange: ChangePortion, onSwap: (itemId: String) -> Unit, onRemove: (itemId: String) -> Unit) {
    val res = LocalContext.current.resources
    val format = remember(res, item.itemId, item.serving, us) { MenuFormat.itemAmount(res, item, us) }
    val portion = s.portion
    val quantity = portion.amounts[item.itemId] ?: 0.0
    val picked = format.text(item.quantity)
    val total = toPrepare(s, item.itemId, item.members.associate { it.memberId to it.quantity }, item.quantity).total
    Column {
        BarBlock(note = stringResource(R.string.menu_to_prepare_total, format.text(total))) {
            MfpSlider(
                label = item.name,
                value = quantity,
                scale = Adjust.itemBar(item).slider(),
                valueText = stringResource(R.string.menu_bar_value_in_portion, format.text(quantity), picked),
                format = format::number,
                parse = format::parse,
                unit = format.unit(quantity),
                numberLabel = stringResource(R.string.menu_food_in_unit, item.name, format.unitName),
                reference = stringResource(R.string.menu_in_portion, picked),
                onValueChange = { onChange(portion.withQuantity(item, it), item.itemId) },
                effect = if (quantity == 0.0) stringResource(R.string.menu_not_included) else stringResource(R.string.menu_kcal_amount, MenuFormat.kcal(Adjust.itemValues(item, portion).kcal)),
            )
        }
        if (s.shown.items.size > 1) {
            val name = MenuFormat.nameInText(item.name)
            Actions {
                NamedAction(stringResource(R.string.diary_swap), stringResource(R.string.diary_swap_for, name), enabled = !previewing) { onSwap(item.itemId) }
                NamedAction(stringResource(R.string.menu_remove_item), stringResource(R.string.menu_remove_item_named, name), enabled = !previewing) { onRemove(item.itemId) }
            }
        }
        // Who does not eat the item has nothing to change in it (ADR-0096).
        if (quantity > 0) item.flexibleIngredients.forEach { i -> key(i.foodId) { IngredientBar(s, i, item.ingredients, flexibleKey(item.itemId, i.foodId), quantity, picked = item.quantity, us = us, onChange = onChange) } }
    }
}

/**
 * The bar of a flexible ingredient, of the dish or of one of the items: [amountKey] is its amount in the portion, [servings]
 * what the person eats of the recipe and [picked] what the meal has of it.
 */
@Composable
private fun IngredientBar(s: MenuMealViewModel.State, i: FlexibleIngredient, ingredients: List<MenuIngredient>, amountKey: String, servings: Double, picked: Double, us: Boolean, onChange: ChangePortion) {
    val res = LocalContext.current.resources
    val format = remember(res, i.foodId, i.liquid, i.measure, us) { AmountFormat(res, i, us) }
    val portion = s.portion
    val amount = portion.amounts[amountKey] ?: 0.0
    val bar = Adjust.ingredientBar(i, servings)
    val kcal = Adjust.ingredientValues(ingredients, i.foodId, amount)?.kcal
    val prepare = toPrepare(s, amountKey, i.members.associate { it.memberId to it.amount }, Adjust.usual(i, picked))
    val people = prepare.eaters.joinToString(" · ") { (m, eaten) -> "${MenuFormat.memberName(res, s.people, m.memberId, s.context.memberId)} ${format.number(eaten)}" }
    BarBlock(note = stringResource(R.string.menu_to_prepare, format.text(prepare.total), people)) {
        MfpSlider(
            label = i.name,
            value = amount,
            scale = bar.slider(),
            valueText = stringResource(R.string.menu_bar_value, format.text(amount), format.text(bar.mark)),
            format = format::number,
            parse = format::parse,
            unit = format.unit(amount),
            numberLabel = stringResource(R.string.menu_food_in_unit, i.name, format.unitName),
            reference = stringResource(R.string.menu_in_recipe, format.text(bar.mark)),
            onValueChange = { onChange(portion.withAmount(amountKey, it), amountKey) },
            effect = if (amount == 0.0) stringResource(R.string.menu_not_included) else kcal?.let { stringResource(R.string.menu_kcal_amount, MenuFormat.kcal(it)) },
        )
    }
}

/** Text buttons 4 apart whose words line up with what is above. */
@Composable
internal fun Actions(content: @Composable () -> Unit) =
    FlowRow(Modifier.fillMaxWidth().offset(x = (-12).dp), horizontalArrangement = Arrangement.spacedBy(4.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) { content() }

@Composable
internal fun NamedAction(text: String, label: String, enabled: Boolean = true, onClick: () -> Unit) =
    MfpButton(text, onClick, Modifier.smallButton().semantics { contentDescription = label }, enabled = enabled, style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
