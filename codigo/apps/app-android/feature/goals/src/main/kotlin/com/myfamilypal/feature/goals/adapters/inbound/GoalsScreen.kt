package com.myfamilypal.feature.goals.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.components.LocalMfpSheetTexts
import com.myfamilypal.core.designsystem.components.MfpRereadOnReconnect
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpDateField
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpSegmented
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpOneColumn
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.LocalMfpNotice
import com.myfamilypal.feature.goals.R
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalProgress
import com.myfamilypal.feature.goals.domain.GoalRules
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.MeasureGroup
import com.myfamilypal.feature.goals.domain.MemberKind
import com.myfamilypal.feature.goals.domain.Metric
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import kotlin.math.abs
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.launch
import java.text.Normalizer
import java.util.Locale

/** Receives the ViewModel effects: navigation and Snackbar. */
@Composable
internal fun CollectHealthEffects(effects: Flow<HealthEffect>, snackbar: SnackbarHostState, onSaid: (HealthMessage) -> Unit = {}) {
    val navigator = LocalMfpNavigator.current
    val notice = LocalMfpNotice.current
    val loc = locale()
    val created = stringResource(R.string.goals_created, "%s")
    val recorded = stringResource(R.string.progress_recorded, "%s")
    val recordedNoGoal = stringResource(R.string.progress_recorded_no_goal)
    val goalUpdated = stringResource(R.string.goals_updated)
    val goalCompleted = stringResource(R.string.goals_completed_notice)
    val goalArchived = stringResource(R.string.goals_archived_notice)
    val goalReactivated = stringResource(R.string.goals_reactivated_notice)
    val goalDeleted = stringResource(R.string.goals_deleted_notice)
    val entryDeleted = stringResource(R.string.progress_entry_deleted)
    val notSaved = stringResource(R.string.common_network)
    fun text(m: HealthMessage): String = when (m) {
        is HealthMessage.GoalCreated -> created.replace("%s", m.title)
        is HealthMessage.Recorded -> if (m.remaining != null && m.remaining > 0) recorded.replace("%s", formatValue(m.metric, m.remaining, loc, measured = false)) else recordedNoGoal
        HealthMessage.GoalUpdated -> goalUpdated
        HealthMessage.GoalCompleted -> goalCompleted
        HealthMessage.GoalArchived -> goalArchived
        HealthMessage.GoalReactivated -> goalReactivated
        HealthMessage.GoalDeleted -> goalDeleted
        HealthMessage.EntryDeleted -> entryDeleted
        HealthMessage.NotSaved -> notSaved
    }
    LaunchedEffect(effects) {
        // Not waited for: a tap on another goal opens it with the notice still on the screen.
        fun say(message: HealthMessage) {
            snackbar.currentSnackbarData?.dismiss()
            launch { snackbar.showSnackbar(text(message)) }
        }
        effects.collect { effect ->
            when (effect) {
                is HealthEffect.Navigate -> navigator.navigate(effect.route)
                is HealthEffect.Replace -> navigator.replace(effect.route)
                HealthEffect.Back -> navigator.back()
                is HealthEffect.BackSaying -> {
                    notice(text(effect.message))
                    navigator.back()
                }
                is HealthEffect.Snackbar -> {
                    onSaid(effect.message)
                    say(effect.message)
                }
            }
        }
    }
}

/**
 * What could not be read: the person tries again from here, never a dead end (RN-APP-DADOS-007, DIV-2098). Without a
 * connection it says so, and it reads again on its own when the connection returns (RF-APP-DADOS-003, DIV-2768).
 */
@Composable
internal fun LoadFailed(onRetry: () -> Unit) {
    MfpRereadOnReconnect(onRetry)
    MfpEmptyState(
        stringResource(if (LocalMfpOnline.current) R.string.goals_error else R.string.data_offline_action),
        tone = MfpTone.Danger,
        actions = { MfpButton(stringResource(R.string.common_retry), onRetry, modifier = Modifier.fillMaxWidth()) },
    )
}

