package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpButtonShape
import com.myfamilypal.core.designsystem.theme.MfpTheme

enum class MfpButtonStyle { Primary, Secondary }

/** Botão do design system: pílula, alvo de toque mínimo de 48 dp (`size.touch-min`). */
@Composable
fun MfpButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    style: MfpButtonStyle = MfpButtonStyle.Primary,
    enabled: Boolean = true,
) {
    val colors = when (style) {
        MfpButtonStyle.Primary -> androidx.compose.material3.ButtonDefaults.buttonColors()
        MfpButtonStyle.Secondary -> androidx.compose.material3.ButtonDefaults.buttonColors(
            containerColor = androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer,
            contentColor = androidx.compose.material3.MaterialTheme.colorScheme.onPrimaryContainer,
        )
    }
    Button(
        onClick = onClick,
        modifier = modifier.heightIn(min = 48.dp),
        enabled = enabled,
        shape = MfpButtonShape,
        colors = colors,
    ) {
        Text(text)
    }
}

@Preview
@Composable
private fun MfpButtonPreview() {
    MfpTheme {
        MfpButton(text = "Continuar com Google", onClick = {})
    }
}
