package com.myfamilypal.feature.assistant.adapters.inbound

import android.icu.text.DisplayContext
import android.icu.text.RelativeDateTimeFormatter
import android.icu.util.ULocale
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpChatResult
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.components.mfpTightTouch
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.application.ActionOutcome
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessagePart.SessionAction.Action
import com.myfamilypal.feature.assistant.domain.RecordKind
import com.myfamilypal.feature.assistant.domain.ViewKind
import com.myfamilypal.feature.assistant.domain.ViewRow
import com.myfamilypal.feature.assistant.domain.ViewRowState
import com.myfamilypal.feature.assistant.domain.ViewStat
import com.myfamilypal.feature.assistant.domain.ViewTone
import com.myfamilypal.feature.assistant.domain.WorkoutDone
import java.text.NumberFormat
import java.util.Locale

// The workout inside the conversation: a set logged by talking, and the workout that ended (RF-IA-TREINO-003, -007).

private val LOGGED by lazy { mfpStrokeIcon("SetLogged", "M5 12.5l4.5 4.5L19 7.5") }

/** What the app did with a request to the workout of this device. One made before the screen opened is only told. */
@Composable
internal fun SessionResult(part: MessagePart.SessionAction, outcome: ActionOutcome?, modifier: Modifier, onUndo: () -> Unit) {
    val title = cardText(part.titleKey, part.titleParams) ?: stringResource(R.string.assistant_workout_panel)
    MfpChatResult(
        title = part.target?.let { "$title · ${it.name}" } ?: title,
        icon = if (part.action == Action.LogSet) LOGGED else HEALTH,
        modifier = modifier,
        meta = part.meta,
        module = MfpModule.Saude,
        actions = when (outcome) {
            ActionOutcome.Undone -> { { MfpBadge(stringResource(R.string.assistant_workout_undone)) } }
            ActionOutcome.Done(canUndo = true) -> { { MfpButton(stringResource(R.string.assistant_card_undo), onUndo, Modifier.mfpTightTouch(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small) } }
            else -> null
        },
    )
}

/** "Treino concluído": the same card the service makes on the web (RN-IA-TREINO-013), in the unit of who uses the app. */
@Composable
internal fun WorkoutSummaryCard(done: WorkoutDone, onOpen: (MfpRoute) -> Unit) {
    val locale = appLocale()
    val exercises = stringResource(if (done.exerciseCount == 1) R.string.workouts_count_exercises_one else R.string.workouts_count_exercises, done.exerciseCount)
    ViewCard(
        MessagePart.View(
            kind = ViewKind.WorkoutSummary,
            title = done.name ?: stringResource(R.string.workouts_free_workout),
            subtitle = "${today(locale)} · $exercises",
            target = done.target,
            stats = listOfNotNull(
                ViewStat("assistant.view.stat.duration", stringResource(R.string.health_duration_minutes, done.durationMinutes)),
                ViewStat("assistant.view.stat.volume", loadText(done.volumeKg)),
                ViewStat("assistant.view.stat.sets", numberText(done.setCount.toDouble(), locale)),
                ViewStat("assistant.view.stat.records", "${done.records.size}", tone = ViewTone.Record).takeIf { done.records.isNotEmpty() },
            ),
            rows = done.records.map { ViewRow(it.exerciseName, recordText(it), state = ViewRowState.Record) },
            isNotSynced = !done.isSynced,
            // Kept only here until it goes to the service, which is what opens it.
            link = CardLink("health.workoutSummary", done.sessionId).takeIf { done.isSynced },
        ),
        announce = true, onOpen, onStartWorkout = null,
    )
}

@Composable
private fun recordText(record: WorkoutDone.Record): String {
    val label = stringResource(
        when (record.kind) {
            RecordKind.Load -> R.string.exercises_metric_heaviest
            RecordKind.Reps -> R.string.exercises_record_most_reps
            RecordKind.OneRepMax -> R.string.exercises_metric1rm
        },
    )
    return "$label: ${setText(record.reps, record.loadKg, null)}"
}

/** "30 kg × 10", "10 reps", "1:00". */
@Composable
internal fun setText(reps: Int?, loadKg: Double?, seconds: Int?): String = when {
    reps == null -> clockText((seconds ?: 0) * 1_000L)
    loadKg != null && loadKg > 0 -> "${loadText(loadKg)} × $reps"
    else -> "$reps ${stringResource(R.string.assistant_workout_reps_unit)}"
}

@Composable
internal fun isInPounds(): Boolean {
    val units by UnitsInUse.state.collectAsState()
    return units.trainingLoad == UnitChoice.Mass.Lb
}

@Composable
internal fun loadUnitText(): String = stringResource(if (isInPounds()) R.string.health_unit_lb else R.string.assistant_workout_kg)

/** A load kept in kg, in the unit of who uses the app. */
@Composable
internal fun loadNumber(kg: Double): String = numberText(UnitConversion.shown(kg, if (isInPounds()) UnitConversion.Shown.Lb else UnitConversion.Shown.Kg), appLocale())

@Composable
internal fun loadText(kg: Double): String = "${loadNumber(kg)} ${loadUnitText()}"

private fun numberText(value: Double, locale: Locale): String = NumberFormat.getInstance(locale).apply { maximumFractionDigits = 2 }.format(value)

/** "31:20", "1:02:05". */
internal fun clockText(millis: Long): String {
    val seconds = millis / 1_000
    val hours = seconds / 3_600
    return (if (hours > 0) "$hours:" else "") + "%02d:%02d".format(Locale.ROOT, seconds % 3_600 / 60, seconds % 60)
}

/** "Hoje". */
private fun today(locale: Locale): String =
    RelativeDateTimeFormatter.getInstance(ULocale.forLocale(locale), null, RelativeDateTimeFormatter.Style.LONG, DisplayContext.CAPITALIZATION_FOR_BEGINNING_OF_SENTENCE)
        .format(RelativeDateTimeFormatter.Direction.THIS, RelativeDateTimeFormatter.AbsoluteUnit.DAY)
