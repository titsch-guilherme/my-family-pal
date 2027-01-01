package com.myfamilypal.feature.workouts.adapters.inbound.session

import com.myfamilypal.core.designsystem.components.mfpOneColumn
import com.myfamilypal.feature.workouts.adapters.inbound.setTime
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpFixedPart
import com.myfamilypal.core.designsystem.components.mfpFixedPart
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpCardTitle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpMuscleLegend
import com.myfamilypal.core.designsystem.components.MfpMuscleMap
import com.myfamilypal.core.designsystem.components.MfpRecordPill
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpStat
import com.myfamilypal.core.designsystem.components.MfpStatGroup
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.adapters.inbound.clock
import com.myfamilypal.feature.workouts.adapters.inbound.joinedList
import com.myfamilypal.feature.workouts.adapters.inbound.kg
import com.myfamilypal.feature.workouts.adapters.inbound.loadLabel
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Strength
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionOrigin
import com.myfamilypal.feature.workouts.domain.session.SessionSummary
import java.time.LocalDate

/** ResumoTreino (route [MfpRoute.WorkoutSummary]). */
@Composable
fun WorkoutSummaryRoute(route: MfpRoute.WorkoutSummary, viewModel: WorkoutSummaryViewModel = hiltViewModel()) {
    LaunchedEffect(route) { viewModel.load(route) }
    WorkoutSummaryScreen(viewModel)
}

@Composable
fun WorkoutSummaryScreen(vm: WorkoutSummaryViewModel, snackbar: SnackbarHostState = remember { SnackbarHostState() }, leaveAfterSave: Boolean = true) {
    val state by vm.state.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    val res = LocalContext.current.resources
    LaunchedEffect(vm) {
        vm.effects.collect { e ->
            when (e) {
                is SummaryEffect.Replace -> navigator.replace(e.route)
                SummaryEffect.Back -> navigator.back()
                SummaryEffect.NotSaved -> snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.workouts_error), error = true))
                // Saved without network: the "Não sincronizada" banner on the summary says it (ResumoTreino · semRede).
                is SummaryEffect.Saved -> if (e.outcome.synced) {
                    val next = e.outcome.nextDay?.let { d -> e.outcome.nextWorkout?.let { res.getString(R.string.workouts_day_with_name, d.toString(), it) } ?: res.getString(R.string.workouts_day_n, d.toString()) }
                    val saved = next?.let { res.getString(R.string.summary_saved, it) } ?: res.getString(R.string.summary_saved_plain)
                    // The session was saved, the workout was not updated: the person has to know both.
                    snackbar.showSnackbar(if (e.outcome.workoutChanged) "${res.getString(R.string.summary_saved_plain)} ${res.getString(R.string.summary_workout_edited)}" else saved)
                    if (leaveAfterSave) navigator.back()
                }
            }
        }
    }
    val ui = (state as? SummaryLoad.Ready)?.ui
    // The summary is the last page of the session: "voltar" goes to the exercises until the workout is saved.
    BackHandler(enabled = ui != null && ui.saved == null, onBack = vm::backToWorkout)
    SessionBox {
        var dockHeight by remember { mutableIntStateOf(0) }
        if (ui != null) SummaryContent(ui, vm) { dockHeight = it } else SessionLoadState(failed = state is SummaryLoad.Missing, onRetry = vm::retry, onBack = navigator::back)
        // rs-snack--dock: 24 above the dock, which already has the system bar in it (DIV-2736).
        val overDock = with(LocalDensity.current) { dockHeight.toDp() }
        MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(start = 16.dp, end = 16.dp, bottom = overDock + 24.dp))
        if (ui != null) when (ui.dialog) {
            SummaryDialog.Incomplete -> MfpDialog(
                title = stringResource(R.string.summary_incomplete_title, ui.summary.doneSets, ui.summary.totalSets),
                body = stringResource(R.string.summary_incomplete_body, joinedList(ui.summary.unfinished)),
                confirm = stringResource(R.string.summary_save_anyway),
                onConfirm = vm::save,
                dismiss = stringResource(R.string.summary_back_to_workout),
                onDismiss = vm::backToWorkout,
                dismissOnScrim = false,
            )
            SummaryDialog.Discard -> MfpDialog(
                title = stringResource(R.string.summary_discard_title),
                body = ui.plan.day?.let { stringResource(R.string.summary_discard_body, stringResource(R.string.workouts_day_n, it)) },
                confirm = stringResource(R.string.common_discard),
                onConfirm = vm::discard,
                dismiss = stringResource(R.string.common_cancel),
                onDismiss = vm::closeDialog,
                danger = true,
            )
            null -> Unit
        }
    }
}

