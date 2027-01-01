package com.myfamilypal.feature.goals.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpChartPoint
import com.myfamilypal.core.designsystem.components.MfpDateField
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpProgressChart
import com.myfamilypal.core.designsystem.components.MfpProgressChartTable
import com.myfamilypal.core.designsystem.components.MfpSegmented
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpStat
import com.myfamilypal.core.designsystem.components.MfpStatGroup
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.goals.R
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.MeasureGroup
import com.myfamilypal.feature.goals.domain.MemberKind
import com.myfamilypal.feature.goals.domain.Metric
import com.myfamilypal.feature.goals.domain.ProgressEntry
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/** Progress of a goal: andamento, chart, history, record, correct and delete (RF-SAU-OBJETIVO-003, RF-SAU-PROGRESSO-*). */
@Composable
fun GoalDetailRoute(goalId: String, memberId: String?, viewModel: ProgressViewModel = hiltViewModel()) {
    LaunchedEffect(goalId) { viewModel.startGoal(goalId, memberId) }
    ProgressContent(viewModel)
}

/** A measure without a goal (RF-SAU-PROGRESSO-005): its history, chart and the suggestion to create a goal. */
@Composable
fun MeasureDetailRoute(measureId: String, memberId: String?, viewModel: ProgressViewModel = hiltViewModel()) {
    LaunchedEffect(measureId) { viewModel.startMeasure(measureId, memberId) }
    ProgressContent(viewModel)
}

@Composable
private fun ProgressContent(vm: ProgressViewModel) {
    val snapshot by vm.snapshot.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectHealthEffects(vm.effect, snackbar)
    when (val s = snapshot) {
        is Load.Ready -> ProgressScreen(vm, s.value, snackbar)
        is Load.Failed -> HealthFrame(stringResource(R.string.goals_title), snackbar, onBack = LocalMfpNavigator.current::back) {
            LoadFailed(vm::retry)
        }
        // First load with nothing stored: the skeleton after 300 ms (RN-APP-DADOS-007).
        Load.Loading -> HealthFrame("", snackbar, onBack = LocalMfpNavigator.current::back) {
            MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
        }
    }
}

/** "Registrar peso" for catalog measures; "Registrar" for free performance measures (as in the prototype). */
@Composable
private fun recordLabel(metric: Metric): String =
    if (metric is CatalogMetric) stringResource(R.string.progress_record_measure, metricName(metric).withoutUnitSuffix().lowerFirst(locale()))
    else stringResource(R.string.progress_record)