private val CARD_LEAVES = setOf(HealthMessage.GoalCompleted, HealthMessage.GoalArchived, HealthMessage.GoalReactivated, HealthMessage.GoalDeleted)

/** Objetivos (RF-SAU-OBJETIVO-001..007): list by status, create in 3 steps, edit, actions sheet and dialogs. */
@Composable
fun GoalsRoute(memberId: String?, viewModel: GoalsViewModel = hiltViewModel(), create: Boolean = false) {
    LaunchedEffect(memberId) { viewModel.start(memberId, create) }
    val snapshot by viewModel.snapshot.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    // The card of the goal leaves the tab, and the screen reader had its place there: it goes to the title (DIV-2659).
    var cardsGone by remember { mutableStateOf<Int?>(null) }
    CollectHealthEffects(viewModel.effect, snackbar, onSaid = { if (it in CARD_LEAVES) cardsGone = (cardsGone ?: 0) + 1 })
    when (val s = snapshot) {
        is Load.Ready -> GoalsScreen(viewModel, s.value, snackbar, cardsGone)
        // The section selector stays while the screen loads and when it fails: the way to the other sections is never lost.
        is Load.Failed -> HealthFrame(stringResource(R.string.goals_title), snackbar, overline = stringResource(R.string.nav_health)) {
            SectionTabs(HealthSection.Goals, null, null)
            LoadFailed(viewModel::retry)
        }
        // First load with nothing stored: the skeleton of the list after 300 ms (RN-APP-DADOS-007).
        Load.Loading -> HealthFrame(stringResource(R.string.goals_title), snackbar, overline = stringResource(R.string.nav_health)) {
            SectionTabs(HealthSection.Goals, null, null)
            MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
        }
    }
}

@Composable
private fun GoalsScreen(vm: GoalsViewModel, s: HealthSnapshot, snackbar: SnackbarHostState, cardsGone: Int?) {
    val create by vm.create.collectAsStateWithLifecycle()
    val edit by vm.edit.collectAsStateWithLifecycle()
    val tab by vm.tab.collectAsStateWithLifecycle()
    val sheetGoal by vm.sheetGoal.collectAsStateWithLifecycle()
    val dialog by vm.dialog.collectAsStateWithLifecycle()
    val busy by vm.busy.collectAsStateWithLifecycle()
    val selectedId by vm.memberId.collectAsStateWithLifecycle()
    val member = s.member(selectedId ?: s.viewerId) ?: s.viewer
    val overline = if (member.id == s.viewerId) stringResource(R.string.nav_health) else stringResource(R.string.health_overline_member, member.name)
    val loc = locale()

    val form = create
    val editing = edit
    when {
        form != null -> {
            val metric = vm.metricOf(form)
            // The system back does what the arrow does: one step, and what was typed stays (RN-SAU-OBJETIVO-010, DIV-2656).
            BackHandler(onBack = vm::back)
            val title = if (form.titleEdited) form.title else defaultTitle(form.type, metric, form.initial, form.target, loc)
            HealthFrame(
                title = stringResource(R.string.goals_new),
                snackbar = snackbar,
                overline = overline,
                onBack = vm::back,
                dock = {
                    if (form.step == 3) HealthDock(stringResource(R.string.goals_create), { vm.submitCreate(title) }, enabled = !busy)
                    else HealthDock(stringResource(R.string.common_continue), vm::next, enabled = form.step == 1 || metric != null)
                },
            ) {
                Header(vm, s, member)
                // proto-form-col sx-opt: the step and its fields 10 apart.
                FormColumn {
                    val stepName = stringResource(listOf(R.string.goals_step_type, R.string.goals_step_measure, R.string.goals_step_values)[form.step - 1])
                    StepLabel(stringResource(R.string.health_step, vm.stepNumber(form).toString(), vm.totalSteps(form).toString(), stepName))
                    when (form.step) {
                        1 -> TypeStep(form) { t -> vm.updateCreate { it.copy(type = t) } }
                        2 -> if (form.type == GoalType.Performance) PerformanceStep(form, vm) else MeasureStep(form, vm, s, member)
                        else -> ValuesStep(form, metric, title, s, member, vm::updateCreate)
                    }
                }
            }
        }
        editing != null -> {
            val goal = s.goal(editing.first)
            val leave = leaveEdit(vm, busy)
            BackHandler(onBack = leave)
            HealthFrame(
                title = stringResource(R.string.goals_edit_title),
                snackbar = snackbar,
                overline = overline,
                onBack = leave,
                dock = { HealthDock(stringResource(R.string.common_save), vm::saveEdit, enabled = !busy) },
            ) {
                Header(vm, s, member)
                if (goal != null) FormColumn { EditFields(editing.second, goal, vm::updateEdit) }
            }
        }
        else -> GoalsList(vm, s, member, tab, overline, snackbar, cardsGone)
    }

    sheetGoal?.let { id -> s.goal(id)?.let { GoalActionsSheet(it, vm) } }
    GoalDialogs(dialog, s, vm, busy)
}

