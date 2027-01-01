package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpHealthGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.domain.FreeWorkout
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.PlanSummary
import java.time.LocalDate

/** TreinosPlano · planos: the active plan, the family's saved plans and the free workouts (RF-SAU-TREINO-018). */
@Composable
fun WorkoutPlansRoute(route: MfpRoute.WorkoutPlans, viewModel: WorkoutPlansViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    CollectHealthEffects(viewModel.effect)
    LaunchedEffect(route) { viewModel.load(route.memberId) }
    val snackbar = remember { SnackbarHostState() }
    val res = LocalContext.current.resources
    LaunchedEffect(viewModel) { viewModel.failure.collect { snackbar.showSnackbar(MfpSnackbarVisuals(res.getString(R.string.common_network))) } }
    val ui = (state as? Load.Ready)?.value
    HealthFrame(
        title = stringResource(R.string.workouts_plans),
        overline = stringResource(R.string.health_overline_workouts),
        snackbar = snackbar,
        actions = { MfpIconButton(MfpHealthGlyphs.Search, stringResource(R.string.workouts_library_label), viewModel::library) },
        scrim = ui?.overlay is PlansOverlay.Choose,
    ) {
        when (val s = state) {
            Load.Loading -> MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
            is Load.Failed -> LoadFailed { viewModel.load(route.memberId) }
            is Load.Ready -> Plans(s.value, viewModel)
        }
    }
    when (val o = ui?.overlay) {
        null -> Unit
        is PlansOverlay.Archive -> ArchiveDialog(o.plan.name, o.plan.workouts, viewModel::archive, viewModel::close)
        is PlansOverlay.Choose -> ChooseSheet(o.plan, ui, viewModel)
        is PlansOverlay.Delete -> MfpDialog(
            title = stringResource(R.string.workouts_delete_title, o.plan.name),
            body = stringResource(R.string.workouts_delete_plan_body, workoutCount(o.plan.workouts)),
            confirm = stringResource(R.string.common_delete),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            onConfirm = viewModel::delete,
            onDismiss = viewModel::cancelDelete,
        )
    }
}

@Composable
private fun Plans(ui: PlansUi, vm: WorkoutPlansViewModel) {
    val shelf = ui.shelf
    shelf.active?.let { p ->
        Block(stringResource(R.string.workouts_active_plan_title)) {
            PlanCard(p.name, summaryText(p)) { MfpButton(stringResource(R.string.workouts_archive), vm::askArchive, Modifier.heightIn(max = 48.dp), style = MfpButtonStyle.Outline, size = MfpButtonSize.Small) }
        }
    }
    if (shelf.saved.isNotEmpty()) {
        Block(stringResource(R.string.workouts_saved_plans), stringResource(R.string.workouts_saved_plans_hint)) {
            shelf.saved.forEach { p ->
                val owner = ui.owner(p)
                MfpListItem(p.name, meta = savedMeta(p, ui), leading = owner?.let { { MfpAvatar(it.name, tone = it.tone) } }, chevron = true, onClick = { vm.open(p) })
            }
        }
    }
    FreeWorkoutsBlock(FreeWorkout.recentFirst(shelf.free), ui.today, vm::openWorkout, hint = true)
}

/** tp-block: an upper-case title, a line that explains it and what it lists, 8 apart. */
@Composable
private fun Block(title: String, hint: String? = null, content: @Composable () -> Unit) {
    val c = MfpTheme.colors
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            title.uppercase(appLocale()), Modifier.semantics { heading() }, color = c.textSecondary,
            style = MaterialTheme.typography.labelSmall.copy(fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.52.sp),
        )
        if (hint != null) HelpText(hint)
        content()
    }
}

/** "Treinos livres": the workouts outside the active plan, each one opens (RF-SAU-TREINO-017, -018). */
@Composable
internal fun FreeWorkoutsBlock(workouts: List<FreeWorkout>, today: LocalDate, onOpen: (String) -> Unit, hint: Boolean = false, action: (@Composable () -> Unit)? = null) {
    if (workouts.isEmpty() && action == null) return
    Block(stringResource(R.string.workouts_free_workouts), if (hint) stringResource(R.string.workouts_free_workouts_hint) else null) {
        workouts.forEach { w ->
            // "8 exercícios · cerca de 1 h 05 · ontem"
            val meta = listOf(
                exerciseCount(w.exerciseCount), stringResource(R.string.workouts_about_duration, duration(w.minutes)),
                w.lastSessionOn?.let { daysAgo(it, today) } ?: stringResource(R.string.workouts_not_done_yet),
            ).joinToString(DOT)
            MfpListItem(w.name, meta = meta, leading = { MfpListItemIcon(MfpHealthGlyphs.Barbell) }, onClick = { onOpen(w.id) })
        }
        action?.invoke()
    }
}