@Composable
private fun ProgressScreen(vm: ProgressViewModel, s: HealthSnapshot, snackbar: SnackbarHostState) {
    val navigator = LocalMfpNavigator.current
    val edit by vm.edit.collectAsStateWithLifecycle()
    val sheet by vm.sheet.collectAsStateWithLifecycle()
    val sheetGoal by vm.sheetGoal.collectAsStateWithLifecycle()
    val dialog by vm.dialog.collectAsStateWithLifecycle()
    val deleteEntry by vm.deleteEntry.collectAsStateWithLifecycle()
    val busy by vm.busy.collectAsStateWithLifecycle()
    val loc = locale()
    val goal = vm.goal(s)
    val metric = vm.metric(s)
    val member = vm.member(s)
    val own = member.id == s.viewerId

    // The sheet of actions goes away with the place of the screen reader: it goes back to "Mais ações", also after the
    // edition or the dialog the sheet opened. Registering a value starts from another button (DIV-2659).
    var actionsClosed by remember { mutableStateOf<Int?>(null) }
    var actionsOpen by remember { mutableStateOf(false) }
    LaunchedEffect(sheetGoal, sheet) {
        if (actionsOpen && sheetGoal == null) actionsClosed = (actionsClosed ?: 0) + 1
        if (sheet != null) actionsClosed = null
        actionsOpen = sheetGoal != null
    }

    val editing = edit
    if (editing != null && goal != null) {
        val leave = leaveEdit(vm, busy)
        BackHandler(onBack = leave)
        HealthFrame(
            title = stringResource(R.string.goals_edit_title),
            snackbar = snackbar,
            overline = if (own) stringResource(R.string.nav_health) else stringResource(R.string.health_overline_member, member.name),
            onBack = leave,
            maxWidth = 560.dp,
            dock = { HealthDock(stringResource(R.string.common_save), vm::saveEdit, enabled = !busy) },
        ) {
            ProgressHeader(s, member, HealthSection.Goals)
            EditFields(editing.second, goal, vm::updateEdit)
        }
        return
    }

    val overline = when {
        !own || member.kind == MemberKind.Dependent -> stringResource(R.string.health_overline_member, member.name)
        goal != null -> stringResource(R.string.progress_goal_overline, goalKind(goal).withoutUnitSuffix().lowerFirst(loc))
        else -> stringResource(R.string.nav_health)
    }
    HealthFrame(
        wideBottom = 84.dp,
        title = goal?.title ?: metricLabel(metric),
        snackbar = snackbar,
        overline = overline,
        onBack = navigator::back,
        // "Mais ações" for whoever manages the goal, the guardian included (RF-SAU-OBJETIVO-007, `acoesDependente`).
        onMore = if (goal != null && vm.canManage(member.id)) ({ vm.openActions(goal.id) }) else null,
        moreReaderTurn = actionsClosed.takeIf { dialog == null && sheetGoal == null },
        // A dependent's goal has the regular title (h2, one line), as the prototype's Theo states.
        largeTitle = member.kind != MemberKind.Dependent,
        dimmed = sheet != null || sheetGoal != null,
        // As in the prototype, a dialog takes the dock's place.
        dock = if (vm.canRecord(s) && dialog == null && deleteEntry == null) ({ HealthDock(recordLabel(metric), vm::openRecord) }) else null,
    ) {
        ProgressHeader(s, member, if (goal != null) HealthSection.Goals else HealthSection.Measures)
        if (member.kind == MemberKind.Dependent) {
            if (own) MfpBanner(stringResource(R.string.progress_own_dependent_banner), tone = MfpTone.Info, icon = InfoGlyph)
            else if (HealthAccess.isGuardian(s.viewer, member)) MfpBanner(stringResource(R.string.progress_guardian_banner, member.name), tone = MfpTone.Info, icon = InfoGlyph)
        }
        if (goal != null) GoalBody(vm, s, goal) else MeasureBody(vm, s, metric, member)
    }

    when (val sh = sheet) {
        is ProgressSheet.Record -> RecordSheet(vm, sh, metric, goal ?: vm.activeGoals(s).firstOrNull(), busy, s.today)
        is ProgressSheet.Entry -> EntrySheet(vm, s, sh, metric, busy)
        null -> Unit
    }
    deleteEntry?.let { id ->
        s.entry(id)?.let { e ->
            MfpDialog(
                title = stringResource(R.string.progress_delete_title, shortDate(e.date, loc)),
                body = stringResource(R.string.progress_delete_body, formatValue(e.metric, e.value, loc)),
                confirm = stringResource(R.string.common_delete),
                dismiss = stringResource(R.string.common_cancel),
                onConfirm = vm::confirmDeleteEntry,
                onDismiss = vm::cancelDeleteEntry,
                danger = true,
                busy = busy,
            )
        }
    }
    sheetGoal?.let { id -> s.goal(id)?.let { GoalActionsSheet(it, vm) } }
    GoalDialogs(dialog, s, vm, busy)
}

@Composable
private fun ProgressHeader(s: HealthSnapshot, member: HealthMember, section: HealthSection) {
    val navigator = LocalMfpNavigator.current
    SectionTabs(section, member.id, s.viewerId)
    val visible = HealthAccess.visibleMembers(s)
    if (visible.size > 1) {
        MemberChips(visible, member.id, s.viewerId) { m ->
            if (m.id != member.id) navigator.navigate(if (m.id == s.viewerId) com.myfamilypal.core.navigation.MfpRoute.Goals else com.myfamilypal.core.navigation.MfpRoute.MemberGoals(m.id))
        }
    }
}