/** Section tabs and member chips (and the guardian banner) above every state of the screen. */
@Composable
private fun Header(vm: GoalsViewModel, s: HealthSnapshot, member: HealthMember) {
    SectionTabs(HealthSection.Goals, member.id, s.viewerId)
    val visible = HealthAccess.visibleMembers(s)
    if (visible.size > 1) MemberChips(visible, member.id, s.viewerId) { vm.selectMember(it.id) }
}

@Composable
private fun GoalsList(vm: GoalsViewModel, s: HealthSnapshot, member: HealthMember, tab: GoalStatus, overline: String, snackbar: SnackbarHostState, cardsGone: Int?) {
    val all = s.goalsOf(member.id)
    val goals = vm.goals(s)
    val canManage = vm.canManage(member.id)
    val sheetGoal by vm.sheetGoal.collectAsStateWithLifecycle()
    // As in the prototype, a dialog takes the dock's place: the list shows no "Novo objetivo" behind it.
    val dialog by vm.dialog.collectAsStateWithLifecycle()
    val dockLabel = when {
        all.isEmpty() -> stringResource(R.string.goals_create_first)
        member.kind == MemberKind.Dependent && member.id != s.viewerId -> stringResource(R.string.goals_new_for, member.name)
        else -> stringResource(R.string.goals_new)
    }
    HealthFrame(
        wideBottom = 84.dp,
        titleReaderTurn = cardsGone,
        title = stringResource(R.string.goals_title),
        snackbar = snackbar,
        overline = overline,
        dock = if (canManage && dialog == null) ({ HealthDock(dockLabel, vm::startCreate) }) else null,
        dimmed = sheetGoal != null,
    ) {
        Header(vm, s, member)
        if (HealthAccess.isGuardian(s.viewer, member)) {
            MfpBanner(stringResource(R.string.goals_guardian_banner, member.name), tone = MfpTone.Info, icon = InfoGlyph)
        }
        if (all.isEmpty()) {
            MfpEmptyState(
                title = stringResource(R.string.goals_empty_title),
                body = stringResource(R.string.goals_empty_body),
                icon = ChartGlyph,
                module = MfpModule.Saude,
            )
            return@HealthFrame
        }
        // The status control appears when the member has closed goals to browse (Concluídos, Arquivados).
        if (all.any { it.status != GoalStatus.Active }) {
            MfpSegmented(
                items = listOf(stringResource(R.string.goals_tab_active), stringResource(R.string.goals_tab_completed), stringResource(R.string.goals_tab_archived)),
                selected = tab.ordinal,
                onSelect = { vm.selectTab(GoalStatus.entries[it]) },
                label = stringResource(R.string.goals_status_label),
            )
        }
        GoalGrid(goals) { p -> GoalCard(p, onClick = { vm.openGoal(p.goal.id) }, onActions = { vm.openActions(p.goal.id) }.takeIf { canManage }) }
        if (tab == GoalStatus.Archived) {
            Text(stringResource(R.string.goals_archived_hint), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
        }
    }
}

/** Cards in one column on the phone and two from 600 dp (sx-grid). */
@Composable
private fun GoalGrid(goals: List<GoalProgress>, card: @Composable (GoalProgress) -> Unit) {
    val columns = if (windowWidth() >= 600 && !mfpOneColumn()) 2 else 1
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        goals.chunked(columns).forEach { row ->
            Row(Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { p -> Column(Modifier.weight(1f).fillMaxHeight()) { card(p) } }
                repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

/** The kind shown in the meta line: the measure's name, or "Desempenho". */
@Composable
internal fun goalKind(goal: Goal): String = when (goal.metric) {
    is CatalogMetric -> metricName(goal.metric)
    is PerformanceMetric -> stringResource(R.string.goals_type_performance)
}

/** Goal card (.sx-goal): title and badge, meta, current value, progress and "faltam". */
@Composable
private fun GoalCard(p: GoalProgress, onClick: () -> Unit, onActions: (() -> Unit)?) {
    val c = MfpTheme.colors
    val loc = locale()
    val goal = p.goal
    val actionsLabel = stringResource(R.string.common_more_actions)
    val meta = when (goal.status) {
        GoalStatus.Active -> goal.deadline?.let { stringResource(R.string.goals_due, shortDate(it, loc)) } ?: stringResource(R.string.goals_no_deadline)
        GoalStatus.Completed -> stringResource(R.string.goals_completed_on, shortDate(goal.statusChangedAt?.atZone(java.time.ZoneId.systemDefault())?.toLocalDate() ?: goal.initialDate, loc))
        GoalStatus.Archived -> stringResource(R.string.goals_archived_on, shortDate(goal.statusChangedAt?.atZone(java.time.ZoneId.systemDefault())?.toLocalDate() ?: goal.initialDate, loc))
    }
    val badge = when {
        goal.status == GoalStatus.Completed -> stringResource(R.string.goals_completed)
        goal.status == GoalStatus.Archived -> stringResource(R.string.goals_archived)
        p.reached -> stringResource(R.string.goals_target_reached)
        else -> null
    }
    val trailing = when {
        goal.status == GoalStatus.Completed -> stringResource(R.string.goals_completed_lower)
        goal.status == GoalStatus.Archived -> stringResource(R.string.goals_archived_lower)
        p.reached -> stringResource(R.string.goals_target_reached_lower)
        else -> stringResource(R.string.goals_remaining, formatValue(goal.metric, p.remaining, loc, measured = false))
    }
    val percent = "${p.percent}%"
    MfpCard(
        modifier = Modifier.fillMaxHeight().semantics {
            if (onActions != null) customActions = listOf(CustomAccessibilityAction(actionsLabel) { onActions(); true })
        },
        onClick = onClick,
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            // sx-goal__top (r11): title and meta take the space left and may wrap; the badge never shrinks.
            Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Column(Modifier.weight(1f)) {
                    Text(goal.title, style = MaterialTheme.typography.titleMedium.copy(fontSize = 16.sp, lineHeight = 20.8.sp), color = c.textPrimary)
                    Text(
                        stringResource(R.string.health_join_dot, goalKind(goal), meta),
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 17.55.sp, fontWeight = FontWeight.Normal),
                        color = c.textSecondary,
                        modifier = Modifier.padding(top = 2.dp),
                    )
                }
                if (badge != null) MfpBadge(badge, tone = if (goal.status == GoalStatus.Archived) MfpTone.Neutral else MfpTone.Success)
            }
            NowValue(formatMeasured(goal.metric, p.current, loc), goal.metric.shownSymbol)
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                MfpProgressBar(stringResource(R.string.goals_progress_label, goal.title, percent), value = p.percent / 100f, module = MfpModule.Saude, showLabel = false)
                ProgressTexts {
                    Text(stringResource(R.string.goals_percent_done, percent), style = ProgressLabel, color = c.textSecondary, modifier = Modifier.padding(end = 8.dp))
                    Text(trailing, style = ProgressLabel, color = c.textSecondary)
                }
            }
        }
    }
}

