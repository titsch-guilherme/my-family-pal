package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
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
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.Portion
import kotlin.math.roundToInt
import kotlinx.coroutines.delay

// The parts of "Ajustar refeição" (prototype Cardapio, states refeicao, refeicaoFlexivel and trocarReceita): who is being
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

/** "Quantidade": a bar for each flexible ingredient and one for the serving (RN-ALI-CARDAPIO-020 b). */
@Composable
internal fun AmountBars(s: MenuMealViewModel.State, previewing: Boolean, onChange: (Portion) -> Unit, onBack: () -> Unit) {
    val res = LocalContext.current.resources
    val units by UnitsInUse.state.collectAsStateWithLifecycle()
    val us = units.food == UnitChoice.Food.Us
    val portion = s.portion
    val title = stringResource(R.string.diary_quantity)
    Panel(title, gap = 16.dp) {
        PanelHeading(title)
        s.shown.flexibleIngredients.forEach { i -> key(i.foodId, us) { IngredientBar(s, i, us, onChange) } }
        val one = "${MenuFormat.servingText(1.0)} ${MenuFormat.servingUnit(res, 1.0)}"
        val unit = MenuFormat.servingUnit(res, portion.servings)
        val name = stringResource(R.string.menu_portion)
        BarBlock(
            note = when {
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
                reference = stringResource(R.string.menu_in_recipe, one),
                onValueChange = { onChange(portion.withServings(it)) },
                effect = stringResource(R.string.menu_kcal_amount, MenuFormat.kcal(Adjust.valuesOf(s.shown, portion).kcal)),
            )
        }
        if (s.shown.flexibleIngredients.isNotEmpty()) Note(stringResource(R.string.menu_others_follow))
        if (s.canGoBack) MfpButton(stringResource(R.string.menu_back_to_calculated), onBack, style = MfpButtonStyle.Text, size = MfpButtonSize.Small, busy = previewing)
    }
}

@Composable
private fun BarBlock(note: String?, bar: @Composable () -> Unit) {
    Column {
        bar()
        if (note != null) Note(note)
    }
}

@Composable
private fun IngredientBar(s: MenuMealViewModel.State, i: FlexibleIngredient, us: Boolean, onChange: (Portion) -> Unit) {
    val res = LocalContext.current.resources
    val format = remember(res, i.foodId, i.liquid, i.measure, us) { AmountFormat(res, i, us) }
    val portion = s.portion
    val amount = portion.amounts[i.foodId] ?: 0.0
    val bar = Adjust.ingredientBar(i, portion.servings)
    val kcal = Adjust.ingredientValues(s.shown, i.foodId, amount)?.kcal
    val members = s.context.members
    fun amountOf(memberId: String) = s.portionFor(memberId).amounts[i.foodId] ?: 0.0
    // Who left the family is not named, and still counts in what the menu, and so the shopping list, asks for (DIV-2121).
    val away = i.members.filter { m -> members.none { it.memberId == m.memberId } }.sumOf { it.amount }
    val people = members.joinToString(" · ") { "${MenuFormat.memberName(res, members, it.memberId, s.context.memberId)} ${format.number(amountOf(it.memberId))}" }
    BarBlock(note = stringResource(R.string.menu_to_prepare, format.text(away + members.sumOf { amountOf(it.memberId) }), people)) {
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
            onValueChange = { onChange(portion.withAmount(i.foodId, it)) },
            effect = if (amount == 0.0) stringResource(R.string.menu_not_included) else kcal?.let { stringResource(R.string.menu_kcal_amount, MenuFormat.kcal(it)) },
        )
    }
}