@Composable
private fun GoalBody(vm: ProgressViewModel, s: HealthSnapshot, goal: Goal) {
    val loc = locale()
    val table by vm.table.collectAsStateWithLifecycle()
    val period by vm.period.collectAsStateWithLifecycle()
    val p = GoalRules.progress(goal, s)
    val history = vm.history(s)
    val single = history.size == 1
    BoxedSplit(side = null) {
        MfpStatGroup(
            listOf(
                MfpStat(stringResource(R.string.progress_current), formatValue(goal.metric, p.current, loc)),
                MfpStat(stringResource(R.string.goals_target), formatValue(goal.metric, goal.target, loc, measured = false)),
                MfpStat(stringResource(R.string.progress_remaining), formatValue(goal.metric, p.remaining, loc, measured = false)),
                MfpStat(stringResource(R.string.goals_deadline), goal.deadline?.let { shortDate(it, loc) } ?: stringResource(R.string.goals_no_deadline), note = goal.deadline?.let { daysLeftText(GoalRules.daysLeft(it, s.today)) }),
            ),
        )
        val percent = "${p.percent}%"
        if (!single && !table) {
            Column {
                MfpProgressBar(stringResource(R.string.goals_progress_label, goal.title, percent), value = p.percent / 100f, large = true, module = MfpModule.Saude, showLabel = false)
                ProgressTexts(Modifier.padding(top = 6.dp)) {
                    Text(stringResource(R.string.goals_percent_done, percent), style = ProgressLabel.copy(lineHeight = 18.2.sp), color = MfpTheme.colors.textSecondary, modifier = Modifier.padding(end = 8.dp))
                    Text(
                        stringResource(R.string.progress_started_at, formatValue(goal.metric, goal.initialValue, loc), shortDate(goal.initialDate, loc)),
                        style = ProgressLabel.copy(lineHeight = 18.2.sp),
                        color = MfpTheme.colors.textSecondary,
                    )
                }
            }
        }
        if (!single) {
            MfpSegmented(
                items = listOf(stringResource(R.string.progress_period2m), stringResource(R.string.progress_period6m), stringResource(R.string.progress_period1y), stringResource(R.string.progress_period_all)),
                selected = period.ordinal,
                onSelect = { vm.selectPeriod(ChartPeriod.entries[it]) },
                label = stringResource(R.string.progress_period),
            )
        }
        val entries = vm.chartEntries(s)
        val periodLabel = when {
            single || period == ChartPeriod.All -> stringResource(R.string.progress_since, shortDate((entries.firstOrNull() ?: history.lastOrNull())?.date ?: goal.initialDate, loc))
            else -> stringResource(R.string.progress_last_months, period.months.toString())
        }
        ChartOrTable(vm, goal.metric, entries.ifEmpty { history.take(1) }, if (single) null else goal.target, periodLabel, single, table)
        if (single) Text(stringResource(R.string.progress_more_values_hint), style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = MfpTheme.colors.textSecondary)
        Entries(vm, s, history, goal)
    }
}