@Composable
private fun SummaryContent(ui: SummaryUi, vm: WorkoutSummaryViewModel, onDockHeight: (Int) -> Unit) {
    val c = MfpTheme.colors
    val s = ui.session
    val sum = ui.summary
    val compact = mfpCompactWindow()
    val margin = if (compact) 16.dp else 24.dp
    Column(Modifier.fillMaxSize().statusBarsPadding()) {
        SummaryTopBar(s.workoutName, ui.date, stringResource(R.string.summary_back_to_workout), vm::backToWorkout, margin, Modifier.align(Alignment.CenterHorizontally))
        val offline = ui.saved?.synced == false
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth().swipePages(vm::backToWorkout, {}), contentAlignment = Alignment.TopCenter) {
            val wide = maxWidth >= 840.dp && !mfpOneColumn()
            Column(
                Modifier.widthIn(max = 720.dp + margin * 2).fillMaxWidth().verticalScroll(rememberScrollState()).padding(start = margin, end = margin, top = 4.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                if (!s.free) SessionSteps(s, page = null, label = stringResource(R.string.summary_page_label), onSelect = { if (it < s.exercises.size) vm.toExercise(it) })
                if (offline) {
                    MfpBanner(stringResource(R.string.summary_offline, stringResource(R.string.session_not_synced)), tone = MfpTone.Warning, icon = SessionGlyphs.WifiOff)
                }
                val pending = sum.canSave && !sum.complete
                Column {
                    SummaryTitle(stringResource(if (!sum.canSave) R.string.summary_empty_title else if (pending) R.string.summary_title_pending else R.string.summary_title))
                    val sub = when {
                        !sum.canSave -> stringResource(R.string.summary_empty_body)
                        pending -> if (sum.unfinished.size == 1) stringResource(R.string.summary_pending_body, sum.unfinished.first()) else stringResource(R.string.summary_incomplete_body, joinedList(sum.unfinished))
                        else -> praise(ui.context.member.name, sum)
                    }
                    // Without network after a restart the name is not known: no greeting with a blank.
                    if (!sum.canSave || pending || ui.context.member.name.isNotEmpty()) SummarySubtitle(sub)
                    if (pending) Text(stringResource(R.string.session_step_partial, sum.doneSets, sum.totalSets), color = c.warningFg, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 19.6.sp, fontWeight = FontWeight.Bold), modifier = Modifier.padding(top = 4.dp))
                }
                SummaryNumbers(sum, compact, wide) { m -> ExerciseList(ui, vm, m) }
                // ResumoTreino · semRede: after the offline save, only the banner and "Pronto" (nothing left to decide).
                if (sum.canSave && !offline) BeforeSave(ui, vm)
            }
        }
        // mfp-action-dock: discard + save (save unavailable without sets, RN-SAU-EXECUCAO-008).
        Row(
            Modifier.fillMaxWidth().onSizeChanged { onDockHeight(it.height) }.mfpFixedPart(MfpFixedPart.MainAction).background(c.bgApp).navigationBarsPadding().padding(start = margin, end = margin, top = 12.dp, bottom = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp, if (compact) Alignment.Start else Alignment.End),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (offline) {
                val navigator = LocalMfpNavigator.current
                MfpButton(stringResource(R.string.common_done), navigator::back, if (compact) Modifier.weight(1f) else Modifier.widthIn(min = 280.dp), large = true)
            } else {
                MfpIconButton(SessionGlyphs.Trash, stringResource(R.string.summary_discard_workout), vm::askDiscard, enabled = !ui.busy && ui.saved == null, style = MfpIconButtonStyle.Outline, large = true)
                MfpButton(
                    stringResource(R.string.summary_save),
                    vm::askSave,
                    if (compact) Modifier.weight(1f) else Modifier.widthIn(min = 280.dp),
                    enabled = sum.canSave,
                    busy = ui.busy,
                    large = true,
                )
            }
        }
    }
}

