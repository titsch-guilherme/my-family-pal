package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.runtime.key
import androidx.compose.ui.draw.shadow
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.height
import androidx.compose.ui.platform.LocalDensity
import com.myfamilypal.core.designsystem.components.mfpKeepInView
import com.myfamilypal.core.designsystem.components.MfpTrackTyped
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpDateField
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpHealthGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpSectionNav
import com.myfamilypal.core.designsystem.components.MfpSegmented
import com.myfamilypal.core.designsystem.components.MfpSetTableAdd
import com.myfamilypal.core.designsystem.components.MfpSetTableHead
import com.myfamilypal.core.designsystem.components.MfpSetTableRow
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.avatarInitial
import com.myfamilypal.core.designsystem.components.mfpOneColumn
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.application.PlanDay
import com.myfamilypal.feature.workouts.application.WorkoutsOverview
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.QuickLogs
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.Workouts

/** TreinosPlano: the member's plan, its days and the day detail (RF-SAU-TREINO-001/-002/-004 to -016). */
@Composable
fun WorkoutsRoute(viewModel: WorkoutsPlanViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectHealthEffects(viewModel.effect)
    LaunchedEffect(Unit) { viewModel.load() }
    val res = LocalContext.current.resources
    LaunchedEffect(viewModel) {
        viewModel.notice.collect { n ->
            when (n) {
                is PlanNotice.Removed -> {
                    val where = n.dayNumber?.let { res.getString(R.string.workouts_day_n, it.toString()) } ?: n.workoutName
                    val r = snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.workouts_removed, n.name, where), actionLabel = res.getString(R.string.common_undo)))
                    if (r == SnackbarResult.ActionPerformed) viewModel.undoRemove()
                }
                PlanNotice.NotSaved -> snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.common_network)))
                PlanNotice.NeedsExercise -> snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.workouts_need_one_exercise)))
                is PlanNotice.Copied -> snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.workouts_workout_plan_copied, n.targetName)))
                is PlanNotice.RemovedFromPlan -> snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.workouts_removed_from_plan, n.name)))
                is PlanNotice.Archived -> snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.workouts_archived, n.planName)))
                is PlanNotice.Logged -> {
                    val days = java.time.temporal.ChronoUnit.DAYS.between(n.date, n.today).toInt()
                    val at = when {
                        days <= 0 -> res.getString(R.string.workouts_last_done_today)
                        days == 1 -> res.getString(R.string.workouts_last_done_yesterday)
                        else -> res.getString(R.string.workouts_last_done_days_ago, days.toString())
                    }
                    val text = if (n.nextDay != null) res.getString(R.string.workouts_logged_next, n.name, at, res.getString(R.string.workouts_day_n, n.nextDay.toString())) else res.getString(R.string.workouts_logged, n.name, at)
                    snackbar.showSnackbar(MfpSnackbarVisuals(text))
                }
            }
        }
    }
    val ui = (state as? Load.Ready)?.value
    val o = ui?.overview
    val wide = LocalConfiguration.current.screenWidthDp >= 840 && !mfpOneColumn()
    // Another member's workouts (a dependent or another adult): "Saúde · Theo".
    val other = o?.member?.takeIf { it.id != o.viewer.memberId }
    val weekly = o?.plan?.model == PlanModel.Weekly
    // On a phone the day covers the overview, so back returns to it before leaving Treinos (RF-APP-NAV-009 C04, DIV-2177).
    BackHandler(enabled = ui?.dayTab == true && !wide) { viewModel.showDay(false) }
    // The workout on screen. Back in the overview the last one opened is still kept, but the button is not its own (DIV-2294).
    val shown = ui?.day?.takeIf { if (ui.workoutId != null) ui.dayTab || wide && o?.plan != null else ui.dayTab && !wide }
    HealthFrame(
        title = stringResource(R.string.nav_workouts_section),
        overline = if (other != null) stringResource(R.string.health_overline_member, other.name) else stringResource(R.string.workouts_title),
        back = false,
        snackbar = snackbar,
        snackbarAboveDock = true,
        scrim = ui?.overlay.let { it is PlanOverlay.Actions || it is PlanOverlay.Sets || it is PlanOverlay.Swap || it is PlanOverlay.PlanMenu || it is PlanOverlay.Weekly || it is PlanOverlay.WorkoutActions || it is PlanOverlay.CopyFrom || it is PlanOverlay.NewWorkout || it is PlanOverlay.AddToPlan || it is PlanOverlay.LogDone },
        actions = { MfpIconButton(MfpHealthGlyphs.Search, stringResource(R.string.workouts_library_label), viewModel::library) },
        dock = if (ui != null && o != null && !o.empty && o.activeSession == null && ui.overlay == null && (o.nextDay?.workout != null || shown != null)) ({
            val text = when {
                shown != null -> stringResource(R.string.workouts_start_this)
                weekly -> stringResource(R.string.workouts_start)
                else -> stringResource(R.string.workouts_start_day, stringResource(R.string.workouts_day_n, (o.nextPosition ?: 0) + 1))
            }
            MfpActionDock(withTabBar = true) {
                MfpButton(text, { if (shown != null) viewModel.start(shown.id) else viewModel.start(o.nextDay?.workout?.id) }, large = true)
            }
        }) else if (ui != null && ui.ongoingHere && ui.dayTab && ui.overlay == null) ({
            MfpActionDock(withTabBar = true) { MfpButton(stringResource(R.string.workouts_continue_workout), viewModel::continueSession, large = true) }
        }) else null,
    ) {
        SectionNav()
        when (val s = state) {
            Load.Loading -> MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
            is Load.Failed -> LoadFailed(viewModel::retry)
            is Load.Ready -> PlanBody(s.value, viewModel, wide)
        }
    }
    if (ui != null) PlanOverlays(ui, viewModel)
}

/** Seletor de seção do destino (RN-APP-NAV-008), fornecido pelo shell; trocar de seção empilha no destino. */
@Composable
private fun SectionNav() {
    val sections = LocalDestinationSections.current ?: return
    val navigator = LocalMfpNavigator.current
    MfpSectionNav(sections.label, sections.items.map { it.label to it.selected }, { navigator.navigate(sections.items[it].route) })
}