@Composable
private fun MeasureBody(vm: ProgressViewModel, s: HealthSnapshot, metric: Metric, member: HealthMember) {
    val loc = locale()
    val table by vm.table.collectAsStateWithLifecycle()
    val dismissed by vm.suggestionDismissed.collectAsStateWithLifecycle()
    val history = vm.history(s)
    if (history.isEmpty()) {
        Text(stringResource(R.string.goals_measurements_empty), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
        return
    }
    if (!dismissed && vm.activeGoals(s).isEmpty() && vm.canManage(member.id)) {
        MfpBanner(
            text = stringResource(R.string.progress_suggest_goal),
            tone = MfpTone.Info,
            icon = ChartGlyph,
            actions = {
                // Small buttons draw 40 high with their 48 touch area overflowing (CSS ::before inset -4), 8 below the body.
                ShrinkRow(
                    Modifier.layout { measurable, constraints ->
                        // The buttons draw 40 high (a wrapped label too); the rest of their touch area overflows.
                        val p = measurable.measure(constraints)
                        val drawn = 40.dp.roundToPx()
                        val lift = 2.dp.roundToPx()
                        layout(p.width, drawn - lift) { p.place(0, -(p.height - drawn) / 2 - lift) }
                    },
                ) {
                    MfpButton(stringResource(R.string.progress_create_measure_goal, metricName(metric).withoutUnitSuffix().lowerFirst(locale())), vm::createGoalFromMeasure, style = MfpButtonStyle.Outline, size = MfpButtonSize.Small)
                    MfpButton(stringResource(R.string.common_not_now), vm::dismissSuggestion, style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                }
            },
        )
    }
    val first = history.last()
    val last = history.first()
    val delta = last.value - first.value
    val sign = if (delta < 0) "−" else if (delta > 0) "+" else ""
    MfpStatGroup(
        listOf(
            MfpStat(stringResource(R.string.progress_current), formatValue(metric, last.value, loc)),
            MfpStat(stringResource(R.string.progress_since, shortDate(first.date, loc)), sign + withUnit(formatMeasured(metric, kotlin.math.abs(delta), loc), metric.shownSymbol)),
        ),
    )
    if (metric is CatalogMetric) {
        Text(
            stringResource(R.string.progress_how_to_measure, howTo(metric.measureId).lowerFirst(loc)),
            style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal),
            color = MfpTheme.colors.textSecondary,
            modifier = Modifier.padding(top = 4.dp),
        )
    }
    val entries = history.reversed()
    ChartOrTable(vm, metric, entries, null, stringResource(R.string.progress_since, shortDate(first.date, loc)), entries.size == 1, table)
    Entries(vm, s, history, null)
}

@Composable
private fun ChartOrTable(vm: ProgressViewModel, metric: Metric, entries: List<ProgressEntry>, target: Double?, period: String, single: Boolean, table: Boolean) {
    val loc = locale()
    val focused by vm.focused.collectAsStateWithLifecycle()
    if (entries.isEmpty()) return
    if (table) {
        if (!single) StartTextButton(stringResource(R.string.progress_view_chart), vm::toggleTable)
        MfpProgressChartTable(
            stringResource(R.string.progress_date),
            stringResource(R.string.progress_value),
            entries.reversed().map { shortDate(it.date, loc) to formatValue(metric, it.value, loc) },
        )
        return
    }
    // The chart draws the values in the unit of whoever uses the app (RN-SAU-PROGRESSO-012), so the ticks are round in it.
    val scale = ChartScale.scale(entries.map { metric.toShown(it.value) }, target?.let { metric.toShown(it) })
    val xs = ChartScale.xs(entries.size)
    val labelFixed = if (metric is CatalogMetric) 1 else null
    val name = metricLabel(metric)
    val firstE = entries.first()
    val lastE = entries.last()
    val summary = when {
        entries.size == 1 -> stringResource(R.string.progress_chart_label_single, name, formatValue(metric, firstE.value, loc), shortDate(firstE.date, loc))
        target != null -> stringResource(
            R.string.progress_chart_label, name, formatValue(metric, firstE.value, loc), shortDate(firstE.date, loc),
            formatValue(metric, lastE.value, loc), shortDate(lastE.date, loc), formatValue(metric, target, loc),
        )
        else -> stringResource(
            R.string.progress_chart_label_no_target, name, formatValue(metric, firstE.value, loc), shortDate(firstE.date, loc),
            formatValue(metric, lastE.value, loc), shortDate(lastE.date, loc),
        )
    }
    val f = focused?.takeIf { it in entries.indices }
    MfpProgressChart(
        title = name,
        period = period,
        yLabels = scale.labels.map { formatNumber(it, loc, labelFixed) },
        yMin = scale.min,
        yMax = scale.max,
        points = entries.mapIndexed { i, e -> MfpChartPoint(xs[i], metric.toShown(e.value), stringResource(R.string.progress_point, shortDate(e.date, loc), formatValue(metric, e.value, loc))) },
        xLabels = ChartScale.xLabelIndexes(entries.size).map { shortDate(entries[it].date, loc) },
        summary = summary,
        target = target?.let { metric.toShown(it) },
        targetLabel = target?.let { stringResource(R.string.progress_target_line, formatValue(metric, it, loc)) },
        focused = f,
        tooltipValue = f?.let { formatValue(metric, entries[it].value, loc) },
        tooltipDate = f?.let { shortDate(entries[it].date, loc) },
        onFocus = vm::focus,
    )
    if (!single) StartTextButton(stringResource(R.string.progress_view_table), vm::toggleTable)
}

/** "Registros": the newest 5 (or all), each with value, date, author, note and the goal's start; tap to correct. */
@Composable
private fun Entries(vm: ProgressViewModel, s: HealthSnapshot, history: List<ProgressEntry>, goal: Goal?) {
    val loc = locale()
    val all by vm.allEntries.collectAsStateWithLifecycle()
    val editable = history.firstOrNull()?.let { vm.canEditEntries(it.memberId) } == true
    SectionTitle(stringResource(R.string.progress_entries))
    val justRecorded by vm.justRecorded.collectAsStateWithLifecycle()
    // The 4 latest entries and, below them, the goal's starting entry (Progresso `objetivo`, `registrado`).
    val start = goal?.initialEntryId?.let { id -> history.firstOrNull { it.id == id } }
    val shown = if (all) history else history.filter { it != start }.take(ENTRIES_SHOWN) + listOfNotNull(start)
    MfpDividedList(
        items = shown.map { e ->
            {
                MfpListItem(
                    title = formatValue(e.metric, e.value, loc),
                    meta = entryMeta(e, s, goal, history.size, today = e.id == justRecorded && e.date == s.today),
                    chevron = editable,
                    onClick = if (editable) ({ vm.openEntry(e.id) }) else null,
                    divided = true,
                )
            }
        },
    )
    if (!all && history.size > shown.size) StartTextButton(stringResource(R.string.progress_view_all_entries, history.size.toString()), vm::showAllEntries)
}

private const val ENTRIES_SHOWN = 4

@Composable
private fun entryMeta(e: ProgressEntry, s: HealthSnapshot, goal: Goal?, count: Int, today: Boolean = false): String {
    val loc = locale()
    val parts = mutableListOf(if (today) stringResource(R.string.progress_today, shortDate(e.date, loc)) else shortDate(e.date, loc))
    if (e.authorId != e.memberId) {
        if (e.authorId == s.viewerId) parts += stringResource(R.string.progress_recorded_by_you)
        else s.authorName(e.authorId)?.let { parts += stringResource(R.string.progress_recorded_by, it) }
    }
    if (e.source == EntrySource.EstimatedFromSkinfolds) parts += stringResource(R.string.progress_estimated_from_skinfolds)
    e.note?.let { parts += stringResource(R.string.health_note_ref, it) }
    if (goal != null && goal.initialEntryId == e.id) {
        parts += if (count == 1) stringResource(R.string.progress_start_value_lower) else stringResource(R.string.progress_goal_start)
    }
    return parts.joinToString(" · ")
}

@Composable
private fun entryErrors(vm: ProgressViewModel, form: EntryForm): Pair<String?, String?> {
    val errors = vm.errors(form)
    val value = if (HealthErrors.VALUE_NOT_POSITIVE in errors) stringResource(R.string.progress_error_positive) else null
    val date = if (HealthErrors.FUTURE_DATE in errors) stringResource(R.string.progress_error_future_date) else null
    return value to date
}

/** The last command of the sheet failed (DIV-2178). */
@Composable
private fun ActionError(vm: ProgressViewModel) {
    val error by vm.actionError.collectAsStateWithLifecycle()
    if (error != null) MfpBanner(stringResource(R.string.common_network), tone = MfpTone.Danger)
}

@Composable
private fun RecordSheet(vm: ProgressViewModel, sheet: ProgressSheet.Record, metric: Metric, goal: Goal?, busy: Boolean, today: java.time.LocalDate) {
    val (valueError, dateError) = entryErrors(vm, sheet.form)
    val name = metricLabel(metric)
    MfpSheet(onDismiss = vm::closeSheet, dimBehind = false, title = stringResource(R.string.progress_record_measure, name.withoutUnitSuffix().lowerFirst(locale())), closeLabel = stringResource(R.string.common_close), busy = busy, actions = {
        HealthDock(stringResource(R.string.progress_save_entry), vm::saveRecord, enabled = vm.canSave(sheet.form) && !busy, inSheet = true)
    }) {
        SheetForm {
        ActionError(vm)
        MfpField(
            label = name.withoutUnitSuffix(),
            value = sheet.form.value,
            onValueChange = { v -> vm.updateForm { it.copy(value = v) } },
            kind = MfpFieldKind.Decimal,
            unit = metric.shownSymbol,
            help = goal?.let { stringResource(R.string.progress_counts_for, it.title) },
            error = valueError,
        )
        // mfp-field-row: date and note, 12 apart.
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpDateField(
                label = stringResource(R.string.progress_date),
                value = sheet.form.date,
                onValueChange = { d -> vm.updateForm { it.copy(date = d) } },
                error = dateError,
                dismissLabel = stringResource(R.string.common_cancel),
                today = today,
                todayLabel = stringResource(R.string.goals_date_today),
                yesterdayLabel = stringResource(R.string.goals_date_yesterday),
            )
            MfpField(
                label = stringResource(R.string.health_note),
                value = sheet.form.note,
                onValueChange = { v -> vm.updateForm { it.copy(note = v.take(GoalRules.NOTE_MAX)) } },
                optionalLabel = stringResource(R.string.common_optional),
                placeholder = stringResource(R.string.progress_note_placeholder),
                maxLength = GoalRules.NOTE_MAX,
            )
        }
        }
        SheetDockGap()
    }
}

