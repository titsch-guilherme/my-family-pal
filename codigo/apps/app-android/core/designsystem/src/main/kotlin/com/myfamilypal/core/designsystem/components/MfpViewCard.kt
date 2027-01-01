package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme

private val TROPHY: ImageVector by lazy { mfpStrokeIcon("ViewCardTrophy", "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6") }

/** Which query the card answers: its icon, and the workout of today has its exercises numbered. */
enum class MfpViewCardKind(path: String) {
    DaySummary("M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5"),
    WeekMenu("M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"),
    TodaysWorkout("M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"),
    ExerciseGuide("M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"),
    WorkoutSummary("M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"),
    MeasureTrend("M4 19h16M6 15l4-4 3 3 5-7"),
    ;

    internal val icon: ImageVector by lazy { mfpStrokeIcon("ViewCard$name", path) }
}

/** Only with a [goal] there is a ring or a bar, filled by the [ratio]: the text says both numbers. */
data class MfpViewCardAmount(val value: String, val goal: String? = null, val ratio: Float = 0f)

data class MfpViewCardMacro(val label: String, val kind: MfpMacro.Kind, val amount: MfpViewCardAmount)

data class MfpViewCardRow(
    val title: String,
    val detail: String? = null,
    val trailing: String? = null,
    /** Not logged or not done yet. */
    val muted: Boolean = false,
    /** Mark of a personal record ("Recorde"). */
    val record: String? = null,
)

/**
 * The answer of a query in the conversation with the assistant, with the shape the data has on the screens of the app
 * (ViewCard, approved). It only shows: every number and name comes from the service, and [actions] leads to the screen.
 */
@Composable
fun MfpViewCard(
    kind: MfpViewCardKind,
    /** What it is: "Resumo do dia". */
    header: String,
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    /** "Não sincronizado". */
    badge: String? = null,
    /** Whose data it is, only when it is not the person's. */
    targetName: String? = null,
    /** In place of the data when there is none. */
    empty: String? = null,
    energy: MfpViewCardAmount? = null,
    macros: List<MfpViewCardMacro> = emptyList(),
    stats: List<MfpStat> = emptyList(),
    rows: List<MfpViewCardRow> = emptyList(),
    tags: List<String> = emptyList(),
    stepsLabel: String? = null,
    steps: List<String> = emptyList(),
    /** Decorative line: the numbers are in [stats]. */
    trend: List<Double> = emptyList(),
    /** Reads the header and the title aloud when the card appears. */
    announce: Boolean = false,
    actions: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    AssistantCard(c.borderDefault, resolved = false, modifier, stroke = 1.dp) {
        AssistantCardHeader(header, kind.icon, c.textSecondary, title, subtitle, announce, badge)
        if (targetName != null) {
            Row(
                Modifier.fillMaxWidth().background(c.infoBg, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                MfpAvatar(targetName, diameter = 24.dp)
                Text(targetName, color = c.infoFg, style = cardStyle(13f, 1.3f, FontWeight.Bold))
            }
        }
        if (empty != null) {
            Text(
                empty,
                Modifier.fillMaxWidth().background(c.bgSubtle, RoundedCornerShape(12.dp)).padding(16.dp),
                color = c.textSecondary,
                textAlign = TextAlign.Center,
                style = cardStyle(14f, 1.4f),
            )
        } else {
            if (energy != null) Energy(energy)
            if (macros.isNotEmpty()) Macros(macros)
            if (stats.isNotEmpty()) MfpStatGroup(stats, columns = if (isStacked()) 1 else 2)
            if (rows.isNotEmpty()) Column { rows.forEachIndexed { index, row -> ViewRow(row, number = (index + 1).takeIf { kind == MfpViewCardKind.TodaysWorkout }) } }
            if (tags.isNotEmpty()) Tags(tags)
            if (steps.isNotEmpty()) {
                if (stepsLabel != null) Text(stepsLabel, color = c.textPrimary, style = cardStyle(14f, 1.3f, FontWeight.Bold))
                Steps(steps)
            }
            if (trend.size > 1) Trend(trend)
        }
        if (actions != null) AssistantCardActions(actions)
    }
}

/** The numbers of a card are as wide as each other. */
@Composable
private fun numberStyle(size: Float, line: Float, weight: FontWeight): TextStyle = cardStyle(size, line, weight).copy(fontFeatureSettings = "tnum")

@Composable
private fun Energy(energy: MfpViewCardAmount) {
    val c = MfpTheme.colors
    Row(Modifier.semantics(mergeDescendants = true) {}, horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        if (energy.goal != null) Canvas(Modifier.size(56.dp)) {
            drawCircle(c.progressTrack)
            conicRing(energy.ratio, c.actionPrimaryBg, c.bgSurface, 7.dp.toPx())
        }
        Column {
            Text(energy.value, color = c.textPrimary, style = MaterialTheme.typography.headlineMedium.copy(fontSize = 26.sp, lineHeight = cardStyle(26f, 1.1f).lineHeight, fontFeatureSettings = "tnum"))
            if (energy.goal != null) Text("/ ${energy.goal}", color = c.textSecondary, style = numberStyle(14f, 1.3f, FontWeight.Medium))
        }
    }
}

@Composable
private fun Macros(macros: List<MfpViewCardMacro>) {
    if (isStacked()) Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { macros.forEach { Macro(it) } }
    else Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { macros.forEach { Macro(it, Modifier.weight(1f)) } }
}

@Composable
private fun Macro(macro: MfpViewCardMacro, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val (value, goal, ratio) = macro.amount
    Column(modifier.semantics(mergeDescendants = true) {}) {
        Text(macro.label, color = c.textSecondary, style = cardStyle(12f, 1.3f, FontWeight.Medium))
        val text = buildAnnotatedString {
            append(value)
            if (goal != null) withStyle(SpanStyle(c.textSecondary, 12.sp, FontWeight.Normal)) { append(" / $goal") }
        }
        Text(text, Modifier.padding(bottom = 6.dp), color = c.textPrimary, style = numberStyle(14f, 1.3f, FontWeight.SemiBold))
        if (goal != null) {
            Box(Modifier.fillMaxWidth().height(6.dp).clip(CircleShape).background(c.progressTrack)) {
                Box(Modifier.fillMaxWidth(ratio.coerceIn(0f, 1f)).height(6.dp).background(macroColor(macro.kind), CircleShape))
            }
        }
    }
}

@Composable
private fun ViewRow(row: MfpViewCardRow, number: Int?) {
    val c = MfpTheme.colors
    Column(Modifier.semantics(mergeDescendants = true) {}) {
        Box(Modifier.fillMaxWidth().height(1.dp).background(c.borderDefault))
        Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            if (number != null) {
                Box(Modifier.widthIn(min = 24.dp).background(c.bgSubtle, CircleShape).padding(vertical = 4.dp), contentAlignment = Alignment.Center) {
                    Text("$number", color = c.textSecondary, style = cardStyle(12f, 1.3334f, FontWeight.Bold))
                }
            }
            val stacked = isStacked()
            Column(Modifier.weight(1f)) {
                Text(row.title, color = if (row.muted) c.textSecondary else c.textPrimary, style = cardStyle(14f, 1.35f, if (row.muted) FontWeight.Medium else FontWeight.SemiBold))
                if (row.detail != null) Text(row.detail, color = c.textSecondary, style = cardStyle(13f, 1.35f))
                if (stacked) RowEnd(row)
            }
            if (!stacked) RowEnd(row)
        }
    }
}