/** The two texts under a progress bar, at the ends of the line; the second goes below when both do not fit, 8 apart at least (DIV-2657). */
@Composable
internal fun ProgressTexts(modifier: Modifier = Modifier, texts: @Composable () -> Unit) =
    FlowRow(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { texts() }

internal val ProgressLabel @Composable get() = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Medium)

/** Info glyph of the banners (M12 11v5M12 8v.5 + circle). */
internal val InfoGlyph by lazy { com.myfamilypal.core.designsystem.components.mfpStrokeIcon("HealthInfo", "M12 11v5M12 8v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0") }

// ---------------------------------------------------------------------------------------------- create

@Composable
private fun TypeStep(form: GoalForm, onType: (GoalType) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        MfpCheckboxCard(
            label = stringResource(R.string.goals_type_body_weight),
            description = stringResource(R.string.goals_type_body_weight_help, withUnit("78", "kg")),
            checked = form.type == GoalType.BodyWeight,
            onCheckedChange = { onType(GoalType.BodyWeight) },
        )
        MfpCheckboxCard(
            label = stringResource(R.string.goals_type_measurement),
            description = stringResource(R.string.goals_type_measurement_help),
            checked = form.type == GoalType.BodyMeasure,
            onCheckedChange = { onType(GoalType.BodyMeasure) },
        )
        MfpCheckboxCard(
            label = stringResource(R.string.goals_type_performance),
            description = stringResource(R.string.goals_type_performance_help),
            checked = form.type == GoalType.Performance,
            onCheckedChange = { onType(GoalType.Performance) },
        )
    }
}