/** mfp-top-bar with the overline only: "Puxar 1 · terça, 8 de dezembro". */
@Composable
internal fun SummaryTopBar(workoutName: String, date: LocalDate, backLabel: String, onBack: () -> Unit, margin: Dp, modifier: Modifier = Modifier) {
    Row(modifier.mfpFixedPart(MfpFixedPart.TopBar).widthIn(max = 720.dp + margin * 2).fillMaxWidth().heightIn(min = 64.dp).padding(horizontal = margin, vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        MfpIconButton(MfpIcons.ChevronLeft, backLabel, onBack, style = MfpIconButtonStyle.Outline)
        val name = workoutName.ifEmpty { stringResource(R.string.workouts_free_workout) }
        Text(stringResource(R.string.health_join_dot, name, weekdayDate(date)), color = MfpTheme.colors.textSecondary, style = MaterialTheme.typography.labelMedium.copy(fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Medium))
    }
}

@Composable
internal fun SummaryTitle(text: String) = Text(
    text,
    color = MfpTheme.colors.textPrimary,
    style = MaterialTheme.typography.headlineLarge.copy(fontSize = 30.sp, lineHeight = 33.sp),
    modifier = Modifier.semantics { heading() },
)

@Composable
internal fun SummarySubtitle(text: String) =
    Text(text, color = MfpTheme.colors.textSecondary, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 19.6.sp), modifier = Modifier.padding(top = 6.dp))

/** "Mandou bem, Guilherme. Você bateu 2 recordes hoje." */
@Composable
internal fun praise(name: String, sum: SessionSummary): String =
    if (sum.records > 0) stringResource(R.string.summary_subtitle, name, recordsText(sum.records)) else stringResource(R.string.summary_subtitle_no_records, name)

/** The numbers, and the muscles beside the exercises ([list]) in the wide window. */
@Composable
internal fun SummaryNumbers(sum: SessionSummary, compact: Boolean, wide: Boolean, list: @Composable (Modifier) -> Unit) {
    MfpStatGroup(
        listOf(
            MfpStat(stringResource(R.string.summary_duration), "${sum.durationMinutes} ${stringResource(R.string.health_unit_minutes)}"),
            MfpStat(stringResource(R.string.summary_volume), kg(sum.volumeKg)),
            MfpStat(stringResource(R.string.summary_sets), sum.doneSets.toString()),
            MfpStat(stringResource(R.string.summary_records), sum.records.toString(), accent = sum.records > 0),
        ),
        columns = if (compact) 2 else 4,
    )
    val muscles: @Composable (Modifier) -> Unit = { m ->
        MfpCard(m) {
            MfpCardTitle(stringResource(R.string.summary_muscles_worked))
            val front = stringResource(R.string.health_map_front)
            val back = stringResource(R.string.health_map_back)
            MfpMuscleMap(muscleMap(sum.primaryMuscles, sum.secondaryMuscles), front, back, front, back, Modifier.padding(top = 4.dp))
            MfpMuscleLegend(stringResource(R.string.health_muscle_primary), stringResource(R.string.health_muscle_secondary))
        }
    }
    if (wide) {
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            muscles(Modifier.weight(1f))
            list(Modifier.weight(1f))
        }
    } else {
        muscles(Modifier.fillMaxWidth())
        list(Modifier.fillMaxWidth())
    }
}

/** What the workout would take, one line for each change (RN-SAU-EXECUCAO-006). */
@Composable
internal fun changeLines(changes: SessionChanges, workoutName: String): List<String> =
    changes.swaps.map { stringResource(R.string.summary_update_workout_help, it.from, it.to, workoutName) } +
        changes.added.map { stringResource(R.string.summary_change_added, it, workoutName) } +
        changes.sets.map { stringResource(R.string.health_join_dot, it.exercise, if (it.count == 1) stringResource(R.string.health_count_sets_one, it.count) else stringResource(R.string.health_count_sets, it.count)) } +
        changes.rests.map { stringResource(R.string.health_join_dot, it.exercise, stringResource(R.string.session_rest_chip, clock(it.seconds))) } +
        changes.supersets.map { stringResource(R.string.health_join_dot, stringResource(R.string.workouts_superset), joinedList(it)) } +
        changes.undone.map { stringResource(R.string.summary_change_superset_undone, joinedList(it)) } +
        if (changes.reordered) listOf(stringResource(R.string.summary_change_order)) else emptyList()

@Composable
private fun recordsText(n: Int): String = if (n == 1) stringResource(R.string.summary_count_records_one, n) else stringResource(R.string.summary_count_records, n)

@Composable
private fun ExerciseList(ui: SummaryUi, vm: WorkoutSummaryViewModel, modifier: Modifier) {
    if (!ui.summary.canSave) return
    val worked = ui.session.exercises.withIndex().filter { it.value.doneSets > 0 }
    WorkedExercises(worked, ui.showAll, vm::showAll, modifier) { i, e ->
        ExerciseCard(e, ui.editing?.takeIf { it.exercise == i }, onEdit = if (ui.saved == null) ({ set -> vm.editSet(i, set) }) else null) { x -> EditSet(e, x, vm) }
    }
}

