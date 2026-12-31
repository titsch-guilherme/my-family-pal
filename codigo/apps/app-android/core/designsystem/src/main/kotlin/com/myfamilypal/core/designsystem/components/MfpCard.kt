package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import com.myfamilypal.core.designsystem.theme.MfpTheme

// Card (05-design/design-system/componentes/3-aprovado/Card).

/**
 * Card variants: outlined (default), filled (secondary groups), elevated (the item in focus, one per view) and brand
 * (highlight of the week, one per screen).
 */
enum class MfpCardVariant { Outlined, Filled, Elevated, Brand }

/**
 * Design system card. With `onClick` the whole card is the target (interactive card: no buttons inside it; if the
 * card has its own actions, pass `onClick = null`). In dark mode elevation comes from color (`bg-surface-raised`), not from shadow.
 */
@Composable
fun MfpCard(
    modifier: Modifier = Modifier,
    variant: MfpCardVariant = MfpCardVariant.Outlined,
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(if (variant == MfpCardVariant.Brand) 28.dp else 16.dp)
    val inner: @Composable ColumnScope.() -> Unit = {
        // CSS padding sits inside the 1 dp border; a Compose border takes no room, so the padding carries it (+1).
        Column(Modifier.padding(if (variant == MfpCardVariant.Brand) 21.dp else 17.dp), verticalArrangement = Arrangement.spacedBy(4.dp), content = content)
    }
    when (variant) {
        MfpCardVariant.Outlined -> {
            val colors = CardDefaults.outlinedCardColors(containerColor = c.bgSurface, contentColor = c.textPrimary)
            val border = BorderStroke(1.dp, c.borderDefault)
            if (onClick != null) OutlinedCard(onClick, modifier, shape = shape, colors = colors, border = border, content = inner)
            else OutlinedCard(modifier, shape = shape, colors = colors, border = border, content = inner)
        }
        MfpCardVariant.Filled -> {
            val colors = CardDefaults.cardColors(containerColor = c.bgSubtle, contentColor = c.textPrimary)
            if (onClick != null) Card(onClick, modifier, shape = shape, colors = colors, content = inner)
            else Card(modifier, shape = shape, colors = colors, content = inner)
        }
        MfpCardVariant.Elevated -> {
            val colors = CardDefaults.cardColors(containerColor = c.bgSurfaceRaised, contentColor = c.textPrimary)
            // Shadow only in light: in dark the lighter surface carries the elevation.
            val elevation = CardDefaults.cardElevation(defaultElevation = if (isSystemInDarkTheme()) 0.dp else 3.dp)
            if (onClick != null) Card(onClick, modifier, shape = shape, colors = colors, elevation = elevation, content = inner)
            else Card(modifier, shape = shape, colors = colors, elevation = elevation, content = inner)
        }
        MfpCardVariant.Brand -> {
            val colors = CardDefaults.cardColors(containerColor = c.bgBrand, contentColor = c.textOnBrand)
            if (onClick != null) Card(onClick, modifier, shape = shape, colors = colors, content = inner)
            else Card(modifier, shape = shape, colors = colors, content = inner)
        }
    }
}

/** Card overline: 12 sp 700, uppercase, `text-secondary` ("Objetivo de Guilherme", "Jantar · 19:30"). */
@Composable
fun MfpCardOverline(text: String, modifier: Modifier = Modifier, color: androidx.compose.ui.graphics.Color = MfpTheme.colors.textSecondary) {
    Text(
        text.uppercase(),
        modifier,
        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 0.06.em),
        color = color,
    )
}

/** Card title: DM Sans 17/700 or, in highlights (`display`), Fraunces as a heading. */
@Composable
fun MfpCardTitle(text: String, modifier: Modifier = Modifier, display: Boolean = false) {
    Text(
        text,
        modifier.semantics { heading() },
        style = if (display) MaterialTheme.typography.headlineSmall else MaterialTheme.typography.titleMedium,
    )
}

/** Card body (mfp-card__body): 14/1.45 in `text-secondary`, 6 dp below the title (4 from the card + 2). */
@Composable
fun MfpCardBody(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
}

/**
 * Card actions (mfp-card__actions): 16 dp above (4 from the card + 12), 8 between buttons; up to two buttons, at most one
 * primary per view. When the two do not fit in one line, as with a large font, the second goes to the next one instead
 * of splitting its word (DIV-2652). `stacked` stacks the buttons at the card width (dependent's Google account).
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpCardActions(modifier: Modifier = Modifier, stacked: Boolean = false, content: @Composable () -> Unit) {
    if (stacked) Column(modifier.padding(top = 12.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) { content() }
    else FlowRow(modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { content() }
}

/** One action of a danger zone: the button and the line saying what it deletes or takes away (`mfp-card__danger-note`). */
data class MfpDangerAction(val key: String, val label: String, val note: String, val busy: Boolean = false, val onClick: () -> Unit)

/**
 * Danger zone (Card `mfp-card--danger`, RN-IDF-MEMBRO-014): the last section of a screen, only with the actions that
 * delete data or take access away, each with a line saying what it deletes. Nothing is drawn without actions.
 * Border `danger-fg` at 45%, overline in `danger-fg`; each item 16 below, the next one after a rule 16 above.
 */
@Composable
fun MfpDangerZone(title: String, actions: List<MfpDangerAction>, modifier: Modifier = Modifier) {
    if (actions.isEmpty()) return
    val c = MfpTheme.colors
    OutlinedCard(
        modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.outlinedCardColors(containerColor = c.bgSurface, contentColor = c.textPrimary),
        border = BorderStroke(1.dp, c.dangerFg.copy(alpha = 0.45f)),
    ) {
        Column(Modifier.padding(17.dp)) {
            MfpCardOverline(title, Modifier.semantics { heading() }, color = c.dangerFg)
            actions.forEachIndexed { i, a ->
                if (i > 0) HorizontalDivider(Modifier.padding(top = 16.dp), thickness = 1.dp, color = c.borderDefault)
                Column(Modifier.padding(top = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    MfpButton(a.label, a.onClick, Modifier.fillMaxWidth(), MfpButtonStyle.Danger, busy = a.busy)
                    Text(a.note, style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Normal, lineHeight = 1.45.em), color = c.textSecondary)
                }
            }
        }
    }
}

@Preview
@Composable
private fun MfpCardPreview() {
    MfpTheme {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpCard {
                MfpCardOverline("Objetivo de Guilherme")
                MfpCardTitle("Correr 5 km")
                MfpCardBody("3 de 4 treinos nesta semana.")
            }
            MfpCard(variant = MfpCardVariant.Filled) { MfpCardBody("Explicação secundária.") }
            MfpCard(variant = MfpCardVariant.Elevated, onClick = {}) { MfpCardTitle("Próximo treino") }
            MfpCard(variant = MfpCardVariant.Brand) {
                MfpCardTitle("O rascunho do cardápio está pronto", display = true)
                MfpCardActions { MfpButton("Revisar", onClick = {}, style = MfpButtonStyle.Secondary) }
            }
        }
    }
}