@Composable
private fun PerformanceStep(form: GoalForm, vm: GoalsViewModel) {
    MfpField(stringResource(R.string.goals_performance_name), form.performanceName, { v -> vm.updateCreate { it.copy(performanceName = v.take(GoalRules.TITLE_MAX)) } })
    MfpField(stringResource(R.string.goals_performance_unit), form.performanceUnit, { v -> vm.updateCreate { it.copy(performanceUnit = v.take(12)) } })
}

private fun String.folded(): String = Normalizer.normalize(this, Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase(Locale.ROOT)

/** Measure step: search, the prototype's shortlist by group and "Ver as 25 medidas" (the whole catalog by group). */
@Composable
private fun MeasureStep(form: GoalForm, vm: GoalsViewModel, s: HealthSnapshot, member: HealthMember) {
    val tag = catalogLocale()
    SearchBox(form.search, { v -> vm.updateCreate { it.copy(search = v) } }, stringResource(R.string.goals_search_measure))
    val measures = MeasureCatalog.measures.filter { it.active && it.id != GoalsViewModel.WEIGHT }
    val groups: List<Pair<String, List<String>>> = if (form.search.isBlank() && !form.allMeasures) {
        listOf(
            groupName(MeasureGroup.Circumference) to GoalsViewModel.SHORTLIST.take(3),
            stringResource(R.string.goals_group_composition_skinfolds) to GoalsViewModel.SHORTLIST.drop(3),
        )
    } else {
        val query = form.search.folded()
        measures.filter { query.isBlank() || it.names.pick(tag).folded().contains(query) }
            .groupBy { it.group }
            .map { (g, list) -> groupName(g) to list.map { it.id } }
    }
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        groups.forEach { (name, ids) ->
            GroupLabel(name)
            ids.forEach { id ->
                MfpCheckboxCard(
                    label = measureName(id),
                    description = lastEntryText(s, member, id),
                    checked = form.measureId == id,
                    onCheckedChange = { vm.updateCreate { f -> f.copy(measureId = id) } },
                )
            }
        }
    }
    if (form.search.isBlank() && !form.allMeasures) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
            com.myfamilypal.core.designsystem.components.MfpButton(
                stringResource(R.string.goals_view_all_measures, measures.size + 1),
                { vm.updateCreate { it.copy(allMeasures = true) } },
                style = com.myfamilypal.core.designsystem.components.MfpButtonStyle.Text,
            )
        }
    }
}

