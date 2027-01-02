package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.style.LineBreak
import androidx.compose.ui.text.style.TextOverflow
import com.myfamilypal.core.designsystem.components.MfpFixedPart
import com.myfamilypal.core.designsystem.components.mfpFixedPart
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
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import kotlinx.coroutines.delay
import com.myfamilypal.core.designsystem.components.MfpKeepsReaderPlace
import com.myfamilypal.core.designsystem.components.MfpReaderFocus
import com.myfamilypal.core.designsystem.components.mfpTakesReaderFocus
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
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
import com.myfamilypal.core.designsystem.components.MfpGlyphs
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
import com.myfamilypal.core.designsystem.components.MfpSetTimer
import com.myfamilypal.core.designsystem.components.MfpSetTimerState
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpLowWindow
import com.myfamilypal.core.designsystem.components.mfpReaderFocus
import com.myfamilypal.core.designsystem.components.mfpTypingOnSide
import com.myfamilypal.core.designsystem.components.rememberMfpReaderFocus
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.adapters.clockAction
import com.myfamilypal.feature.workouts.adapters.clockDigits
import com.myfamilypal.feature.workouts.adapters.inbound.DOT
import com.myfamilypal.feature.workouts.adapters.inbound.setTime
import com.myfamilypal.feature.workouts.adapters.inbound.appLocale
import com.myfamilypal.feature.workouts.adapters.inbound.loadLabel
import com.myfamilypal.feature.workouts.adapters.inbound.loadUnit
import com.myfamilypal.feature.workouts.adapters.inbound.shownLoad
import com.myfamilypal.feature.workouts.adapters.inbound.WorkoutGlyphs
import com.myfamilypal.feature.workouts.adapters.inbound.clock
import com.myfamilypal.feature.workouts.adapters.inbound.exerciseGlyph
import com.myfamilypal.feature.workouts.adapters.inbound.kg
import com.myfamilypal.feature.workouts.adapters.inbound.longDate
import com.myfamilypal.feature.workouts.adapters.inbound.lower
import com.myfamilypal.feature.workouts.adapters.inbound.notOffered
import com.myfamilypal.feature.workouts.adapters.inbound.number
import com.myfamilypal.feature.workouts.adapters.inbound.setsLine
import com.myfamilypal.feature.workouts.adapters.inbound.shortDate
import com.myfamilypal.feature.workouts.adapters.inbound.Overline
import com.myfamilypal.feature.workouts.adapters.inbound.SearchField
import com.myfamilypal.feature.workouts.adapters.inbound.joinedList
import com.myfamilypal.feature.workouts.domain.ExerciseQuery
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.Strength
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.session.LoadChange
import com.myfamilypal.feature.workouts.domain.session.LoadSuggestion
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionPause
import com.myfamilypal.feature.workouts.domain.session.SessionRest
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.TimerPhase
import com.myfamilypal.feature.workouts.domain.session.TimerReading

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
    val timeInvalid = stringResource(R.string.session_time_invalid)
    val otherClock = stringResource(R.string.session_other_timer_running, "%s")
    val goToExercise = stringResource(R.string.session_go_to_exercise, "%s")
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
                    if (r == SnackbarResult.ActionPerformed) vm.undo(e)
                }
                SessionEffect.TimeInvalid -> snackbar.showSnackbar(MfpSnackbarVisuals(timeInvalid, error = true))
                is SessionEffect.OtherClock -> {
                    val r = snackbar.showSnackbar(otherClock.replace("%s", e.name), goToExercise.replace("%s", e.name), duration = SnackbarDuration.Short)
                    if (r == SnackbarResult.ActionPerformed) vm.goTo(e.exercise)
                }
            }
        }
    }
    val ui = (state as? SessionLoad.Ready)?.ui
    SessionBox {
        if (ui != null) MfpKeepsReaderPlace { SessionContent(ui, vm) } else SessionLoadState(failed = state is SessionLoad.Missing, onRetry = vm::retry, onBack = navigator::back)
        MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(start = 16.dp, end = 16.dp, bottom = 88.dp))
        if (ui != null) Overlays(ui, vm)
    }
}

