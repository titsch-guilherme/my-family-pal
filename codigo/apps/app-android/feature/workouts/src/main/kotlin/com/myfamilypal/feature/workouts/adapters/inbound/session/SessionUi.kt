package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.statusBarsPadding
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpTone
import android.icu.text.DateFormat
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.input.pointer.pointerInput
import com.myfamilypal.core.designsystem.components.MfpStepProgress
import com.myfamilypal.core.designsystem.components.MfpStepState
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpMuscle
import com.myfamilypal.core.designsystem.components.MfpMuscleLevel
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.workouts.adapters.inbound.appLocale
import com.myfamilypal.feature.workouts.domain.Muscles
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.Date

// Pieces shared by ExecucaoTreino and ResumoTreino.

/** Glyphs of ExecucaoTreino and ResumoTreino that the design system does not have (SVG paths of the prototypes). */
internal object SessionGlyphs {
    val Chart: ImageVector by lazy { mfpStrokeIcon("SessionChart", "M4 20V10M10 20V4M16 20v-7M22 20H2") }
    val Note: ImageVector by lazy { mfpStrokeIcon("SessionNote", "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3") }
    val Skip: ImageVector by lazy { mfpStrokeIcon("SessionSkip", "M5 5l9 7-9 7zM19 5v14") }
    val Plus: ImageVector by lazy { mfpStrokeIcon("SessionPlus", "M12 5v14M5 12h14") }
    val Check: ImageVector by lazy { mfpStrokeIcon("SessionCheck", "M5 12.5l4.5 4.5L19 7") }
    val Link: ImageVector by lazy { mfpStrokeIcon("SessionLink", "M8 7h8a4 4 0 0 1 0 8M16 17H8a4 4 0 0 1 0-8") }
    val Sound: ImageVector by lazy { mfpStrokeIcon("SessionSound", "M5 9v6h4l5 4V5L9 9zM17 9a4 4 0 0 1 0 6") }
    val Raise: ImageVector by lazy { mfpStrokeIcon("SessionRaise", "M12 19V5M6 11l6-6 6 6") }
    val Lower: ImageVector by lazy { mfpStrokeIcon("SessionLower", "M12 5v14M6 13l6 6 6-6") }
    val Bell: ImageVector by lazy { mfpStrokeIcon("SessionBell", "M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4") }
    val Pulse: ImageVector by lazy { mfpStrokeIcon("SessionPulse", "M3 12h4l2-6 4 12 2-6h6") }
    val Trash: ImageVector by lazy { mfpStrokeIcon("SessionTrash", "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3") }
    val WifiOff: ImageVector by lazy { mfpStrokeIcon("SessionWifiOff", "M2 8.8a15 15 0 0 1 4.2-2.6M9.7 5.2A15 15 0 0 1 22 8.8M5 12.9a10 10 0 0 1 3.5-2M14 10.3a10 10 0 0 1 5 2.6M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18") }
}

/** "32:14" (minutes and seconds of workout; hours when there are). */
internal fun elapsed(millis: Long): String {
    val s = millis.coerceAtLeast(0) / 1000
    val h = s / 3600
    val m = (s % 3600) / 60
    val sec = s % 60
    return if (h > 0) "%d:%02d:%02d".format(h, m, sec) else "%d:%02d".format(m, sec)
}

/**
 * The pages of the session: one segment per exercise and the summary as the last one (RF-SAU-EXECUCAO-005, -007), the
 * same bar on ExecucaoTreino and ResumoTreino. [page]: the exercise on screen, or null on the summary.
 */
