package com.myfamilypal.feature.workouts.adapters.inbound.session

import com.myfamilypal.core.designsystem.components.MfpFooterPanel
import com.myfamilypal.core.designsystem.components.mfpFooterPanel
import com.myfamilypal.core.designsystem.theme.mfpLineHeight
import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpChip
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpHealthGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpRestTimer
import com.myfamilypal.core.designsystem.components.MfpSetCell
import com.myfamilypal.core.designsystem.components.MfpSetRow
import com.myfamilypal.core.designsystem.components.MfpSetState
import com.myfamilypal.core.designsystem.components.MfpSetTableAdd
import com.myfamilypal.core.designsystem.components.MfpSetTableHead
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpStepProgress
import com.myfamilypal.core.designsystem.components.MfpStepState
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.adapters.inbound.DOT
import com.myfamilypal.feature.workouts.adapters.inbound.appLocale
import com.myfamilypal.feature.workouts.adapters.inbound.KG
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutGlyphs
import com.myfamilypal.feature.workouts.adapters.inbound.clock
import com.myfamilypal.feature.workouts.adapters.inbound.exerciseGlyph
import com.myfamilypal.feature.workouts.adapters.inbound.kg
import com.myfamilypal.feature.workouts.adapters.inbound.longDate
import com.myfamilypal.feature.workouts.adapters.inbound.lower
import com.myfamilypal.feature.workouts.adapters.inbound.number
import com.myfamilypal.feature.workouts.adapters.inbound.setsLine
import com.myfamilypal.feature.workouts.adapters.inbound.shortDate
import com.myfamilypal.feature.workouts.adapters.inbound.Overline
import com.myfamilypal.feature.workouts.adapters.inbound.SearchField
import com.myfamilypal.feature.workouts.adapters.inbound.joinedList
import com.myfamilypal.feature.workouts.domain.ExerciseQuery
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Strength
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.SessionSet

/** ExecucaoTreino (route [MfpRoute.WorkoutSession]). */
@Composable
fun WorkoutSessionRoute(route: MfpRoute.WorkoutSession, viewModel: WorkoutSessionViewModel = hiltViewModel()) {
    LaunchedEffect(route) { viewModel.load(route) }
    WorkoutSessionScreen(viewModel)
}

@Composable
fun WorkoutSessionScreen(vm: WorkoutSessionViewModel) {
    val state by vm.state.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    val snackbar = remember { SnackbarHostState() }
    val context = LocalContext.current
    val removedText = stringResource(R.string.session_set_removed, "%d")
    val undo = stringResource(R.string.common_undo)
    val permissions = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { }
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    DisposableEffect(lifecycle) {
        // In the app the countdown plays here; outside it, the rest notification plays it (ADR-0039).
        val observer = LifecycleEventObserver { _, e ->
            if (e == Lifecycle.Event.ON_START) vm.visible(true)
            if (e == Lifecycle.Event.ON_STOP) vm.visible(false)
        }
        lifecycle.addObserver(observer)
        onDispose { lifecycle.removeObserver(observer) }
    }
    LaunchedEffect(vm) {
        vm.effects.collect { e ->
            when (e) {
                is SessionEffect.Navigate -> navigator.navigate(e.route)
                is SessionEffect.Replace -> navigator.replace(e.route)
                SessionEffect.Back -> navigator.back()
                SessionEffect.RequestPermission -> {
                    val list = buildList {
                        if (Build.VERSION.SDK_INT >= 33) add(Manifest.permission.POST_NOTIFICATIONS)
                        add(Manifest.permission.ACTIVITY_RECOGNITION)
                    }
                    if (context.packageManager != null) permissions.launch(list.toTypedArray())
                }
                is SessionEffect.Removed -> {
                    val r = snackbar.showSnackbar(removedText.replace("%d", e.setNumber.toString()), undo, duration = SnackbarDuration.Short)
                    if (r == SnackbarResult.ActionPerformed) vm.undo(e.undo)
                }
            }
        }
    }
    val ui = (state as? SessionLoad.Ready)?.ui
    SessionBox {
        if (ui != null) SessionContent(ui, vm) else SessionLoadState(failed = state is SessionLoad.Missing, onRetry = vm::retry, onBack = navigator::back)
        MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(start = 16.dp, end = 16.dp, bottom = 88.dp))
        if (ui != null) Overlays(ui, vm)
    }
}

