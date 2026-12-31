package com.myfamilypal.feature.workouts.adapters.inbound

import com.myfamilypal.feature.workouts.adapters.setTime
import android.icu.text.DateFormat
import android.icu.text.ListFormatter
import android.icu.text.NumberFormat
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpHealthGlyphs
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.TargetSummary
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.Workouts
import java.text.DecimalFormatSymbols
import java.time.LocalDate
import java.time.ZoneId
import java.util.Date
import java.util.Locale
import androidx.compose.runtime.collectAsState
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.core.navigation.UnitsInUse

// Shared pieces of the workouts screens: formatting in the app language and small UI parts of the prototypes.

@Composable
internal fun appLocale(): Locale = LocalConfiguration.current.locales[0] ?: Locale.getDefault()

/**
 * "14 kg", "19,5 kg", "1.288 kg", or "30,9 lb" for whoever uses lb: a load kept in kg, in the unit of whoever uses the app
 * (RN-SAU-EXECUCAO-016), also on another member's workout.
 */
@Composable
internal fun kg(value: Double): String = "${number(shownLoad(value, loadUnit()))} ${loadLabel()}"

/** The load unit in use; the screen recomposes when it changes. */
@Composable
internal fun loadUnit(): UnitChoice.Mass = UnitsInUse.state.collectAsState().value.trainingLoad

/** "kg" or "lb". */
@Composable
internal fun loadLabel(): String = if (loadUnit() == UnitChoice.Mass.Lb) LB else KG

/** A load kept in kg, as the screen shows it: 61,23 kg → 135 (lb), DEC-647. */
internal fun shownLoad(kg: Double, unit: UnitChoice.Mass = UnitsInUse.current.trainingLoad): Double =
    if (unit == UnitChoice.Mass.Lb) UnitConversion.shown(kg, UnitConversion.Shown.Lb) else Math.round(kg * 100) / 100.0

/** A load kept in kg as a field shows it: no thousands separator, and a comma where the language uses it, as the table; else a point, which is always read back (DIV-2637). */
internal fun typedLoad(kg: Double, locale: Locale = Locale.getDefault()): String = shownLoad(kg).let { v ->
    if (v % 1.0 == 0.0) v.toLong().toString() else v.toString().let { if (DecimalFormatSymbols.getInstance(locale).decimalSeparator == ',') it.replace('.', ',') else it }
}

/** A load typed on the screen, as kept in kg with two decimals: 135 (lb) → 61,23. */
internal fun storedLoad(typed: Double, unit: UnitChoice.Mass = UnitsInUse.current.trainingLoad): Double =
    if (unit == UnitChoice.Mass.Lb) UnitConversion.toSi(typed, UnitConversion.Shown.Lb) else Math.round(typed * 100) / 100.0

internal const val LB = "lb"

@Composable
internal fun number(value: Double): String = number(value, appLocale())

internal fun number(value: Double, locale: Locale): String = NumberFormat.getInstance(locale).apply { maximumFractionDigits = 2 }.format(value)

internal const val KG = "kg"

/** Duration in the prototypes' style: "58 min", "1 h", "1 h 05". */
@Composable
internal fun duration(minutes: Int): String {
    val h = minutes / 60
    val m = minutes % 60
    val min = stringResource(R.string.health_unit_minutes)
    return when {
        h == 0 -> "$m $min"
        m == 0 -> "$h h"
        else -> "$h h ${"%02d".format(m)}"
    }
}

/** Rest as m:ss ("1:30"). */
internal fun clock(seconds: Int): String = "${seconds / 60}:${"%02d".format(seconds % 60)}"

/** "2 de dezembro" (day and month in the app language). */
@Composable
internal fun longDate(date: LocalDate): String = formatDate(date, "dMMMM")

/** "2 de nov." (a day in a line of text). */
@Composable
internal fun mediumDate(date: LocalDate): String = formatDate(date, "dMMM")

/** "2/12" (chart labels and records). */
@Composable
internal fun shortDate(date: LocalDate): String {
    // Day and month in the locale's order, without zero padding ("2/12"; "12/2" in en-US).
    val pattern = android.icu.text.DateTimePatternGenerator.getInstance(appLocale()).getBestPattern("dM").replace("dd", "d").replace("MM", "M")
    return android.icu.text.SimpleDateFormat(pattern, appLocale()).apply { timeZone = android.icu.util.TimeZone.GMT_ZONE }
        .format(Date.from(date.atStartOfDay(ZoneId.of("UTC")).toInstant()))
}

