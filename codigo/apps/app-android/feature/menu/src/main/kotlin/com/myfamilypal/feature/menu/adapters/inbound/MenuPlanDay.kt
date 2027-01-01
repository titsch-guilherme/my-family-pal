package com.myfamilypal.feature.menu.adapters.inbound

import android.content.res.Resources
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCardOverline
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMiniAvatar
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpRereadOnReconnect
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.CopySource
import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuRules
import java.time.LocalDate

// A day of "Montar passo a passo" (prototype Cardapio, states montarDia, montarDiaPronto, montarVarios, montarCopiar
// and montarRepetir), as the web's PlanDay: the coverage while it is made, the search of foods and three suggestions for
// the open meal, a meal with several items, copying from the day before and repeating on other days; and the cards of the
// summary. RF-ALI-CARDAPIO-016 and -021, RN-ALI-CARDAPIO-021.

@Composable
internal fun PlanDay(s: MenuPlanViewModel.State, plan: MenuPlan, vm: MenuPlanViewModel, snackbar: SnackbarHostState) {
    val res = LocalContext.current.resources
    val date = s.date ?: return
    val step = s.step ?: return
    val open = s.open
    val day = s.previews[date]?.day
    val ready = plan.isDayReady(date)
    val source = s.source
    val sourceDay = source?.let { if (it.fromMenu) dayInText(it.date) else MenuFormat.weekdayInText(it.date) }.orEmpty()
    var copying by rememberSaveable { mutableStateOf(false) }
    var repeating by rememberSaveable { mutableStateOf<Meal?>(null) }

    val coverage: @Composable () -> Unit = {
        Stack {
            if (day != null && day.coverage.isNotEmpty()) DayCoverage(s.context, day.coverage, complete = ready && s.isWholeDay(date))
            if (!ready) Note(stringResource(R.string.menu_plan_partial))
        }
    }
    val meals: @Composable () -> Unit = {
        Stack {
            plan.meals.forEach { meal ->
                val choice = plan.choiceOf(date, meal)
                when {
                    choice?.isPlanned == true -> ChosenMeal(s, choice, vm, onRepeat = if (s.days.size > 1) ({ repeating = meal }) else null)
                    meal != open -> MfpListItem(
                        MenuFormat.mealName(res, meal),
                        meta = stringResource(if (choice != null) R.string.menu_plan_skipped else R.string.menu_plan_to_choose),
                        onClick = { if (choice != null) vm.swap(meal) else vm.openMeal(meal) },
                    )
                    else -> OpenMeal(s, meal, copyFrom = sourceDay.takeIf { source != null }, onCopy = { vm.openCopy(); copying = true }, onSearch = { vm.search(meal) }, onPick = { vm.pick(meal, it) })
                }
            }
        }
    }

    PlanFrame(
        s, vm, snackbar,
        dock = { MfpButton(stringResource(if (step == s.days.lastIndex) R.string.menu_plan_to_summary else R.string.diary_next_day), { vm.goTo(step + 1) }, it, enabled = s.previewError == null, large = true) },
    ) {
        Stack {
            PlanProgress(s, plan, vm)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                StepTitle(MenuFormat.dayLong(res, date))
                MfpButton(stringResource(R.string.menu_plan_complete), vm::complete, Modifier.smallButton(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
            }
            CompleteError(s, vm)
            s.previewError?.let { PlanError(it, vm::retryPreview) }
        }
        if (LocalConfiguration.current.screenWidthDp >= 840) {
            BoxWithConstraints(Modifier.fillMaxWidth()) {
                val left = maxOf(300.dp, (maxWidth - 16.dp) * 2 / 5)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.Top) {
                    Column(Modifier.width(left)) { coverage() }
                    Column(Modifier.weight(1f)) { meals() }
                }
            }
        } else {
            coverage()
            meals()
        }
    }

    if (open != null && source != null && copying) {
        CopySheet(
            s, source, sourceDay, open, date,
            onClose = { copying = false },
            onRetry = vm::readCopied,
            onPick = { copying = false; vm.copyInto(open, it) },
            onCopyDay = { copying = false; vm.copyDay() },
        )
    }
    repeating?.let { meal -> RepeatDaysSheet(s, plan, date, meal, onClose = { repeating = null }) { repeating = null; vm.repeat(meal, it) } }
}