@Composable
private fun lastEntryText(s: HealthSnapshot, member: HealthMember, measureId: String): String {
    val loc = locale()
    val metric = CatalogMetric(measureId)
    val last = s.history(member.id, metric).firstOrNull() ?: return stringResource(R.string.goals_no_entries)
    val value = formatValue(metric, last.value, loc)
    return if (last.source == EntrySource.EstimatedFromSkinfolds) stringResource(R.string.goals_last_estimated, value, shortDate(last.date, loc))
    else stringResource(R.string.goals_last_entry, value, shortDate(last.date, loc))
}

/**
 * Generated title until the person edits it: "Chegar a 78 kg" (weight and performance) or, for a body measure,
 * "Reduzir a cintura para 86 cm" / "Aumentar o braço contraído direito para 40 cm" (RF-SAU-OBJETIVO-002, DIV-012).
 */
@Composable
private fun defaultTitle(type: GoalType, metric: Metric?, initial: String, target: String, loc: Locale): String {
    val value = parseDecimal(target, loc) ?: return ""
    val unit = metric?.shownSymbol ?: return ""
    val formatted = withUnit(formatNumber(value, loc), unit)
    if (type != GoalType.BodyMeasure || metric !is CatalogMetric) return stringResource(R.string.goals_default_name_reach, formatted)
    val subject = measureSubject(metricName(metric).withoutUnitSuffix(), loc)
    val start = parseDecimal(initial, loc)
    return if (start != null && value > start) stringResource(R.string.goals_default_name_measure_increase, subject, formatted)
    else stringResource(R.string.goals_default_name_measure, subject, formatted)
}

@Composable
private fun fieldError(code: String?): String? = when (code) {
    null -> null
    HealthErrors.TARGET_EQUALS_INITIAL -> stringResource(R.string.goals_error_target_equals_start)
    HealthErrors.PAST_DEADLINE -> stringResource(R.string.goals_error_deadline_past)
    HealthErrors.FUTURE_DATE -> stringResource(R.string.progress_error_future_date)
    else -> stringResource(R.string.progress_error_positive)
}

@Composable
private fun ValuesStep(form: GoalForm, metric: Metric?, title: String, s: HealthSnapshot, member: HealthMember, update: ((GoalForm) -> GoalForm) -> Unit) {
    val loc = locale()
    val unit = metric?.shownSymbol
    val history = metric?.let { s.history(member.id, it) }.orEmpty()
    val latest = history.firstOrNull()
    val initial = parseDecimal(form.initial, loc)
    val target = parseDecimal(form.target, loc)
    MfpField(
        label = stringResource(R.string.goals_start_value),
        value = form.initial,
        onValueChange = { v -> update { it.copy(initial = v) } },
        kind = MfpFieldKind.Decimal,
        unit = unit,
        help = latest?.let { stringResource(R.string.goals_start_value_help, shortDate(it.date, loc)) },
        error = fieldError(form.errors["initial"]),
    )
    val delta = if (initial != null && target != null && initial != target) withUnit(formatNumber(abs(initial - target), loc), unit ?: "") else null
    MfpField(
        label = stringResource(R.string.goals_target),
        value = form.target,
        onValueChange = { v -> update { it.copy(target = v) } },
        kind = MfpFieldKind.Decimal,
        unit = unit,
        help = delta?.let { if (target!! < initial!!) stringResource(R.string.goals_reduce_by, it) else stringResource(R.string.goals_increase_by, it) },
        error = fieldError(form.errors["target"]),
    )
    MfpDateField(
        label = stringResource(R.string.goals_deadline),
        value = form.deadline,
        onValueChange = { d -> update { it.copy(deadline = d) } },
        optionalLabel = stringResource(R.string.common_optional),
        error = fieldError(form.errors["deadline"]),
        dismissLabel = stringResource(R.string.common_cancel),
        today = s.today,
        todayLabel = stringResource(R.string.goals_date_today),
        yesterdayLabel = stringResource(R.string.goals_date_yesterday),
    )
    MfpField(
        label = stringResource(R.string.goals_name),
        value = title,
        onValueChange = { v -> update { it.copy(title = v.take(GoalRules.TITLE_MAX), titleEdited = true) } },
        maxLength = GoalRules.TITLE_MAX,
        error = form.errors["title"]?.let { stringResource(R.string.goals_name) },
    )
    // The entries before the start: all of them, less the latest when it is the start (RN-SAU-PROGRESSO-008).
    val previous = if (latest != null && initial == latest.value) history.size - 1 else history.size
    if (previous > 0 && metric != null) {
        Text(
            stringResource(R.string.goals_previous_entries, previous.toString(), (if (metric is PerformanceMetric) metric.name else metricName(metric)).lowerFirst(loc)),
            style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp),
            color = MfpTheme.colors.textSecondary,
        )
    }
}

