package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selectableGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpBannerStack
import com.myfamilypal.core.designsystem.components.MfpBannerStackItem
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpSetupGuide
import com.myfamilypal.core.designsystem.components.MfpSetupGuideStep
import com.myfamilypal.core.designsystem.components.MfpRereadOnReconnect
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpSwipePeriod
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.DayTurnEffect
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel.Removal
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGuide
import com.myfamilypal.feature.menu.domain.MenuGuideStep
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.WeekPosition
import com.myfamilypal.feature.menu.domain.WeeklyMenu
import java.time.LocalDate

// The family's weekly menu (prototype Cardapio, states semana, vazio, gerar, gerando, rascunho, avisos, aprovar,
// aprovado, duplicarSemana, semanaPassada, maisAcoes, limparDia, diaLimpo, descartar and descartado) and today's menu (state hoje), as the web's WeekPage and TodayPage.

private enum class WeekSheet { Generate, Repeat, More }

@Composable
fun MenuRoute(viewModel: MenuWeekViewModel = hiltViewModel(), week: String? = null) {
    LaunchedEffect(viewModel, week) { week?.let { viewModel.openOn(LocalDate.parse(it)) } }
    LaunchedEffect(viewModel) { viewModel.shown() }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    when (val s = state) {
        is Load.Failed -> MenuFrame(stringResource(R.string.nav_menu_section), snackbar, back = false, actions = { ShoppingListButton() }) { MenuLoadError(viewModel::retry) }
        // The first load draws in the page itself, so the skeleton goes on, without restarting, when the week is asked.
        else -> WeekScreen((s as? Load.Ready)?.value, viewModel, snackbar)
    }
}

/** The shopping list opens from the menu for every member, whatever the week shows (RF-ALI-COMPRAS-001 C01, C04). */
@Composable
private fun ShoppingListButton() {
    val navigator = LocalMfpNavigator.current
    MfpIconButton(MenuIcons.Cart, stringResource(R.string.shopping_title), { navigator.navigate(MfpRoute.ShoppingList) })
}