/** "7 exercícios" and the card of each one: the first ones, then "Ver os outros N exercícios". */
@Composable
internal fun WorkedExercises(worked: List<IndexedValue<SessionExercise>>, all: Boolean, onShowAll: () -> Unit, modifier: Modifier, card: @Composable (Int, SessionExercise) -> Unit) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        val count = worked.size
        Text(
            if (count == 1) stringResource(R.string.workouts_count_exercises_one, count) else stringResource(R.string.workouts_count_exercises, count),
            style = MaterialTheme.typography.titleMedium,
            color = MfpTheme.colors.textPrimary,
            modifier = Modifier.semantics { heading() },
        )
        // The preview follows the workout order: the first exercises done, then "Ver os outros N exercícios" (r12).
        val shown = if (all) worked else worked.take(PREVIEW)
        shown.forEach { (i, e) -> card(i, e) }
        val others = count - shown.size
        if (!all && others > 0) {
            MfpButton(stringResource(R.string.summary_view_others, others), onShowAll, style = MfpButtonStyle.Text)
        }
    }
}

private const val PREVIEW = 4

/** rs-ex: the exercise with its sets (load × reps), records and estimated 1RM. A tap on a set opens its fields under the table. */
@Composable
internal fun ExerciseCard(e: SessionExercise, editing: SummaryEdit? = null, onEdit: ((Int) -> Unit)? = null, editor: @Composable (SummaryEdit) -> Unit = {}) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    val small = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium)
    val body = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.2.sp, fontFeatureSettings = "tnum")
    Column(Modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).padding(17.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(e.item.name, Modifier.weight(1f), color = c.textPrimary, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Bold))
            val sets = if (e.doneSets == 1) stringResource(R.string.health_count_sets_one, e.doneSets) else stringResource(R.string.health_count_sets, e.doneSets)
            val per = if (e.item.equipment == Equipment.DUMBBELL_PAIR) stringResource(R.string.health_join_dot, sets, stringResource(R.string.health_per_dumbbell)) else sets
            Text(per, color = c.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Normal))
        }
        // rs-swapped is a paragraph: 12 of margin above and below (the table's 8 collapses into it).
        val swapped = e.origin == SessionOrigin.Swapped && e.swappedFrom != null
        if (swapped) {
            Text(stringResource(R.string.summary_swapped_today, e.swappedFrom!!), color = c.infoFg, style = small, modifier = Modifier.padding(top = 12.dp))
        }
        val recordLabel = stringResource(R.string.health_record_badge)
        val rows = e.sets.withIndex().filter { it.value.done }.map { (i, set) ->
            val reps = set.reps ?: 0
            val text = if (e.isTime(set)) setTime(set.durationSeconds ?: 0)
            else if (e.item.logType == LogType.WeightReps && set.loadKg != null) stringResource(R.string.health_set_weight_reps, kg(set.loadKg), reps)
            else if (reps == 1) stringResource(R.string.health_count_reps_one, reps) else stringResource(R.string.health_count_reps, reps)
            val oneRm = Strength.epley(set.loadKg, set.reps)?.let(Strength::roundHalf)
            val est = when {
                oneRm != null -> kg(oneRm)
                (set.reps ?: 0) > 12 && (set.loadKg ?: 0.0) > 0 -> stringResource(R.string.summary_one_rm_over_reps, 12)
                else -> "—"
            }
            SummaryRow(i, text, set.record, est)
        }
        val heads = listOf(stringResource(R.string.health_col_set), stringResource(R.string.summary_col_weight_reps), stringResource(R.string.summary_col1rm))
        BoxWithConstraints(Modifier.fillMaxWidth().padding(top = if (swapped) 12.dp else 8.dp)) {
            // rs-sets: table-layout fixed, Série 44 and 1RM 112, the rest for load × reps. "Série" takes 2.5 times its 12 sp:
            // with a large font its column grows, as in the SetTable.
            val first = maxOf(44.dp, with(LocalDensity.current) { 12.sp.toDp() } * 2.55f)
            val widths = listOf(first, maxWidth - first - 112.dp, 112.dp)
            Column {
                Row(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
                    Text(heads[0], Modifier.width(widths[0]), color = c.textSecondary, style = small)
                    Text(heads[1], Modifier.width(widths[1]), color = c.textSecondary, style = small)
                    Text(heads[2], Modifier.width(widths[2]), color = c.textSecondary, style = small, textAlign = TextAlign.End)
                }
                rows.forEach { r ->
                    HorizontalDivider(color = c.borderDefault)
                    Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text((r.set + 1).toString(), Modifier.width(widths[0]), color = c.textPrimary, style = body)
                        val edit = stringResource(R.string.summary_edit_set, r.set + 1)
                        // As in the prototype, "Recorde" goes below the set when it does not fit beside it.
                        FlowRow(
                            Modifier.width(widths[1]).then(if (onEdit != null) Modifier.clickable(role = Role.Button, onClickLabel = edit) { onEdit(r.set) }.heightIn(min = 44.dp) else Modifier),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
                            itemVerticalAlignment = Alignment.CenterVertically,
                        ) {
                            // The underline says the set can be corrected (RF-SAU-EXECUCAO-007 C06).
                            Text(r.text, color = c.textPrimary, style = body, modifier = if (onEdit == null) Modifier else Modifier.drawBehind { drawLine(c.borderStrong, Offset(0f, size.height - 0.5.dp.toPx()), Offset(size.width, size.height - 0.5.dp.toPx()), 1.dp.toPx()) })
                            if (r.record) MfpRecordPill(recordLabel)
                        }
                        Text(r.est, Modifier.width(widths[2]), color = c.textPrimary, style = body, textAlign = TextAlign.End)
                    }
                }
            }
        }
        if (editing != null) editor(editing)
    }
}

