package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpButtonShape
import com.myfamilypal.core.designsystem.theme.MfpTheme

/** Variantes do Button aprovado: primária, secundária (tonal), contorno, texto e perigo. */
enum class MfpButtonStyle { Primary, Secondary, Outline, Text, Danger }

/**
 * Botão do design system: pílula, alvo de toque mínimo de 48 dp (`size.touch-min`). `busy` mostra o indicador
 * e desabilita (o rótulo continua, para o leitor de tela anunciar a ação em andamento).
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
) {
    val c = MfpTheme.colors
    val height = if (large) 56.dp else 48.dp
    val content: @Composable () -> Unit = {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            when {
                busy -> CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                icon != null -> Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp))
            }
            Text(text, style = MaterialTheme.typography.labelLarge)
        }
    }
    val m = modifier.heightIn(min = height).semantics { if (busy) stateDescription = "carregando" }
    val active = enabled && !busy
    when (style) {
        MfpButtonStyle.Primary -> Button(onClick, m, active, shape = MfpButtonShape) { content() }
        MfpButtonStyle.Secondary -> Button(
            onClick, m, active, shape = MfpButtonShape,
            colors = ButtonDefaults.buttonColors(containerColor = c.actionSecondaryBg, contentColor = c.actionSecondaryFg),
        ) { content() }
        MfpButtonStyle.Danger -> Button(
            onClick, m, active, shape = MfpButtonShape,
            colors = ButtonDefaults.buttonColors(containerColor = c.dangerFg, contentColor = c.bgSurface),
        ) { content() }
        MfpButtonStyle.Outline -> OutlinedButton(
            onClick, m, active, shape = MfpButtonShape,
            border = BorderStroke(1.dp, c.borderControl),
            colors = ButtonDefaults.outlinedButtonColors(contentColor = c.textPrimary),
        ) { content() }
        MfpButtonStyle.Text -> TextButton(onClick, m, active, shape = MfpButtonShape) { content() }
    }
}

@Preview
@Composable
private fun MfpButtonPreview() {
    MfpTheme {
        MfpButton(text = "Continuar com Google", onClick = {})
    }
}