@Composable
private fun WeekScreen(s: MenuWeekViewModel.State?, vm: MenuWeekViewModel, snackbar: SnackbarHostState) {
    val res = LocalContext.current.resources
    val busy by vm.busy.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    val replace by vm.replace.collectAsStateWithLifecycle()
    var sheet by rememberSaveable { mutableStateOf<WeekSheet?>(null) }
    var approveOpen by rememberSaveable { mutableStateOf(false) }
    val removing by vm.removing.collectAsStateWithLifecycle()
    DayTurnEffect(held = busy || sheet != null || approveOpen || removing != null || replace != null || s?.generating == true, vm::checkToday)
    // While the scene of the wait is on, the week shows neither the menu before nor the one that arrived.
    val menu = (s?.menu as? Load.Ready)?.value?.takeIf { !s.generating }
    val actions = @Composable {
        ShoppingListButton()
        if (s != null && s.context.canEdit && menu != null && !s.past) MfpIconButton(MenuIcons.More, stringResource(R.string.nutrition_more_actions), { sheet = WeekSheet.More })
    }

    val swipe = if (s == null) Modifier else Modifier.mfpSwipePeriod({ vm.goWeek(s.weekStart.minusWeeks(1)) }, { vm.goWeek(s.weekStart.plusWeeks(1)) })
    MenuFrame(stringResource(R.string.nav_menu_section), snackbar, swipe, back = false, actions = actions) {
        SectionNav()
        if (s != null) {
            val ctx = s.context
            val title = remember { FocusRequester() }
            WeekHeader(s, menu, vm, title)
            val generating = s.generating
            when {
                error == "no-recipes" && !generating -> MfpBanner(
                    // RF-ALI-CARDAPIO-002 C03: without recipes the menu cannot be generated; the banner leads to "Nova receita".
                    stringResource(R.string.menu_no_recipes_body),
                    tone = MfpTone.Warning,
                    title = stringResource(R.string.menu_no_recipes_title),
                    actions = { MfpButton(stringResource(R.string.menu_new_recipe), { vm.navigate(MfpRoute.RecipeCreate) }, style = MfpButtonStyle.Text) },
                )
                error != null && !generating -> MfpBanner(
                    commandErrorText(error!!),
                    tone = MfpTone.Danger,
                    actions = if (s.failedGeneration?.weekStart == s.weekStart) ({ MfpButton(stringResource(R.string.common_retry), vm::retryGeneration, style = MfpButtonStyle.Text) }) else null,
                )
            }
            s.plan?.takeIf { s.canEdit && !generating && it.choices.isNotEmpty() }?.let { plan ->
                val days = MenuPlan.days(s.weekStart, s.today)
                MfpBanner(
                    stringResource(R.string.menu_plan_stopped, days.count(plan::isDayReady).toString(), days.size.toString()),
                    tone = MfpTone.Info,
                    actions = {
                        MfpButton(stringResource(R.string.menu_plan_continue), { vm.planWeek(resume = true) }, style = MfpButtonStyle.Secondary)
                        MfpButton(stringResource(R.string.menu_discard), vm::discardPlan, style = MfpButtonStyle.Text)
                    },
                )
            }
            if (s.past && menu != null) {
                MfpBanner(
                    stringResource(R.string.menu_past_week_banner),
                    tone = MfpTone.Info,
                    icon = MenuIcons.Clock,
                    actions = if (ctx.canEdit) ({ MfpButton(stringResource(R.string.menu_repeat_this_week), { vm.repeatWeek(s.weekStart, s.repeatTarget, false) }, style = MfpButtonStyle.Text, busy = busy) }) else null,
                )
            }
            if (menu?.status == MenuStatus.Draft && !generating) {
                MfpBanner(
                    stringResource(R.string.menu_draft_banner),
                    tone = MfpTone.Info,
                    actions = if (s.canEdit) ({ MfpButton(stringResource(R.string.menu_approve), { approveOpen = true }, style = MfpButtonStyle.Secondary) }) else null,
                )
            }
            if (s.dismissError != null && !generating) MfpBanner(commandErrorText(s.dismissError), tone = MfpTone.Danger)
            if (!generating && menu != null && !s.past) {
                // RN-ALI-CARDAPIO-015: two or more warnings stack, collapsed when the screen opens (BannerStack).
                // A dependent with an account sees only that their own target changed (RN-ALI-MACRO-009); planning is up to the adults.
                val views = MenuFormat.warningViews(res, menu.warnings - s.closing, ctx.members, ctx.memberId).filter { ctx.canEdit || it.generate }
                key(menu.menuId) {
                    MfpBannerStack(
                        items = views.map { v -> MfpBannerStackItem(v.key, v.title, v.body, MenuIcons.Warning) { WarningActions(v, ctx, vm::navigate, onGenerate = if (s.canEdit) ({ sheet = WeekSheet.Generate }) else null) } },
                        closeLabel = stringResource(R.string.menu_close_warning),
                        moreText = { n -> if (n == 1) res.getString(R.string.menu_one_more_warning) else res.getString(R.string.menu_more_warnings, n.toString()) },
                        lessText = stringResource(R.string.menu_fewer_warnings),
                        onClose = { closed -> views.firstOrNull { it.key == closed }?.let { vm.dismissWarnings(it.codes) } },
                        onEmptied = { title.requestFocus() },
                    )
                }
            }
            when {
                generating -> GeneratingPanel(ready = s.generated != null, onDone = vm::showGenerated)
                s.menu is Load.Loading -> Unit
                s.menu is Load.Failed -> MenuLoadError(vm::retryWeek)
                menu == null && s.canEdit && s.guide?.visible == true -> MenuSetupGuide(s, s.guide, busy, vm::dismissGuide, vm::navigate, onPlan = { vm.planWeek() }) { sheet = WeekSheet.Generate }
                menu == null -> MfpEmptyState(
                    title = stringResource(if (s.past) R.string.menu_empty else R.string.menu_empty_title),
                    body = if (s.canEdit) stringResource(R.string.menu_plan_empty_body) else null,
                    icon = MenuIcons.Calendar,
                    module = MfpModule.Alimentacao,
                    actions = if (s.canEdit) ({
                        MfpButton(stringResource(R.string.menu_plan_start), { vm.planWeek() }, Modifier.fillMaxWidth())
                        MfpButton(stringResource(R.string.menu_generate), { sheet = WeekSheet.Generate }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
                        MfpButton(stringResource(R.string.menu_repeat_week), { vm.loadPastWeeks(); sheet = WeekSheet.Repeat }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
                    }) else null,
                )
                else -> WeekBody(s, menu, vm)
            }
        }
        if (s == null || (s.menu is Load.Loading && !s.generating)) MenuLoading(MenuShape.Week)
    }
    if (s == null) return
    val mealsToday = MenuRules.mealsOf(menu, s.day).size

    when (sheet) {
        WeekSheet.Generate -> GenerateSheet(s, menu, vm, onClose = { sheet = null }, onPlan = { sheet = null; vm.planWeek() }) { replaceIt, lateSnack ->
            sheet = null
            vm.generate(replaceIt, lateSnack)
        }
        WeekSheet.Repeat -> RepeatWeekSheet(vm, onClose = { sheet = null }) { source ->
            sheet = null
            vm.repeatWeek(source, s.weekStart, false)
        }
        WeekSheet.More -> MfpSheet(onDismiss = { sheet = null }, title = stringResource(R.string.nutrition_more_actions), closeLabel = stringResource(R.string.common_close)) {
            MfpList {
                SheetAction(null, stringResource(R.string.menu_generate)) { sheet = WeekSheet.Generate }
                SheetAction(null, stringResource(R.string.menu_repeat_week)) { vm.loadPastWeeks(); sheet = WeekSheet.Repeat }
                if (mealsToday > 0) {
                    SheetAction(
                        null,
                        stringResource(R.string.menu_clear_named_day, MenuFormat.dayInText(res, s.day)),
                        meta = if (mealsToday == 1) stringResource(R.string.menu_clear_day_hint_one) else stringResource(R.string.menu_clear_day_hint, mealsToday.toString()),
                    ) { sheet = null; vm.askRemoval(Removal.Day) }
                }
                SheetAction(null, stringResource(R.string.menu_discard_menu), meta = stringResource(R.string.menu_discard_menu_hint, MenuFormat.weekRangeShort(res, s.weekStart)), danger = true) { sheet = null; vm.askRemoval(Removal.Week) }
            }
        }
        null -> Unit
    }
    // The menu, or the meals of the day, left while the question was open: there is nothing to take out.
    val gone = menu == null || (removing == Removal.Day && mealsToday == 0)
    LaunchedEffect(gone, removing) { if (gone) vm.cancelRemoval() }
    removing?.takeIf { !gone }?.let { what ->
        val day = what == Removal.Day
        MfpDialog(
            title = if (day) stringResource(R.string.menu_clear_day_title, MenuFormat.dayInText(res, s.day)) else stringResource(R.string.menu_discard_title, MenuFormat.weekRangeShort(res, s.weekStart)),
            body = when {
                !day -> stringResource(R.string.menu_discard_body)
                mealsToday == 1 -> stringResource(R.string.menu_clear_day_body_one)
                else -> stringResource(R.string.menu_clear_day_body, mealsToday.toString())
            },
            confirm = stringResource(if (day) R.string.menu_clear_day else R.string.menu_discard),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            busy = busy,
            onConfirm = { if (day) vm.clearDay() else vm.discardMenu() },
            onDismiss = vm::cancelRemoval,
        )
    }
    if (approveOpen) {
        MfpDialog(
            title = stringResource(R.string.menu_approve_title, MenuFormat.weekRangeShort(res, s.weekStart)),
            body = stringResource(R.string.menu_approve_body),
            confirm = stringResource(R.string.menu_approve),
            dismiss = stringResource(R.string.common_cancel),
            busy = busy,
            onConfirm = { vm.approve { approveOpen = false } },
            onDismiss = { approveOpen = false },
        )
    }
    replace?.let { source ->
        val target = s.repeatTarget
        MfpDialog(
            title = stringResource(R.string.menu_replace_week_title, MenuFormat.weekRangeShort(res, target)),
            body = stringResource(R.string.menu_replace_week_body),
            confirm = stringResource(R.string.menu_replace),
            dismiss = stringResource(R.string.common_cancel),
            busy = busy,
            onConfirm = { vm.repeatWeek(source, target, true) },
            onDismiss = vm::cancelReplace,
        )
    }
}

/** What a warning leads to: the recipes, the member's target or the member's own. The actions wrap, 8 apart (prototype
 * Cardapio, `avisos`): side by side from medium, one under the other when they do not fit. */
@Composable
private fun WarningActions(v: MenuFormat.WarningView, ctx: MenuContext, onNavigate: (MfpRoute) -> Unit, onGenerate: (() -> Unit)?) {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (v.generate && onGenerate != null) MfpButton(stringResource(R.string.menu_generate), onGenerate, style = MfpButtonStyle.Text)
        if (v.recipes) MfpButton(stringResource(R.string.menu_view_recipes), { onNavigate(MfpRoute.Recipes()) }, style = MfpButtonStyle.Text)
        v.targetOf?.let { id ->
            val name = ctx.members.firstOrNull { it.memberId == id }?.displayName.orEmpty()
            MfpButton(stringResource(R.string.menu_view_target_of, name), { onNavigate(MfpRoute.MacroTargets(id)) }, style = MfpButtonStyle.Text)
        }
        if (v.setTargets) MfpButton(stringResource(R.string.menu_set_targets), { onNavigate(MfpRoute.MacroTargets(ctx.memberId)) }, style = MfpButtonStyle.Text)
    }
}

internal fun weekTitle(res: android.content.res.Resources, weekStart: LocalDate, today: LocalDate) = when (MenuRules.weekPosition(weekStart, today)) {
    WeekPosition.Current -> res.getString(R.string.menu_this_week)
    WeekPosition.Next -> res.getString(R.string.menu_next_week)
    WeekPosition.Past -> res.getString(R.string.menu_past_week)
    else -> res.getString(R.string.menu_week_of, MenuFormat.weekRangeShort(res, weekStart))
}

@Composable
private fun WeekHeader(s: MenuWeekViewModel.State, menu: WeeklyMenu?, vm: MenuWeekViewModel, focus: FocusRequester) {
    val res = LocalContext.current.resources
    val title = weekTitle(res, s.weekStart, s.today)
    val range = MenuFormat.weekRange(res, s.weekStart)
    val line = if (menu != null) {
        stringResource(R.string.menu_week_line, range, res.getString(if (menu.status == MenuStatus.Approved) R.string.menu_status_approved else R.string.menu_status_draft).lowercase())
    } else {
        range
    }
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.menu_previous_week), { vm.goWeek(s.weekStart.minusWeeks(1)) })
        Column(Modifier.weight(1f).focusRequester(focus).focusable(), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(title, color = MfpTheme.colors.textPrimary, fontSize = 16.sp, lineHeight = 20.8.sp, fontWeight = FontWeight.Bold)
            Text(line, color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 16.9.sp)
        }
        MfpIconButton(MfpIcons.ChevronRight, stringResource(R.string.menu_next_week), { vm.goWeek(s.weekStart.plusWeeks(1)) })
    }
}