private val bodySmall @Composable get() = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = mfpLineHeight(17.55f), fontWeight = FontWeight.Normal)

@Composable
private fun SessionContent(ui: SessionScreenUi, vm: WorkoutSessionViewModel) {
    val c = MfpTheme.colors
    val s = ui.session
    val navigator = LocalMfpNavigator.current
    val e = s.currentExercise
    val compact = mfpCompactWindow()
    Column(Modifier.fillMaxSize().statusBarsPadding()) {
        if (ui.context.guardian) {
            // ex-for: "Treino do Theo · registrado por você", always visible (RN-SAU-EXECUCAO-011).
            Row(
                Modifier.fillMaxWidth().background(c.infoBg).padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(MfpHealthGlyphs.Bodyweight, contentDescription = null, tint = c.infoFg, modifier = Modifier.size(14.dp))
                val by = if (ui.context.loggedBy.id == s.loggedBy && ui.context.loggedBy.id != ui.context.member.id) stringResource(R.string.session_logged_by_you) else ui.context.loggedBy.name
                Text(
                    stringResource(R.string.health_join_dot, stringResource(R.string.session_member_workout, ui.context.member.name), by),
                    color = c.infoFg,
                    style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Bold),
                )
            }
        }
        // ex-top: back, the workout and the time, more actions.
        Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.session_exit), navigator::back)
            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                val name = if (s.free) stringResource(R.string.workouts_free_workout) else if (ui.context.guardian) stringResource(R.string.health_join_dot, s.workoutName, ui.context.member.name) else s.workoutName
                Text(name, color = c.textPrimary, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.SemiBold), modifier = Modifier.semantics { heading() })
                Text(stringResource(R.string.session_elapsed, elapsed(s.startedAt, ui.now)), color = c.textSecondary, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.SemiBold, fontFeatureSettings = "tnum"))
            }
            MfpIconButton(WorkoutGlyphs.MoreHorizontal, stringResource(R.string.session_exercise_actions), vm::openMenu)
        }
        // ex-progress: one segment per exercise; the label says where we are.
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp)) {
            val label = if (s.exercises.isEmpty()) {
                stringResource(R.string.health_join_dot, stringResource(R.string.workouts_free_workout), stringResource(R.string.session_no_exercises_yet))
            } else {
                val step = stringResource(R.string.session_step, s.current + 1, s.exercises.size)
                val skipped = s.exercises.take(s.current).lastOrNull { it.skipped }
                if (skipped != null) stringResource(R.string.health_join_dot, step, stringResource(R.string.session_skipped, skipped.item.name)) else step
            }
            if (s.exercises.isNotEmpty()) {
                val steps = s.exercises.mapIndexed { i, x ->
                    when {
                        i == s.current -> MfpStepState.Current
                        x.skipped -> MfpStepState.Skipped
                        x.finished -> MfpStepState.Done
                        else -> MfpStepState.Todo
                    }
                }
                val stepItem = stringResource(R.string.session_step_item)
                val stepCurrent = stringResource(R.string.session_step_item_current)
                val stepDone = stringResource(R.string.session_step_item_done)
                MfpStepProgress(
                    steps,
                    label = label,
                    stepLabel = { i ->
                        val f = when (steps[i]) { MfpStepState.Current -> stepCurrent; MfpStepState.Done -> stepDone; else -> stepItem }
                        f.format(i + 1, s.exercises.size, s.exercises[i].item.name)
                    },
                    onSelect = vm::goTo,
                )
            } else {
                Text(label, color = c.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Normal), modifier = Modifier.padding(top = 4.dp))
            }
        }
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
            val wide = maxWidth >= 840.dp
            Row(
                // ex-wrap: the side list takes the screen margin on the end (r12).
                Modifier.fillMaxHeight().widthIn(max = if (wide) 1104.dp else 720.dp).fillMaxWidth().padding(end = if (wide) 24.dp else 0.dp),
                horizontalArrangement = Arrangement.spacedBy(24.dp),
            ) {
                Column(Modifier.weight(1f).fillMaxHeight().verticalScroll(rememberScrollState()).padding(bottom = 16.dp)) {
                    if (e == null) {
                        MfpEmptyState(
                            title = stringResource(R.string.workouts_free_workout),
                            body = stringResource(R.string.session_free_body),
                            icon = MfpHealthGlyphs.Dumbbell,
                            module = MfpModule.Saude,
                            modifier = Modifier.padding(top = 7.dp),
                        )
                    } else {
                        ExerciseBlock(ui, e, vm)
                    }
                }
                if (wide && s.exercises.isNotEmpty()) SidePanel(ui, Modifier.width(360.dp).padding(top = 25.dp))  // ex-side margin-top 16 below the section start (the header sits 9 lower)
            }
        }
        Bottom(ui, vm, compact)
    }
}