@Composable
private fun formatDate(date: LocalDate, skeleton: String): String =
    DateFormat.getInstanceForSkeleton(skeleton, appLocale()).apply { timeZone = android.icu.util.TimeZone.GMT_ZONE }
        .format(Date.from(date.atStartOfDay(ZoneId.of("UTC")).toInstant()))

/** "quadríceps e glúteos": a list in the app language. */
@Composable
internal fun joinedList(items: List<String>): String = ListFormatter.getInstance(appLocale()).format(items)

/** First letter upper-case, the rest as given (lists that start a line). */
@Composable
internal fun capitalized(text: String): String = text.replaceFirstChar { it.titlecase(appLocale()) }

@Composable
internal fun lower(text: String): String = text.lowercase(appLocale())

/** "há 5 dias", "ontem", "hoje". */
@Composable
internal fun daysAgo(date: LocalDate, today: LocalDate): String {
    val days = java.time.temporal.ChronoUnit.DAYS.between(date, today).toInt()
    return when {
        days <= 0 -> stringResource(R.string.workouts_last_done_today)
        days == 1 -> stringResource(R.string.workouts_last_done_yesterday)
        else -> stringResource(R.string.workouts_last_done_days_ago, days)
    }
}

/**
 * "Costas · bíceps, lombar · barra": the primary groups, the secondary ones and the equipment (r11 library rows). In the
 * library (`perSide`), a unilateral base exercise ends with "por lado" (RN-SAU-EXERCICIO-002, BibliotecaExercicios).
 */
@Composable
internal fun exerciseMeta(exercise: Exercise, vocabulary: ExerciseVocabulary, perSide: Boolean = false): String {
    val primary = exercise.primaryMuscles.mapIndexed { i, m -> if (i == 0) vocabulary.muscle(m) else lower(vocabulary.muscle(m)) }.joinToString(", ")
    val secondary = (exercise.secondaryMuscles - exercise.primaryMuscles.toSet()).map { lower(vocabulary.muscle(it)) }.joinToString(", ")
    val side = if (perSide && exercise.perSide && exercise.origin == ExerciseOrigin.Base) stringResource(R.string.health_per_side) else null
    return listOfNotNull(primary.ifEmpty { null }, secondary.ifEmpty { null }, lower(vocabulary.equipment(exercise.equipment)), side).joinToString(DOT)
}

/** "Quadríceps, glúteos · posteriores de coxa · halteres em par" (swap suggestions, r11): primaries, secondaries, equipment. */
@Composable
internal fun swapMeta(exercise: Exercise, vocabulary: ExerciseVocabulary, sameEquipment: Boolean): String {
    val muscles = exercise.primaryMuscles.mapIndexed { i, m -> if (i == 0) vocabulary.muscle(m) else lower(vocabulary.muscle(m)) }.joinToString(", ")
    val secondary = (exercise.secondaryMuscles - exercise.primaryMuscles.toSet()).map { lower(vocabulary.muscle(it)) }.joinToString(", ")
    val parts = listOfNotNull(muscles.ifEmpty { null }, secondary.ifEmpty { null }, lower(vocabulary.equipment(exercise.equipment)), if (sameEquipment) stringResource(R.string.workouts_swap_same_weight) else null)
    return parts.joinToString(DOT)
}

internal const val DOT = " · "

/** Score a muscle group needs to describe a workout (see [workoutMuscles]). */
private const val MUSCLE_SCORE = 4

/** Most groups a workout summary names. */
private const val MUSCLE_NAMES = 3

/** The time of a set (RN-SAU-EXECUCAO-017): "45 s", "1:30" or "1:05:00". */
@Composable
internal fun setTime(seconds: Int): String = setTime(LocalResources.current, seconds)