@Composable
private fun WeekBody(s: MenuWeekViewModel.State, menu: WeeklyMenu, vm: MenuWeekViewModel) {
    val res = LocalContext.current.resources
    val dayLabel = if (s.day == s.today) stringResource(R.string.menu_day_is_today, MenuFormat.dayLong(res, s.day)) else MenuFormat.dayLong(res, s.day)
    val meals = MenuRules.mealsOf(menu, s.day)
    val day = stringResource(R.string.menu_day)
    // The chip keeps a 48 dp touch target around its 40 dp pill, so the rows need no extra gap (8 dp between pills).
    FlowRow(Modifier.fillMaxWidth().trimVertical(4.dp).semantics { contentDescription = day; selectableGroup() }, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        MenuRules.weekDays(s.weekStart).forEach { d -> MfpFilterChip(MenuFormat.dayChip(d), selected = d == s.day, onClick = { vm.selectDay(d) }, radio = true, check = false) }
    }
    if (s.past) {
        // A past week is for consulting what was served: the day chips and the meals, without the coverage or adjusting
        // (prototype Cardapio, `semanaPassada`, r11 / DEC-337), as the web.
        Column(Modifier.fillMaxWidth().semantics { contentDescription = MenuFormat.dayLong(res, s.day) }, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (meals.isEmpty()) Note(stringResource(R.string.menu_no_meals_day))
            meals.forEach { m -> FamilyMealCard(m, s.context) }
        }
        return
    }
    val relative = MenuFormat.relativeDay(res, s.day, s.today)
    val coverage: @Composable () -> Unit = { CoveragePanel(s.context, menu.coverage, s.day, if (s.day == s.today) stringResource(R.string.menu_coverage_today) else dayLabel) }
    val dayMeals: @Composable () -> Unit = {
        Column(Modifier.fillMaxWidth().semantics { contentDescription = MenuFormat.dayLong(res, s.day) }, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            GroupHeading(if (relative != null && s.day != s.today) stringResource(R.string.menu_day_group, relative, MenuFormat.dayLong(res, s.day)) else dayLabel)
            if (meals.isEmpty() && !s.canEdit) Note(stringResource(R.string.menu_no_meals_day))
            meals.forEach { m -> FamilyMealCard(m, s.context, onAdjust = if (s.canEdit) ({ vm.adjust(m) }) else null) }
            // RN-ALI-CARDAPIO-024: a meal without a dish can be chosen again, whatever emptied it.
            val empty = if (s.canEdit) MenuRules.plannedMeals(menu) - meals.map { it.meal }.toSet() else emptyList()
            if (empty.isNotEmpty()) {
                MfpList {
                    empty.forEach { m ->
                        val choose = stringResource(R.string.menu_choose_meal_named, MenuFormat.mealInText(res, m))
                        MfpListItem(
                            title = MenuFormat.mealName(res, m),
                            meta = stringResource(R.string.menu_no_meal),
                            trailing = { MfpButton(stringResource(R.string.menu_choose_meal), { vm.choose(m) }, Modifier.semantics { contentDescription = choose }, style = MfpButtonStyle.Text) },
                        )
                    }
                }
            }
        }
    }
    if (LocalConfiguration.current.screenWidthDp >= 840) {
        // mfp-nutri-split: from 840 dp the coverage sits on the left (minmax(300px, 2fr)) of the meals (3fr), 16 apart.
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            val left = maxOf(300.dp, (maxWidth - 16.dp) * 2 / 5)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.Top) {
                Column(Modifier.width(left)) { coverage() }
                Column(Modifier.weight(1f)) { dayMeals() }
            }
        }
    } else {
        coverage()
        dayMeals()
    }
}