@Composable
internal fun SessionSteps(s: WorkoutSession, page: Int?, label: String?, started: Boolean = true, onSelect: (Int) -> Unit) {
    val total = s.exercises.size
    val labels = s.exercises.mapIndexed { i, x ->
        val n = i + 1
        when {
            x.skipped -> stringResource(R.string.session_step_item_skipped, n, total, x.item.name)
            i == page -> stringResource(R.string.session_step_item_current, n, total, x.item.name)
            x.finished -> stringResource(R.string.session_step_item_done, n, total, x.item.name)
            x.partial -> "${stringResource(R.string.session_step_item, n, total, x.item.name)} (${stringResource(R.string.session_step_partial, x.doneSets, x.sets.size)})"
            else -> stringResource(R.string.session_step_item, n, total, x.item.name)
        }
    }
    MfpStepProgress(
        s.exercises.mapIndexed { i, x ->
            when {
                i == page -> MfpStepState.Current
                x.skipped -> MfpStepState.Skipped
                x.finished -> MfpStepState.Done
                x.partial -> MfpStepState.Partial
                else -> MfpStepState.Todo
            }
        },
        label = label,
        stepLabel = { labels[it] },
        onSelect = onSelect,
        summaryLabel = stringResource(R.string.session_summary_page),
        summaryCurrent = page == null,
        summaryEnabled = started,
    )
}

private val SWIPE_MIN = 60.dp

/** Swiping left goes to the next page and right to the previous one; a vertical scroll does not (RF-SAU-EXECUCAO-005 C05). */
@Composable
internal fun Modifier.swipePages(onPrevious: () -> Unit, onNext: () -> Unit): Modifier {
    val previous by rememberUpdatedState(onPrevious)
    val next by rememberUpdatedState(onNext)
    return pointerInput(Unit) {
        var moved = 0f
        detectHorizontalDragGestures(
            onDragStart = { moved = 0f },
            onDragEnd = { if (moved <= -SWIPE_MIN.toPx()) next() else if (moved >= SWIPE_MIN.toPx()) previous() },
        ) { _, dx -> moved += dx }
    }
}

/** "00:58": the rest count. */
internal fun restClock(seconds: Int): String = "%02d:%02d".format(seconds / 60, seconds % 60)

/** "terça-feira, 8 de dezembro": the language's long date with the weekday (r11, decision 3). */
@Composable
internal fun weekdayDate(date: LocalDate): String {
    val locale = appLocale()
    return DateFormat.getInstanceForSkeleton("EEEEdMMMM", locale).apply { timeZone = android.icu.util.TimeZone.GMT_ZONE }
        .format(Date.from(date.atStartOfDay(ZoneId.of("UTC")).toInstant()))
}

/** "19:10". */
@Composable
internal fun hourMinute(instant: Instant, zone: ZoneId): String =
    DateFormat.getInstanceForSkeleton("Hm", appLocale()).apply { timeZone = android.icu.util.TimeZone.getTimeZone(zone.id) }.format(Date.from(instant))

/** Library muscle ids on the MuscleMap groups (RN-SAU-EXECUCAO-008): primary strong, secondary light. */
internal fun muscleMap(primary: Set<String>, secondary: Set<String>): Map<MfpMuscle, MfpMuscleLevel> {
    fun of(id: String): MfpMuscle? = when (id) {
        Muscles.CHEST -> MfpMuscle.Chest
        Muscles.BACK -> MfpMuscle.Back
        Muscles.SHOULDERS -> MfpMuscle.Shoulders
        Muscles.BICEPS -> MfpMuscle.Biceps
        Muscles.TRICEPS -> MfpMuscle.Triceps
        Muscles.FOREARMS -> MfpMuscle.Forearms
        Muscles.ABS -> MfpMuscle.Abs
        Muscles.LOWER_BACK -> MfpMuscle.LowerBack
        Muscles.GLUTES -> MfpMuscle.Glutes
        Muscles.QUADRICEPS -> MfpMuscle.Quads
        Muscles.HAMSTRINGS -> MfpMuscle.Hamstrings
        Muscles.CALVES -> MfpMuscle.Calves
        else -> null
    }
    val out = linkedMapOf<MfpMuscle, MfpMuscleLevel>()
    secondary.mapNotNull(::of).forEach { out[it] = MfpMuscleLevel.Secondary }
    primary.mapNotNull(::of).forEach { out[it] = MfpMuscleLevel.Primary }
    return out
}