@Composable
private fun exerciseCount(n: Int): String = if (n == 1) stringResource(R.string.workouts_count_exercises_one, n) else stringResource(R.string.workouts_count_exercises, n)

@Composable
private fun workoutCount(n: Int): String = if (n == 1) stringResource(R.string.workouts_count_workouts_one, n) else stringResource(R.string.workouts_count_workouts, n)

/** "Ciclo de 8 dias · 6 treinos, 2 folgas"; "Ciclo de 1 dia" with a single position (DIV-224). */
@Composable
internal fun cycleSummary(days: Int, workouts: String, rests: String): String =
    stringResource(if (days == 1) R.string.workouts_cycle_summary_one else R.string.workouts_cycle_summary, days, workouts, rests)

/** "Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas" or "Por dia da semana · 3 treinos". */
@Composable
private fun summaryText(p: PlanSummary): String {
    if (p.model == PlanModel.Weekly) return listOf(stringResource(R.string.workouts_plan_by_weekday), workoutCount(p.workouts)).joinToString(DOT)
    val rests = if (p.rests == 1) stringResource(R.string.workouts_count_rests_one, p.rests) else stringResource(R.string.workouts_count_rests, p.rests)
    return listOf(stringResource(R.string.workouts_workout_plan_by_structure), cycleSummary(p.days, workoutCount(p.workouts), rests)).joinToString(DOT)
}

/** Whose plan it is, what it has and when it was saved. */
@Composable
private fun savedMeta(p: PlanSummary, ui: PlansUi): String {
    val owner = if (p.memberId == ui.viewer.memberId) stringResource(R.string.health_member_you) else ui.owner(p)?.name
    return listOfNotNull(owner, summaryText(p), stringResource(R.string.workouts_saved_on, mediumDate(p.updatedOn))).joinToString(DOT)
}

/** "Arquivar “…”?", from the plan actions and from the plans screen (RF-SAU-TREINO-018 C02). */
@Composable
internal fun ArchiveDialog(name: String, workouts: Int, onConfirm: () -> Unit, onDismiss: () -> Unit) = MfpDialog(
    title = stringResource(R.string.workouts_archive_title, name),
    body = stringResource(R.string.workouts_archive_body, workoutCount(workouts)),
    confirm = stringResource(R.string.workouts_archive),
    dismiss = stringResource(R.string.common_cancel),
    onConfirm = onConfirm,
    onDismiss = onDismiss,
)

/** TreinosPlano · escolherPlano and escolherPlanoOutro: the days of a saved plan and what choosing it does (C03, C04). */
@Composable
private fun ChooseSheet(p: PlanSummary, ui: PlansUi, vm: WorkoutPlansViewModel) {
    val c = MfpTheme.colors
    val own = ui.own(p)
    PlanSheet(vm::close, p.name) {
        Text(savedMeta(p, ui), style = bodySm(), color = c.textSecondary)
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            // A week lists only the days with a workout.
            p.slots.filter { p.model == PlanModel.Cycle || it.workoutName != null }.forEachIndexed { i, slot ->
                val day = slot.weekday?.let { weekdayShort(it) } ?: stringResource(R.string.workouts_day_n, i + 1)
                val line = stringResource(R.string.health_join_dot, day, slot.workoutName ?: stringResource(R.string.workouts_rest))
                val count = if (slot.workoutName == null) "" else DOT + exerciseCount(slot.exerciseCount)
                Text(
                    buildAnnotatedString { append(line); withStyle(SpanStyle(color = c.textSecondary)) { append(count) } },
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 19.6.sp), color = c.textPrimary,
                )
            }
        }
        SheetHelp(if (own) stringResource(R.string.workouts_choose_own_help) else stringResource(R.string.workouts_choose_other_help, ui.owner(p)?.name.orEmpty()))
        // tp-sheet-actions: 8 above; tp-form: 8 below.
        Column(Modifier.padding(vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            MfpButton(stringResource(if (own) R.string.workouts_use_this_plan else R.string.workouts_use_a_copy), vm::choose, large = true, modifier = Modifier.fillMaxWidth())
            if (own) MfpButton(stringResource(R.string.workouts_delete_plan), vm::askDelete, style = MfpButtonStyle.DangerText, modifier = Modifier.fillMaxWidth())
        }
    }
}