private val bodySmall @Composable get() = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = mfpLineHeight(17.55f), fontWeight = FontWeight.Normal)

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SessionContent(ui: SessionScreenUi, vm: WorkoutSessionViewModel) {
    val c = MfpTheme.colors
    val s = ui.session
    val navigator = LocalMfpNavigator.current
    val started = !ui.preview
    val e = s.currentExercise
    val compact = mfpCompactWindow()
    // A phone on its side: one line for the top and one for the exercise, and the shortcuts after the sets (RN-SAU-EXECUCAO-019).
    val low = mfpLowWindow()
    Column(Modifier.fillMaxSize().statusBarsPadding()) {
        Column(Modifier.mfpFixedPart(MfpFixedPart.TopBar)) {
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
            val name = if (s.free) stringResource(R.string.workouts_free_workout) else if (ui.context.guardian) stringResource(R.string.health_join_dot, s.workoutName, ui.context.member.name) else s.workoutName
            val title: @Composable () -> Unit = {
                Text(name, color = c.textPrimary, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.SemiBold), modifier = Modifier.semantics { heading() })
                if (started) WorkoutClock(ui, vm::toggleWorkout)
                else Text(stringResource(R.string.session_overview, s.exercises.size, s.exercises.sumOf { it.sets.size }), color = c.textSecondary, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.SemiBold))
            }
            // ex-top: back, the workout and the time, more actions.
            Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = if (low) 2.dp else 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.session_exit), navigator::back)
                if (low) {
                    FlowRow(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(4.dp), itemVerticalAlignment = Alignment.CenterVertically) { title() }
                    ExerciseMoves(ui, vm, Modifier.weight(0.7f))
                } else {
                    Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) { title() }
                }
                MfpIconButton(WorkoutGlyphs.MoreHorizontal, stringResource(R.string.session_exercise_actions), vm::openMenu, enabled = e != null)
            }
            // ex-progress: one segment per exercise and the summary.
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = if (low) 0.dp else 4.dp)) {
                if (s.exercises.isNotEmpty()) SessionSteps(s, s.current, label = null, started = started, onSelect = vm::goTo)
                if (!low) ExerciseMoves(ui, vm, Modifier.fillMaxWidth())
            }
        }
        // The keyboard that closed: one more set soon after is the one it logged, whose field went away. The screen reader
        // then goes to the main action, as it does from a key or from the field with nothing logged, but not when the control
        // it was on stays: if TalkBack left that control by itself, the reader goes back to it. Once the person takes the
        // reader somewhere, nothing here moves it.
        val setsDone = s.exercises.sumOf { it.doneSets }
        var closed by remember { mutableStateOf<KeyboardClosed?>(null) }
        // A sheet or a warning over the screen has the screen reader: a turn not given yet is dropped, one given stays for after it.
        val covered by rememberUpdatedState(ui.overlay != null)
        val footer = rememberMfpReaderFocus()
        val typing = WindowInsets.isImeVisible
        val before = remember { BeforeClosing() }
        LaunchedEffect(typing) {
            if (!typing) return@LaunchedEffect
            // Once the keyboard is closing it is too late to ask, as TalkBack may have left the control already: only where
            // the reader is in two looks counts.
            var seen: Int? = null
            while (true) {
                val now = footer.control()
                if (now == seen) before.control = now
                seen = now
                before.field = footer.field() ?: before.field
                delay(KEYBOARD_LOOK_MILLIS)
            }
        }
        // Whether the person has not gone anywhere since: what TalkBack does by itself does not count.
        fun waits(now: KeyboardClosed) = footer.control().let { it == null || footer.jumped(it, now.field) }
        LaunchedEffect(setsDone) {
            val now = closed ?: return@LaunchedEffect
            if (setsDone > now.sets && now.control == null && !now.takes) if (footer.on && waits(now)) now.takes = true else closed = null
        }
        LaunchedEffect(closed) {
            val now = closed ?: return@LaunchedEffect
            var nowhere = false
            var given = 0
            repeat((KEYBOARD_LOG_MILLIS / KEYBOARD_LOOK_MILLIS).toInt()) { look ->
                delay(KEYBOARD_LOOK_MILLIS)
                if (now.takes) return@LaunchedEffect
                val at = footer.control()
                // From a key or the field TalkBack goes anywhere by itself. From a control that stays it cannot be told from
                // the person at the first control of the screen, unless the reader was just nowhere: nothing then moves it.
                val gone = now.control == null || !footer.shown(now.control)
                val byItself = at == null || at == now.field || footer.jumped(at) && (gone || nowhere)
                if (covered || !footer.on || at != now.control && !byItself) {
                    closed = null
                    return@LaunchedEffect
                }
                if (gone) {
                    // The set that the keyboard logs may take a moment, and has its own turn above.
                    if (now.control != null || (look + 1) * KEYBOARD_LOOK_MILLIS >= KEYBOARD_SETTLE_MILLIS) {
                        now.takes = true
                        return@LaunchedEffect
                    }
                } else if (at != now.control) {
                    // TalkBack goes to the field once or twice as the keyboard closes. After that it is the person, who went back to it.
                    if (at == now.field && ++given > GIVE_BACKS) {
                        closed = null
                        return@LaunchedEffect
                    }
                    footer.giveBack(now.control)
                }
                nowhere = at == null || at == now.field
            }
            closed = null
        }
        val typed = {
            closed = if (covered) null else KeyboardClosed(setsDone, before.control.takeIf { it != before.field }, before.field)
            before.control = null
            before.field = null
        }
        // The strip of the rest or of the clock stays above the main action while the current set fits over it. With a font
        // so large that it does not, the strip comes right after the set and scrolls with it (RN-SAU-EXECUCAO-019).
        val running = ui.clock?.timer?.exercise == s.current || s.rest != null || s.restDone != null
        val pending = e?.pendingSet
        val fit = remember { StripFit() }
        var setHeight by remember { mutableIntStateOf(0) }
        val inline = low && running && !typing && pending != null && setHeight > 0 && fit.body > 0 && fit.body - fit.strip < setHeight
        val strip: @Composable () -> Unit = { Strip(ui, vm, footer, Modifier.onSizeChanged { fit.strip = it.height }) }
        val scroll = rememberScrollState()
        val inView = remember { BringIntoViewRequester() }
        LaunchedEffect(low && running && !typing, inline, s.current, pending, setHeight) { if (low && running && !typing && pending != null && setHeight > 0) inView.bringIntoView() }
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth().swipePages(vm::previousExercise, vm::nextExercise), contentAlignment = Alignment.TopCenter) {
            val room = constraints.maxHeight
            SideEffect { fit.body = room + if (running && !inline) fit.strip else 0 }
            val wide = maxWidth >= 840.dp && !low
            Row(
                // ex-wrap: the side list takes the screen margin on the end (r12).
                Modifier.fillMaxHeight().widthIn(max = if (wide || low) 1104.dp else 720.dp).fillMaxWidth().padding(end = if (wide) 24.dp else 0.dp),
                horizontalArrangement = Arrangement.spacedBy(24.dp),
            ) {
                Column(Modifier.weight(1f).fillMaxHeight().verticalScroll(scroll).padding(bottom = 16.dp)) {
                    if (e == null) {
                        MfpEmptyState(
                            title = stringResource(R.string.workouts_free_workout),
                            body = stringResource(R.string.session_free_body),
                            icon = MfpHealthGlyphs.Dumbbell,
                            module = MfpModule.Saude,
                            modifier = Modifier.padding(top = 7.dp),
                        )
                    } else {
                        ExerciseBlock(ui, e, vm, typed = typed, low = low, currentSet = if (low) Modifier.bringIntoViewRequester(inView).onSizeChanged { setHeight = it.height } else Modifier, strip = strip.takeIf { inline })
                    }
                }
                // Not in a free workout nor in a dependent's session, as the prototype.
                if (wide && !s.free && !ui.context.guardian) SidePanel(ui, Modifier.width(360.dp).padding(top = 25.dp))  // ex-side margin-top 16 below the section start (the header sits 9 lower)
            }
        }
        Bottom(ui, vm, compact, reader = footer, readerTurn = closed?.takeIf { it.takes }, strip = strip.takeIf { !inline })
    }
}

/** The room between the top and the main action, with the place of the strip in it, and the height of the strip. */
private class StripFit {
    var body by mutableIntStateOf(0)
    var strip by mutableIntStateOf(0)
}

