package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpCoachAction
import com.myfamilypal.core.designsystem.components.MfpCoachChip
import com.myfamilypal.core.designsystem.components.MfpCoachValue
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpRestTimer
import com.myfamilypal.core.designsystem.components.MfpStepProgress
import com.myfamilypal.core.designsystem.components.MfpStepState
import com.myfamilypal.core.designsystem.components.MfpWorkoutCoach
import com.myfamilypal.core.designsystem.components.MfpWorkoutCoachCollapsed
import com.myfamilypal.core.designsystem.components.MfpWorkoutCoachStrip
import com.myfamilypal.core.designsystem.components.avatarToneFor
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.application.CoachState
import com.myfamilypal.feature.assistant.domain.Workout
import com.myfamilypal.feature.assistant.domain.WorkoutValue
import java.time.Instant
import kotlinx.coroutines.delay

private val BOOK: ImageVector by lazy { mfpStrokeIcon("Book", "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11") }

/** The touches on the panel: they go to the workout, never to the assistant (RN-IA-TREINO-005). */
data class WorkoutActions(
    val enter: () -> Unit = {},
    val leave: () -> Unit = {},
    val step: (WorkoutValue, direction: Int) -> Unit = { _, _ -> },
    val log: () -> Unit = {},
    val skip: () -> Unit = {},
    val goTo: (exercise: Int) -> Unit = {},
    val adjustRest: (seconds: Int) -> Unit = {},
    val skipRest: () -> Unit = {},
    val finish: () -> Unit = {},
    val discard: () -> Unit = {},
    val undo: (key: String) -> Unit = {},
    val start: (workoutId: String, memberId: String?) -> Unit = { _, _ -> },
    /** The workout screen, with all it does. */
    val openFull: (memberId: String?) -> Unit = {},
    val now: () -> Instant = Instant::now,
)

/**
 * The workout in progress over the message field (approved prototype assistente-ia/Assistente, states treino-*): the panel in
 * the workout mode, one line while the person types, and a strip out of it.
 */
@Composable
internal fun WorkoutPanel(
    state: CoachState,
    /** The keyboard is open. */
    isTyping: Boolean,
    onExpand: () -> Unit,
    /** Sends a request to the assistant. `null` while it cannot. */
    onAsk: ((String) -> Unit)?,
    actions: WorkoutActions,
    maxHeight: Dp,
    modifier: Modifier = Modifier,
) {
    val workout = state.workout ?: return
    if (!state.isOpen) {
        val label = if (state.hasLeft) R.string.assistant_workout_back_to_workout else R.string.assistant_workout_continue_with_assistant
        MfpWorkoutCoachStrip(stringResource(R.string.assistant_workout_panel), nameOf(workout), MfpCoachAction(stringResource(label), actions.enter), modifier)
        return
    }
    KeepScreenOn()
    val now by secondsOf(actions.now, workout)
    if (isTyping && workout.exercise != null) CollapsedPanel(workout, now, onExpand, actions, modifier)
    else OpenPanel(workout, now, state.isEnding, onAsk, actions, maxHeight, modifier)
}

@Composable
private fun nameOf(workout: Workout): String = workout.name ?: stringResource(R.string.workouts_free_workout)

/** With the hands on the weights, nobody touches the screen to keep it on (RN-IA-TREINO-002). */
@Composable
private fun KeepScreenOn() {
    val view = LocalView.current
    DisposableEffect(view) {
        view.keepScreenOn = true
        onDispose { view.keepScreenOn = false }
    }
}

/** The clock of the panel: again each second, and right after each change. */
@Composable
private fun secondsOf(clock: () -> Instant, workout: Workout) = remember(workout) { mutableStateOf(clock()) }.also { now ->
    LaunchedEffect(workout) {
        while (true) {
            delay(1_000)
            now.value = clock()
        }
    }
}

@Composable
private fun setOf(exercise: Workout.Exercise): String? =
    exercise.pendingSet?.let { stringResource(R.string.assistant_workout_set_of, "${it + 1}", "${exercise.sets.size}") }

/** By time and without a target, only the workout screen can say what was done. */
private fun canLog(exercise: Workout.Exercise): Boolean {
    val set = exercise.pendingSet?.let(exercise.sets::get) ?: return false
    return exercise.hasReps || set.seconds != null
}