@Composable
private fun ColumnScope.PlanBody(ui: PlanUi, vm: WorkoutsPlanViewModel, wide: Boolean) {
    val o = ui.overview
    // tp-members: the member chips (themself first, as "Você").
    if (o.members.size > 1) {
        Row(
            // A long name scrolls sideways, as the member chips of the diary, instead of squeezing the last chip (feedback
            // of 2026-12-18).
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 2.dp, bottom = 4.dp).semantics { contentDescription = "" },
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            o.members.forEach { m ->
                val self = m.id == o.viewer.memberId
                val label = if (self) stringResource(R.string.health_member_you) else m.name
                MemberChip(label, avatarInitial(m.name), m.tone, selected = m.id == o.member.id, onClick = { vm.selectMember(m.id) })
            }
        }
    }
    // Only to who looks after the dependent, not to the dependent with an account (DIV-2441).
    if (o.member.dependent && o.member.id != o.viewer.memberId) MfpBanner(stringResource(R.string.workouts_guardian_banner, o.member.name), icon = WorkoutGlyphs.Info)
    o.activeSession?.let { a ->
        val time = "%d:%02d".format(a.startedAt.hour, a.startedAt.minute)
        OngoingBanner(
            title = stringResource(R.string.workouts_ongoing_title),
            body = stringResource(R.string.workouts_ongoing_meta, a.workoutName, a.doneExercises, a.totalExercises, time),
            action = stringResource(R.string.common_continue),
            onAction = vm::continueSession,
        )
    }
    val word = stringResource(R.string.workouts_workout_word)
    if (o.empty) {
        MfpEmptyState(
            title = stringResource(R.string.workouts_empty_title),
            body = stringResource(R.string.workouts_empty_body_plan),
            icon = MfpHealthGlyphs.Dumbbell,
            module = MfpModule.Saude,
            actions = {
                MfpButton(stringResource(R.string.workouts_new_workout), { vm.openNewWorkout(word) }, modifier = Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.workouts_create_workout_plan), vm::openCreatePlan, style = MfpButtonStyle.Outline, modifier = Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.workouts_copy_from_family), vm::openCopyFrom, style = MfpButtonStyle.Text, modifier = Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.workouts_free_workout), vm::freeWorkout, style = MfpButtonStyle.Text, modifier = Modifier.fillMaxWidth())
            },
        )
        return
    }
    // Workouts without a plan (RF-SAU-TREINO-018 C02): no plan card; the overview offers a plan and lists the free workouts.
    o.plan?.let {
        PlanCard(it.name, planMeta(o)) {
            Box(Modifier.background(MfpTheme.colors.bgSurface, CircleShape)) {
                MfpIconButton(WorkoutGlyphs.MoreHorizontal, stringResource(R.string.workouts_workout_plan_actions), vm::openPlanMenu, style = MfpIconButtonStyle.Outline)
            }
        }
    }
    if (o.plan == null && !ui.dayTab) {
        // semPlano: nothing to choose between, only the overview.
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) { Overview(o, ui, vm) }
    } else if (wide) {
        Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
            Column(Modifier.width(380.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) { Overview(o, ui, vm) }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) { DayDetail(ui, vm) }
        }
    } else {
        val day = ui.day
        val weekday = o.days.getOrNull(ui.dayPosition ?: -1)?.weekday
        val dayLabel = when {
            day == null -> stringResource(R.string.workouts_day_detail)
            ui.workoutId != null -> day.name
            weekday != null -> stringResource(R.string.health_join_dot, weekdayShort(weekday), day.name)
            else -> stringResource(R.string.workouts_day_tab, ui.dayNumber ?: 0, day.name)
        }
        MfpSegmented(
            listOf(stringResource(R.string.workouts_tab_overview), dayLabel),
            if (ui.dayTab) 1 else 0,
            { vm.showDay(it == 1) },
            label = stringResource(R.string.workouts_workout_plan_view),
        )
        // tp-pane: 12 apart.
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) { if (ui.dayTab) DayDetail(ui, vm) else Overview(o, ui, vm) }
    }
}

@Composable
private fun planMeta(o: WorkoutsOverview): String {
    val plan = o.plan ?: return ""
    val builtBy = plan.builtBy?.takeIf { it != o.member.name }?.let { stringResource(R.string.workouts_built_by, it) }

    val model = stringResource(if (plan.model == PlanModel.Cycle) R.string.workouts_workout_plan_by_structure else R.string.workouts_plan_by_weekday)
    if (plan.model == PlanModel.Weekly) {
        // "Por dia da semana · 3 treinos · próximo: amanhã 18:00" (RF-SAU-TREINO-006).
        val n = plan.weekly.values.count { it != null }
        val wText = if (n == 1) stringResource(R.string.workouts_count_workouts_one, n) else stringResource(R.string.workouts_count_workouts, n)
        return listOfNotNull(model, wText, builtBy, nextWhen(o)?.let { stringResource(R.string.workouts_next_ref, it) }).joinToString(DOT)
    }
    val workouts = plan.cycle.count { it != null }
    val rests = plan.cycle.size - workouts
    val wText = if (workouts == 1) stringResource(R.string.workouts_count_workouts_one, workouts) else stringResource(R.string.workouts_count_workouts, workouts)
    val rText = if (rests == 1) stringResource(R.string.workouts_count_rests_one, rests) else stringResource(R.string.workouts_count_rests, rests)
    val next = o.nextDay?.workout?.let { stringResource(R.string.workouts_next_ref, stringResource(R.string.workouts_day_with_name, (o.nextPosition ?: 0) + 1, it.name)) }
    val parts = if (builtBy != null) {
        listOfNotNull(model, stringResource(R.string.workouts_workouts_and_rests, wText, rText), builtBy, next)
    } else {
        listOfNotNull(model, cycleSummary(plan.cycle.size, wText, rText), next)
    }
    return parts.joinToString(DOT)
}

/** When the next workout of a weekly plan is: "amanhã 18:00", "hoje 18:00" or "Sex 18:00". */
@Composable
private fun nextWhen(o: WorkoutsOverview): String? {
    val date = o.nextDate ?: return null
    val time = o.nextDay?.time?.let { "%d:%02d".format(it.hour, it.minute) }.orEmpty()
    val inDays = java.time.temporal.ChronoUnit.DAYS.between(o.today, date)
    return when (inDays) {
        1L -> stringResource(R.string.workouts_tomorrow_at, time).trim()
        else -> listOf(weekdayShort(date.dayOfWeek), time).filter { it.isNotEmpty() }.joinToString(" ")
    }
}

/** "Seg", "Ter"… in the app language (the locale's short weekday, without the abbreviation dot). */
@Composable
internal fun weekdayShort(d: java.time.DayOfWeek): String {
    val locale = appLocale()
    return d.getDisplayName(java.time.format.TextStyle.SHORT, locale).removeSuffix(".").replaceFirstChar { it.titlecase(locale) }
}

@Composable
internal fun weekdayLong(d: java.time.DayOfWeek): String {
    val locale = appLocale()
    // "Terça", as the prototype writes it (the pt-BR name without "-feira").
    return d.getDisplayName(java.time.format.TextStyle.FULL, locale).substringBefore('-').replaceFirstChar { it.titlecase(locale) }
}