/** Target of an exercise (RN-SAU-TREINO-011): "3 × 12 · 150 kg", "4 × 10, 8, 8, 6 · 60 a 80 kg", "3 × 15", "3 × 60 s"; with a stopwatch, "1 × 20:00" (RF-SAU-TREINO-019 C03, C08). */
@Composable
internal fun targetText(exercise: WorkoutExercise): String {
    val s = Workouts.summary(exercise)
    val time: @Composable (Int) -> String = { if (exercise.timer == TimerMode.Stopwatch) setTime(it) else stringResource(R.string.session_seconds, it.toString()) }
    val reps = when (s) {
        is TargetSummary.Uniform -> (s.reps ?: s.durationSeconds?.let { time(it) }) ?: ""
        is TargetSummary.PerSet -> s.values.map { v -> if (v == null) "–" else if (s.byDuration) time(v) else v.toString() }.joinToString(", ")
    }
    val min = s.minLoadKg
    val max = s.maxLoadKg
    return when {
        min == null || max == null -> stringResource(R.string.workouts_target_short, s.sets, reps)
        min == max -> stringResource(R.string.workouts_target_short_weight, s.sets, reps, kg(min))
        else -> stringResource(R.string.workouts_target_short_weight, s.sets, reps, stringResource(R.string.workouts_weight_range, number(shownLoad(min, loadUnit())), number(shownLoad(max, loadUnit())), loadLabel()))
    }
}

/**
 * The muscles that describe a workout ("Peito, ombros e tríceps", "Costas e bíceps", "Pernas e glúteos"): each exercise
 * counts 2 for its primary groups and 1 for its secondary ones; the groups that reach [MUSCLE_SCORE] are named, primary
 * ones first in the order they appear, with thighs and calves read as "Pernas".
 */
@Composable
internal fun workoutMuscles(workout: Workout, vocabulary: ExerciseVocabulary): String {
    val legs = Muscles.LEGS - Muscles.GLUTES
    fun key(m: String) = if (m in legs) LEGS_KEY else m
    val scores = linkedMapOf<String, Int>()
    workout.exercises.forEach { e -> e.primaryMuscles.map(::key).distinct().forEach { scores[it] = (scores[it] ?: 0) + 2 } }
    val primaries = scores.keys.toList()
    workout.exercises.forEach { e -> (e.secondaryMuscles.map(::key).distinct() - e.primaryMuscles.map(::key).toSet()).forEach { scores[it] = (scores[it] ?: 0) + 1 } }
    val ordered = primaries + (scores.keys - primaries.toSet())
    // DEC r11 decision 1: at most three names; with fewer than two groups at the score, the primary groups in the order
    // of the exercises, up to three (Corpo todo A: "Pernas, glúteos e peito").
    val strong = ordered.filter { (scores[it] ?: 0) >= MUSCLE_SCORE }
    val chosen = (if (strong.size < 2) primaries else strong).take(MUSCLE_NAMES)
    val names = chosen.mapIndexed { i, k ->
        val name = if (k == LEGS_KEY) stringResource(R.string.exercises_filter_legs) else vocabulary.muscle(k)
        if (i == 0) name else lower(name)
    }
    return joinedList(names)
}

private const val LEGS_KEY = "_legs"

/** Library glyph of an exercise (by equipment, as the prototypes draw them). */
internal fun exerciseGlyph(equipment: String, logType: LogType? = null): ImageVector = when (equipment) {
    Equipment.BARBELL -> MfpHealthGlyphs.Barbell
    Equipment.DUMBBELL_PAIR, Equipment.DUMBBELL_SINGLE, Equipment.KETTLEBELL -> MfpHealthGlyphs.Dumbbell
    // The cable uses the machine glyph, as the prototypes and the web (r11 note).
    Equipment.MACHINE, Equipment.CABLE -> WorkoutGlyphs.Machine
    else -> MfpHealthGlyphs.Bodyweight
}