/** "domingo, 13" (inside a sentence). */
@Composable
private fun dayInText(date: LocalDate) = stringResource(R.string.menu_day_group, MenuFormat.weekdayInText(date), date.dayOfMonth.toString())

/** How much of each target the day covers; the macros and "Meta atendida" only when the calculation is of the whole day. */
@Composable
private fun DayCoverage(context: MenuContext, coverage: List<Coverage>, complete: Boolean) {
    val res = LocalContext.current.resources
    ImpactPanel(stringResource(R.string.menu_plan_day_coverage)) {
        context.members.forEach { m ->
            val c = coverage.firstOrNull { it.memberId == m.memberId } ?: return@forEach
            val percent = MenuFormat.pct(c.kcal)
            val name = MenuFormat.memberName(res, context.members, m.memberId, context.memberId)
            Column {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(name, Modifier.weight(1f), color = MfpTheme.colors.textPrimary, fontSize = 14.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.SemiBold)
                    if (complete && MenuRules.isTargetMet(c)) MfpBadge(stringResource(R.string.menu_target_met), Modifier.padding(bottom = 2.dp), tone = MfpTone.Success, dense = true)
                    if (c.hasKcalTarget) Text(stringResource(R.string.menu_coverage_percent, percent), Modifier.padding(bottom = 2.dp), color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.2.sp)
                }
                if (c.hasKcalTarget) MfpProgressBar(stringResource(R.string.menu_member_coverage, name, percent), value = (c.kcal / 100).toFloat().coerceIn(0f, 1f), showLabel = false, height = 6.dp)
                if (complete) {
                    FlowRow(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}) { coveredMacros(c).forEach { MacroCoverage(listOf(it), Modifier.padding(end = 12.dp)) } }
                }
            }
        }
    }
}

/** What was chosen, by name. */
private fun titleOf(res: Resources, s: MenuPlanViewModel.State, choice: MenuChoice) =
    if (choice.items.isEmpty()) s.dishOf(choice.recipeId)?.name.orEmpty() else MenuFormat.plateName(res, choice.items.map { it.name.ifEmpty { s.dishOf(it.itemId)?.name.orEmpty() } })