@Composable
private fun CollapsedPanel(workout: Workout, now: Instant, onExpand: () -> Unit, actions: WorkoutActions, modifier: Modifier) {
    val exercise = workout.exercise ?: return
    val rest = workout.rest
    MfpWorkoutCoachCollapsed(
        label = stringResource(R.string.assistant_workout_panel),
        exercise = exercise.name,
        status = if (rest != null) "${stringResource(R.string.assistant_workout_rest)} · ${clockText(rest.secondsLeft(now) * 1_000L)}" else setOf(exercise) ?: stringResource(R.string.assistant_workout_all_done),
        expandLabel = stringResource(R.string.assistant_workout_expand),
        onExpand = onExpand,
        modifier = modifier,
        action = if (canLog(exercise) && rest == null && !workout.isIdle) MfpCoachAction(stringResource(R.string.assistant_workout_log_short), actions.log) else null,
    )
}

@Composable
private fun OpenPanel(workout: Workout, now: Instant, isEnding: Boolean, onAsk: ((String) -> Unit)?, actions: WorkoutActions, maxHeight: Dp, modifier: Modifier) {
    var isDiscarding by rememberSaveable(workout.sessionId) { mutableStateOf(false) }
    val exercises = workout.exercises
    val exercise = workout.exercise
    val target = workout.target
    val isEnd = workout.isIdle || workout.isOver
    val rest = workout.rest.takeIf { !isEnd }
    val total = "${exercises.size}"
    val position = if (exercises.isEmpty()) null else stringResource(R.string.assistant_workout_exercise_of, "${workout.current + 1}", total)
    val elapsed = stringResource(R.string.assistant_workout_elapsed, clockText(workout.elapsedMillis(now)))
    val allDone = stringResource(R.string.assistant_workout_all_done)
    val stepNames = exercises.mapIndexed { index, other -> "${stringResource(R.string.assistant_workout_exercise_of, "${index + 1}", total)}: ${other.name}" }
    val discard = MfpCoachAction(stringResource(R.string.assistant_workout_discard), { isDiscarding = true }, enabled = !isEnding)

    MfpWorkoutCoach(
        label = stringResource(R.string.assistant_workout_panel),
        workout = nameOf(workout),
        progress = listOfNotNull(position, elapsed).joinToString(" · "),
        leaveLabel = stringResource(R.string.assistant_workout_leave_mode),
        onLeave = actions.leave,
        modifier = modifier,
        targetName = target?.name,
        targetLabel = target?.let { stringResource(R.string.assistant_workout_of, it.name) },
        targetTone = target?.let { avatarToneFor(it.memberId) } ?: 1,
        steps = if (exercises.isEmpty()) null else {
            { MfpStepProgress(exercises.mapIndexed { index, other -> stateOf(other, index == workout.current && !workout.isOver) }, stepLabel = { stepNames[it] }, onSelect = actions.goTo) }
        },
        exercise = exercise?.name.takeIf { rest == null },
        status = when {
            rest != null -> null
            workout.isIdle -> stringResource(R.string.assistant_workout_idle)
            workout.isOver -> allDone
            exercise == null -> null
            exercise.isSkipped -> stringResource(R.string.assistant_workout_skipped)
            else -> setOf(exercise) ?: allDone
        },
        values = if (isEnd || rest != null) emptyList() else exercise?.let { valuesOf(it, actions.step) }.orEmpty(),
        timer = rest?.let { { Rest(it, now, exercise, actions) } },
        primary = when {
            // With nothing done there is nothing to save, only to discard (RN-SAU-EXECUCAO-008).
            isEnd && !workout.hasSets -> null
            workout.isIdle -> MfpCoachAction(stringResource(R.string.assistant_workout_finish_with_logged), actions.finish, busy = isEnding)
            workout.isOver -> MfpCoachAction(stringResource(R.string.assistant_workout_finish), actions.finish, busy = isEnding, check = true)
            rest == null && exercise != null && canLog(exercise) -> MfpCoachAction(stringResource(R.string.assistant_workout_log_set), actions.log, check = true)
            else -> null
        },
        secondary = when {
            workout.isIdle || (isEnd && !workout.hasSets) -> discard
            rest != null -> MfpCoachAction(stringResource(R.string.assistant_workout_skip_rest), actions.skipRest)
            else -> null
        },
        more = if (isEnd || rest != null) null else {
            { More(workout, exercise, onAsk, actions) }
        },
        maxHeight = maxHeight,
    )
    if (isDiscarding) MfpDialog(
        title = stringResource(R.string.assistant_workout_confirm_discard),
        body = stringResource(R.string.assistant_workout_confirm_discard_effect),
        confirm = stringResource(R.string.assistant_workout_discard),
        onConfirm = {
            isDiscarding = false
            actions.discard()
        },
        onDismiss = { isDiscarding = false },
        dismiss = stringResource(R.string.assistant_confirm_cancel),
        danger = true,
    )
}