@Composable
private fun ExerciseBlock(ui: SessionScreenUi, e: SessionExercise, vm: WorkoutSessionViewModel) {
    val c = MfpTheme.colors
    val s = ui.session
    val block = SessionRules.blockOf(s, s.current)
    if (block.size > 1) {
        // ex-ss: the superset and its summed rest.
        val names = block.map { s.exercises[it].item.name }
        val pos = block.indexOf(s.current) + 1
        val text = stringResource(R.string.session_superset_banner, pos, block.size, names[pos - 1], names.last(), clock(block.sumOf { s.exercises[it].item.restSeconds }))
        val strong = names[pos - 1]
        Text(
            bold(text, strong),
            color = c.textPrimary,
            style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Medium),
            modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 18.dp, bottom = 4.dp).fillMaxWidth()
                .background(c.moduleSaudeBg, RoundedCornerShape(topEnd = 12.dp, bottomEnd = 12.dp))
                .drawBehind { drawRect(c.moduleSaudeFg, Offset.Zero, androidx.compose.ui.geometry.Size(3.dp.toPx(), size.height)) }
                .padding(start = 15.dp, end = 12.dp, top = 7.5.dp, bottom = 7.5.dp),
        )
    }
    // ex-head: the glyph on the module tile, the name and the meta.
    Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = if (block.size > 1) 10.dp else 18.dp), horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(72.dp).background(c.moduleSaudeBg, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
            Icon(exerciseGlyph(e.item.equipment, e.item.logType), contentDescription = null, tint = c.moduleSaudeFg, modifier = Modifier.size(40.dp))
        }
        Column(Modifier.weight(1f)) {
            Text(e.item.name, color = c.textPrimary, style = MaterialTheme.typography.headlineMedium.copy(fontSize = 24.sp, lineHeight = mfpLineHeight(27.6f)), modifier = Modifier.semantics { heading() })
            Text(exerciseLine(e, ui.catalog?.vocabulary), color = c.textSecondary, style = bodySmall, modifier = Modifier.padding(top = 4.dp))
        }
    }
    FlowRow(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = if (e.lastNote != null && !ui.context.guardian) 4.dp else 0.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        MfpChip(stringResource(R.string.session_rest_chip, clock(e.item.restSeconds)), icon = WorkoutGlyphs.Clock)
        MfpChip(stringResource(R.string.session_history), icon = SessionGlyphs.Chart, onClick = vm::openHistory)
        MfpChip(stringResource(R.string.health_note), icon = SessionGlyphs.Note, onClick = vm::openNote)
    }
    if (e.lastNote != null && !ui.context.guardian) {
        val full = stringResource(R.string.session_last_note, e.lastNote)
        val label = full.substring(0, full.indexOf(e.lastNote).coerceAtLeast(0)).trimEnd()
        Text(
            bold(full, label),
            color = c.textSecondary,
            style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal),
            modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 4.dp).fillMaxWidth().background(c.bgSubtle, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 7.dp),
        )
    }
    SetTable(ui, e, vm, top = if (e.lastNote != null && !ui.context.guardian) 8.dp else 0.dp)
}