/** tp-plan: the active plan in `module-saude-bg`, glyph tile, Fraunces name, meta and what can be done with it. */
@Composable
internal fun PlanCard(name: String, meta: String, action: @Composable () -> Unit) {
    val c = MfpTheme.colors
    Row(
        Modifier.fillMaxWidth().background(c.moduleSaudeBg, RoundedCornerShape(20.dp)).padding(16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(48.dp).background(c.bgSurface, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
            Icon(MfpHealthGlyphs.Barbell, contentDescription = null, tint = c.moduleSaudeFg, modifier = Modifier.size(26.dp))
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(name, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 20.sp, lineHeight = 24.sp), color = c.textPrimary, modifier = Modifier.semantics { heading() })
            Text(meta, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 17.55.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
        }
        action()
    }
}

/** Ongoing session (TreinosPlano · emAndamento): success banner with the clock and "Continuar" on the side. */
@Composable
private fun OngoingBanner(title: String, body: String, action: String, onAction: () -> Unit) {
    val c = MfpTheme.colors
    Row(
        Modifier.fillMaxWidth().background(c.successBg, RoundedCornerShape(16.dp)).border(1.dp, c.successFg.copy(alpha = .28f), RoundedCornerShape(16.dp)).padding(horizontal = 17.dp, vertical = 15.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(WorkoutGlyphs.Clock, contentDescription = null, tint = c.successFg, modifier = Modifier.size(20.dp))
        // Read as one, before the button (DIV-2634).
        Column(Modifier.weight(1f).semantics(mergeDescendants = true) {}, verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall.copy(fontSize = 15.sp, lineHeight = 21.sp, fontWeight = FontWeight.Bold), color = c.successFg)
            Text(body, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.textPrimary)
        }
        MfpButton(action, onAction, size = MfpButtonSize.Small)
    }
}

// ------------------------------------------------------------------------------------------------ Overview

@Composable
private fun Overview(o: WorkoutsOverview, ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val word = stringResource(R.string.workouts_workout_word)
    if (o.plan == null) {
        // TreinosPlano · semPlano (RF-SAU-TREINO-018 C02).
        MfpEmptyState(
            title = stringResource(R.string.workouts_no_plan_title),
            body = stringResource(R.string.workouts_no_plan_body),
            icon = MfpHealthGlyphs.Barbell,
            module = MfpModule.Saude,
            actions = {
                MfpButton(stringResource(R.string.workouts_create_workout_plan), vm::openCreatePlan, modifier = Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.workouts_choose_plan), vm::openPlans, style = MfpButtonStyle.Outline, modifier = Modifier.fillMaxWidth())
            },
        )
        FreeWorkoutsBlock(o.freeWorkouts, o.today, vm::openWorkout) {
            MfpButton(stringResource(R.string.workouts_new_workout), { vm.openNewWorkout(word) }, style = MfpButtonStyle.Outline, icon = MfpGlyphs.Add)
        }
        return
    }
    if (o.plan.model == PlanModel.Weekly) {
        WeekStrip(o)
        val next = o.nextDay?.workout
        val whenText = nextWhen(o)
        if (next != null && whenText != null) {
            Text(stringResource(R.string.health_join_dot, stringResource(R.string.workouts_next_workout, whenText), next.name), style = body14(), color = MfpTheme.colors.textPrimary)
        }
    } else {
        Text(stringResource(R.string.workouts_plan_hint), style = body14(), color = MfpTheme.colors.textSecondary)
    }
    // "Arraste para mudar a ordem" (RF-SAU-TREINO-010 C07); a weekly plan keeps its weekdays.
    val order = rememberDragOrder()
    val count = o.days.size
    val movable = o.plan.model == PlanModel.Cycle && count > 1
    val up = stringResource(R.string.workouts_move_up)
    val down = stringResource(R.string.workouts_move_down)
    Column(Modifier.semantics { contentDescription = "" }, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        o.days.forEach { d ->
            val i = d.position
            DayRow(
                d, o, ui.vocabulary, onOpen = { vm.openDay(i) },
                modifier = if (!movable) Modifier else Modifier.dragItem(order, i, count, vm::moveDay).semantics {
                    customActions = listOfNotNull(
                        CustomAccessibilityAction(up) { vm.moveDay(i, i - 1); true }.takeIf { i > 0 },
                        CustomAccessibilityAction(down) { vm.moveDay(i, i + 1); true }.takeIf { i < count - 1 },
                    )
                },
                handle = if (!movable) Modifier else Modifier.dragHandle(order, i, count, vm::moveDay),
            )
        }
    }
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        MfpButton(stringResource(R.string.workouts_add_workout), { vm.openNewWorkout(word) }, style = MfpButtonStyle.Outline, icon = MfpGlyphs.Add)
        // In a week, a day without a workout already is the rest; a full cycle takes no more days (DIV-2176).
        if (o.plan.model == PlanModel.Cycle && count < Plans.CYCLE_MAX) MfpButton(stringResource(R.string.workouts_add_rest), vm::addRest, style = MfpButtonStyle.Text)
    }
}

/** tp-week: the seven weekdays, each with the workout's short label (the first letter of its name, as on the web) or "–" for a rest. */
@Composable
private fun WeekStrip(o: WorkoutsOverview) {
    val c = MfpTheme.colors
    val label = stringResource(R.string.workouts_week_label)
    Row(Modifier.fillMaxWidth().semantics { contentDescription = label }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        o.days.forEach { d ->
            val w = d.workout
            val shape = RoundedCornerShape(12.dp)
            Column(
                Modifier.weight(1f).heightIn(min = 56.dp).then(if (w != null) Modifier.background(c.moduleSaudeBg, shape) else Modifier.dashed(c.borderStrong, 12.dp, 1.dp)).padding(vertical = 6.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
            ) {
                val fg = if (w != null) c.moduleSaudeFg else c.textSecondary
                Text(d.weekday?.let { weekdayShort(it) }.orEmpty(), color = fg, style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium))
                Text(w?.name?.take(1) ?: "–", color = fg, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 18.sp, lineHeight = 21.6.sp))
            }
        }
    }
}