@Composable
private fun GenerateSheet(s: MenuWeekViewModel.State, menu: WeeklyMenu?, vm: MenuWeekViewModel, onClose: () -> Unit, onPlan: () -> Unit, onGenerate: (Boolean, Boolean) -> Unit) {
    val res = LocalContext.current.resources
    val restrictions by vm.tableRestrictions.collectAsStateWithLifecycle()
    // Another week is still being generated: one command at a time.
    val busy by vm.busy.collectAsStateWithLifecycle()
    var lateSnack by rememberSaveable { mutableStateOf(menu?.includeLateSnack ?: false) }
    // Approved prototype r11 (DEC-337): "Substituir" starts checked; the warning plus Gerar is the simple confirmation.
    var replaceIt by rememberSaveable { mutableStateOf(true) }
    androidx.compose.runtime.LaunchedEffect(Unit) { vm.loadTableRestrictions() }
    val exists = menu != null
    MfpSheet(onDismiss = onClose, title = "${stringResource(R.string.menu_generate)} · ${MenuFormat.weekRangeShort(res, s.weekStart)}", closeLabel = stringResource(R.string.common_close)) {
        // RN-ALI-RESTRICAO-004: the note names the restrictions the generator respects, per member, once everyone's were read (DIV-2581).
        restrictions?.let { Note(stringResource(R.string.menu_generate_body, MenuFormat.tableRestrictionsText(res, s.context.members, it))) }
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            MfpCheckbox(stringResource(R.string.menu_include_late_snack), lateSnack, { lateSnack = it })
            if (menu != null) {
                val draft = menu.status == MenuStatus.Draft
                MfpCheckbox(
                    stringResource(if (draft) R.string.menu_replace_draft else R.string.menu_replace_approved),
                    replaceIt,
                    { replaceIt = it },
                    description = stringResource(if (draft) R.string.menu_replace_draft_hint else R.string.menu_replace_approved_hint),
                )
            }
            MfpButton(stringResource(R.string.menu_generate_action), { onGenerate(exists && replaceIt, lateSnack) }, Modifier.fillMaxWidth(), enabled = !exists || replaceIt, busy = busy)
            MfpButton(stringResource(R.string.menu_plan_start), onPlan, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
        }
    }
}