/** "Costas, peito · halteres em par · 1RM estimado da última vez: 19,5 kg". */
@Composable
private fun exerciseLine(e: SessionExercise, v: ExerciseVocabulary?): String {
    val muscles = (e.item.primaryMuscles + e.item.secondaryMuscles).distinct().take(2).mapIndexed { i, m -> (v?.muscle(m) ?: m).let { if (i == 0) it else lower(it) } }
    val equipment = lower(v?.equipment(e.item.equipment) ?: e.item.equipment)
    val oneRm = when {
        e.item.logType == LogType.Reps || e.item.logType == LogType.Duration -> stringResource(R.string.session_one_rm_not_applicable)
        else -> e.last?.let { Strength.sessionOneRepMax(it.sets) }?.let { stringResource(R.string.session_last_estimated1rm, kg(it)) }
    }
    return listOfNotNull(muscles.joinToString(", ").ifEmpty { null }, equipment, oneRm).joinToString(DOT)
}

@Composable
private fun SetTable(ui: SessionScreenUi, e: SessionExercise, vm: WorkoutSessionViewModel, top: androidx.compose.ui.unit.Dp = 8.dp) {
    val s = ui.session
    val repsOnly = e.repsOnly
    val duration = e.item.logType == LogType.Duration
    val single = repsOnly || duration
    val cols = if (single) listOf(stringResource(R.string.health_col_set), stringResource(R.string.health_col_reps), stringResource(R.string.session_col_done))
    else listOf(stringResource(R.string.health_col_set), KG, stringResource(R.string.health_col_reps), stringResource(R.string.session_col_done))
    Column(Modifier.fillMaxWidth().padding(top = top).semantics { }) {
        MfpSetTableHead(cols.mapIndexed { i, t -> if (i == cols.lastIndex) "" else t }, repsOnly = single)
        val pending = e.pendingSet
        val perDumbbell = e.item.equipment == Equipment.DUMBBELL_PAIR
        e.sets.forEachIndexed { i, set ->
            val current = i == pending
            val state = when {
                set.done -> MfpSetState.Done
                current -> MfpSetState.Current
                else -> MfpSetState.Planned
            }
            val n = i + 1
            val loadText = if (current) ui.load else set.loadKg?.let { number(it) } ?: "–"
            val repsText = if (current) ui.reps else (set.reps ?: set.durationSeconds)?.toString() ?: "–"
            val hint = if (perDumbbell && current) stringResource(R.string.health_per_dumbbell) else null
            val loadCell = MfpSetCell(loadText, hint = hint, input = current, onValueChange = if (current) vm::setLoad else null, decimal = true, label = stringResource(R.string.health_weight_of_set, n), onSubmit = vm::logCurrent)
            val repsCell = MfpSetCell(repsText, input = current, onValueChange = if (current) vm::setReps else null, label = stringResource(R.string.health_reps_of_set, n), onSubmit = vm::logCurrent)
            MfpSetRow(
                index = n.toString(),
                cells = if (single) listOf(repsCell) else listOf(loadCell, repsCell),
                state = state,
                checkLabel = when (state) {
                    MfpSetState.Done -> stringResource(R.string.session_col_done)
                    MfpSetState.Current -> stringResource(R.string.session_log_set_n, n)
                    else -> stringResource(R.string.health_set_n, n)
                },
                repsOnly = single,
                record = if (set.done && set.record) stringResource(R.string.health_record_badge) else null,
                onCheck = if (current && s.rest == null || current) vm::logCurrent else null,
                onClick = if (current) null else ({ vm.openSet(s.current, i) }),
            )
        }
        MfpSetTableAdd(stringResource(R.string.health_add_set), vm::addSet)
    }
}