/** tp-day: handle, day number, name and meta, and the next badge or when it was last done. */
@Composable
private fun DayRow(d: PlanDay, o: WorkoutsOverview, vocabulary: com.myfamilypal.feature.workouts.domain.ExerciseVocabulary, onOpen: () -> Unit, modifier: Modifier = Modifier, handle: Modifier = Modifier) {
    val c = MfpTheme.colors
    val w = d.workout
    val shape = RoundedCornerShape(16.dp)
    val rest = w == null
    val last = d.position == o.days.lastIndex
    Row(
        modifier
            .fillMaxWidth()
            .then(
                when {
                    rest -> Modifier.dashed(c.borderStrong, 16.dp, 1.5.dp)
                    d.next -> Modifier.background(c.bgSurface, shape).border(2.5.dp, c.actionPrimaryBg, shape)
                    else -> Modifier.background(c.bgSurface, shape).border(1.5.dp, c.borderDefault, shape)
                },
            )
            .then(if (rest) Modifier else Modifier.clickable(role = Role.Button, onClick = onOpen))
            .padding(start = 6.dp, end = 12.dp, top = 12.dp, bottom = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(WorkoutGlyphs.Handle, contentDescription = null, tint = c.textSecondary.copy(alpha = .6f), modifier = handle.size(20.dp))
        val weekday = d.weekday
        if (weekday != null) WeekdayTile(weekday, d.time, rest) else DayNumber(d.position + 1, rest)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(if (w != null) w.name else stringResource(R.string.workouts_rest), style = MaterialTheme.typography.bodyLarge.copy(fontSize = 16.sp, lineHeight = 20.sp, fontWeight = FontWeight.Bold), color = c.textPrimary)
            Text(
                when {
                    w != null -> dayMeta(w, vocabulary)
                    weekday != null -> weekdayLong(weekday)
                    else -> stringResource(if (last) R.string.workouts_rest_suggested_cycle_end else R.string.workouts_rest_suggested_between)
                },
                style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 17.55.sp, fontWeight = FontWeight.Normal),
                color = c.textSecondary,
            )
        }
        if (w != null) {
            Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                if (d.next) MfpBadge(stringResource(R.string.workouts_next), tone = MfpTone.Success)
                w.lastSessionOn?.let { Text(daysAgo(it, o.today), style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Normal), color = c.textSecondary) }
            }
        }
    }
}

@Composable
private fun dayMeta(w: Workout, vocabulary: com.myfamilypal.feature.workouts.domain.ExerciseVocabulary): String {
    val n = w.exercises.size
    val count = if (n == 1) stringResource(R.string.workouts_count_exercises_one, n) else stringResource(R.string.workouts_count_exercises, n)
    return stringResource(R.string.workouts_day_meta, workoutMuscles(w, vocabulary), duration(Workouts.estimatedMinutes(w)), count)
}

/** tp-num: 56 dp tile, "DIA" 10 sp and the number in Fraunces 24. */
@Composable
private fun DayNumber(n: Int, rest: Boolean = false) {
    val c = MfpTheme.colors
    Column(
        Modifier.size(56.dp).background(if (rest) c.bgSubtle else c.moduleSaudeBg, RoundedCornerShape(12.dp)),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        val fg = if (rest) c.textSecondary else c.moduleSaudeFg
        Text(stringResource(R.string.workouts_day_label).uppercase(appLocale()), color = fg, style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp, lineHeight = 12.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.8.sp))
        Text(n.toString(), color = fg, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 24.sp, lineHeight = 26.sp))
    }
}

/** Weekly plan: the weekday ("SEG") over the time ("18:00") in the 56 dp tile; a rest shows the weekday only. */
@Composable
private fun WeekdayTile(d: java.time.DayOfWeek, time: java.time.LocalTime?, rest: Boolean) {
    val c = MfpTheme.colors
    Column(
        Modifier.size(56.dp).background(if (rest) c.bgSubtle else c.moduleSaudeBg, RoundedCornerShape(12.dp)),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        val fg = if (rest) c.textSecondary else c.moduleSaudeFg
        Text(weekdayShort(d).uppercase(appLocale()), color = fg, style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp, lineHeight = 12.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.8.sp))
        if (!rest && time != null) Text("%d:%02d".format(time.hour, time.minute), color = fg, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 16.sp, lineHeight = 20.sp))
    }
}

private fun Modifier.dashed(color: Color, radius: Dp, width: Dp) = drawBehind {
    val s = width.toPx()
    drawRoundRect(color, Offset(s / 2, s / 2), Size(size.width - s, size.height - s), CornerRadius(radius.toPx(), radius.toPx()), style = Stroke(s, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 4.dp.toPx()))))
}

// ------------------------------------------------------------------------------------------------ Day detail

@Composable
private fun DayDetail(ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val c = MfpTheme.colors
    val day = ui.day ?: return
    var muscles by remember { mutableStateOf(false) }
    Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Top) {
        val weekday = ui.overview.days.getOrNull(ui.dayPosition ?: -1)
        // A free workout has no day in the plan, so no tile.
        if (weekday?.weekday != null) WeekdayTile(weekday.weekday, weekday.time, rest = false) else ui.dayNumber?.let { DayNumber(it) }
        Column(Modifier.weight(1f)) {
            Text(day.name, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 22.sp, lineHeight = 26.4.sp), modifier = Modifier.semantics { heading() })
            val n = day.exercises.size
            val count = if (n == 1) stringResource(R.string.workouts_count_exercises_one, n) else stringResource(R.string.workouts_count_exercises, n)
            Text(
                stringResource(R.string.workouts_day_detail_meta, duration(Workouts.estimatedMinutes(day)), count, clock(Workouts.usualRest(day.exercises))),
                style = bodySm(), color = c.textSecondary, modifier = Modifier.padding(top = 2.dp),
            )
        }
        // tp-dayhead: the two buttons are items of the row, 12 apart like the text.
        MfpIconButton(WorkoutGlyphs.Body, stringResource(R.string.workouts_day_muscles), { muscles = true }, style = MfpIconButtonStyle.Outline)
        MfpIconButton(WorkoutGlyphs.MoreHorizontal, stringResource(R.string.workouts_workout_actions), vm::openWorkoutActions, style = MfpIconButtonStyle.Outline)
    }
    val order = rememberDragOrder()
    val blocks = Workouts.blocks(day.exercises)
    Column(Modifier.semantics { contentDescription = "" }) {
        // While dragging, the list already shows the new order (TreinosPlano · arrastar, DEC-642).
        order.preview(blocks.size).forEach { i ->
            val block = blocks[i]
            key(block.first().id) {
                // The whole superset moves with any of its handles (RF-SAU-TREINO-012 C01, C03).
                val item = if (blocks.size > 1) Modifier.dragItem(order, i, blocks.size, vm::moveExerciseTo, follow = false) else Modifier
                val handle = if (blocks.size > 1) Modifier.dragHandle(order, i, blocks.size, vm::moveExerciseTo) else Modifier
                val lifted = order.isDragging(i)
                if (block.size > 1) {
                    Column(item.drawBehind { drawRect(c.moduleSaudeFg, size = Size(3.dp.toPx(), size.height)) }.padding(start = 12.dp)) {
                        Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                            val total = clock(Workouts.supersetRest(block))
                            val parts = block.joinToString(" + ") { clock(it.restSeconds) }
                            Text(
                                stringResource(R.string.workouts_superset_rest, total, parts).uppercase(appLocale()),
                                color = c.moduleSaudeFg, modifier = Modifier.weight(1f),
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.48.sp),
                            )
                            MfpButton(stringResource(R.string.workouts_undo_superset), { vm.undoSuperset(block.first().id) }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                        }
                        block.forEach { ExerciseRow(it, vm, handle = handle) }
                    }
                } else {
                    // tp-drop: the dashed place where it goes, with the lifted row over it (tp-ex__item--lifted).
                    Box(item.then(if (lifted) Modifier.height(73.dp).dropSlot() else Modifier)) {
                        ExerciseRow(block.first(), vm, if (lifted) Modifier.liftedRow() else Modifier, handle, lifted)
                    }
                }
            }
        }
    }
    MfpButton(stringResource(R.string.workouts_add_exercise), vm::addExercise, style = MfpButtonStyle.Outline, icon = MfpGlyphs.Add, modifier = Modifier.fillMaxWidth())
    if (muscles) {
        MfpSheet(onDismiss = { muscles = false }, title = stringResource(R.string.workouts_day_muscles), closeLabel = stringResource(R.string.common_close)) {
            MuscleFigure(day.exercises.flatMap { it.primaryMuscles }.distinct(), day.exercises.flatMap { it.secondaryMuscles }.distinct().filter { m -> day.exercises.none { m in it.primaryMuscles } }, ui.vocabulary)
        }
    }
}