/** ex-nav: the same moves of the swipe without the gesture, and which exercise this is. */
@Composable
private fun ExerciseMoves(ui: SessionScreenUi, vm: WorkoutSessionViewModel, modifier: Modifier) {
    val s = ui.session
    val started = !ui.preview
    val label = if (s.exercises.isEmpty()) {
        stringResource(R.string.health_join_dot, stringResource(R.string.workouts_free_workout), stringResource(R.string.session_no_exercises_yet))
    } else {
        val step = stringResource(R.string.session_step, s.current + 1, s.exercises.size)
        val skipped = s.exercises.take(s.current).lastOrNull { it.skipped }
        if (skipped != null) stringResource(R.string.health_join_dot, step, stringResource(R.string.session_skipped, skipped.item.name)) else step
    }
    val last = s.current >= s.exercises.lastIndex
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
        MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.session_previous_exercise), vm::previousExercise, enabled = s.current > 0)
        Text(label, Modifier.weight(1f), color = MfpTheme.colors.textSecondary, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium, lineBreak = LineBreak.Heading))
        MfpIconButton(MfpIcons.ChevronRight, stringResource(if (last && started) R.string.session_summary_page else R.string.session_next_exercise), vm::nextExercise, enabled = s.exercises.isNotEmpty() && (started || !last))
    }
}

/** The clock of the workout: a tap pauses it, with the rest, and another resumes it (RF-SAU-EXECUCAO-011). */
@Composable
private fun WorkoutClock(ui: SessionScreenUi, onToggle: () -> Unit) {
    val c = MfpTheme.colors
    val paused = ui.session.paused
    val time = elapsed(SessionPause.elapsedMillis(ui.session, ui.now))
    val fg = if (paused) c.warningFg else c.textSecondary
    val action = stringResource(if (paused) R.string.session_resume_workout else R.string.session_pause_workout)
    val state = stringResource(R.string.session_paused)
    Row(
        Modifier.clip(CircleShape).background(if (paused) c.warningBg else Color.Transparent, CircleShape)
            .clickable(role = Role.Button, onClickLabel = action, onClick = onToggle)
            .semantics { if (paused) { stateDescription = state; liveRegion = LiveRegionMode.Polite } }
            .heightIn(min = 44.dp).padding(horizontal = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(if (paused) MfpHealthGlyphs.Play else MfpHealthGlyphs.Pause, contentDescription = null, tint = fg, modifier = Modifier.size(16.dp))
        Text(
            stringResource(if (paused) R.string.session_paused_at else R.string.session_elapsed, time),
            color = fg,
            style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.SemiBold, fontFeatureSettings = "tnum"),
        )
    }
}

@Composable
private fun ExerciseBlock(ui: SessionScreenUi, e: SessionExercise, vm: WorkoutSessionViewModel, typed: () -> Unit, low: Boolean, currentSet: Modifier, strip: (@Composable () -> Unit)?) {
    val c = MfpTheme.colors
    val s = ui.session
    val block = SessionRules.blockOf(s, s.current)
    // With every set done there is nothing to alternate.
    // One replaced today stays in the group only with its sets done.
    val group = block.filter { !SessionRules.replaced(s.exercises, it) }
    val superset = group.size > 1 && s.current in group && block.any { !s.exercises[it].finished }
    if (superset) {
        // ex-ss: the superset and its summed rest. On the last of the group, the one before it comes first.
        val names = group.map { s.exercises[it].item.name }
        val pos = group.indexOf(s.current) + 1
        val before = names[(pos - 1).coerceAtMost(names.size - 2)]
        val text = stringResource(R.string.session_superset_banner, pos, group.size, before, names.last(), clock(SessionRules.supersetRest(s, block)))
        val strong = before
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
    // ex-head: the glyph on the module tile, the name and the meta; on a phone on its side, the name and the meta in a line.
    if (low) {
        val line = Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp)
        val meta = exerciseLine(e, ui.catalog?.vocabulary)
        // One line at the default size; with a larger font the meta goes on to the next one and nothing is cut.
        if (LocalDensity.current.fontScale > 1f) FlowRow(line, horizontalArrangement = Arrangement.spacedBy(12.dp), itemVerticalAlignment = Alignment.Bottom) {
            ExerciseName(e.item.name, vm::openDetail, low = true)
            Text(meta, color = c.textSecondary, style = bodySmall, modifier = Modifier.padding(bottom = 2.dp))
        } else Row(line, horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Bottom) {
            ExerciseName(e.item.name, vm::openDetail, low = true)
            Text(meta, color = c.textSecondary, style = bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f).padding(bottom = 2.dp))
        }
    } else Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = if (superset) 10.dp else 17.dp), horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(72.dp).background(c.moduleSaudeBg, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
            Icon(exerciseGlyph(e.item.equipment, e.item.logType), contentDescription = null, tint = c.moduleSaudeFg, modifier = Modifier.size(40.dp))
        }
        // Compose sets the Fraunces line 2 dp lower than the browser.
        Column(Modifier.weight(1f).offset(y = (-2).dp)) {
            ExerciseName(e.item.name, vm::openDetail)
            Text(exerciseLine(e, ui.catalog?.vocabulary), color = c.textSecondary, style = bodySmall, modifier = Modifier.padding(top = 4.dp))
        }
    }
    val started = !ui.preview
    val chips: @Composable () -> Unit = {
        FlowRow(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 11.dp, bottom = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            MfpChip(stringResource(R.string.session_rest_chip, clock(e.item.restSeconds)), icon = WorkoutGlyphs.Clock, enabled = started, action = true, onClick = vm::openRest)
            MfpChip(stringResource(R.string.session_history), icon = SessionGlyphs.Chart, action = true, onClick = vm::openHistory)
            MfpChip(stringResource(R.string.health_note), icon = SessionGlyphs.Note, enabled = started, action = true, onClick = vm::openNote)
            if (started && !SessionRules.replaced(s.exercises, s.current)) MfpChip(stringResource(R.string.session_skip_exercise), icon = SessionGlyphs.Skip, action = true, onClick = vm::skipExercise)
        }
        ui.suggestion?.let { LoadTip(it, usable = e.sets.any { set -> set.loadKg != it.loadKg }, onUse = vm::useSuggestion) }
        if (e.lastNote != null && !ui.context.guardian) {
            val full = stringResource(R.string.session_last_note, e.lastNote)
            val label = full.substring(0, full.indexOf(e.lastNote).coerceAtLeast(0)).trimEnd()
            NoteBox(bold(full, label))
        }
        e.note?.let { NoteBox(buildAnnotatedString { append(stringResource(R.string.health_note_ref, it)) }) }
    }
    if (!low) chips()
    SetTable(ui, e, vm, typed, top = if (!low && (e.lastNote != null && !ui.context.guardian || e.note != null)) 5.dp else 0.dp, low = low, currentSet = currentSet, strip = strip)
    if (low) chips()
}