@Composable
private fun SidePanel(ui: SessionScreenUi, modifier: Modifier) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(24.dp)
    Column(modifier.border(1.dp, c.borderDefault, shape).background(c.bgSurface, shape).padding(16.dp)) {
        Text(stringResource(R.string.session_exercises).uppercase(), color = c.textSecondary, style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.96.sp))
        Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            ui.session.exercises.forEachIndexed { i, x ->
                val current = i == ui.session.current
                Row(
                    Modifier.fillMaxWidth().background(if (current) c.actionSecondaryBg else androidx.compose.ui.graphics.Color.Transparent, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(x.item.name, Modifier.weight(1f), color = if (current) c.actionSecondaryFg else c.textPrimary, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = mfpLineHeight(18.2f), fontWeight = if (current) FontWeight.Bold else FontWeight.Medium))
                    Text(if (x.skipped) stringResource(R.string.session_side_skipped) else stringResource(R.string.session_sets_done, x.doneSets, x.sets.size), color = c.textSecondary, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = mfpLineHeight(18.2f), fontWeight = FontWeight.Normal))
                }
            }
        }
    }
}

@Composable
private fun Bottom(ui: SessionScreenUi, vm: WorkoutSessionViewModel, compact: Boolean) {
    val c = MfpTheme.colors
    val s = ui.session
    val rest = s.rest
    // RN-APP-TELA-003: with the keyboard open the rest is one line with its own "Pular", and the set can be logged.
    val panel = mfpFooterPanel()
    val typing = panel != MfpFooterPanel.Full
    Column(Modifier.fillMaxWidth()) {
        if (panel == MfpFooterPanel.Hidden) Unit else if (rest != null) {
            val left = rest.remainingSeconds(ui.now)
            MfpRestTimer(
                label = stringResource(R.string.session_rest),
                time = restClock(left),
                fraction = if (rest.totalSeconds > 0) left.toFloat() / rest.totalSeconds else 0f,
                minusText = stringResource(R.string.session_minus_seconds, SessionRules.REST_STEP_SECONDS),
                minusLabel = stringResource(R.string.session_minus_seconds_label, SessionRules.REST_STEP_SECONDS),
                plusText = stringResource(R.string.session_plus_seconds, SessionRules.REST_STEP_SECONDS),
                plusLabel = stringResource(R.string.session_plus_seconds_label, SessionRules.REST_STEP_SECONDS),
                onMinus = vm::minus15,
                onPlus = vm::plus15,
                next = nextSetText(ui, rest.exerciseIndex, rest.setIndex)?.let { stringResource(R.string.session_rest_next, (rest.setIndex ?: 0) + 1, it) },
                oneLine = typing,
                skipText = stringResource(R.string.session_skip_rest_short),
                skipLabel = stringResource(R.string.session_skip_rest),
                onSkip = vm::skipRest,
            )
        } else if (s.restDone != null) {
            val r = s.restDone
            MfpRestTimer(
                label = stringResource(R.string.session_rest_done),
                time = restClock(0),
                fraction = 0f,
                minusText = "", minusLabel = "", plusText = "", plusLabel = "", onMinus = {}, onPlus = {},
                next = nextSetText(ui, r.exerciseIndex, r.setIndex)?.let { stringResource(R.string.health_join_dot, stringResource(R.string.health_set_n, (r.setIndex ?: 0) + 1), it) },
                done = true,
                oneLine = typing,
            )
        }
        // ex-dock: swap + the main action.
        Row(
            Modifier.fillMaxWidth().background(c.bgApp).drawBehind { drawLine(c.borderDefault, Offset.Zero, Offset(size.width, 0f), 1.dp.toPx()) }
                .navigationBarsPadding().padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp, if (compact) Alignment.Start else Alignment.End),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            MfpIconButton(WorkoutGlyphs.Swap, stringResource(R.string.workouts_swap), { vm.openPicker(swap = s.currentExercise != null) }, style = MfpIconButtonStyle.Outline, large = true)
            val main = Modifier.then(if (compact) Modifier.weight(1f) else Modifier.widthIn(min = 280.dp))
            when {
                rest != null && !typing -> MfpButton(stringResource(R.string.session_skip_rest), vm::skipRest, main, style = MfpButtonStyle.Secondary, large = true)
                s.currentExercise == null -> MfpButton(stringResource(R.string.workouts_add_exercise), { vm.openPicker(swap = false) }, main, large = true)
                s.currentExercise?.pendingSet == null -> MfpButton(stringResource(R.string.session_finish), vm::finish, main, large = true)
                else -> MfpButton(stringResource(R.string.session_log_set), vm::logCurrent, main, large = true)
            }
        }
    }
}