/** Two lines for the name of an exercise; with a larger font as many as it takes (SAU-P-49). */
@Composable
internal fun nameLines(): Int = if (LocalDensity.current.fontScale > 1f) Int.MAX_VALUE else 2

/** tp-ex__item: handle, glyph tile, name and target, and the actions. */
@Composable
private fun ExerciseRow(e: WorkoutExercise, vm: WorkoutsPlanViewModel, modifier: Modifier = Modifier, handle: Modifier = Modifier, lifted: Boolean = false) {
    val c = MfpTheme.colors
    Column(modifier) {
        Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(WorkoutGlyphs.Handle, contentDescription = null, tint = if (lifted) c.actionPrimaryBg else c.textSecondary.copy(alpha = .6f), modifier = handle.size(20.dp))
            Row(Modifier.weight(1f).clickable(role = Role.Button) { vm.openExercise(e.id) }, horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                ExerciseArt(exerciseGlyph(e.equipment), size = 52.dp, glyph = 28.dp)
                Column(Modifier.weight(1f)) {
                    Text(e.name, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Bold), maxLines = nameLines(), overflow = TextOverflow.Ellipsis)
                    Text(targetText(e), style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.9.sp), color = c.textSecondary)
                }
            }
            MfpIconButton(WorkoutGlyphs.MoreHorizontal, stringResource(R.string.workouts_exercise_actions, e.name), { vm.openActions(e.id) })
        }
        if (!lifted) HorizontalDivider(color = c.borderDefault)
    }
}

/** tp-drop: 1.5 dashed in the primary action colour, radius md, on bg-subtle. */
@Composable
private fun Modifier.dropSlot(): Modifier {
    val c = MfpTheme.colors
    return drawBehind {
        val r = CornerRadius(12.dp.toPx())
        drawRoundRect(c.bgSubtle, cornerRadius = r)
        val w = 1.5.dp.toPx()
        drawRoundRect(
            c.actionPrimaryBg, topLeft = Offset(w / 2, w / 2), size = Size(size.width - w, size.height - w), cornerRadius = r,
            style = Stroke(w, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 3.dp.toPx()))),
        )
    }
}

/** tp-ex__item--lifted: 6 in from the top and the start of the slot, 1.5 solid border, radius md, surface, shadow-raised. */
@Composable
private fun Modifier.liftedRow(): Modifier {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(12.dp)
    return offset(6.dp, 6.dp)
        .wrapContentHeight(unbounded = true)
        .shadow(6.dp, shape, ambientColor = Color(0x1F201F18), spotColor = Color(0x1F201F18))
        .background(c.bgSurface, shape)
        .border(1.5.dp, c.actionPrimaryBg, shape)
        .padding(start = 4.dp, end = 8.dp)
}

// ------------------------------------------------------------------------------------------------ Sheets and dialogs