/** The name opens the detail of the exercise; the underline (1 dp, 4 dp below the text, `border-strong`) says it is a link. */
@Composable
private fun ExerciseName(name: String, onClick: () -> Unit, low: Boolean = false) {
    val c = MfpTheme.colors
    var layout by remember { mutableStateOf<TextLayoutResult?>(null) }
    Text(
        name,
        color = c.textPrimary,
        style = MaterialTheme.typography.headlineMedium.copy(fontSize = if (low) 20.sp else 24.sp, lineHeight = mfpLineHeight(if (low) 23f else 27.6f)),
        onTextLayout = { layout = it },
        modifier = Modifier.clickable(role = Role.Button, onClick = onClick).semantics { heading() }.drawBehind {
            val l = layout ?: return@drawBehind
            repeat(l.lineCount) { i ->
                val y = l.getLineBaseline(i) + 4.5.dp.toPx()
                drawLine(c.borderStrong, Offset(l.getLineLeft(i), y), Offset(l.getLineRight(i), y), 1.dp.toPx())
            }
        },
    )
}

/** ex-note: "Nota da última vez" and the note of this session. */
@Composable
private fun NoteBox(text: AnnotatedString) {
    val c = MfpTheme.colors
    Text(
        text,
        color = c.textSecondary,
        style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal),
        modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 4.dp).fillMaxWidth().background(c.bgSubtle, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
    )
}

/** ex-tip: raise, keep or lower the load (RF-SAU-EXECUCAO-012), what the last sessions say and "Usar" to take it. */
@Composable
private fun LoadTip(x: LoadSuggestion, usable: Boolean, onUse: () -> Unit) {
    val c = MfpTheme.colors
    val style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal)
    val title = when (x.change) {
        LoadChange.Raise -> stringResource(R.string.session_suggest_raise, kg(x.loadKg))
        LoadChange.Lower -> stringResource(R.string.session_suggest_lower, kg(x.loadKg))
        LoadChange.Keep -> stringResource(R.string.session_suggest_keep, kg(x.loadKg))
    }
    val why = when {
        x.change == LoadChange.Raise -> stringResource(R.string.session_suggest_raise_why, kg(x.currentKg))
        x.change == LoadChange.Lower -> stringResource(R.string.session_suggest_lower_why)
        x.newLoad -> stringResource(R.string.session_suggest_keep_new_load_why)
        else -> stringResource(R.string.session_suggest_keep_why)
    }
    Row(
        Modifier.padding(horizontal = 16.dp, vertical = 8.dp).fillMaxWidth().background(c.infoBg, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val icon = when (x.change) { LoadChange.Raise -> SessionGlyphs.Raise; LoadChange.Lower -> SessionGlyphs.Lower; LoadChange.Keep -> MfpHealthGlyphs.Minus }
        Icon(icon, contentDescription = null, tint = c.infoFg, modifier = Modifier.size(20.dp))
        Column(Modifier.weight(1f)) {
            Text(title, color = c.infoFg, style = style.copy(fontSize = 14.sp, lineHeight = 19.6.sp, fontWeight = FontWeight.Bold))
            Text(why, color = c.infoFg, style = style)
        }
        if (usable) Box(Modifier.clickable(role = Role.Button, onClick = onUse).heightIn(min = 44.dp).padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
            Text(stringResource(R.string.session_use_suggestion), color = c.infoFg, style = style.copy(fontWeight = FontWeight.Bold, textDecoration = TextDecoration.Underline))
        }
    }
}

/**
 * "Costas, peito · halteres em par · 1RM estimado da última vez: 19,5 kg", or "Abdômen · peso corporal · por lado ·
 * última vez: 25 s" of an exercise done by time, which has no 1RM.
 */
@Composable
private fun exerciseLine(e: SessionExercise, v: ExerciseVocabulary?): String {
    val muscles = (e.item.primaryMuscles + e.item.secondaryMuscles).distinct().take(2).mapIndexed { i, m -> (v?.muscle(m) ?: m).let { if (i == 0) it else lower(it) } }
    val equipment = lower(v?.equipment(e.item.equipment) ?: e.item.equipment)
    val muscleText = muscles.joinToString(", ").ifEmpty { null }
    if (e.timed) {
        val side = if (e.item.perSide) stringResource(R.string.health_per_side) else null
        val last = e.last?.sets?.mapNotNull { it.durationSeconds }?.maxOrNull()?.let { stringResource(R.string.session_last_time, setTime(it)) }
        return listOfNotNull(muscleText, equipment, side, last).joinToString(DOT)
    }
    val oneRm = when {
        !e.weighted -> stringResource(R.string.session_one_rm_not_applicable)
        else -> e.last?.let { Strength.sessionOneRepMax(it.sets) }?.let { stringResource(R.string.session_last_estimated1rm, kg(it)) }
    }
    return listOfNotNull(muscleText, equipment, oneRm).joinToString(DOT)
}