/** "14 kg × 12" of the set after the rest (or "6" for reps only). */
@Composable
private fun nextSetText(ui: SessionScreenUi, exercise: Int, set: Int?): String? {
    val e = ui.session.exercises.getOrNull(exercise) ?: return null
    val v: SessionSet = set?.let { e.sets.getOrNull(it) } ?: return null
    val reps = (v.reps ?: v.durationSeconds)?.toString() ?: return null
    return v.loadKg?.let { stringResource(R.string.health_set_weight_reps, kg(it), reps) } ?: reps
}

private fun bold(text: String, part: String) = buildAnnotatedString {
    val i = if (part.isEmpty()) -1 else text.indexOf(part)
    if (i < 0) { append(text); return@buildAnnotatedString }
    append(text.substring(0, i))
    withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(part) }
    append(text.substring(i + part.length))
}

// -------------------------------------------------------------------------------------------------- overlays

@Composable
private fun androidx.compose.foundation.layout.BoxScope.Overlays(ui: SessionScreenUi, vm: WorkoutSessionViewModel) {
    val c = MfpTheme.colors
    val s = ui.session
    val e = s.currentExercise
    when (val o = ui.overlay) {
        null -> Unit
        is SessionOverlay.Permission -> ContainedSheet(null, { vm.answerPermission(false) }) {
            Box(Modifier.align(Alignment.CenterHorizontally).size(96.dp).background(c.moduleSaudeBg, CircleShape), contentAlignment = Alignment.Center) {
                Icon(SessionGlyphs.Bell, contentDescription = null, tint = c.moduleSaudeFg, modifier = Modifier.size(40.dp))
            }
            Text(stringResource(R.string.session_notify_title), Modifier.fillMaxWidth().semantics { heading() }, color = c.textPrimary, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
            val example = stringResource(R.string.session_rest_done_notification, o.set + 2, s.exercises[o.exercise].item.name)
            Text(stringResource(R.string.session_notify_body, example), Modifier.fillMaxWidth(), color = c.textSecondary, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 23.sp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                MfpButton(stringResource(R.string.common_continue), { vm.answerPermission(true) }, Modifier.fillMaxWidth())
                MfpButton(stringResource(R.string.common_not_now), { vm.answerPermission(false) }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
            }
        }
        SessionOverlay.Menu -> if (e != null) ContainedSheet(e.item.name, vm::close) {
            Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                SheetAction(WorkoutGlyphs.Swap, stringResource(R.string.session_swap_today), stringResource(R.string.session_swap_today_help)) { vm.openPicker(swap = true) }
                SheetAction(SessionGlyphs.Plus, stringResource(R.string.session_add_after)) { vm.openPicker(swap = false) }
                SheetAction(SessionGlyphs.Skip, stringResource(R.string.session_skip_exercise), onClick = vm::skipExercise)
                SheetAction(SessionGlyphs.Chart, stringResource(R.string.session_view_history), onClick = vm::openHistory)
                SheetAction(SessionGlyphs.Check, stringResource(R.string.session_finish_now), stringResource(R.string.session_finish_now_help), onClick = vm::finish)
            }
        }
        is SessionOverlay.History -> if (e != null) {
            val who = if (s.memberId == ui.context.loggedBy.id) stringResource(R.string.health_you_lower) else ui.context.member.name
            ContainedSheet(stringResource(R.string.health_join_dot, e.item.name, who), vm::close) {
                val last = o.sessions.maxByOrNull { it.date }
                if (last != null) {
                    val oneRm = Strength.sessionOneRepMax(last.sets)
                    Text(
                        stringResource(R.string.session_history_last, longDate(last.date), setsLine(last, e.item.equipment == Equipment.DUMBBELL_PAIR), oneRm?.let { kg(it) } ?: "–"),
                        color = c.textSecondary,
                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp),
                    )
                }
                val points = o.sessions.sortedBy { it.date }.mapNotNull { x -> Strength.sessionOneRepMax(x.sets)?.let { x.date to it } }.takeLast(6)
                if (points.isNotEmpty()) {
                    val max = points.maxOf { it.second }
                    val locale = com.myfamilypal.feature.workouts.adapters.inbound.appLocale()
                    val desc = stringResource(R.string.session_history_chart, points.size, points.joinToString(", ") { number(it.second, locale) })
                    Column(Modifier.semantics(mergeDescendants = true) { contentDescription = desc }) {
                        Row(
                            Modifier.fillMaxWidth().height(120.dp).drawBehind { drawLine(c.borderDefault, Offset(0f, size.height), Offset(size.width, size.height), 1.dp.toPx()) }.padding(vertical = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.Bottom,
                        ) {
                            points.forEach { (_, v) ->
                                Box(Modifier.weight(1f).fillMaxHeight((v / max * 0.86).toFloat().coerceIn(0.05f, 1f)).background(c.moduleSaudeFg.copy(alpha = 0.85f), RoundedCornerShape(topStart = 6.dp, topEnd = 6.dp)))
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            points.forEach { (d, _) -> Text(shortDate(d), Modifier.weight(1f), color = c.textSecondary, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall.copy(fontSize = 11.sp, lineHeight = 13.2.sp, fontWeight = FontWeight.Normal)) }
                        }
                    }
                }
                MfpButton(stringResource(R.string.session_view_full_history), vm::fullHistory, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
            }
        }
        SessionOverlay.Resume -> MfpDialog(
            title = stringResource(R.string.session_resume_title),
            body = stringResource(
                R.string.session_resume_body,
                s.workoutName.ifEmpty { stringResource(R.string.workouts_free_workout) },
                java.time.ZoneId.systemDefault().let { zone ->
                    val sameDay = s.lastActivityAt.atZone(zone).toLocalDate() == ui.now.atZone(zone).toLocalDate()
                    stringResource(if (sameDay) R.string.session_today_at else R.string.session_yesterday_at, hourMinute(s.lastActivityAt, zone))
                },
                s.doneSets,
                s.totalSets,
            ),
            confirm = stringResource(R.string.session_finish_with_logged),
            onConfirm = vm::finish,
            dismiss = stringResource(R.string.common_discard),
            onDismiss = vm::discardForgotten,
            dismissOnScrim = false,
        )
        is SessionOverlay.Picker -> ContainedSheet(if (o.swap && e != null) stringResource(R.string.workouts_swap_sheet_title, e.item.name) else stringResource(R.string.session_add_after), vm::close) {
            val catalog = ui.catalog
            val v = catalog?.vocabulary
            val all = catalog?.exercises.orEmpty()
            val inWorkout = s.exercises.map { it.item.exerciseId }.toSet()
            val current = e?.let { x -> all.firstOrNull { it.id == x.item.exerciseId } }
            val body = if (o.swap) stringResource(R.string.session_swap_sheet_help)
            else stringResource(R.string.session_add_after_help, e?.item?.name.orEmpty())
            Text(body, color = c.textSecondary, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp))
            val list = if (o.searching) {
                SearchField(o.query, vm::search, stringResource(R.string.exercises_search_label), stringResource(R.string.exercises_search_placeholder))
                // The same search as the library (ADR-0076).
                catalog?.let { ExerciseSearch.search(it.exercises, ExerciseQuery(o.query), ui.lastUsed.orEmpty(), it.locale) }.orEmpty().filterNot { it.id in inWorkout }
            } else {
                if (current != null && v != null) Overline(stringResource(R.string.exercises_same_muscles, joinedList(current.primaryMuscles.map { lower(v.muscle(it)) })))
                if (current == null) emptyList() else ExerciseSearch.swapSuggestions(all, current, inWorkout).take(3)
            }
            if (list.isNotEmpty() && v != null) {
                MfpDividedList(items = list.map { x ->
                    {
                        MfpListItem(
                            title = x.name,
                            meta = pickerMeta(x, v),
                            divided = true,
                            // ex-art at 44 dp: the glyph on the module tile, as the head of the screen.
                            leading = {
                                Box(Modifier.size(44.dp).background(c.moduleSaudeBg, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
                                    Icon(exerciseGlyph(x.equipment, x.logType), contentDescription = null, tint = c.moduleSaudeFg, modifier = Modifier.size(40.dp))
                                }
                            },
                            onClick = { vm.pick(x) },
                        )
                    }
                })
            }
            if (o.swap && !o.searching) MfpButton(stringResource(R.string.workouts_search_other), vm::searchOther, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline, icon = MfpHealthGlyphs.Search)
        }
        is SessionOverlay.Note -> ContainedSheet(e?.item?.name?.let { stringResource(R.string.health_join_dot, stringResource(R.string.health_note), it) }, vm::close, actions = {
            MfpButton(stringResource(R.string.common_save), vm::saveNote, Modifier.fillMaxWidth(), large = true)
        }) {
            MfpField(stringResource(R.string.health_note), o.text, vm::editNote, maxLength = SessionRules.NOTE_MAX, onSubmit = vm::saveNote)
        }
        is SessionOverlay.EditSet -> {
            val x = s.exercises.getOrNull(o.exercise) ?: return
            val set = x.sets.getOrNull(o.set) ?: return
            ContainedSheet(stringResource(R.string.health_join_dot, x.item.name, stringResource(R.string.health_set_n, o.set + 1)), vm::close, actions = {
                MfpButton(stringResource(R.string.common_save), vm::saveSet, Modifier.fillMaxWidth(), large = true)
                if (!set.done) MfpButton(stringResource(R.string.workouts_remove_set, o.set + 1), vm::removeSet, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
            }) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (!x.repsOnly && x.item.logType != LogType.Duration) {
                        MfpField(stringResource(R.string.health_weight_of_set, o.set + 1), o.load, { vm.editSetFields(it, o.reps) }, Modifier.weight(1f), kind = MfpFieldKind.Decimal, unit = KG)
                    }
                    MfpField(stringResource(R.string.health_reps_of_set, o.set + 1), o.reps, { vm.editSetFields(o.load, it) }, Modifier.weight(1f), kind = MfpFieldKind.Integer, onSubmit = vm::saveSet)
                }
            }
        }
    }
}

/** "Costas · bíceps · cabo": primary muscles, up to two secondary muscles and the equipment (the lists of the in-session sheets). */
@Composable
private fun pickerMeta(x: Exercise, v: ExerciseVocabulary): String {
    val primary = x.primaryMuscles.mapIndexed { i, m -> if (i == 0) v.muscle(m) else lower(v.muscle(m)) }.joinToString(", ")
    val secondary = x.secondaryMuscles.take(2).map { lower(v.muscle(it)) }.joinToString(", ")
    return listOf(primary, secondary, lower(v.equipment(x.equipment))).filter { it.isNotEmpty() }.joinToString(DOT)
}