@Composable
private fun PlanOverlays(ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val word = stringResource(R.string.workouts_workout_word)
    when (val o = ui.overlay) {
        null -> Unit
        is PlanOverlay.Actions -> ui.exercise(o.exerciseId)?.let { e -> ActionsSheet(e, ui, vm) }
        is PlanOverlay.Sets -> ui.exercise(o.exerciseId)?.let { e -> SetsSheet(e, o, ui, vm) }
        is PlanOverlay.Swap -> ui.exercise(o.exerciseId)?.let { e -> SwapSheet(e, o, ui, vm) }
        PlanOverlay.PlanMenu -> PlanSheet(vm::close, ui.overview.plan?.name.orEmpty()) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                ActionRow(MfpHealthGlyphs.Barbell, stringResource(R.string.workouts_plans), stringResource(R.string.workouts_plans_meta), onClick = vm::openPlans)
                ActionRow(WorkoutGlyphs.Copy, stringResource(R.string.workouts_copy_to), null, onClick = vm::openCopy)
                // The other model of the plan (RF-SAU-TREINO-010 C08).
                if (ui.overview.plan?.model == PlanModel.Cycle) ActionRow(MfpHealthGlyphs.Barbell, stringResource(R.string.workouts_plan_by_weekday), null, onClick = vm::openWeekly)
                else ActionRow(MfpHealthGlyphs.Barbell, stringResource(R.string.workouts_workout_plan_by_structure), null, onClick = vm::useStructure)
                ActionRow(WorkoutGlyphs.Archive, stringResource(R.string.workouts_archive_plan), stringResource(R.string.workouts_archive_plan_meta), onClick = vm::askArchive)
            }
        }
        is PlanOverlay.Weekly -> WeeklySheet(o, ui, vm)
        is PlanOverlay.Copy -> CopyDialog(o, ui, vm)
        is PlanOverlay.WorkoutActions -> PlanSheet(vm::close, ui.overview.workouts.firstOrNull { it.id == o.workoutId }?.name.orEmpty()) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (ui.overview.activeSession?.workoutId != o.workoutId) ActionRow(WorkoutGlyphs.Done, stringResource(R.string.workouts_log_done), stringResource(R.string.workouts_log_done_meta), onClick = vm::openLogDone)
                ActionRow(WorkoutGlyphs.EditSets, stringResource(R.string.workouts_edit_workout), null, onClick = vm::editWorkout)
                ActionRow(WorkoutGlyphs.Copy, stringResource(R.string.workouts_copy_to), null, onClick = vm::copyWorkout)
                if (ui.planPosition != null) ActionRow(WorkoutGlyphs.Archive, stringResource(R.string.workouts_remove_from_plan), stringResource(R.string.workouts_remove_from_plan_meta), onClick = vm::askRemoveFromPlan)
                ActionRow(WorkoutGlyphs.Trash, stringResource(R.string.workouts_delete_workout), null, danger = true, onClick = vm::askDeleteWorkout)
            }
        }
        is PlanOverlay.LogDone -> LogDoneSheet(o, ui, vm)
        is PlanOverlay.DeleteWorkout -> MfpDialog(
            title = stringResource(R.string.workouts_delete_title, ui.overview.workouts.firstOrNull { it.id == o.workoutId }?.name.orEmpty()),
            body = stringResource(R.string.workouts_delete_workout_body),
            confirm = stringResource(R.string.common_delete),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            onConfirm = vm::deleteWorkout,
            onDismiss = vm::close,
        )
        is PlanOverlay.NewWorkout -> NewWorkoutSheet(o, ui.overview, vm)
        PlanOverlay.AddToPlan -> PlanSheet(vm::close, stringResource(R.string.workouts_add_workout)) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                ui.overview.workouts.forEach { w -> MfpListItem(w.name, meta = dayMeta(w, ui.vocabulary), onClick = { vm.addToPlan(w.id) }) }
            }
        }
        is PlanOverlay.RemoveFromPlan -> {
            val plan = ui.overview.plan
            val left = (plan?.cycle?.size ?: 1) - 1
            MfpDialog(
                title = stringResource(R.string.workouts_remove_from_plan_title, ui.overview.days.getOrNull(o.position)?.workout?.name.orEmpty()),
                body = if (plan?.model == PlanModel.Weekly) stringResource(R.string.workouts_remove_from_plan_weekly_body) else stringResource(if (left == 1) R.string.workouts_remove_from_plan_cycle_body_one else R.string.workouts_remove_from_plan_cycle_body, left),
                confirm = stringResource(R.string.workouts_remove_from_plan),
                dismiss = stringResource(R.string.common_cancel),
                onConfirm = vm::removeFromPlan,
                onDismiss = vm::close,
            )
        }
        PlanOverlay.PlanNeedsWorkout -> MfpDialog(
            title = stringResource(R.string.workouts_plan_needs_workout_title),
            body = stringResource(R.string.workouts_plan_needs_workout_body),
            confirm = stringResource(R.string.workouts_archive_plan),
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = vm::askArchive,
            onDismiss = vm::close,
        )
        PlanOverlay.ArchivePlan -> ui.overview.plan?.let { plan -> ArchiveDialog(plan.name, ui.overview.days.count { it.workout != null }, vm::archivePlan, vm::close) }
        is PlanOverlay.CreatePlan -> MfpDialog(
            title = stringResource(R.string.workouts_create_workout_plan),
            confirm = stringResource(R.string.common_save),
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = { vm.savePlan(word) },
            onDismiss = vm::close,
            confirmEnabled = o.name.isNotBlank(),
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                MfpField(
                    label = stringResource(R.string.common_name), value = o.name, onValueChange = vm::setPlanName, kind = MfpFieldKind.Text,
                    error = if (o.name.trim().length > Plans.NAME_MAX) stringResource(R.string.common_name_invalid) else null,
                )
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.workouts_workout_plan_model), style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Bold), color = MfpTheme.colors.textPrimary)
                    MfpSegmented(
                        listOf(stringResource(R.string.workouts_workout_plan_by_structure), stringResource(R.string.workouts_plan_by_weekday)),
                        if (o.weekly) 1 else 0,
                        { vm.setPlanWeekly(it == 1) },
                        label = stringResource(R.string.workouts_workout_plan_model),
                    )
                    HelpText(stringResource(if (o.weekly) R.string.workouts_model_weekly_help else R.string.workouts_model_cycle_help))
                }
            }
        }
        is PlanOverlay.CopyFrom -> PlanSheet(vm::close, stringResource(R.string.workouts_copy_from_family)) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                o.sources.forEach { src ->
                    val c = MfpTheme.colors
                    val shape = RoundedCornerShape(16.dp)
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 64.dp).background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape)
                            .clickable(role = Role.Button) { vm.copyFrom(src.plan.id) }.padding(horizontal = 15.dp, vertical = 11.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        com.myfamilypal.core.designsystem.components.MfpAvatar(src.member.name, tone = src.member.tone, size = com.myfamilypal.core.designsystem.components.MfpAvatarSize.Medium)
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(src.plan.name, style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold, lineHeight = 20.8.sp), color = c.textPrimary)
                            Text(src.member.name, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
                        }
                    }
                }
            }
        }
        is PlanOverlay.Conflict -> {
            val a = o.session
            val time = "%d:%02d".format(a.startedAt.hour, a.startedAt.minute)
            val next = ui.overview.workouts.firstOrNull { it.id == o.workoutId }?.name.orEmpty()
            MfpDialog(
                title = stringResource(R.string.workouts_conflict_title),
                body = stringResource(R.string.workouts_conflict_body, stringResource(R.string.workouts_ongoing_meta, a.workoutName, a.doneExercises, a.totalExercises, time), next),
                confirm = stringResource(R.string.workouts_continue_session),
                dismiss = stringResource(R.string.workouts_discard_and_start),
                onConfirm = vm::continueSession,
                onDismiss = vm::discardAndStart,
                // Back and the scrim choose nothing: the workout in progress stays (RN-SAU-EXECUCAO-010).
                dismissOnScrim = false,
            )
        }
    }
}

/** The approved Sheet over the screen's own scrim; [inset] = 0 lets a set table run edge to edge. */
@Composable
internal fun PlanSheet(
    onDismiss: () -> Unit,
    title: String,
    inset: Dp = 20.dp,
    actionsGap: Dp = 16.dp,
    unsaved: Boolean? = null,
    busy: Boolean = false,
    actions: (@Composable ColumnScope.() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) = MfpSheet(onDismiss, title, stringResource(R.string.common_close), dimBehind = false, busy = busy, unsaved = unsaved, inset = inset, actionsGap = actionsGap, actions = actions, content = content)

/** Row of the actions sheet: a bordered card with the glyph tile, title and help; `danger` in red. */
@Composable
private fun ActionRow(icon: ImageVector, title: String, meta: String?, danger: Boolean = false, enabled: Boolean = true, onClick: () -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    val fg = when {
        !enabled -> c.textDisabled
        danger -> c.dangerFg
        else -> c.textPrimary
    }
    Row(
        Modifier.fillMaxWidth().heightIn(min = 64.dp).background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape)
            .clickable(enabled = enabled, role = Role.Button, onClick = onClick).padding(horizontal = 15.dp, vertical = 11.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        // mfp-list-item__icon: the 44dp tile with the 22dp glyph; danger-bg and danger-fg for removing.
        MfpListItemIcon(icon, danger = danger, enabled = enabled)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold, lineHeight = 20.8.sp), color = fg)
            if (meta != null) Text(meta, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
        }
    }
}