@Composable
private fun EntrySheet(vm: ProgressViewModel, s: HealthSnapshot, sheet: ProgressSheet.Entry, metric: Metric, busy: Boolean) {
    val loc = locale()
    val entry = s.entry(sheet.entryId) ?: return
    val goal = s.goals.firstOrNull { it.initialEntryId == entry.id }
    val (valueError, dateError) = entryErrors(vm, sheet.form)
    val name = metricLabel(metric).withoutUnitSuffix()
    val initial = sheet.initial && goal != null
    val sheetTitle = if (initial) stringResource(R.string.progress_start_entry_title, shortDate(entry.date, loc)) else stringResource(R.string.progress_entry_title, shortDate(entry.date, loc))
    MfpSheet(onDismiss = vm::closeSheet, dimBehind = false, title = sheetTitle, closeLabel = stringResource(R.string.common_close), busy = busy, actions = {
        if (sheet.deletable) {
            HealthDock(
                stringResource(R.string.common_save), vm::saveEntry, enabled = vm.canSave(sheet.form) && !busy, inSheet = true,
                leadingIcon = TrashGlyph, leadingLabel = stringResource(R.string.progress_delete_entry), onLeading = vm::requestDeleteEntry, leadingEnabled = !busy,
            )
        } else {
            HealthDock(stringResource(R.string.common_save), vm::saveEntry, enabled = vm.canSave(sheet.form) && !busy, inSheet = true)
        }
    }) {
        SheetForm {
        ActionError(vm)
        if (initial) {
            Text(stringResource(R.string.progress_start_entry_body, goal!!.title), style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = MfpTheme.colors.textSecondary)
        } else {
            val author = if (entry.authorId == s.viewerId) stringResource(R.string.health_you_lower) else s.authorName(entry.authorId)
            val time = DateTimeFormatter.ofPattern("H:mm", loc).format(entry.createdAt.atZone(ZoneId.systemDefault()))
            if (author != null) Text(stringResource(R.string.progress_entry_meta, author, shortDate(entry.date, loc), time), style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = MfpTheme.colors.textSecondary)
        }
        MfpField(
            label = name,
            value = sheet.form.value,
            onValueChange = { v -> vm.updateForm { it.copy(value = v) } },
            kind = MfpFieldKind.Decimal,
            unit = metric.shownSymbol,
            error = valueError,
        )
        MfpDateField(
            label = stringResource(R.string.progress_date),
            value = sheet.form.date,
            onValueChange = { d -> vm.updateForm { it.copy(date = d) } },
            error = dateError,
            dismissLabel = stringResource(R.string.common_cancel),
            today = s.today,
            todayLabel = stringResource(R.string.goals_date_today),
            yesterdayLabel = stringResource(R.string.goals_date_yesterday),
        )
        if (!sheet.initial) {
            MfpField(
                label = stringResource(R.string.health_note),
                value = sheet.form.note,
                onValueChange = { v -> vm.updateForm { it.copy(note = v.take(GoalRules.NOTE_MAX)) } },
                optionalLabel = stringResource(R.string.common_optional),
                maxLength = GoalRules.NOTE_MAX,
            )
        }
        }
        SheetDockGap()
    }
}