/** Glyphs of the TreinosPlano prototype that the design system does not have. */
internal object WorkoutGlyphs {
    val Machine: ImageVector by lazy { mfpStrokeIcon("Machine", "M5 21V4M19 21V4M5 8h14M9 8v7h6V8M9 15v6") }
    val Filters: ImageVector by lazy { mfpStrokeIcon("Filters", "M4 6h16M7 12h10M10 18h4") }
    val Handle: ImageVector by lazy { mfpStrokeIcon("Handle", "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01") }
    val MoreHorizontal: ImageVector by lazy { mfpStrokeIcon("MoreHorizontal", "M5 12h.01M12 12h.01M19 12h.01") }
    val Body: ImageVector by lazy { mfpStrokeIcon("Body", "M12 3a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 3M8 9h8l-1 6h-6zM9 15l-1 6M15 15l1 6M8 9l-3 5M16 9l3 5") }
    val EditSets: ImageVector by lazy { mfpStrokeIcon("EditSets", "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4") }
    val Swap: ImageVector by lazy { mfpStrokeIcon("Swap", "M4 8h13l-3-3M20 16H7l3 3") }
    val Superset: ImageVector by lazy { mfpStrokeIcon("Superset", "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1") }
    val Up: ImageVector by lazy { mfpStrokeIcon("Up", "M12 19V5M6 11l6-6 6 6") }
    val Down: ImageVector by lazy { mfpStrokeIcon("Down", "M12 5v14M6 13l6 6 6-6") }
    val Trash: ImageVector by lazy { mfpStrokeIcon("Trash", "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3") }
    val Copy: ImageVector by lazy { mfpStrokeIcon("Copy", "M8 8h11v11H8zM5 16V5h11") }
    val Archive: ImageVector by lazy { mfpStrokeIcon("Archive", "M4 5h16v4H4zM6 9v10h12V9M10 13h4") }
    val Clock: ImageVector by lazy { mfpStrokeIcon("Clock", "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0") }
    val Done: ImageVector by lazy { mfpStrokeIcon("Done", "M8 12.5l3 3 5-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0") }
    val Info: ImageVector by lazy { mfpStrokeIcon("InfoCircle", "M12 11v5M12 8v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0") }
}

/** bl-art / tp-ex__art: the exercise glyph on a `bg-subtle` tile. */
@Composable
internal fun ExerciseArt(icon: ImageVector, size: Dp = 48.dp, glyph: Dp = 26.dp) {
    val c = MfpTheme.colors
    Box(Modifier.size(size).background(c.bgSubtle, RoundedCornerShape(12.dp)).clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
        Icon(icon, contentDescription = null, tint = c.textSecondary, modifier = Modifier.size(glyph))
    }
}

/** mfp-text-overline: 12/1.3 700, upper case, `.08em`, secondary. */
@Composable
internal fun Overline(text: String, modifier: Modifier = Modifier, color: androidx.compose.ui.graphics.Color = MfpTheme.colors.textSecondary) {
    Text(text.uppercase(appLocale()), modifier, style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.96.sp), color = color)
}

/** mfp-text-title: Fraunces 600 20/1.25. */
@Composable
internal fun SectionTitle(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier, style = MaterialTheme.typography.titleLarge)
}

/** Member chip of the selector (avatar of 22 dp inside a Chip). */
@Composable
internal fun MemberChip(name: String, initial: String, tone: Int, selected: Boolean, onClick: () -> Unit) {
    val c = MfpTheme.colors
    val shape = CircleShape
    val (avatarBg, avatarFg) = when (tone) {
        2 -> c.avatar2Bg to c.avatar2Fg
        3 -> c.avatar3Bg to c.avatar3Fg
        4 -> c.avatar4Bg to c.avatar4Fg
        else -> c.avatar1Bg to c.avatar1Fg
    }
    Row(
        Modifier
            .heightIn(min = 40.dp)
            .background(if (selected) c.actionSecondaryBg else c.bgSurface, shape)
            .border(1.5.dp, if (selected) c.actionPrimaryBg else c.borderStrong, shape)
            // Selected for a screen reader too: whose data the screen shows (RN-APP-NAV-008).
            .selectable(selected = selected, role = Role.Tab, onClick = onClick)
            .padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(22.dp).background(avatarBg, CircleShape), contentAlignment = Alignment.Center) {
            Text(initial, color = avatarFg, style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp, lineHeight = 13.sp, fontWeight = FontWeight.Bold))
        }
        Text(name, color = if (selected) c.actionSecondaryFg else c.textPrimary, maxLines = 1, softWrap = false, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 16.8.sp, fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium))
    }
}

@Composable
private fun frameMargin(): Dp = if (mfpCompactWindow()) 16.dp else 24.dp

/** The room around the body of a [HealthFrame]. */
@Composable
internal fun framePadding(): PaddingValues = frameMargin().let { PaddingValues(start = it, end = it, top = 8.dp, bottom = 24.dp) }

/**
 * One row of a divided list drawn row by row, for a list too long to compose whole: the rows together look like
 * `MfpDividedList` (one card, 1 dp border, corners of 16 dp, a divider between the rows).
 */