@Composable
private fun SetTable(ui: SessionScreenUi, e: SessionExercise, vm: WorkoutSessionViewModel, typed: () -> Unit, top: androidx.compose.ui.unit.Dp, low: Boolean, currentSet: Modifier, strip: (@Composable () -> Unit)?) {
    val s = ui.session
    val started = !ui.preview
    val single = !e.weighted
    val countColumn = stringResource(if (!e.timed) R.string.health_col_reps else if (e.item.perSide) R.string.session_time_per_side_column else R.string.session_time_column)
    val cols = if (single) listOf(stringResource(R.string.health_col_set), countColumn, stringResource(R.string.session_col_done))
    else listOf(stringResource(R.string.health_col_set), loadLabel(), stringResource(R.string.health_col_reps), stringResource(R.string.session_col_done))
    Column(Modifier.fillMaxWidth().padding(top = top).semantics { }) {
        MfpSetTableHead(cols.mapIndexed { i, t -> if (i == cols.lastIndex) "" else t }, repsOnly = single, dense = low)
        val pending = if (started) e.pendingSet else null
        val perDumbbell = e.item.equipment == Equipment.DUMBBELL_PAIR
        e.sets.forEachIndexed { i, set ->
            val current = i == pending
            val state = when {
                set.done -> MfpSetState.Done
                current -> MfpSetState.Current
                else -> MfpSetState.Planned
            }
            val n = i + 1
            val counting = ui.clock?.timer?.takeIf { it.exercise == s.current && it.set == i }
            if (counting != null) {
                // The set whose clock runs shows its target and takes no typing: "Cancelar" gives the field back.
                MfpSetRow(index = n.toString(), cells = listOf(MfpSetCell(counting.targetSeconds?.let { setTime(it) }.orEmpty())), state = state, checkLabel = stringResource(R.string.health_set_n, n), modifier = currentSet, repsOnly = true)
                strip?.invoke()
                return@forEachIndexed
            }
            val loadText = if (current) ui.load else e.shownLoad(i)?.let { number(shownLoad(it, loadUnit())) } ?: "–"
            val repsText = if (current) ui.reps else WorkoutSessionViewModel.shownCount(e, set).ifEmpty { "–" }
            val hint = if (perDumbbell && current) stringResource(R.string.health_per_dumbbell) else null
            val loadCell = MfpSetCell(loadText, hint = hint, input = current, onValueChange = if (current) vm::setLoad else null, decimal = true, label = stringResource(R.string.health_weight_of_set, n), onSubmit = { typed(); vm.logCurrent() }, onDismiss = { typed(); vm.keyboardClosed() }, autoFocus = current && ui.focusFields)
            val repsCell = MfpSetCell(repsText, input = current, onValueChange = if (current) vm::setReps else null, time = e.timed, label = stringResource(if (e.timed) R.string.session_time_of_set else R.string.health_reps_of_set, n), onSubmit = { typed(); vm.logCurrent() }, onDismiss = { typed(); vm.keyboardClosed() }, autoFocus = current && single && ui.focusFields)
            MfpSetRow(
                index = n.toString(),
                cells = if (single) listOf(repsCell) else listOf(loadCell, repsCell),
                state = state,
                checkLabel = if (!started) null else when (state) {
                    MfpSetState.Done -> stringResource(R.string.session_col_done)
                    MfpSetState.Current -> stringResource(R.string.session_log_set_n, n)
                    else -> stringResource(R.string.health_set_n, n)
                },
                repsOnly = single,
                record = if (set.done && set.record) stringResource(R.string.health_record_badge) else null,
                onCheck = if (current) vm::logCurrent else null,
                onClick = if (current || !started) null else ({ vm.openSet(s.current, i) }),
                modifier = if (current) currentSet else Modifier,
                dense = low,
            )
            if (current) strip?.invoke()
        }
        if (started && !SessionRules.replaced(ui.session.exercises, ui.session.current)) MfpSetTableAdd(stringResource(R.string.health_add_set), vm::addSet, removeText = if (e.removableSet != null) stringResource(R.string.session_remove_set) else null, onRemove = vm::removeSet)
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
                    val sets = when {
                        ui.preview -> if (x.sets.size == 1) stringResource(R.string.health_count_sets_one, 1) else stringResource(R.string.health_count_sets, x.sets.size)
                        x.skipped -> stringResource(R.string.session_side_skipped)
                        else -> stringResource(R.string.session_sets_done, x.doneSets, x.sets.size)
                    }
                    Text(sets, color = c.textSecondary, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = mfpLineHeight(18.2f), fontWeight = FontWeight.Normal))
                }
            }
        }
    }
}

@Composable
private fun Bottom(ui: SessionScreenUi, vm: WorkoutSessionViewModel, compact: Boolean, reader: MfpReaderFocus, readerTurn: Any?, strip: (@Composable () -> Unit)?) {
    val c = MfpTheme.colors
    val s = ui.session
    val rest = s.rest
    val panel = mfpFooterPanel()
    val typing = panel != MfpFooterPanel.Full
    val low = mfpLowWindow()
    val keep = SessionRest.toKeep(s)?.let { stringResource(R.string.session_keep_rest, clock(it)) }
    // Only the exercise the clock counts shows it; on another one the screen is as usual (C10).
    val counting = ui.clock?.takeIf { it.timer.exercise == s.current }
    // Each second of the rest, so that the end knows where the focus was.
    if (rest != null) SideEffect { reader.look() }
    Column(Modifier.fillMaxWidth().mfpFixedPart(MfpFixedPart.MainAction).mfpReaderFocus(reader)) {
        ClockAnnouncer(ui)
        if (panel != MfpFooterPanel.Hidden) strip?.invoke()
        // ex-dock: swap + the main action.
        Row(
            Modifier.fillMaxWidth().background(c.bgApp).drawBehind { drawLine(c.borderDefault, Offset.Zero, Offset(size.width, 0f), 1.dp.toPx()) }
                .navigationBarsPadding().padding(start = 16.dp, end = 16.dp, top = if (low) 6.dp else 12.dp, bottom = if (low) 6.dp else 16.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp, if (compact) Alignment.Start else Alignment.End),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // In the free start of the dock, where it moves nothing when it comes and goes.
            if (low && !typing && counting == null && rest != null && keep != null) {
                Box(Modifier.weight(1f)) { MfpButton(keep, vm::keepRest, style = MfpButtonStyle.Outline) }
            }
            MfpIconButton(WorkoutGlyphs.Swap, stringResource(R.string.workouts_swap), { vm.openPicker(swap = true) }, style = MfpIconButtonStyle.Outline, large = true, enabled = s.currentExercise != null && !ui.preview && !SessionRules.replaced(s.exercises, s.current))
            val skips = !ui.preview && counting == null && rest != null && !typing
            // One button for every action, so that the screen reader stays on it when the rest starts (DIV-2414).
            val (text, action) = when {
                ui.preview -> stringResource(R.string.session_start_workout) to vm::startWorkout
                counting != null -> stringResource(clockAction(counting)) to vm::nextOfClock
                skips -> stringResource(R.string.session_skip_rest) to vm::skipRest
                s.currentExercise == null -> stringResource(R.string.workouts_add_exercise) to { vm.openPicker(swap = false) }
                s.allDone || s.currentExercise?.pendingSet == null && s.current == s.exercises.lastIndex -> stringResource(R.string.session_finish) to vm::openSummary
                s.currentExercise?.pendingSet == null -> stringResource(R.string.session_next_exercise) to vm::goToPending
                s.currentExercise?.timed == true && !typing -> {
                    val start = if (s.currentExercise?.item?.timer == TimerMode.Countdown) R.string.session_start_countdown else R.string.session_start_stopwatch
                    stringResource(start) to vm::startClock
                }
                else -> stringResource(R.string.session_log_set) to vm::logCurrent
            }
            val main = (if (compact) Modifier.weight(1f) else Modifier.widthIn(min = 280.dp)).mfpTakesReaderFocus(readerTurn)
            // A press that began on "Pular descanso" does nothing if the rest ends before the finger is up.
            val now by rememberUpdatedState(text)
            var pressed by remember { mutableStateOf<String?>(null) }
            val press = Modifier.pointerInput(Unit) {
                awaitEachGesture {
                    awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                    pressed = now
                    do { val event = awaitPointerEvent(PointerEventPass.Final) } while (event.changes.any { it.pressed })
                    pressed = null
                }
            }
            MfpButton(text, { if (pressed == null || pressed == text) action() }, main.then(press), style = if (skips) MfpButtonStyle.Secondary else MfpButtonStyle.Primary, large = true)
        }
    }
}