/** The sheet's form (`sx-opt`, padding-top 4): lines 10 apart. */
@Composable
private fun SheetForm(content: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.padding(top = 4.dp), verticalArrangement = Arrangement.spacedBy(10.dp), content = content)
}

/** The dock's `margin-top: 16px` on top of the sheet's own gap of 16. */
@Composable
private fun SheetDockGap() = Spacer(Modifier.height(0.dp))

// ---------------------------------------------------------------------------------------------- Medidas

/** Medidas (RF-SAU-PROGRESSO-002, -005, -006): the latest value of each measure by group, and the body assessment. */
@Composable
fun MeasurementsRoute(memberId: String?, viewModel: MeasurementsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.start(memberId) }
    val snapshot by viewModel.snapshot.collectAsStateWithLifecycle()
    // Collected so that choosing another member recomposes; member() reads it.
    @Suppress("UNUSED_VARIABLE") val selected by viewModel.memberId.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectHealthEffects(viewModel.effect, snackbar)
    val s = (snapshot as? Load.Ready)?.value
    if (s == null) {
        HealthFrame(stringResource(R.string.nav_measurements), snackbar, overline = stringResource(R.string.nav_health)) {
            SectionTabs(HealthSection.Measures, null, null)
            if (snapshot is Load.Failed) LoadFailed(viewModel::retry)
            else MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
        }
        return
    }
    val member = viewModel.member(s)
    val loc = locale()
    HealthFrame(
        title = stringResource(R.string.nav_measurements),
        snackbar = snackbar,
        overline = if (member.id == s.viewerId) stringResource(R.string.nav_health) else stringResource(R.string.health_overline_member, member.name),
        dock = if (HealthAccess.canRecord(s.viewer, member)) ({ HealthDock(stringResource(R.string.progress_record_any_measure), viewModel::newAssessment) }) else null,
    ) {
        SectionTabs(HealthSection.Measures, member.id, s.viewerId)
        val visible = HealthAccess.visibleMembers(s)
        if (visible.size > 1) MemberChips(visible, member.id, s.viewerId) { viewModel.selectMember(it.id) }
        val latest = viewModel.latest(s)
        val lastAssessment = s.assessments.filter { it.memberId == member.id }.maxByOrNull { it.date }
        BoxedSplit(
            side = {
                MfpCard {
                    Text(stringResource(R.string.progress_assessment_title), style = MaterialTheme.typography.titleMedium, color = MfpTheme.colors.textPrimary)
                    Text(
                        if (lastAssessment != null) stringResource(R.string.progress_assessment_body, shortDate(lastAssessment.date, loc), protocolShort(lastAssessment.protocolId))
                        else stringResource(R.string.progress_assessment_body_first),
                        style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp),
                        color = MfpTheme.colors.textSecondary,
                        modifier = Modifier.padding(top = 6.dp),
                    )
                    if (HealthAccess.canRecord(s.viewer, member)) {
                        Row(Modifier.padding(top = 12.dp)) {
                            MfpButton(stringResource(R.string.assessment_new), viewModel::newAssessment, style = MfpButtonStyle.Outline, size = MfpButtonSize.Small)
                        }
                    }
                }
            },
        ) {
            if (latest.isEmpty()) {
                Text(stringResource(R.string.goals_measurements_empty), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
            }
            val groups = latest.groupBy { e ->
                when ((e.metric as CatalogMetric).measure.group) {
                    MeasureGroup.BodyWeight, MeasureGroup.BodyComposition -> 0
                    MeasureGroup.Circumference -> 1
                    MeasureGroup.Skinfold -> 2
                }
            }.toSortedMap()
            groups.forEach { (g, entries) ->
                Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    GroupLabel(
                        when (g) {
                            0 -> stringResource(R.string.progress_group_weight_composition)
                            1 -> groupName(MeasureGroup.Circumference)
                            else -> groupName(MeasureGroup.Skinfold)
                        },
                    )
                    MfpDividedList(
                        items = entries.map { e ->
                            {
                                MfpListItem(
                                    title = measureName((e.metric as CatalogMetric).measureId),
                                    meta = measureMeta(e, s),
                                    trailing = {
                                        val value = formatValue(e.metric, e.value, loc)
                                        Text(
                                            if (e.source == EntrySource.EstimatedFromSkinfolds) stringResource(R.string.progress_estimated_value, value) else value,
                                            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.SemiBold, lineHeight = 16.sp, fontFeatureSettings = "tnum"),
                                            color = MfpTheme.colors.textPrimary,
                                        )
                                    },
                                    onClick = { viewModel.open((e.metric as CatalogMetric).measureId) },
                                    divided = true,
                                )
                            }
                        },
                    )
                }
            }
        }
    }
}