/** rs-edit: the fields that correct a set; "Pronto" (or the keyboard's send key) takes them. */
@Composable
private fun EditSet(e: SessionExercise, x: SummaryEdit, vm: WorkoutSummaryViewModel) {
    val n = x.set + 1
    val time = e.isTime(e.sets[x.set])
    val filled = (WorkoutSessionViewModel.countOf(e, x.reps, time) ?: 0) > 0 && WorkoutSessionViewModel.accepted(e, x.load, x.reps, time) && (!e.weighted || WorkoutSessionViewModel.parse(x.load) != null || e.sets[x.set].loadKg == null)
    Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Bottom) {
        // "Série 1 · lb": the unit the value is shown and typed in (RF-SAU-EXECUCAO-013 C02, DIV-520).
        if (e.weighted) MfpField(stringResource(R.string.health_join_dot, stringResource(R.string.health_set_n, n), loadLabel()), x.load, { vm.editFields(it, x.reps) }, Modifier.weight(1f), kind = MfpFieldKind.Decimal, onSubmit = vm::saveEdit)
        MfpField(if (time) stringResource(R.string.session_time_of_set, n) else stringResource(R.string.health_col_reps), x.reps, { vm.editFields(x.load, it) }, Modifier.weight(1f), kind = if (time) MfpFieldKind.Text else MfpFieldKind.Integer, onSubmit = vm::saveEdit)
        MfpButton(stringResource(R.string.summary_edit_done), vm::saveEdit, enabled = filled)
    }
}

private data class SummaryRow(val set: Int, val text: String, val record: Boolean, val est: String)

@Composable
private fun BeforeSave(ui: SummaryUi, vm: WorkoutSummaryViewModel) {
    MfpCard(Modifier.fillMaxWidth()) {
        MfpCardTitle(stringResource(R.string.summary_before_save))
        MfpField(
            stringResource(R.string.summary_note_label),
            ui.note,
            vm::setNote,
            Modifier.padding(top = 12.dp),
            placeholder = stringResource(R.string.summary_note_placeholder),
            optionalLabel = stringResource(R.string.common_optional),
        )
        val changes = ui.changes
        if (ui.session.free || ui.offersChanges || ui.offersLoads) Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (ui.session.free) {
                val defaultName = stringResource(R.string.workouts_free_workout)
                MfpCheckbox(stringResource(R.string.summary_save_as_new), ui.options.saveAsNewWorkout != null, { vm.toggleSaveAsNew(it, defaultName) }, description = stringResource(R.string.summary_save_as_new_help))
                ui.options.saveAsNewWorkout?.let { name ->
                    MfpField(stringResource(R.string.workouts_workout_name), name, vm::setNewWorkoutName, Modifier.fillMaxWidth(), maxLength = 60)
                }
            } else {
                val lines = changeLines(changes, ui.session.workoutName)
                if (ui.offersChanges) MfpCheckbox(stringResource(R.string.summary_update_workout), ui.options.updateWorkout, vm::toggleUpdate, description = lines.joinToString("\n").ifEmpty { null })
                if (ui.offersLoads) MfpCheckbox(stringResource(R.string.summary_use_today_weights), ui.options.useTodayLoads, vm::toggleLoads)
            }
        }
    }
}

