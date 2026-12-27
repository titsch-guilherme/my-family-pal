package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SelectableDates
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import kotlin.math.roundToInt

// ProgressChart (05-design/design-system/componentes/3-aprovado/ProgressChart) and the date field of the health forms.
// Measures from mfp-components.css (.mfp-progress-chart*, .mfp-field).

/** A point of the chart: where it sits in time (0..1 of the period), its value and its accessible label ("8 dez: 81,4 kg"). */
data class MfpChartPoint(val x: Float, val value: Double, val label: String)

/**
 * ProgressChart: one series in the health module colour (2 dp line, 8 dp points with a 2 dp surface ring, the last one
 * 12 dp), the target as a neutral dashed line with a direct label, 180 dp plot with grid lines at each y label, 4 dates
 * below. Points sit between 2 % and 96 % across and 4 % and 96 % down, as in the prototype. Each point is a 44 dp
 * button; the focused one shows the crosshair and the tooltip. With one point there is no line.
 */
@Composable
fun MfpProgressChart(
    title: String,
    period: String,
    yLabels: List<String>,
    yMin: Double,
    yMax: Double,
    points: List<MfpChartPoint>,
    xLabels: List<String>,
    summary: String,
    modifier: Modifier = Modifier,
    target: Double? = null,
    targetLabel: String? = null,
    focused: Int? = null,
    tooltipValue: String? = null,
    tooltipDate: String? = null,
    onFocus: ((Int) -> Unit)? = null,
) {
    val c = MfpTheme.colors
    val caption = MaterialTheme.typography.bodySmall
    fun fx(x: Float) = 0.02f + x * 0.94f
    fun fy(v: Double) = (0.04 + (yMax - v) / (yMax - yMin).coerceAtLeast(1e-9) * 0.92).toFloat()
    Column(modifier.fillMaxWidth()) {
        // __head: title (700 15/1.3) and period (caption), baseline-aligned, 8 below.
        Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Bottom) {
            Text(title, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Bold), color = c.textPrimary, modifier = Modifier.semantics { heading() })
            Text(period, style = caption, color = c.textSecondary)
        }
        val axisStyle = MaterialTheme.typography.bodySmall.copy(fontSize = 11.sp, lineHeight = 11.sp, fontWeight = FontWeight.Normal, fontFeatureSettings = "tnum")
        // __frame: y labels (auto width) | plot, 8 apart; the x labels sit under the plot column only.
        Layout(
            content = {
                Column(Modifier.height(180.dp).clearAndSetSemantics {}, verticalArrangement = Arrangement.SpaceBetween, horizontalAlignment = Alignment.End) {
                    yLabels.forEach { Text(it, style = axisStyle, color = c.textSecondary, textAlign = TextAlign.End) }
                }
                BoxWithConstraints(Modifier.height(180.dp).semantics { contentDescription = summary }) {
                    val w = constraints.maxWidth.toFloat()
                    val h = constraints.maxHeight.toFloat()
                    val focusColor = c.borderStrong
                    Canvas(Modifier.fillMaxSize()) {
                        val gridStroke = 1.dp.toPx()
                        yLabels.indices.forEach { i ->
                            val y = (0.04f + 0.92f * i / (yLabels.size - 1).coerceAtLeast(1)) * size.height
                            drawLine(c.borderDefault, Offset(0f, y), Offset(size.width, y), gridStroke)
                        }
                        if (target != null) {
                            val y = fy(target) * size.height
                            drawLine(c.textSecondary, Offset(0f, y), Offset(size.width, y), 1.5.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(6.dp.toPx(), 5.dp.toPx())))
                        }
                        if (focused != null && focused in points.indices) {
                            val p = points[focused]
                            val x = fx(p.x) * size.width
                            drawLine(focusColor, Offset(x, fy(p.value) * size.height), Offset(x, size.height), gridStroke)
                        }
                        if (points.size > 1) {
                            val path = Path()
                            points.forEachIndexed { i, p ->
                                val o = Offset(fx(p.x) * size.width, fy(p.value) * size.height)
                                if (i == 0) path.moveTo(o.x, o.y) else path.lineTo(o.x, o.y)
                            }
                            drawPath(path, c.moduleSaudeFg, style = Stroke(2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
                        }
                        // Bottom border of the plot (border-strong).
                        drawLine(c.borderStrong, Offset(0f, size.height - gridStroke / 2), Offset(size.width, size.height - gridStroke / 2), gridStroke)
                        points.forEachIndexed { i, p ->
                            val o = Offset(fx(p.x) * size.width, fy(p.value) * size.height)
                            val r = (if (i == points.lastIndex) 6.dp else 4.dp).toPx()
                            drawCircle(c.bgSurface, r + 2.dp.toPx(), o)
                            drawCircle(c.moduleSaudeFg, r, o)
                        }
                    }
                    if (target != null && targetLabel != null) {
                        // __target-label: right edge, its bottom 20 % of its height above the line.
                        Layout(
                            content = {
                                Text(
                                    targetLabel,
                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold, lineHeight = 15.6.sp),
                                    color = c.textSecondary,
                                    modifier = Modifier.background(c.bgSurface, RoundedCornerShape(8.dp)).padding(horizontal = 4.dp).clearAndSetSemantics {},
                                )
                            },
                        ) { measurables, constraints ->
                            val label = measurables.first().measure(constraints.copy(minWidth = 0, minHeight = 0))
                            layout(constraints.maxWidth, constraints.maxHeight) {
                                label.place(constraints.maxWidth - label.width, (fy(target) * h - label.height * 1.2f).roundToInt())
                            }
                        }
                    }
                    // 44 dp touch targets, one per point (each a button named "8 dez: 81,4 kg").
                    points.forEachIndexed { i, p ->
                        Box(
                            Modifier
                                .offset { IntOffset((fx(p.x) * w - 22.dp.toPx()).roundToInt(), (fy(p.value) * h - 22.dp.toPx()).roundToInt()) }
                                .size(44.dp)
                                .then(if (onFocus != null) Modifier.clickable(role = Role.Button, onClickLabel = null) { onFocus(i) } else Modifier)
                                .semantics { contentDescription = p.label; role = Role.Button },
                        )
                    }
                    if (focused != null && focused in points.indices && tooltipValue != null) {
                        val p = points[focused]
                        Layout(
                            content = {
                                Column(
                                    Modifier
                                        .shadow(4.dp, RoundedCornerShape(12.dp))
                                        .background(c.bgInverse, RoundedCornerShape(12.dp))
                                        .padding(horizontal = 10.dp, vertical = 6.dp),
                                ) {
                                    Text(tooltipValue, style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold, lineHeight = 18.2.sp, fontFeatureSettings = "tnum"), color = c.textInverse)
                                    if (tooltipDate != null) Text(tooltipDate, style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Normal, lineHeight = 16.2.sp), color = c.textInverse)
                                }
                            },
                        ) { measurables, constraints ->
                            val tip = measurables.first().measure(constraints.copy(minWidth = 0, minHeight = 0))
                            layout(constraints.maxWidth, constraints.maxHeight) {
                                tip.place((fx(p.x) * w - tip.width / 2f).roundToInt(), (fy(p.value) * h - tip.height - 14.dp.toPx()).roundToInt())
                            }
                        }
                    }
                }
                Row(Modifier.padding(top = 4.dp).clearAndSetSemantics {}, horizontalArrangement = Arrangement.SpaceBetween) {
                    xLabels.forEach { Text(it, style = axisStyle.copy(lineHeight = 13.2.sp), color = c.textSecondary) }
                }
            },
        ) { measurables, constraints ->
            val gap = 8.dp.roundToPx()
            val axis = measurables[0].measure(constraints.copy(minWidth = 0))
            val plotWidth = (constraints.maxWidth - axis.width - gap).coerceAtLeast(0)
            val plot = measurables[1].measure(constraints.copy(minWidth = plotWidth, maxWidth = plotWidth))
            val x = measurables[2].measure(constraints.copy(minWidth = plotWidth, maxWidth = plotWidth))
            layout(constraints.maxWidth, plot.height + x.height) {
                axis.place(0, 0)
                plot.place(axis.width + gap, 0)
                x.place(axis.width + gap, plot.height)
            }
        }
    }
}