/** A meal already chosen: what each person eats of it or of each item, with "Trocar", "Adicionar item" and "Repetir em outros dias". */
@Composable
private fun ChosenMeal(s: MenuPlanViewModel.State, choice: MenuChoice, vm: MenuPlanViewModel, onRepeat: (() -> Unit)?) {
    val c = MfpTheme.colors
    val res = LocalContext.current.resources
    val units by UnitsInUse.state.collectAsStateWithLifecycle()
    val us = units.food == UnitChoice.Food.Us
    val meal = choice.meal
    // Shown while the day is calculated again: the amounts of before stay until the new ones arrive.
    val amounts = s.amountsOf(choice)
    val calculated = s.plannedOf(choice)?.items.orEmpty()
    // The same food in another measure is one item: the service adds them up.
    val items = choice.items.distinctBy { it.itemId }
    val several = items.size > 1
    val full = items.size >= MenuRules.MEAL_ITEMS_MAX
    val shape = RoundedCornerShape(16.dp)
    Column(
        Modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).padding(start = 17.dp, end = 17.dp, top = 15.dp, bottom = 7.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                MfpCardOverline(MenuFormat.mealName(res, meal))
                val title = if (several) stringResource(R.string.menu_item_count, items.size.toString()) else amounts?.recipeName ?: titleOf(res, s, choice)
                Text(title, Modifier.padding(top = 3.dp, bottom = 4.dp).semantics { heading() }, color = c.textPrimary, fontSize = 17.sp, lineHeight = 22.1.sp, fontWeight = FontWeight.Bold)
            }
            Box(Modifier.size(28.dp).background(c.successBg, CircleShape), contentAlignment = Alignment.Center) {
                Icon(MenuIcons.Check, contentDescription = null, tint = c.successFg, modifier = Modifier.size(16.dp))
            }
        }
        if (amounts != null) {
            People(s.context) { MenuFormat.plannedAmount(res, amounts, it, us) }
        } else if (!several) {
            calculated.firstOrNull { it.itemId == items.firstOrNull()?.itemId }?.let { only -> People(s.context) { MenuFormat.plannedItem(res, only, it, us) } }
        }
        if (several) Column {
            items.forEach { item ->
                val mine = calculated.firstOrNull { it.itemId == item.itemId }
                val name = item.name.ifEmpty { mine?.name.orEmpty() }
                HorizontalDivider(color = c.borderDefault)
                Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Top) {
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(name, color = c.textPrimary, fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.SemiBold)
                        if (mine != null) People(s.context) { MenuFormat.plannedItem(res, mine, it, us) }
                    }
                    MfpIconButton(MenuIcons.Close, stringResource(R.string.menu_remove_item_named, MenuFormat.nameInText(name)), { vm.remove(meal, item.itemId) }, Modifier.inTheCorner())
                }
            }
        }
        if (full) Note(stringResource(R.string.menu_meal_full))
        Actions {
            val name = MenuFormat.mealInText(res, meal)
            if (!several) NamedAction(stringResource(R.string.diary_swap), stringResource(R.string.menu_plan_swap_named, name)) { vm.swap(meal) }
            NamedAction(stringResource(R.string.menu_add_item), stringResource(R.string.menu_add_item_to, name), enabled = !full && (items.isNotEmpty() || amounts != null)) { vm.search(meal) }
            if (onRepeat != null) NamedAction(stringResource(R.string.menu_repeat_other_days), stringResource(R.string.menu_plan_repeat_named, name), onClick = onRepeat)
        }
    }
}

/** The button of an item goes 6 over its line and 10 past its side, for the glyph to line up with the card. */
private fun Modifier.inTheCorner() = layout { measurable, constraints ->
    val button = measurable.measure(constraints)
    layout(button.width - 10.dp.roundToPx(), button.height - 6.dp.roundToPx()) { button.place(0, -6.dp.roundToPx()) }
}

/** What each person of the family eats, by their avatar. */
@Composable
private fun People(context: MenuContext, amountFor: (memberId: String) -> String) {
    val res = LocalContext.current.resources
    FlowRow(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        context.members.forEach { m ->
            val amount = amountFor(m.memberId)
            val who = MenuFormat.memberName(res, context.members, m.memberId, context.memberId)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                MfpMiniAvatar(m.displayName, toneOf(context, m.memberId))
                Text(amount, Modifier.semantics { contentDescription = "$who: $amount" }, color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Medium)
            }
        }
    }
}