@Composable
private fun ActionsSheet(e: WorkoutExercise, ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val list = ui.day?.exercises.orEmpty()
    PlanSheet(vm::close, e.name) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            ActionRow(WorkoutGlyphs.EditSets, stringResource(R.string.workouts_action_edit_sets), listOf(targetText(e), clock(e.restSeconds)).joinToString(DOT)) { vm.editSets(e.id) }
            ActionRow(WorkoutGlyphs.Swap, stringResource(R.string.workouts_action_swap), stringResource(R.string.workouts_action_swap_help)) { vm.openSwap(e.id) }
            if (e.supersetGroup == null && list.size > 1) ActionRow(WorkoutGlyphs.Superset, stringResource(R.string.workouts_action_superset), stringResource(R.string.workouts_action_superset_help)) { vm.superset(e.id) }
            ActionRow(WorkoutGlyphs.Up, stringResource(R.string.workouts_move_up), null, enabled = Workouts.canMove(list, e.id, up = true)) { vm.move(e.id, up = true) }
            ActionRow(WorkoutGlyphs.Down, stringResource(R.string.workouts_move_down), null, enabled = Workouts.canMove(list, e.id, up = false)) { vm.move(e.id, up = false) }
            ActionRow(WorkoutGlyphs.Trash, stringResource(R.string.workouts_remove_from_day), null, danger = true) { vm.remove(e.id) }
        }
    }
}

/** The general error over the button of a sheet that stays open: the snackbar of the screen is behind it (DIV-2173). */
@Composable
private fun NotSavedInSheet() = Text(stringResource(R.string.common_network), style = bodySm(), color = MfpTheme.colors.dangerFg, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })

@Composable
private fun SetsSheet(e: WorkoutExercise, o: PlanOverlay.Sets, ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val c = MfpTheme.colors
    val timed = e.timer != null
    // The load is of the exercises logged with one: none by time or by repetitions alone.
    val weighted = e.logType == LogType.WeightReps
    PlanSheet(
        vm::close,
        stringResource(R.string.workouts_sets_title, e.name),
        inset = 0.dp,
        actionsGap = 12.dp,
        unsaved = vm.setsChanged(o, e),
        busy = o.saving,
        actions = {
            if (o.failed) NotSavedInSheet()
            MfpButton(stringResource(R.string.common_done), vm::saveSets, modifier = Modifier.fillMaxWidth(), busy = o.saving)
        },
    ) {
        Column {
            MfpSetTableHead(
                listOfNotNull(
                    stringResource(R.string.health_col_set),
                    if (weighted) stringResource(R.string.health_col_weight_unit, loadLabel()) else null,
                    stringResource(if (timed) R.string.session_time_column else R.string.health_col_reps),
                    "",
                ),
                repsOnly = !weighted,
            )
            o.reps.indices.forEach { i ->
                // mfp-set-row--current: the set being edited (once a field of it takes focus), with the 4 dp bar on the start edge.
                val current = o.focused && i == o.current
                val bar = c.actionPrimaryBg
                Column(
                    Modifier.background(if (current) c.actionSecondaryBg else Color.Transparent).then(
                        if (current) Modifier.drawBehind {
                            val w = 4.dp.toPx()
                            val inset = 8.dp.toPx()
                            drawRoundRect(bar, Offset(-w, inset), Size(w * 2, size.height - inset * 2), CornerRadius(w, w))
                        } else Modifier,
                    ),
                ) {
                    HorizontalDivider(color = c.borderDefault)
                    MfpSetTableRow(
                        Modifier.heightIn(min = 55.dp),
                        index = { Text((i + 1).toString(), style = MaterialTheme.typography.bodyLarge.copy(fontSize = 15.sp, fontWeight = FontWeight.Bold)) },
                        load = if (!weighted) null else ({ SetField(o.loads[i], { vm.setLoad(i, it) }, stringResource(R.string.health_weight_of_set, i + 1), KeyboardType.Decimal, { vm.focusSet(i) }) }),
                        reps = { SetField(o.reps[i], { vm.setReps(i, it) }, stringResource(if (timed) R.string.session_time_of_set else R.string.health_reps_of_set, i + 1), if (timed) KeyboardType.Text else KeyboardType.Number, { vm.focusSet(i) }) },
                        action = {
                            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                                MfpIconButton(MfpGlyphs.Close, stringResource(R.string.workouts_remove_set, i + 1), { vm.removeSet(i) }, enabled = o.reps.size > 1)
                            }
                        },
                    )
                }
            }
            MfpSetTableAdd(stringResource(R.string.health_add_set), vm::addSet)
        }
        Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (o.current < o.reps.lastIndex) {
                val rest = (o.current + 2..o.reps.size).toList().map(Int::toString)
                MfpCheckbox(
                    stringResource(R.string.workouts_apply_to_next),
                    o.applyToNext,
                    { vm.toggleApply() },
                    description = stringResource(R.string.workouts_apply_to_next_help, o.current + 1, joinedList(rest)),
                )
            }
            val day = ui.day
            val estimate = day?.let { duration(Workouts.estimatedMinutes(it)) }
            MfpField(
                label = stringResource(R.string.workouts_rest_between_sets),
                value = o.rest,
                onValueChange = vm::setRest,
                kind = MfpFieldKind.Text,
                unit = stringResource(R.string.health_unit_minutes),
                help = estimate?.let { stringResource(R.string.workouts_estimated_duration, it) },
            )
        }
    }
}

/** Editable cell of the set table (as the SetRow input: 40 dp, radius 8, 20 sp semibold). */
@Composable
private fun SetField(value: String, onChange: (String) -> Unit, label: String, type: KeyboardType, onFocus: () -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(8.dp)
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    MfpTrackTyped(value, focused)
    BasicTextField(
        interactionSource = interaction,
        value = value,
        onValueChange = onChange,
        singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = type),
        textStyle = MaterialTheme.typography.bodyLarge.copy(fontSize = 20.sp, lineHeight = 20.sp, fontWeight = FontWeight.SemiBold, color = c.textPrimary, fontFeatureSettings = "tnum"),
        cursorBrush = SolidColor(c.borderFocus),
        modifier = Modifier.widthIn(max = 96.dp).fillMaxWidth().mfpKeepInView(focused).onFocusChanged { if (it.isFocused) onFocus() }.semantics { contentDescription = label },
    ) { inner ->
        Box(Modifier.fillMaxWidth().heightIn(min = 40.dp).background(c.bgSurface, shape).border(1.5.dp, c.borderControl, shape).padding(horizontal = 9.5.dp), contentAlignment = Alignment.CenterStart) { inner() }
    }
}

