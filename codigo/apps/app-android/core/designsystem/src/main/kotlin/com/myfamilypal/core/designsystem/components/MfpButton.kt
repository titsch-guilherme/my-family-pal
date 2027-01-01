package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonColors
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpButtonShape
import com.myfamilypal.core.designsystem.theme.MfpTheme

// Button (05-design/design-system/componentes/3-aprovado/Button).

/** Variantes do Button aprovado. `Google` é só para "Continuar com Google" e segue a marca do Google. */
enum class MfpButtonStyle { Primary, Secondary, Outline, Text, Danger, Google, /** A text button that deletes: the Text variant in danger-fg. */ DangerText }

/** Alturas: `Small` 40 dp (só listas e cartões densos; o alvo de toque continua 48 dp), padrão 48 dp, `Large` 54 dp. */
enum class MfpButtonSize(internal val height: Dp, internal val labelSize: Int, internal val paddingX: Dp) {
    Small(40.dp, 14, 16.dp), Medium(48.dp, 15, 22.dp), Large(54.dp, 16, 26.dp),
    /** The main action of the panel of the workout, read with the phone at arm's length. */
    Coach(56.dp, 17, 22.dp),
}

/**
 * Botão do design system: pílula, borda de 1,5 dp nas variantes de contorno e alvo de toque de 48 dp. `busy` mostra o
 * indicador no lugar do ícone e bloqueia novos toques; o rótulo continua (de preferência no gerúndio, "Salvando…").
 * Desativado usa `bg-subtle` + `text-disabled` com borda tracejada, como no README aprovado.
 */
@Composable
fun MfpButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    style: MfpButtonStyle = MfpButtonStyle.Primary,
    enabled: Boolean = true,
    busy: Boolean = false,
    icon: ImageVector? = null,
    large: Boolean = false,
    size: MfpButtonSize = if (large) MfpButtonSize.Large else MfpButtonSize.Medium,
    /**
     * On a Brand card (`.mfp-card--brand`): Secondary becomes `bg-surface` / `text-primary` and Text takes
     * `text-on-brand`, as the web.
     */
    onBrand: Boolean = false,
    /** After the label: a count, as in "Filtros 2". */
    trailing: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    val disabled = !enabled
    val textOnly = style == MfpButtonStyle.Text || style == MfpButtonStyle.DangerText
    val content: @Composable () -> Unit = {
        Row(horizontalArrangement = Arrangement.spacedBy(if (style == MfpButtonStyle.Google) 12.dp else 8.dp), verticalAlignment = Alignment.CenterVertically) {
            when {
                busy -> CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp, color = LocalContentColor.current)
                style == MfpButtonStyle.Google -> GoogleMark(Modifier.size(20.dp))
                icon != null -> Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp))
            }
            // font 700 /1.2, text-align center: a label that wraps (a shrunk button) stays centred and compact.
            Text(text, textAlign = androidx.compose.ui.text.style.TextAlign.Center, style = MaterialTheme.typography.labelLarge.copy(fontSize = size.labelSize.sp, lineHeight = (size.labelSize * 1.2f).sp, fontWeight = FontWeight.Bold))
            trailing?.invoke()
        }
    }
    // Small keeps a 48 dp touch target around a 40 dp pill.
    val m = modifier
        .then(if (size == MfpButtonSize.Small) Modifier.heightIn(min = 48.dp).padding(vertical = 4.dp) else Modifier)
        .heightIn(min = size.height)
        .semantics { if (busy) stateDescription = "carregando" }
    // `busy` keeps the button enabled for focus and reading but ignores the tap (no second submit).
    val action = { if (!busy) onClick() }
    // Side padding of mfp-button: 22 (md), 26 (lg), 16 (sm and the text variant), plus the 1.5 dp border that every
    // mfp-button reserves (transparent when not drawn; CSS border-box). A Compose border takes no room.
    val padding = PaddingValues(horizontal = (if (textOnly) 16.dp else size.paddingX) + 1.5.dp)
    val disabledColors: @Composable (ButtonColors) -> ButtonColors = { it.copy(disabledContainerColor = c.bgSubtle, disabledContentColor = c.textDisabled) }
    val dashed = if (disabled && !(textOnly && onBrand)) Modifier.dashedPill(c.borderStrong) else Modifier
    when (style) {
        // The same button in the two styles: one that changes from one to the other keeps the focus of the screen reader (DIV-2414).
        MfpButtonStyle.Primary, MfpButtonStyle.Secondary -> Button(
            action, m.then(dashed), enabled, shape = MfpButtonShape, contentPadding = padding,
            colors = disabledColors(
                if (style == MfpButtonStyle.Primary) ButtonDefaults.buttonColors(containerColor = c.actionPrimaryBg, contentColor = c.actionPrimaryFg)
                else ButtonDefaults.filledTonalButtonColors(containerColor = if (onBrand) c.bgSurface else c.actionSecondaryBg, contentColor = if (onBrand) c.textPrimary else c.actionSecondaryFg),
            ),
        ) { content() }
        MfpButtonStyle.Danger -> Button(
            action, m.then(dashed), enabled, shape = MfpButtonShape, contentPadding = padding,
            border = if (disabled) null else BorderStroke(1.5.dp, c.dangerFg),
            colors = disabledColors(ButtonDefaults.buttonColors(containerColor = c.dangerBg, contentColor = c.dangerFg)),
        ) { content() }
        MfpButtonStyle.Outline, MfpButtonStyle.Google -> OutlinedButton(
            action, m.then(dashed), enabled, shape = MfpButtonShape, contentPadding = padding,
            border = if (disabled) null else BorderStroke(1.5.dp, if (style == MfpButtonStyle.Google) c.textPrimary else c.borderStrong),
            colors = disabledColors(
                ButtonDefaults.outlinedButtonColors(
                    containerColor = if (style == MfpButtonStyle.Google) c.bgSurface else Color.Transparent,
                    contentColor = c.textPrimary,
                ),
            ),
        ) { content() }
        MfpButtonStyle.Text, MfpButtonStyle.DangerText -> TextButton(
            action, m.then(dashed), enabled, shape = MfpButtonShape, contentPadding = padding,
            colors = ButtonDefaults.textButtonColors(
                contentColor = if (style == MfpButtonStyle.DangerText) c.dangerFg else if (onBrand) c.textOnBrand else c.actionSecondaryFg,
                disabledContainerColor = if (onBrand) Color.Transparent else c.bgSubtle,
                disabledContentColor = c.textDisabled,
            ),
        ) { content() }
    }
}