@Composable
internal fun DividedRow(first: Boolean, last: Boolean, content: @Composable () -> Unit) {
    val c = MfpTheme.colors
    val top = if (first) 16.dp else 0.dp
    val bottom = if (last) 16.dp else 0.dp
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(topStart = top, topEnd = top, bottomStart = bottom, bottomEnd = bottom))
            .background(c.bgSurface)
            .drawWithContent {
                drawContent()
                // The border of the whole card, of which this row shows its slice: the ends that are not its own fall outside.
                val line = 1.dp.toPx()
                val out = 32.dp.toPx()
                val y0 = if (first) line / 2 else -out
                val y1 = if (last) size.height - line / 2 else size.height + out
                clipRect {
                    drawRoundRect(c.borderDefault, Offset(line / 2, y0), Size(size.width - line, y1 - y0), CornerRadius(16.dp.toPx() - line / 2), Stroke(line))
                }
            }
            .padding(horizontal = 1.dp),
    ) {
        if (!first) HorizontalDivider(color = c.borderDefault)
        content()
    }
}

/**
 * Frame of the workouts screens: top bar, the scrolling body centred up to 720 dp (proto-center) with the prototypes'
 * margins (16 compact, 24 from medium), an optional dock and the snackbar.
 */
@Composable
internal fun HealthFrame(
    title: String,
    snackbar: SnackbarHostState?,
    modifier: Modifier = Modifier,
    overline: String? = null,
    back: Boolean = true,
    large: Boolean = true,
    actions: (@Composable () -> Unit)? = null,
    dock: (@Composable () -> Unit)? = null,
    gap: Dp = 16.dp,
    maxWidth: Dp = 720.dp,
    scroll: Boolean = true,
    /** false: the content brings its own list, which scrolls from edge to edge with [framePadding] inside. */
    padded: Boolean = true,
    scrim: Boolean = false,
    /** TreinosPlano: the snackbar sits above the dock instead of over it (copiado, removido). */
    snackbarAboveDock: Boolean = false,
    /** false: the content has its own "Voltar", when there is no height for the title ([ExerciseLibraryRoute]). */
    titled: Boolean = true,
    content: @Composable ColumnScope.() -> Unit,
) {
    val navigator = LocalMfpNavigator.current
    Box(modifier) {
    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = MfpTheme.colors.bgApp,
        topBar = {
            if (titled) Box(Modifier.fillMaxWidth().background(MfpTheme.colors.bgApp), contentAlignment = Alignment.TopCenter) {
                MfpTopBar(
                    title = title,
                    overline = overline,
                    large = large,
                    onBack = if (back) navigator::back else null,
                    backLabel = stringResource(R.string.common_back),
                    actions = actions,
                    modifier = Modifier.widthIn(max = maxWidth + if (mfpCompactWindow()) 32.dp else 48.dp),
                )
            }
        },
        // With a dock, the snackbar shows over it (as in the prototypes) instead of pushing above it.
        bottomBar = {
            // tp-snack--dock: centred, 164 above the bottom of the screen (16 above the dock).
            if (dock != null && snackbarAboveDock) Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                if (snackbar != null) {
                    MfpSnackbarHost(snackbar)
                    // Only with a notice: an empty host must not take 16 dp of the list above the dock.
                    if (snackbar.currentSnackbarData != null) Spacer(Modifier.height(16.dp))
                }
                dock()
            } else if (dock != null) Box {
                dock()
                if (snackbar != null) MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(bottom = 8.dp))
            }
        },
        snackbarHost = { if (snackbar != null && dock == null) MfpSnackbarHost(snackbar, Modifier.padding(bottom = 6.dp)) },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.TopCenter) {
            val margin = frameMargin()
            Column(
                Modifier
                    .widthIn(max = maxWidth + margin * 2)
                    .fillMaxWidth()
                    .then(if (scroll) Modifier.verticalScroll(rememberDestinationScrollState()) else Modifier)
                    .then(if (padded) Modifier.padding(framePadding()) else Modifier),
                verticalArrangement = Arrangement.spacedBy(gap),
                content = content,
            )
        }
    }
    // The scrim of a sheet covers the whole window, top bar and dock included (r11, Sheet README).
    if (scrim) Box(Modifier.matchParentSize().background(MfpTheme.colors.scrim))
    }
}