/** "3 dobras", "7 dobras", the protocol's name, or "Avaliação livre". */
@Composable
internal fun protocolShort(protocolId: String?): String {
    val p = protocolId?.let { MeasureCatalog.protocol(it) } ?: return stringResource(R.string.assessment_protocol_custom_name)
    return if (BodyAssessmentRules.isSkinfoldProtocol(p.id)) stringResource(R.string.assessment_skinfold_short, p.measureIds.size.toString()) else protocolName(p)
}

@Composable
private fun measureMeta(e: ProgressEntry, s: HealthSnapshot): String {
    val loc = locale()
    val parts = mutableListOf(shortDate(e.date, loc))
    val goal = s.activeGoals(e.memberId, e.metric).firstOrNull()
    when {
        goal != null -> parts += stringResource(R.string.progress_goal_ref, goal.title.lowerFirst(loc))
        e.source == EntrySource.EstimatedFromSkinfolds -> parts += stringResource(R.string.progress_from_skinfolds)
        e.assessmentId != null -> s.assessment(e.assessmentId)?.protocolId?.takeIf { BodyAssessmentRules.isSkinfoldProtocol(it) }?.let { parts += protocolShort(it) }
    }
    return parts.joinToString(" · ")
}

/** "faltam 113 dias" under the deadline (RF-SAU-OBJETIVO-003 C03); nothing once the deadline has passed. */
@Composable
internal fun daysLeftText(days: Long): String? = when {
    days <= 0 -> null
    days == 1L -> stringResource(R.string.goals_days_left_one)
    else -> stringResource(R.string.goals_days_left, days.toString())
}

/**
 * A row of buttons, 8 apart, that shrink like CSS flex items when they do not fit: each loses room in proportion to its
 * natural width and wraps its label (the banner of `semObjetivo`: "Criar objetivo de / cintura" and "Agora / não").
 */
@Composable
private fun ShrinkRow(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    androidx.compose.ui.layout.Layout(content, modifier) { measurables, constraints ->
        val gap = 8.dp.roundToPx()
        val natural = measurables.map { it.maxIntrinsicWidth(constraints.maxHeight) }
        val room = constraints.maxWidth - gap * (measurables.size - 1)
        val total = natural.sum()
        val widths = if (total <= room) natural else natural.map { (it - (total - room).toLong() * it / total).toInt() }
        val placeables = measurables.mapIndexed { i, m -> m.measure(constraints.copy(minWidth = 0, maxWidth = widths[i])) }
        val height = placeables.maxOf { it.height }
        layout(constraints.maxWidth, height) {
            var x = 0
            placeables.forEach { p -> p.place(x, (height - p.height) / 2); x += p.width + gap }
        }
    }
}