/**
 * "Voltar" of the edition, on the screen or the gesture (RN-SAU-OBJETIVO-012): with something changed it asks first, with
 * the texts of the sheets; while it is being saved it waits, as a sheet does.
 */
@Composable
internal fun leaveEdit(vm: HealthViewModel, busy: Boolean): () -> Unit {
    val texts = LocalMfpSheetTexts.current
    var asking by rememberSaveable { mutableStateOf(false) }
    if (asking) MfpDialog(
        title = texts.discardTitle,
        confirm = texts.discard,
        onConfirm = { asking = false; vm.cancelEdit() },
        dismiss = texts.keepEditing,
        onDismiss = { asking = false },
        danger = true,
    )
    return { if (!busy) { if (vm.editChanged()) asking = true else vm.cancelEdit() } }
}

/** Edit (RF-SAU-OBJETIVO-004): the initial value is read only; target, deadline and title change. */
@Composable
internal fun EditFields(form: GoalForm, goal: Goal, update: ((GoalForm) -> GoalForm) -> Unit) {
    val loc = locale()
    MfpField(
        label = stringResource(R.string.goals_start_value),
        value = withUnit(formatMeasured(goal.metric, goal.initialValue, loc), goal.metric.shownSymbol),
        onValueChange = {},
        enabled = false,
        help = stringResource(R.string.goals_start_value_locked_help),
    )
    MfpField(
        label = stringResource(R.string.goals_target),
        value = form.target,
        onValueChange = { v -> update { it.copy(target = v) } },
        kind = MfpFieldKind.Decimal,
        unit = goal.metric.shownSymbol,
        error = fieldError(form.errors["target"]),
    )
    MfpDateField(
        label = stringResource(R.string.goals_deadline),
        value = form.deadline,
        onValueChange = { d -> update { it.copy(deadline = d) } },
        optionalLabel = stringResource(R.string.common_optional),
        dismissLabel = stringResource(R.string.common_cancel),
    )
    MfpField(
        label = stringResource(R.string.goals_name),
        value = form.title,
        onValueChange = { v -> update { it.copy(title = v.take(GoalRules.TITLE_MAX)) } },
        maxLength = GoalRules.TITLE_MAX,
        error = form.errors["title"]?.let { stringResource(R.string.goals_name) },
    )
}

// ---------------------------------------------------------------------------------------------- sheet and dialogs

/** One option of an actions sheet: outlined row (radius 16), title and optional help; delete in danger. */
@Composable
internal fun SheetOption(title: String, onClick: () -> Unit, help: String? = null, danger: Boolean = false, icon: ImageVector? = null) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Row(
        Modifier.fillMaxWidth().heightIn(min = 64.dp).background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape)
            .clickable(role = Role.Button, onClick = onClick).padding(horizontal = if (icon != null) 15.dp else 26.dp, vertical = 11.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        // mfp-list-item__icon: the 44dp tile with the 22dp glyph; danger-bg and danger-fg for deleting.
        if (icon != null) MfpListItemIcon(icon, danger = danger)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold, lineHeight = 20.8.sp), color = if (danger) c.dangerFg else c.textPrimary)
            if (help != null) Text(help, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
        }
    }
}