/** The meal being chosen: "Copiar de", the search of foods, three suggestions and "Não planejar". */
@Composable
private fun OpenMeal(s: MenuPlanViewModel.State, meal: Meal, copyFrom: String?, onCopy: () -> Unit, onSearch: () -> Unit, onPick: (recipeId: String?) -> Unit) {
    val res = LocalContext.current.resources
    val suggestions = s.suggestions
    val name = MenuFormat.mealName(res, meal)
    Panel(name) {
        PanelHeading(name)
        if (copyFrom != null) MfpButton(stringResource(R.string.menu_plan_copy_from, copyFrom), onCopy, Modifier.smallButton(), style = MfpButtonStyle.Outline, size = MfpButtonSize.Small, icon = MenuIcons.Copy)
        MfpButton(stringResource(R.string.add_food_search_placeholder), onSearch, Modifier.smallButton(), style = MfpButtonStyle.Outline, size = MfpButtonSize.Small, icon = MenuIcons.Search)
        when {
            suggestions != null -> Note(stringResource(if (suggestions.isEmpty()) R.string.menu_plan_no_suggestions else R.string.menu_plan_suggestions))
            s.previewError == null -> MenuLoading(MenuShape.List, stringResource(R.string.nav_recipes))
        }
        if (!suggestions.isNullOrEmpty()) {
            MfpList {
                suggestions.forEachIndexed { i, o ->
                    MfpListItem(
                        o.name,
                        meta = MenuFormat.macrosLine(res, o.perServing),
                        seal = if (i == 0) ({ MfpBadge(stringResource(R.string.menu_plan_best), Modifier.padding(bottom = 4.dp), tone = MfpTone.Success) }) else null,
                        trailing = { Icon(MenuIcons.Plus, contentDescription = null, tint = MfpTheme.colors.textPrimary, modifier = Modifier.size(22.dp)) },
                        onClick = { onPick(o.recipeId) },
                    )
                }
            }
        }
        Actions {
            MfpButton(stringResource(R.string.menu_plan_skip), { onPick(null) }, Modifier.smallButton(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
        }
    }
}

/** C14 to C16: a dish of the day before for the open meal, or the whole day into what is still open. */
@Composable
private fun CopySheet(s: MenuPlanViewModel.State, source: CopySource, sourceDay: String, open: Meal, date: LocalDate, onClose: () -> Unit, onRetry: () -> Unit, onPick: (MenuChoice) -> Unit, onCopyDay: () -> Unit) {
    val res = LocalContext.current.resources
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.menu_plan_copy_from, sourceDay), closeLabel = stringResource(R.string.common_close)) {
        Stack(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp)) {
            if (source.fromMenu) {
                Text(
                    stringResource(if (source.date < s.weekStart) R.string.menu_plan_from_last_week else R.string.menu_plan_from_this_week),
                    color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 18.sp, fontWeight = FontWeight.Bold,
                )
            }
            Note(stringResource(R.string.menu_plan_copy_for, MenuFormat.mealInText(res, open), MenuFormat.weekdayInText(date)))
            val unknown = source.meals.any { s.warningsOf(it) == null }
            if (unknown && s.copied is Load.Failed) {
                MfpRereadOnReconnect(onRetry)
                MfpBanner(loadErrorText(), tone = MfpTone.Danger, actions = { MfpButton(stringResource(R.string.common_retry), onRetry, style = MfpButtonStyle.Text) })
            }
            MfpList {
                source.meals.forEach { choice ->
                    // Bringing the dinner to the lunch is the point here: only a restriction is worth a warning.
                    val warnings = s.warningsOf(choice)
                    val notice = MenuFormat.dishNotice(res, warnings.orEmpty(), s.context.members, s.restrictions)
                    MfpListItem(titleOf(res, s, choice), meta = MenuFormat.mealName(res, choice.meal), notice = notice?.let { { DishNotice(it) } }, enabled = warnings != null, onClick = { onPick(choice) })
                }
            }
            MfpButton(stringResource(R.string.menu_plan_copy_day), onCopyDay, Modifier.fillMaxWidth(), enabled = !unknown, style = MfpButtonStyle.Outline)
            Note(stringResource(R.string.menu_plan_copy_day_hint))
        }
    }
}