@Composable
private fun RowEnd(row: MfpViewCardRow) {
    if (row.trailing != null) Text(row.trailing, color = MfpTheme.colors.textPrimary, style = numberStyle(14f, 1.3f, FontWeight.SemiBold))
    if (row.record != null) MfpBadge(row.record, module = MfpModule.Saude, icon = TROPHY)
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Tags(tags: List<String>) {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) { tags.forEach { MfpBadge(it) } }
}

@Composable
private fun Steps(steps: List<String>) {
    val c = MfpTheme.colors
    val style = cardStyle(15f, 1.45f)
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        steps.forEachIndexed { index, step ->
            Row(Modifier.semantics(mergeDescendants = true) {}) {
                Text("${index + 1}.", Modifier.widthIn(min = 22.dp).padding(end = 5.dp), color = c.textPrimary, textAlign = TextAlign.End, style = style)
                Text(step, color = c.textPrimary, style = style)
            }
        }
    }
}

/** From the prototype: a box of 82 in which the lowest value is at 70 and the highest at 14. */
private fun placeOf(value: Double, low: Double, range: Double): Float = ((70 - (value - low) / range * 56) / 82).toFloat()

@Composable
private fun Trend(values: List<Double>) {
    val c = MfpTheme.colors
    val low = values.min()
    val range = (values.max() - low).takeIf { it > 0 } ?: 1.0
    Canvas(Modifier.fillMaxWidth().height(88.dp)) {
        val line = 1.dp.toPx()
        val height = size.height - line
        val points = values.mapIndexed { index, value -> Offset(size.width * index / (values.size - 1), height * placeOf(value, low, range)) }
        drawRect(c.borderStrong, Offset(0f, height), size.copy(height = line))
        val path = Path().apply {
            points.forEachIndexed { index, (x, y) -> if (index == 0) moveTo(x, y) else lineTo(x, y) }
        }
        drawPath(path, c.moduleSaudeFg, style = Stroke(2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
        drawCircle(c.bgSurface, 8.dp.toPx(), points.last())
        drawCircle(c.moduleSaudeFg, 5.dp.toPx(), points.last())
    }
}

@Preview
@Composable
private fun MfpViewCardPreview() {
    MfpTheme {
        Column(Modifier.background(MfpTheme.colors.bgApp).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpViewCard(
                MfpViewCardKind.DaySummary, "Resumo do dia", "Hoje", subtitle = "terça, 8 de dezembro", targetName = "Lia",
                energy = MfpViewCardAmount("980 kcal", "1.600 kcal", .61f),
                macros = listOf(
                    MfpViewCardMacro("Carboidratos", MfpMacro.Kind.Carboidrato, MfpViewCardAmount("128 g", "210 g", .61f)),
                    MfpViewCardMacro("Proteína", MfpMacro.Kind.Proteina, MfpViewCardAmount("38 g", "60 g", .63f)),
                    MfpViewCardMacro("Gordura", MfpMacro.Kind.Gordura, MfpViewCardAmount("30 g", "52 g", .58f)),
                ),
                rows = listOf(MfpViewCardRow("Almoço", "Arroz, feijão", "600 kcal"), MfpViewCardRow("Jantar", "Não registrado", muted = true)),
            ) { MfpButton("Abrir diário", {}, style = MfpButtonStyle.Text, size = MfpButtonSize.Small) }
            MfpViewCard(MfpViewCardKind.MeasureTrend, "Evolução", "Peso", stats = listOf(MfpStat("Mais recente", "82,4 kg"), MfpStat("Em 30 dias", "−1,6 kg")), trend = listOf(84.0, 83.4, 82.4))
        }
    }
}