/**
 * The rest, or the clock of a set done by time (RF-SAU-EXECUCAO-016): a panel over the main action, or a low strip on a
 * phone on its side, where the full panel would take the place of the sets (DIV-2493).
 */
@Composable
private fun Strip(ui: SessionScreenUi, vm: WorkoutSessionViewModel, reader: MfpReaderFocus, modifier: Modifier) {
    val s = ui.session
    val rest = s.rest
    // RN-APP-TELA-003: with the keyboard open the rest is one line with its own "Pular", and the set can be logged.
    val typing = mfpFooterPanel() != MfpFooterPanel.Full
    val low = mfpLowWindow()
    val keep = SessionRest.toKeep(s)?.let { stringResource(R.string.session_keep_rest, clock(it)) }
    // Only the exercise the clock counts shows it; on another one the screen is as usual (C10).
    val counting = ui.clock?.takeIf { it.timer.exercise == s.current }
    Box(modifier) {
        if (counting != null) {
            SetClock(counting, s.exercises[s.current], onTogglePause = vm::toggleClock, onCancel = vm::cancelClock, low = low)
        } else if (rest != null) {
            val left = rest.remainingSeconds(ui.now)
            MfpRestTimer(
                label = stringResource(if (rest.paused != null) R.string.session_rest_paused else R.string.session_rest),
                time = restClock(left),
                fraction = if (rest.totalSeconds > 0) left.toFloat() / rest.totalSeconds else 0f,
                minusText = stringResource(R.string.session_minus_seconds, SessionRules.REST_STEP_SECONDS),
                minusLabel = stringResource(R.string.session_minus_seconds_label, SessionRules.REST_STEP_SECONDS),
                plusText = stringResource(R.string.session_plus_seconds, SessionRules.REST_STEP_SECONDS),
                plusLabel = stringResource(R.string.session_plus_seconds_label, SessionRules.REST_STEP_SECONDS),
                onMinus = vm::minus15,
                onPlus = vm::plus15,
                next = nextSetText(ui, rest.exerciseIndex, rest.setIndex)?.let { stringResource(R.string.session_rest_next, (rest.setIndex ?: 0) + 1, it) },
                paused = rest.paused != null,
                pauseText = stringResource(if (rest.paused != null) R.string.session_resume else R.string.session_pause),
                onTogglePause = vm::toggleRest,
                keepText = keep.takeIf { !low },
                onKeep = vm::keepRest,
                oneLine = typing,
                skipText = stringResource(R.string.session_skip_rest_short),
                skipLabel = stringResource(R.string.session_skip_rest),
                onSkip = vm::skipRest,
                low = low,
            )
        } else if (s.restDone != null) {
            val r = s.restDone
            // The keyboard that closes only changes the form of the panel: the end is not announced again (DIV-2414).
            var form by remember(r) { mutableStateOf(typing) }
            var told by remember(r) { mutableStateOf(false) }
            if (form != typing) { form = typing; told = true }
            MfpRestTimer(
                label = stringResource(R.string.session_rest_done),
                time = restClock(0),
                fraction = 0f,
                minusText = "", minusLabel = "", plusText = "", plusLabel = "", onMinus = {}, onPlus = {},
                next = nextSetText(ui, r.exerciseIndex, r.setIndex)?.let { stringResource(R.string.health_join_dot, stringResource(R.string.health_set_n, (r.setIndex ?: 0) + 1), it) },
                done = true,
                oneLine = typing,
                low = low,
                takesReaderFocus = reader.inside && !typing && !told,
                announces = !told,
            )
        }
    }
}

/** The panel of a set done by time, in the place of the rest (RF-SAU-EXECUCAO-016). */
@Composable
private fun SetClock(x: TimerReading, e: SessionExercise, onTogglePause: () -> Unit, onCancel: () -> Unit, low: Boolean) {
    val timer = x.timer
    val counting = x.phase == TimerPhase.Run
    val paused = timer.paused != null
    val target = timer.targetSeconds?.let { setTime(it) }
    val label = when {
        paused -> stringResource(R.string.session_set_paused)
        x.phase == TimerPhase.Prepare -> stringResource(R.string.session_get_ready)
        x.phase == TimerPhase.Switch -> stringResource(R.string.session_switch_sides)
        else -> stringResource(R.string.session_set_of_total, timer.set + 1, e.sets.size)
    }
    val time = if (counting) clockDigits(x.seconds) else x.seconds.toString()
    MfpSetTimer(
        label = label,
        time = time,
        meta = when {
            target == null -> null
            x.phase == TimerPhase.Prepare -> stringResource(R.string.health_join_dot, e.item.name, target)
            x.phase == TimerPhase.Switch -> stringResource(R.string.session_second_side, e.item.name, target)
            x.targetReached -> stringResource(R.string.session_set_target_reached, target)
            else -> stringResource(R.string.session_set_target, target)
        },
        fraction = x.fraction,
        description = "${e.item.name}, $label, $time",
        state = when {
            paused -> MfpSetTimerState.Paused
            !counting -> MfpSetTimerState.Prepare
            x.targetReached -> MfpSetTimerState.TargetReached
            else -> MfpSetTimerState.Running
        },
        // Taking position is too short to pause; the pause of the workout may still catch it there.
        pauseText = if (paused) stringResource(R.string.session_resume) else if (counting) stringResource(R.string.session_pause) else null,
        onTogglePause = onTogglePause,
        cancelText = stringResource(R.string.common_cancel),
        onCancel = onCancel,
        low = low,
    )
}