@Composable
private fun RepeatWeekSheet(vm: MenuWeekViewModel, onClose: () -> Unit, onPick: (LocalDate) -> Unit) {
    val res = LocalContext.current.resources
    val weeks by vm.pastWeeks.collectAsStateWithLifecycle()
    val busy by vm.busy.collectAsStateWithLifecycle()
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.menu_repeat_which_week), closeLabel = stringResource(R.string.common_close)) {
        when (val w = weeks) {
            Load.Loading -> MenuLoading(MenuShape.List, modifier = Modifier.padding(horizontal = 16.dp))
            is Load.Failed -> MenuLoadError(vm::loadPastWeeks)
            is Load.Ready -> {
                // The weeks before the one on screen, the current week included: next week repeats this one (DIV-206).
                val past = w.value
                if (past.isEmpty()) Note(stringResource(R.string.menu_no_past_weeks), Modifier.padding(horizontal = 16.dp))
                // mfp-list: the weeks 8 apart.
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    past.forEach { m ->
                        val status = res.getString(if (m.status == MenuStatus.Approved) R.string.menu_status_approved else R.string.menu_status_draft).lowercase()
                        MfpListItem(
                            title = MenuFormat.weekRangeShort(res, m.weekStart),
                            meta = "$status · ${stringResource(R.string.menu_meals_count, m.meals.size.toString())}",
                            enabled = !busy,
                            onClick = { onPick(m.weekStart) },
                        )
                    }
                }
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------------- today

@Composable
fun MenuTodayRoute(viewModel: MenuTodayViewModel = hiltViewModel()) {
    LaunchedEffect(viewModel) { viewModel.shown() }
    DayTurnEffect { viewModel.checkToday() }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    MenuFrame(stringResource(R.string.nutrition_today), snackbar) {
        when (val s = state) {
            Load.Loading -> MenuLoading(MenuShape.Day)
            is Load.Failed -> MenuLoadError(viewModel::retry)
            is Load.Ready -> {
                val t = s.value
                val days = listOf(t.today to stringResource(R.string.nutrition_today), t.tomorrow to stringResource(R.string.nutrition_tomorrow))
                if (!t.tomorrowUnread && days.all { it.first.meals.isEmpty() }) {
                    MfpEmptyState(
                        title = stringResource(R.string.menu_no_menu_today),
                        icon = MenuIcons.Calendar,
                        module = MfpModule.Alimentacao,
                        actions = { MfpButton(stringResource(R.string.menu_open_week), viewModel::openWeek) },
                    )
                } else {
                    // RF-ALI-CARDAPIO-011 C02: a draft menu shows with its seal.
                    if (t.draft) MfpBadge(stringResource(R.string.menu_status_draft), tone = MfpTone.Warning)
                    // The group label and the cards are items of the page (prototype Cardapio, `hoje`); an adult adjusts a meal.
                    days.forEach { (day, whenText) ->
                        GroupHeading("$whenText, ${MenuFormat.weekdayInText(day.date)} ${day.date.dayOfMonth}")
                        if (t.tomorrowUnread && day === t.tomorrow) {
                            MfpRereadOnReconnect(viewModel::retryTomorrow)
                            MfpBanner(loadErrorText(), tone = MfpTone.Danger, actions = {
                                MfpButton(stringResource(R.string.common_retry), viewModel::retryTomorrow, style = MfpButtonStyle.Text, busy = t.retrying)
                            })
                        } else if (day.meals.isEmpty()) Note(stringResource(R.string.menu_no_meals_day))
                        else day.meals.forEach { m -> FamilyMealCard(m, t.context, onAdjust = if (t.context.canEdit) ({ viewModel.adjust(m) }) else null) }
                    }
                }
            }
        }
    }
}

/**
 * The menu's first-use guide (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014; prototype Cardapio, `guia`): the steps that
 * make the first menu consistent, each with its count; "Gerar cardápio" stays available with steps to do (C04).
 */
@Composable
private fun MenuSetupGuide(
    s: MenuWeekViewModel.State,
    guide: MenuGuide,
    busy: Boolean,
    onDismiss: () -> Unit,
    onNavigate: (MfpRoute) -> Unit,
    onPlan: () -> Unit,
    onGenerate: () -> Unit,
) {
    val res = LocalContext.current.resources
    val nameOf = { id: String? -> s.context.members.firstOrNull { it.memberId == id }?.displayName.orEmpty() }
    MfpSetupGuide(
        // sx-stack: 12 below the week header, 4 less than the gap of the screen.
        modifier = Modifier.trimVertical(4.dp),
        overline = stringResource(R.string.menu_guide_overline),
        title = stringResource(R.string.menu_guide_title),
        body = stringResource(R.string.menu_guide_body),
        steps = guide.steps.map { step ->
            val meta = if (step.step == MenuGuideStep.Kind.Targets) {
                res.getString(R.string.menu_guide_adults, step.count.toString(), step.required.toString())
            } else {
                res.getString(R.string.menu_guide_recipes, step.count.toString(), step.required.toString())
            }
            when (step.step) {
                MenuGuideStep.Kind.Targets -> MfpSetupGuideStep(
                    step.step.wire, res.getString(R.string.menu_guide_step_targets), meta, step.done,
                    actionText = res.getString(R.string.menu_guide_calculate),
                    onAction = { onNavigate(MfpRoute.MacroTargets(step.memberId ?: s.context.memberId)) },
                    actionLabel = res.getString(R.string.menu_guide_calculate_for, nameOf(step.memberId ?: s.context.memberId)),
                )
                else -> {
                    val (title, label, group) = when (step.step) {
                        MenuGuideStep.Kind.Breakfast -> Triple(R.string.menu_guide_step_breakfast, R.string.menu_guide_add_breakfast, "breakfast")
                        MenuGuideStep.Kind.LunchDinner -> Triple(R.string.menu_guide_step_lunch_dinner, R.string.menu_guide_add_lunch_dinner, "lunchAndDinner")
                        else -> Triple(R.string.menu_guide_step_snack, R.string.menu_guide_add_snack, "snacks")
                    }
                    MfpSetupGuideStep(
                        step.step.wire, res.getString(title), meta, step.done,
                        actionText = res.getString(R.string.menu_guide_add),
                        onAction = { onNavigate(MfpRoute.Recipes(group)) },
                        actionLabel = res.getString(label),
                    )
                }
            }
        },
        progressText = { done, total -> res.getString(R.string.menu_guide_progress, done.toString(), total.toString()) },
        doneText = stringResource(R.string.menu_guide_done_step),
        dismissText = stringResource(R.string.menu_guide_dismiss),
        onDismiss = { if (!busy) onDismiss() },
        footer = {
            MfpButton(stringResource(R.string.menu_plan_start), onPlan, Modifier.fillMaxWidth())
            MfpButton(stringResource(R.string.menu_generate), { onGenerate() }, Modifier.fillMaxWidth(), enabled = !busy, style = MfpButtonStyle.Outline)
        },
    )
}