/** Actions of a goal (RF-SAU-OBJETIVO-004/-005/-006). */
@Composable
internal fun GoalActionsSheet(goal: Goal, vm: HealthViewModel) {
    MfpSheet(onDismiss = vm::closeActions, dimBehind = false, title = goal.title, closeLabel = stringResource(R.string.common_close)) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (goal.status == GoalStatus.Active) {
                SheetOption(stringResource(R.string.goals_action_edit), { vm.startEdit(goal.id) }, icon = EditGlyph)
                SheetOption(stringResource(R.string.goals_complete), { vm.complete(goal.id) }, icon = CompleteGlyph)
                SheetOption(stringResource(R.string.goals_archive), { vm.archive(goal.id) }, help = stringResource(R.string.goals_archive_help), icon = ArchiveGlyph)
            } else {
                SheetOption(stringResource(R.string.goals_reactivate), { vm.reactivate(goal.id) }, icon = ReactivateGlyph)
            }
            if (vm.ready()?.let { HealthAccess.canDeleteGoal(it.viewer, it.member(goal.memberId) ?: it.viewer) } == true) {
                SheetOption(stringResource(R.string.common_delete), { vm.requestDelete(goal.id) }, danger = true, icon = SheetTrashGlyph)
            }
        }
    }
}

@Composable
internal fun GoalDialogs(dialog: GoalDialog?, s: HealthSnapshot, vm: HealthViewModel, busy: Boolean) {
    val loc = locale()
    when (dialog) {
        null -> Unit
        is GoalDialog.Reached -> s.goal(dialog.goalId)?.let { goal ->
            MfpDialog(
                title = stringResource(R.string.goals_reached_title, formatValue(goal.metric, goal.target, loc, measured = false)),
                body = stringResource(R.string.goals_reached_body, goal.title),
                confirm = stringResource(R.string.goals_complete_goal),
                dismiss = stringResource(R.string.common_not_now),
                onConfirm = vm::acceptReached,
                onDismiss = vm::dismissDialog,
                busy = busy,
            )
        }
        is GoalDialog.Delete -> s.goal(dialog.goalId)?.let { goal ->
            val count = goal.entryCount
            if (GoalRules.deleteConfirmation(count) == GoalRules.DeleteConfirmation.Simple) {
                MfpDialog(
                    title = stringResource(R.string.goals_delete_title, goal.title),
                    body = stringResource(R.string.goals_delete_simple_body),
                    confirm = stringResource(R.string.common_delete),
                    dismiss = stringResource(R.string.common_cancel),
                    onConfirm = vm::confirmDelete,
                    onDismiss = vm::dismissDialog,
                    danger = true,
                    busy = busy,
                )
            } else {
                val active = goal.status == GoalStatus.Active
                MfpDialog(
                    title = stringResource(R.string.goals_delete_title, goal.title),
                    body = stringResource(R.string.goals_delete_body, count.toString(), metricLabel(goal.metric).lowerFirst(loc)),
                    confirm = stringResource(R.string.common_delete),
                    dismiss = stringResource(R.string.common_cancel),
                    onConfirm = vm::confirmDelete,
                    onDismiss = vm::dismissDialog,
                    // "Arquivar" offers the way out that keeps the history (RN-SAU-OBJETIVO-007).
                    other = if (active) stringResource(R.string.goals_archive) else null,
                    onOther = { vm.archive(goal.id) },
                    danger = true,
                    busy = busy,
                    confirmEnabled = dialog.understood,
                ) {
                    MfpCheckbox(stringResource(R.string.goals_delete_confirm, count.toString()), dialog.understood, vm::setUnderstood)
                }
            }
        }
        is GoalDialog.DependentWarning -> s.member(dialog.memberId)?.let { m ->
            MfpDialog(
                title = stringResource(R.string.goals_dependent_warning_title, m.name),
                body = stringResource(R.string.goals_dependent_warning_body),
                confirm = stringResource(R.string.common_got_it),
                dismiss = stringResource(R.string.common_cancel),
                onConfirm = vm::acceptWarning,
                onDismiss = vm::dismissDialog,
            )
        }
    }
}

@Composable
internal fun metricLabel(metric: Metric): String = if (metric is PerformanceMetric) metric.name else metricName(metric)