/** C06: the days that receive the same dish; one with another choice asks before losing it. */
@Composable
private fun RepeatDaysSheet(s: MenuPlanViewModel.State, plan: MenuPlan, date: LocalDate, meal: Meal, onClose: () -> Unit, onRepeat: (List<LocalDate>) -> Unit) {
    val res = LocalContext.current.resources
    val choice = plan.choiceOf(date, meal) ?: return
    val name = MenuFormat.mealInText(res, meal)
    var marked by retain { mutableStateOf(listOf<LocalDate>()) }
    var asking by retain { mutableStateOf(false) }
    val conflicts = plan.repeatConflicts(choice, marked)
    if (asking) {
        MfpDialog(
            title = stringResource(R.string.menu_plan_change_title),
            body = stringResource(R.string.menu_plan_change_body, name, MenuFormat.listText(conflicts.map(MenuFormat::weekdayInText))),
            confirm = stringResource(R.string.diary_swap),
            dismiss = stringResource(R.string.menu_plan_keep_chosen),
            dismissOnScrim = false,
            onConfirm = { onRepeat(marked) },
            onDismiss = { onRepeat(marked - conflicts.toSet()) },
        )
        return
    }
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.menu_plan_repeat_title, name, MenuFormat.weekdayInText(date)), closeLabel = stringResource(R.string.common_close)) {
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Note(stringResource(R.string.menu_plan_repeat_body, titleOf(res, s, choice)))
            s.days.filter { it != date }.forEach { d -> MfpCheckbox(MenuFormat.dayLong(res, d), d in marked, { on -> marked = if (on) (marked + d).sorted() else marked - d }) }
            MfpButton(
                stringResource(if (marked.size <= 1) R.string.menu_repeat_in_days else R.string.menu_repeat_in_days_plural, maxOf(1, marked.size).toString()),
                { if (conflicts.isEmpty()) onRepeat(marked) else asking = true },
                Modifier.fillMaxWidth(),
                enabled = marked.isNotEmpty(),
            )
        }
    }
}

/** A card for each day: its dishes and how much of each target it covers; two side by side from 600 dp. */
@Composable
internal fun WeekCards(s: MenuPlanViewModel.State, plan: MenuPlan, onDay: (Int) -> Unit) {
    val columns = if (LocalConfiguration.current.screenWidthDp >= 600) 2 else 1
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        s.days.indices.chunked(columns).forEach { row ->
            Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { i -> DayCard(s, plan, s.days[i], Modifier.weight(1f).fillMaxHeight()) { onDay(i) } }
                repeat(columns - row.size) { Box(Modifier.weight(1f)) }
            }
        }
    }
    if (s.previews.values.any { it.day.coverage.isNotEmpty() }) Note(stringResource(R.string.menu_plan_legend))
}

@Composable
private fun DayCard(s: MenuPlanViewModel.State, plan: MenuPlan, date: LocalDate, modifier: Modifier, onClick: () -> Unit) {
    val c = MfpTheme.colors
    val res = LocalContext.current.resources
    val shape = RoundedCornerShape(16.dp)
    val change = stringResource(R.string.menu_plan_change_day, dayInText(date))
    Column(
        modifier.clip(shape).background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape)
            .clickable(role = Role.Button, onClickLabel = change, onClick = onClick)
            .padding(horizontal = 17.dp, vertical = 13.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(MenuFormat.dayLong(res, date), color = c.textPrimary, fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Bold)
        plan.meals.forEach { meal ->
            val choice = plan.choiceOf(date, meal)
            val text = when {
                choice == null -> stringResource(R.string.menu_plan_no_choice)
                !choice.isPlanned -> stringResource(R.string.menu_plan_skipped)
                else -> titleOf(res, s, choice)
            }
            Text(text, color = c.textSecondary, fontSize = 13.sp, lineHeight = 18.2.sp)
        }
        Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            s.context.members.forEach { m ->
                val covered = s.previews[date]?.day?.coverage?.firstOrNull { it.memberId == m.memberId } ?: return@forEach
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    MfpMiniAvatar(m.displayName, toneOf(s.context, m.memberId))
                    val percent = "${MenuFormat.pct(covered.kcal)}%"
                    if (MenuRules.isTargetMet(covered)) MacroCoverage(listOf(percent to true)) else Text(percent, color = c.textPrimary, fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Medium)
                }
            }
        }
    }
}