private fun stateOf(exercise: Workout.Exercise, isCurrent: Boolean): MfpStepState = when {
    isCurrent -> MfpStepState.Current
    exercise.isSkipped -> MfpStepState.Skipped
    exercise.isFinished -> MfpStepState.Done
    else -> MfpStepState.Todo
}

@Composable
private fun RowScope.More(workout: Workout, exercise: Workout.Exercise?, onAsk: ((String) -> Unit)?, actions: WorkoutActions) {
    val openFull = @Composable { MfpCoachChip(stringResource(R.string.assistant_workout_open_full), { actions.openFull(workout.target?.memberId) }) }
    if (exercise == null) return openFull()
    val howTo = stringResource(R.string.assistant_workout_how_to)
    if (exercise.pendingSet != null && !canLog(exercise)) openFull()
    MfpCoachChip(howTo, { onAsk?.invoke("$howTo: ${exercise.name}") }, icon = BOOK, enabled = onAsk != null)
    if (exercise.pendingSet != null) MfpCoachChip(stringResource(R.string.assistant_workout_skip), actions.skip)
}

@Composable
private fun valuesOf(exercise: Workout.Exercise, onStep: (WorkoutValue, Int) -> Unit): List<MfpCoachValue> {
    val set = exercise.pendingSet?.let(exercise.sets::get) ?: return emptyList()
    if (!exercise.hasReps) return listOfNotNull(set.seconds?.let { MfpCoachValue.Fixed(clockText(it * 1_000L)) })
    val load = if (exercise.hasLoad) steps(stringResource(R.string.assistant_workout_weight), loadNumber(set.loadKg ?: 0.0), loadUnitText()) { onStep(WorkoutValue.Load, it) }
    else MfpCoachValue.Fixed(stringResource(R.string.assistant_workout_bodyweight))
    return listOf(load, steps(stringResource(R.string.assistant_workout_reps), "${set.reps ?: 0}", stringResource(R.string.assistant_workout_reps_unit)) { onStep(WorkoutValue.Reps, it) })
}

@Composable
private fun steps(label: String, value: String, unit: String, onStep: (Int) -> Unit): MfpCoachValue {
    val name = label.lowercase(appLocale())
    return MfpCoachValue.Steps(label, value, unit, stringResource(R.string.assistant_workout_decrease, name), stringResource(R.string.assistant_workout_increase, name), onStep)
}

@Composable
private fun Rest(rest: Workout.Rest, now: Instant, exercise: Workout.Exercise?, actions: WorkoutActions) {
    val left = rest.secondsLeft(now)
    val next = exercise?.pendingSet?.let { index ->
        val set = exercise.sets[index]
        stringResource(R.string.assistant_workout_next, "${index + 1}", setText(set.reps, set.loadKg, set.seconds))
    }
    MfpRestTimer(
        label = stringResource(R.string.assistant_workout_rest),
        time = clockText(left * 1_000L),
        fraction = if (rest.totalSeconds > 0) left.toFloat() / rest.totalSeconds else 0f,
        minusText = stringResource(R.string.assistant_workout_rest_minus),
        minusLabel = stringResource(R.string.assistant_workout_rest_minus_label),
        plusText = stringResource(R.string.assistant_workout_rest_plus),
        plusLabel = stringResource(R.string.assistant_workout_rest_plus_label),
        onMinus = { actions.adjustRest(-REST_STEP) },
        onPlus = { actions.adjustRest(REST_STEP) },
        next = next,
        paused = rest.pausedMillis != null,
        shape = RoundedCornerShape(16.dp),
        inPanel = true,
    )
}

private const val REST_STEP = 15