/**
 * Bottom sheet contained in the screen (mfp-sheet--contained over mfp-scrim--contained): `bg-surface-raised`, 28 dp
 * top corners, the handle, 20 dp sides, at most 90% of the screen height; the scrim closes it. With [scrolls] off the
 * content brings its own list.
 */
@Composable
internal fun BoxScope.ContainedSheet(title: String?, onDismiss: () -> Unit, scrolls: Boolean = true, content: @Composable ColumnScope.() -> Unit) {
    val c = MfpTheme.colors
    Box(Modifier.matchParentSize().background(c.scrim).clickable(interactionSource = rememberSource(), indication = null, onClick = onDismiss))
    Column(
        Modifier.align(Alignment.BottomCenter).widthIn(max = 640.dp).fillMaxWidth()
            .layout { measurable, constraints ->
                val max = if (constraints.hasBoundedHeight) (constraints.maxHeight * 0.9f).toInt() else constraints.maxHeight
                val placeable = measurable.measure(constraints.copy(minHeight = 0, maxHeight = max))
                layout(placeable.width, placeable.height) { placeable.place(0, 0) }
            }
            .background(c.bgSurfaceRaised, RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp))
            .clickable(interactionSource = rememberSource(), indication = null) {}
            // Over the keyboard: a short sheet (an empty search, a note) would otherwise stay whole behind it.
            .windowInsetsPadding(WindowInsets.navigationBars.union(WindowInsets.ime))
            .then(if (scrolls) Modifier.verticalScroll(rememberScrollState()) else Modifier)
            .padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 24.dp)
            .semantics { if (title != null) paneTitle = title },
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Box(Modifier.align(Alignment.CenterHorizontally).size(width = 36.dp, height = 4.dp).background(c.borderControl, CircleShape))
        // mfp-sheet__header: the title and the Fechar icon button (DIV-031).
        if (title != null) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.headlineSmall, color = c.textPrimary, modifier = Modifier.weight(1f).semantics { heading() })
            MfpIconButton(MfpGlyphs.Close, stringResource(R.string.common_close), onDismiss)
        }
        content()
    }
}

@Composable
private fun rememberSource(): MutableInteractionSource = androidx.compose.runtime.remember { MutableInteractionSource() }

/** List item of the sheets (mfp-list-item in a list): bordered card with the 44 dp glyph tile, title and help. */
@Composable
internal fun SheetAction(icon: ImageVector, title: String, meta: String? = null, onClick: () -> Unit) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    Row(
        Modifier.fillMaxWidth().heightIn(min = 64.dp).background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape)
            .clickable(role = Role.Button, onClick = onClick).padding(horizontal = 15.dp, vertical = 11.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        MfpListItemIcon(icon)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 16.sp, fontWeight = FontWeight.Bold, lineHeight = 20.8.sp), color = c.textPrimary)
            if (meta != null) Text(meta, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
        }
    }
}

/** Full-screen box for the screens with their own overlays. */
@Composable
internal fun SessionBox(content: @Composable BoxScope.() -> Unit) {
    Box(Modifier.fillMaxSize().background(MfpTheme.colors.bgApp), content = content)
}

/**
 * ExecucaoTreino and ResumoTreino before there is a session to show: the skeleton after 300 ms, or the error with
 * "Tentar de novo" and the way back, never an empty screen (RN-APP-DADOS-007).
 */
@Composable
internal fun SessionLoadState(failed: Boolean, onRetry: () -> Unit, onBack: () -> Unit) {
    Column(Modifier.fillMaxSize().statusBarsPadding().padding(horizontal = 16.dp, vertical = 8.dp)) {
        MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.common_back), onBack)
        if (failed) {
            MfpEmptyState(
                stringResource(R.string.workouts_error),
                tone = MfpTone.Danger,
                actions = { MfpButton(stringResource(R.string.common_retry), onRetry, modifier = Modifier.fillMaxWidth()) },
            )
        } else {
            MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading), Modifier.padding(top = 16.dp)) }
        }
    }
}