/** The chart as a table (__table): date and value, 14 sp, a 1 dp line above each row; the value column to the right. */
@Composable
fun MfpProgressChartTable(dateHeader: String, valueHeader: String, rows: List<Pair<String, String>>, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val head = MaterialTheme.typography.bodySmall
    val cell = MaterialTheme.typography.bodyMedium.copy(lineHeight = 18.2.sp, fontFeatureSettings = "tnum")
    Column(modifier.fillMaxWidth()) {
        Row(Modifier.fillMaxWidth().padding(vertical = 6.dp)) {
            Text(dateHeader, style = head, color = c.textSecondary, modifier = Modifier.weight(1f))
            Text(valueHeader, style = head, color = c.textSecondary, textAlign = TextAlign.End)
        }
        rows.forEach { (date, value) ->
            HorizontalDivider(color = c.borderDefault)
            Row(Modifier.fillMaxWidth().padding(vertical = 8.dp).semantics(mergeDescendants = true) {}) {
                Text(date, style = cell, color = c.textPrimary, modifier = Modifier.weight(1f))
                Text(value, style = cell, color = c.textPrimary, textAlign = TextAlign.End)
            }
        }
    }
}

/** Error glyph of the Field (circle with `M12 8v5M12 16h.01`), as in MfpField. */
private val DateErrorGlyph: ImageVector by lazy { mfpStrokeIcon("DateFieldError", "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 8v5M12 16h.01") }