/** What the screen reader says of the clock (C13): the start, half, the last 10 s and the end, never each second. */
@Composable
private fun ClockAnnouncer(ui: SessionScreenUi) {
    val x = ui.clock
    val text = if (x != null && x.finished == null) clockNews(x) else ui.timeUp?.let { stringResource(R.string.session_set_time_up_notification, it.set, it.exercise) }
    if (text != null) Box(Modifier.size(1.dp).semantics { contentDescription = text; liveRegion = LiveRegionMode.Polite })
}

@Composable
private fun clockNews(x: TimerReading): String {
    val target = x.timer.targetSeconds
    val half = (target ?: 0) / 2
    return when {
        x.timer.paused != null -> stringResource(R.string.session_set_paused)
        x.phase == TimerPhase.Prepare -> stringResource(R.string.session_get_ready)
        x.phase == TimerPhase.Switch -> stringResource(R.string.session_switch_sides)
        x.timer.mode == TimerMode.Stopwatch || target == null ->
            if (x.targetReached && target != null) stringResource(R.string.session_set_target_reached, setTime(target)) else stringResource(R.string.session_stopwatch_started_a11y)
        x.seconds <= LAST_SECONDS && half > LAST_SECONDS -> stringResource(R.string.session_ten_seconds_left_a11y)
        x.seconds <= half -> stringResource(R.string.session_halfway_a11y, setTime(half))
        else -> stringResource(R.string.session_countdown_started_a11y, setTime(target))
    }
}

private const val LAST_SECONDS = 10
private const val KEYBOARD_LOG_MILLIS = 2_000L
private const val KEYBOARD_SETTLE_MILLIS = 500L
private const val KEYBOARD_LOOK_MILLIS = 100L

/** How many times the reader is taken from the field back to the control that it was on when the keyboard closed. */
private const val GIVE_BACKS = 2

/** The control the screen reader was on and the field in use, while the keyboard was open. */
private class BeforeClosing {
    var control: Int? = null
    var field: Int? = null
}

/** A keyboard that closed with [sets] done and the screen reader on [control]: null when it was on a key, on the [field] or nowhere. */
private class KeyboardClosed(val sets: Int, val control: Int?, val field: Int?) {
    /** The main action takes the screen reader: what it was on went away, or it was where the typing was. */
    var takes by mutableStateOf(false)
}

