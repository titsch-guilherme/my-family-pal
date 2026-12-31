package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.annotation.StringRes
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpStat
import com.myfamilypal.core.designsystem.components.MfpViewCard
import com.myfamilypal.core.designsystem.components.MfpViewCardAmount
import com.myfamilypal.core.designsystem.components.MfpViewCardKind
import com.myfamilypal.core.designsystem.components.MfpViewCardMacro
import com.myfamilypal.core.designsystem.components.MfpViewCardRow
import com.myfamilypal.core.designsystem.components.mfpTightTouch
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.ViewKind
import com.myfamilypal.feature.assistant.domain.ViewRow
import com.myfamilypal.feature.assistant.domain.ViewRowState
import com.myfamilypal.feature.assistant.domain.ViewStat
import com.myfamilypal.feature.assistant.domain.ViewTone

// The data of a query, drawn as on the screens of the app (RF-IA-CONVERSA-016). Every value on it comes from the service.

private class Look(val kind: MfpViewCardKind, @StringRes val header: Int, @StringRes val open: Int)

private fun lookOf(kind: ViewKind) = when (kind) {
    ViewKind.DaySummary -> Look(MfpViewCardKind.DaySummary, R.string.assistant_view_header_day_summary, R.string.assistant_view_open_diary)
    ViewKind.WeekMenu -> Look(MfpViewCardKind.WeekMenu, R.string.assistant_view_header_week_menu, R.string.assistant_view_open_menu)
    ViewKind.TodaysWorkout -> Look(MfpViewCardKind.TodaysWorkout, R.string.assistant_view_header_todays_workout, R.string.assistant_view_open_workout)
    ViewKind.ExerciseGuide -> Look(MfpViewCardKind.ExerciseGuide, R.string.assistant_view_header_exercise_guide, R.string.assistant_view_open_exercise)
    ViewKind.WorkoutSummary -> Look(MfpViewCardKind.WorkoutSummary, R.string.assistant_view_header_workout_summary, R.string.assistant_view_open_summary)
    ViewKind.MeasureTrend -> Look(MfpViewCardKind.MeasureTrend, R.string.assistant_view_header_measure_trend, R.string.assistant_view_open_measures)
}

private fun macroOf(tone: ViewTone?): MfpMacro.Kind? = when (tone) {
    ViewTone.Carbs -> MfpMacro.Kind.Carboidrato
    ViewTone.Protein -> MfpMacro.Kind.Proteina
    ViewTone.Fat -> MfpMacro.Kind.Gordura
    else -> null
}

private fun amountOf(stat: ViewStat) = MfpViewCardAmount(stat.value, stat.goal, stat.ratio)

@Composable
private fun rowOf(row: ViewRow) = MfpViewCardRow(
    title = row.title,
    detail = row.detail ?: if (row.state == ViewRowState.Pending) stringResource(R.string.assistant_view_pending) else null,
    trailing = row.trailing,
    muted = row.state == ViewRowState.Pending || row.state == ViewRowState.Skipped,
    record = if (row.state == ViewRowState.Record) stringResource(R.string.assistant_view_record) else null,
)

@Composable
internal fun ViewCard(part: MessagePart.View, announce: Boolean, onOpen: (MfpRoute) -> Unit, onStartWorkout: ((workoutId: String, memberId: String?) -> Unit)?) {
    val look = lookOf(part.kind)
    val isDay = part.kind == ViewKind.DaySummary
    // A number with no name on this version is not shown: alone, it would say nothing.
    val stats = part.stats.mapNotNull { stat -> cardText(stat.labelKey)?.let { it to stat } }
    val route = part.link?.let { routeOf(it, isOwn = part.target == null) }
    val workoutId = part.startsWorkoutId
    MfpViewCard(
        kind = look.kind,
        header = stringResource(look.header),
        title = part.title,
        subtitle = part.subtitle,
        badge = if (part.isNotSynced) stringResource(R.string.assistant_view_not_synced) else null,
        targetName = part.target?.name,
        empty = part.emptyKey?.let { cardText(it) },
        energy = part.stats.find { isDay && it.tone == ViewTone.Energy }?.let(::amountOf),
        macros = if (isDay) stats.mapNotNull { (label, stat) -> macroOf(stat.tone)?.let { MfpViewCardMacro(label, it, amountOf(stat)) } } else emptyList(),
        stats = if (isDay) emptyList() else stats.map { (label, stat) -> MfpStat(label, stat.value, accent = stat.tone == ViewTone.Record) },
        rows = part.rows.map { rowOf(it) },
        tags = part.tags,
        stepsLabel = stringResource(R.string.assistant_view_how_to),
        steps = part.steps,
        trend = part.series,
        announce = announce,
        actions = if (workoutId == null && route == null) null else {
            {
                if (workoutId != null) {
                    MfpButton(stringResource(R.string.assistant_view_start_workout), { onStartWorkout?.invoke(workoutId, part.target?.memberId) }, Modifier.fillMaxWidth(), enabled = onStartWorkout != null, size = MfpButtonSize.Large)
                }
                if (route != null) MfpButton(stringResource(look.open), { onOpen(route) }, Modifier.mfpTightTouch(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
            }
        },
    )
}