/** Calendar glyph of the date field. */
private val CalendarGlyph: ImageVector by lazy { mfpStrokeIcon("Calendar", "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4") }

/**
 * Date field of the forms (Field with type date): label above, 48 dp box with the date in the locale's short format and
 * a calendar glyph; a tap opens the Material date picker. `error` replaces the help text, as in [MfpField].
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MfpDateField(
    label: String,
    value: LocalDate?,
    onValueChange: (LocalDate) -> Unit,
    modifier: Modifier = Modifier,
    optionalLabel: String? = null,
    error: String? = null,
    help: String? = null,
    confirmLabel: String = "OK",
    dismissLabel: String = "Cancelar",
    today: LocalDate? = null,
    todayLabel: String? = null,
    yesterdayLabel: String? = null,
    /** First and last day the calendar takes; the others show disabled. */
    min: LocalDate? = null,
    max: LocalDate? = null,
) {
    val c = MfpTheme.colors
    var open by remember { mutableStateOf(false) }
    val choosing = rememberMfpChoice(value)
    // mfp-date-field__value: the short date with the abbreviated month ("8 dez 2026"), "Hoje"/"Ontem" in 700 before it.
    val relative = when {
        value == null || today == null -> null
        value == today -> todayLabel
        value == today.minusDays(1) -> yesterdayLabel
        else -> null
    }
    val dateText = value?.let { mfpFieldDate(it, java.util.Locale.getDefault()) } ?: ""
    val text = if (relative != null) "$relative · $dateText" else dateText
    val shown = buildAnnotatedString {
        if (relative != null) {
            withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(relative) }
            append(" · ")
        }
        append(dateText)
    }
    Column(modifier.fillMaxWidth()) {
        Row(Modifier.padding(bottom = 6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Bold), color = c.textPrimary)
            if (optionalLabel != null) Text(optionalLabel, style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
        }
        val shape = RoundedCornerShape(12.dp)
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 48.dp)
                .background(c.bgSurface, shape)
                .border(1.5.dp, if (error != null) c.dangerFg else c.borderControl, shape)
                .clickable(role = Role.Button) { open = true }
                .semantics(mergeDescendants = true) {
                    contentDescription = "$label, $text"
                    if (error != null) error(error)
                }
                .padding(horizontal = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(shown, style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 22.4.sp), color = c.textPrimary, modifier = Modifier.weight(1f))
            Icon(CalendarGlyph, contentDescription = null, tint = c.textSecondary, modifier = Modifier.size(20.dp))
        }
        when {
            error != null -> Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Icon(DateErrorGlyph, contentDescription = null, tint = c.dangerFg, modifier = Modifier.padding(top = 1.dp).size(16.dp))
                Text(error, style = MaterialTheme.typography.bodySmall.copy(lineHeight = 17.4.sp), color = c.dangerFg)
            }
            help != null -> Text(help, Modifier.padding(top = 6.dp), style = MaterialTheme.typography.bodySmall.copy(lineHeight = 17.4.sp), color = c.textSecondary)
        }
    }
    if (open) {
        val state = rememberDatePickerState(initialSelectedDateMillis = value?.atStartOfDay(ZoneOffset.UTC)?.toInstant()?.toEpochMilli(), selectableDates = remember(min, max) { DaysBetween(min, max) })
        DatePickerDialog(
            onDismissRequest = { open = false },
            confirmButton = {
                TextButton(onClick = {
                    state.selectedDateMillis?.let { choosing(); onValueChange(Instant.ofEpochMilli(it).atZone(ZoneOffset.UTC).toLocalDate()) }
                    open = false
                }) { Text(confirmLabel, color = c.actionPrimaryBg, fontWeight = FontWeight.Bold) }
            },
            dismissButton = { TextButton(onClick = { open = false }) { Text(dismissLabel, color = c.textPrimary) } },
        ) { DatePicker(state) }
    }
}

/** The days of the calendar from [min] to [max], both included; an open end has no limit. */
@OptIn(ExperimentalMaterial3Api::class)
private class DaysBetween(private val min: LocalDate?, private val max: LocalDate?) : SelectableDates {
    override fun isSelectableDate(utcTimeMillis: Long): Boolean {
        val day = Instant.ofEpochMilli(utcTimeMillis).atZone(ZoneOffset.UTC).toLocalDate()
        return (min == null || day >= min) && (max == null || day <= max)
    }

    override fun isSelectableYear(year: Int): Boolean = (min == null || year >= min.year) && (max == null || year <= max.year)
}

/** The DatePicker field's date: the language's short date with the abbreviated month, no period ("8 dez 2026", "Dec 8, 2026"). */
fun mfpFieldDate(date: LocalDate, locale: java.util.Locale): String {
    val pattern = if (locale.language == "pt") "d MMM y" else "MMM d, y"
    return DateTimeFormatter.ofPattern(pattern, locale).format(date).replace(".", "")
}