/** "14 kg × 12" of the set after the rest ("6" for reps only, "30 s" of a time). */
@Composable
private fun nextSetText(ui: SessionScreenUi, exercise: Int, set: Int?): String? {
    val e = ui.session.exercises.getOrNull(exercise) ?: return null
    val v: SessionSet = set?.let { e.sets.getOrNull(it) } ?: return null
    val reps = WorkoutSessionViewModel.shownCount(e, v).ifEmpty { return null }
    return e.shownLoad(set)?.let { stringResource(R.string.health_set_weight_reps, kg(it), reps) } ?: reps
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
    // Not the one on screen: it may change behind the sheet (DIV-2296).
    val at = ui.sheetIndex
    val e = ui.sheetExercise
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
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (!ui.preview) {
                    // One replaced today is over: it neither changes nor joins a superset (RF-SAU-EXECUCAO-005 C12).
                    val replaced = SessionRules.replaced(s.exercises, at)
                    if (!replaced) SheetAction(WorkoutGlyphs.Swap, stringResource(R.string.session_swap_today), stringResource(R.string.session_swap_today_help)) { vm.openPicker(swap = true) }
                    SheetAction(SessionGlyphs.Plus, stringResource(R.string.session_add_after)) { vm.openPicker(swap = false) }
                    val grouped = SessionRules.inSuperset(s, at)
                    if (!replaced && (grouped || SessionRules.canLinkSuperset(s, at))) {
                        SheetAction(SessionGlyphs.Link, stringResource(if (grouped) R.string.workouts_undo_superset else R.string.session_superset_with_next), stringResource(R.string.session_superset_hint), onClick = vm::toggleSuperset)
                    }
                }
                SheetAction(SessionGlyphs.Chart, stringResource(R.string.session_view_history), onClick = vm::openHistory)
                SheetAction(SessionGlyphs.Sound, stringResource(if (ui.sound) R.string.session_rest_sound_on else R.string.session_rest_sound_off), stringResource(R.string.session_rest_sound_hint), onClick = vm::toggleSound)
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
                    val desc = stringResource(R.string.session_history_chart, points.size, points.joinToString(", ") { number(shownLoad(it.second), locale) })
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
            onConfirm = vm::openSummary,
            dismiss = stringResource(R.string.common_discard),
            onDismiss = vm::discardForgotten,
            dismissOnScrim = false,
        )
        is SessionOverlay.Conflict -> {
            val open = o.open
            val name = open.workoutName.ifEmpty { stringResource(R.string.workouts_free_workout) }
            val meta = stringResource(R.string.workouts_ongoing_meta, name, open.exercises.count { it.finished }, open.exercises.size, hourMinute(open.startedAt, java.time.ZoneId.systemDefault()))
            MfpDialog(
                title = stringResource(R.string.workouts_conflict_title),
                body = stringResource(R.string.workouts_conflict_body, meta, s.workoutName),
                confirm = stringResource(R.string.workouts_continue_session),
                dismiss = stringResource(R.string.workouts_discard_and_start),
                onConfirm = vm::continueOpen,
                onDismiss = vm::discardAndStart,
                // Back and the scrim choose nothing: the workout in progress stays (RN-SAU-EXECUCAO-010).
                dismissOnScrim = false,
            )
        }
        SessionOverlay.Rest -> if (e != null) ContainedSheet(stringResource(R.string.session_rest_chip, clock(e.item.restSeconds)), vm::close) {
            val step = SessionRules.REST_STEP_SECONDS
            val less = stringResource(R.string.session_minus_seconds_label, step)
            val more = stringResource(R.string.session_plus_seconds_label, step)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                MfpButton(stringResource(R.string.session_minus_seconds, step), { vm.changeRest(-step) }, Modifier.semantics { contentDescription = less }, style = MfpButtonStyle.Outline)
                Text(clock(e.item.restSeconds), color = c.textPrimary, style = MaterialTheme.typography.headlineLarge.copy(fontFamily = MaterialTheme.typography.bodyLarge.fontFamily, fontSize = 30.sp, lineHeight = 30.sp, fontWeight = FontWeight.SemiBold, fontFeatureSettings = "tnum"))
                MfpButton(stringResource(R.string.session_plus_seconds, step), { vm.changeRest(step) }, Modifier.semantics { contentDescription = more }, style = MfpButtonStyle.Outline)
            }
            MfpButton(stringResource(R.string.common_done), vm::close, Modifier.fillMaxWidth())
        }
        is SessionOverlay.Picker -> ContainedSheet(if (o.swap && e != null) stringResource(R.string.workouts_swap_sheet_title, e.item.name) else stringResource(if (e != null) R.string.session_add_after else R.string.workouts_add_exercise), vm::close, scrolls = !o.searching, searches = o.searching) {
            val catalog = ui.catalog
            val v = catalog?.vocabulary
            val all = catalog?.exercises.orEmpty()
            val inWorkout = SessionRules.notOffered(s.copy(current = at), o.swap)
            val current = e?.let { x -> all.firstOrNull { it.id == x.item.exerciseId } }
            val tight = o.searching && mfpTypingOnSide()
            val body = if (tight) null else if (o.swap) stringResource(R.string.session_swap_sheet_help) else e?.let { stringResource(R.string.session_add_after_help, it.item.name) }
            if (body != null) Text(body, color = c.textSecondary, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp))
            val list = if (o.searching) {
                // The field keeps its place in the row, and with it the focus and the keyboard, when "Fechar" comes and goes.
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (tight) MfpIconButton(MfpGlyphs.Close, stringResource(R.string.common_close), vm::close)
                    Box(Modifier.weight(1f)) { SearchField(o.query, vm::search, stringResource(R.string.exercises_search_label), stringResource(R.string.exercises_search_placeholder)) }
                }
                // The same search as the library (ADR-0076). Without a name typed, only what can be chosen.
                remember(catalog, o.query, ui.lastUsed, inWorkout) {
                    val found = catalog?.let { ExerciseSearch.search(it.exercises, ExerciseQuery(o.query), ui.lastUsed.orEmpty(), it.locale) }.orEmpty()
                    if (o.query.isBlank()) found.filterNot { it.id in inWorkout } else found
                }
            } else {
                if (current != null && v != null) Overline(stringResource(R.string.exercises_same_muscles, joinedList(current.primaryMuscles.map { lower(v.muscle(it)) })))
                if (current == null) emptyList() else ExerciseSearch.swapSuggestions(all, current, inWorkout).take(3)
            }
            if (list.isNotEmpty() && v != null) {
                val shape = RoundedCornerShape(16.dp)
                val box = Modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).clip(shape)
                // Lazy in the search, whose list is the whole library. The suggestions, at most three, scroll with the sheet:
                // on a phone on its side the text above them can take all of it (DIV-2632).
                if (o.searching) {
                    LazyColumn(Modifier.weight(1f, fill = false).then(box)) { itemsIndexed(list, key = { _, x -> x.id }) { i, x -> PickerRow(i, x, v, there = x.id in inWorkout) { vm.pick(x) } } }
                } else {
                    Column(box) { list.forEachIndexed { i, x -> PickerRow(i, x, v) { vm.pick(x) } } }
                }
            }
            // Only the words, without "Criar exercício da família": creating here would take the person out of the workout (RN-SAU-EXECUCAO-006).
            if (o.searching && list.isEmpty() && catalog != null && o.query.isNotBlank()) {
                Text(
                    stringResource(R.string.exercises_empty_title),
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = c.textPrimary,
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp),
                )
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
            if (o.set !in x.sets.indices) return
            ContainedSheet(stringResource(R.string.health_join_dot, x.item.name, stringResource(R.string.health_set_n, o.set + 1)), vm::close, actions = {
                MfpButton(stringResource(R.string.common_save), vm::saveSet, Modifier.fillMaxWidth(), large = true)
            }) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (x.weighted) {
                        MfpField(stringResource(R.string.health_weight_of_set, o.set + 1), o.load, { vm.editSetFields(it, o.reps) }, Modifier.weight(1f), kind = MfpFieldKind.Decimal, unit = loadLabel())
                    }
                    MfpField(stringResource(R.string.health_reps_of_set, o.set + 1), o.reps, { vm.editSetFields(o.load, it) }, Modifier.weight(1f), kind = MfpFieldKind.Integer, onSubmit = vm::saveSet)
                }
            }
        }
    }
}

/** One exercise of the in-session sheets, with the line that parts it from the one above. [there]: the workout already has it. */
@Composable
private fun PickerRow(i: Int, x: Exercise, v: ExerciseVocabulary, there: Boolean = false, onClick: () -> Unit) {
    val c = MfpTheme.colors
    if (i > 0) HorizontalDivider(color = c.borderDefault)
    MfpListItem(
        title = x.name,
        modifier = if (there) Modifier.notOffered() else Modifier,
        meta = if (there) stringResource(R.string.session_already_in_workout) else pickerMeta(x, v),
        titleColor = if (there) c.textSecondary else Color.Unspecified,
        divided = true,
        // ex-art at 44 dp: the glyph on the module tile, as the head of the screen.
        leading = {
            Box(Modifier.size(44.dp).background(c.moduleSaudeBg, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
                Icon(exerciseGlyph(x.equipment, x.logType), contentDescription = null, tint = c.moduleSaudeFg, modifier = Modifier.size(40.dp))
            }
        },
        onClick = onClick.takeUnless { there },
    )
}

/** "Costas · bíceps · cabo": primary muscles, up to two secondary muscles and the equipment (the lists of the in-session sheets). */
@Composable
private fun pickerMeta(x: Exercise, v: ExerciseVocabulary): String {
    val primary = x.primaryMuscles.mapIndexed { i, m -> if (i == 0) v.muscle(m) else lower(v.muscle(m)) }.joinToString(", ")
    val secondary = x.secondaryMuscles.take(2).map { lower(v.muscle(it)) }.joinToString(", ")
    return listOf(primary, secondary, lower(v.equipment(x.equipment))).filter { it.isNotEmpty() }.joinToString(DOT)
}