/** Dashed pill border of the disabled state. */
internal fun Modifier.dashedPill(color: Color): Modifier = drawWithContent {
    drawContent()
    val stroke = 1.5.dp.toPx()
    val r = size.height / 2
    drawRoundRect(
        color = color,
        topLeft = Offset(stroke / 2, stroke / 2),
        size = Size(size.width - stroke, size.height - stroke),
        cornerRadius = CornerRadius(r, r),
        style = Stroke(width = stroke, pathEffect = PathEffect.dashPathEffect(floatArrayOf(6.dp.toPx(), 4.dp.toPx()))),
    )
}

/** The four-colour Google "G", drawn as arcs (Google brand rules: the mark keeps its colours on a neutral button). */
@Composable
private fun GoogleMark(modifier: Modifier) {
    Canvas(modifier) {
        val w = size.minDimension
        val stroke = w * 0.2f
        val inset = stroke / 2
        val arc = Size(w - stroke, w - stroke)
        val tl = Offset(inset, inset)
        drawArc(Color(0xFFEA4335), 200f, 115f, false, tl, arc, style = Stroke(stroke)) // red, top
        drawArc(Color(0xFFFBBC05), 135f, 65f, false, tl, arc, style = Stroke(stroke)) // yellow, left-bottom
        drawArc(Color(0xFF34A853), 45f, 90f, false, tl, arc, style = Stroke(stroke)) // green, bottom
        drawArc(Color(0xFF4285F4), -45f, 90f, false, tl, arc, style = Stroke(stroke)) // blue, right
        drawLine(Color(0xFF4285F4), Offset(w / 2, w / 2), Offset(w - inset, w / 2), strokeWidth = stroke)
    }
}

/**
 * For a small button ([MfpButtonSize.Small]) inside a card or a bubble: only the pill of 40 dp takes room. Its touch
 * target stays whole, over the space around it.
 */
fun Modifier.mfpTightTouch(): Modifier = layout { measurable, constraints ->
    val placeable = measurable.measure(constraints.copy(minHeight = 0, maxHeight = Constraints.Infinity))
    // 56 dp are the target of a pill of up to 48 dp and the button's own padding. A taller pill (large font) has only the padding.
    val height = if (placeable.height <= 56.dp.roundToPx()) 40.dp.roundToPx() else placeable.height - 8.dp.roundToPx()
    layout(placeable.width, height) { placeable.place(0, (height - placeable.height) / 2) }
}

@Preview
@Composable
private fun MfpButtonPreview() {
    MfpTheme {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            MfpButton("Continuar com Google", onClick = {}, style = MfpButtonStyle.Google, large = true)
            MfpButton("Salvar metas", onClick = {})
            MfpButton("Revisar", onClick = {}, style = MfpButtonStyle.Secondary)
            MfpButton("Cancelar", onClick = {}, style = MfpButtonStyle.Outline)
            MfpButton("Vincular depois", onClick = {}, style = MfpButtonStyle.Text)
            MfpButton("Remover membro", onClick = {}, style = MfpButtonStyle.Danger)
            MfpButton("Salvando…", onClick = {}, busy = true)
            MfpButton("Indisponível", onClick = {}, enabled = false)
            MfpButton("Editar", onClick = {}, size = MfpButtonSize.Small, style = MfpButtonStyle.Secondary)
        }
    }
}