@Composable
private fun SwapSheet(e: WorkoutExercise, o: PlanOverlay.Swap, ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val v = ui.vocabulary
    PlanSheet(vm::close, stringResource(R.string.workouts_swap_sheet_title, e.name)) {
        Text(stringResource(R.string.workouts_swap_help), style = body14(), color = MfpTheme.colors.textSecondary)
        Overline(stringResource(R.string.exercises_same_muscles, joinedList(e.primaryMuscles.map { lower(v.muscle(it)) })), Modifier.padding(top = 4.dp))
        if (o.suggestions.isNotEmpty()) {
            MfpDividedList(items = o.suggestions.map { s ->
                {
                    MfpListItem(
                        title = s.name,
                        meta = swapMeta(s, v, s.equipment == e.equipment),
                        divided = true,
                        leading = { ExerciseArt(exerciseGlyph(s.equipment), size = 44.dp, glyph = 28.dp) },
                        trailing = if (s.isFamily()) ({ MfpBadge(stringResource(R.string.exercises_family_badge), module = MfpModule.Saude) }) else null,
                        onClick = { vm.swapTo(s.id) },
                    )
                }
            })
        }
        MfpButton(stringResource(R.string.workouts_search_other), vm::searchOther, style = MfpButtonStyle.Outline, icon = MfpHealthGlyphs.Search, modifier = Modifier.fillMaxWidth())
    }
}

/** "Por dia da semana": each weekday with its workout or "Folga", and its time (RF-SAU-TREINO-006 C01, -010 C08). */
@Composable
private fun WeeklySheet(o: PlanOverlay.Weekly, ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val rest = stringResource(R.string.workouts_rest)
    val names = ui.overview.workouts.map { it.id to it.name }
    PlanSheet(
        vm::close,
        stringResource(R.string.workouts_plan_by_weekday),
        busy = o.saving,
        actions = {
            if (o.failed) NotSavedInSheet()
            MfpButton(stringResource(R.string.common_save), vm::saveWeekly, enabled = o.valid, modifier = Modifier.fillMaxWidth(), busy = o.saving)
        },
    ) {
        java.time.DayOfWeek.entries.forEach { d ->
            val day = weekdayLong(d)
            val workoutId = o.workouts[d]
            // The boxes line up even where the label of the time takes two lines.
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Bottom) {
                Box(Modifier.weight(2f)) {
                    ChoiceSelect<String?>(day, names.firstOrNull { it.first == workoutId }?.second ?: rest, listOf<Pair<String?, String>>(null to rest) + names) { vm.setWeekday(d, it) }
                }
                Box(Modifier.weight(1f)) {
                    MfpField(label = stringResource(R.string.workouts_time_of, day), value = o.times[d].orEmpty(), onValueChange = { vm.setWeekdayTime(d, it) }, maxLength = 5, enabled = workoutId != null)
                }
            }
        }
    }
}

/** TreinosPlano · registrarFeito: date and time of now and the estimate, to change (RF-SAU-TREINO-007 C04, C05). */
@Composable
private fun LogDoneSheet(o: PlanOverlay.LogDone, ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val c = MfpTheme.colors
    val workout = ui.overview.workouts.firstOrNull { it.id == o.workoutId } ?: return
    val plan = ui.overview.plan
    val done = Plans.positionDone(plan, workout.id)
    val next = done?.let { Plans.nextPosition(plan!!.cycle, it) }
    val today = o.now.toLocalDate()
    PlanSheet(vm::close, stringResource(R.string.workouts_log_done_title), unsaved = o.changed, busy = o.saving) {
        Column(Modifier.padding(bottom = 8.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text(
                if (done != null && next != null) stringResource(R.string.workouts_log_done_body_cycle, workout.name, stringResource(R.string.workouts_day_n, done + 1), stringResource(R.string.workouts_day_n, next + 1))
                else stringResource(R.string.workouts_log_done_body, workout.name),
                style = bodySm(), color = c.textSecondary,
            )
            val dateField: @Composable (Modifier) -> Unit = { m ->
                MfpDateField(
                    stringResource(R.string.workouts_log_done_date), o.date, vm::setLogDate, m,
                    error = if (o.dateOk) null else stringResource(R.string.workouts_log_done_date_invalid),
                    dismissLabel = stringResource(R.string.common_cancel),
                    today = today, todayLabel = stringResource(R.string.goals_date_today), yesterdayLabel = stringResource(R.string.goals_date_yesterday),
                    min = QuickLogs.oldest(today), max = today,
                )
            }
            val timeField: @Composable (Modifier) -> Unit = { m ->
                MfpField(
                    stringResource(R.string.workouts_log_done_time), o.time, vm::setLogTime, m, maxLength = 5,
                    error = if (o.tried && !o.timeOk) stringResource(R.string.workouts_log_done_time_invalid) else null,
                )
            }
            // tp-when: side by side 3:2; one above the other on a screen narrower than 380 dp.
            if (LocalConfiguration.current.screenWidthDp < 380) {
                dateField(Modifier)
                timeField(Modifier)
            } else {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    dateField(Modifier.weight(3f))
                    timeField(Modifier.weight(2f))
                }
            }
            MfpField(
                stringResource(R.string.summary_duration), o.minutes, vm::setLogMinutes, kind = MfpFieldKind.Integer, unit = stringResource(R.string.health_unit_minutes), maxLength = 3,
                help = stringResource(R.string.workouts_log_done_duration_help),
                error = if (o.tried && !o.minutesOk) stringResource(R.string.workouts_log_done_duration_invalid, QuickLogs.MAX_MINUTES) else null,
            )
            // The snackbar of the screen stays behind the sheet, which is still open.
            if (o.failed) Text(stringResource(R.string.workouts_log_done_failed), style = bodySm(), color = c.dangerFg, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })
            MfpButton(stringResource(R.string.workouts_log_done_action), vm::logDone, modifier = Modifier.fillMaxWidth(), large = true, busy = o.saving)
        }
    }
}

@Composable
private fun CopyDialog(o: PlanOverlay.Copy, ui: PlanUi, vm: WorkoutsPlanViewModel) {
    val c = MfpTheme.colors
    val name = o.workoutId?.let { id -> ui.overview.workouts.firstOrNull { it.id == id }?.name } ?: ui.overview.plan?.name ?: return
    MfpDialog(
        title = stringResource(R.string.workouts_copy_title, name),
        body = stringResource(R.string.workouts_copy_body),
        confirm = stringResource(R.string.workouts_copy),
        dismiss = stringResource(R.string.common_cancel),
        onConfirm = vm::copy,
        onDismiss = vm::close,
        confirmEnabled = o.targetId != null,
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            ui.overview.copyTargets.forEach { m ->
                val selected = m.id == o.targetId
                val role = stringResource(if (m.dependent) R.string.workouts_copy_role_dependent else R.string.workouts_copy_role_adult)
                val effect = stringResource(if (m.dependent) R.string.workouts_copy_blank_weights else R.string.workouts_copy_replaces_plan)
                // tp-copy-dest: choice cards (mfp-checkbox--card as a radio), the name and "role · effect".
                com.myfamilypal.core.designsystem.components.MfpCheckboxCard(
                    label = m.name,
                    checked = selected,
                    onCheckedChange = { vm.chooseCopyTarget(m.id) },
                    description = stringResource(R.string.health_join_dot, role, effect),
                    radio = true,
                )
            }
        }
    }
}
