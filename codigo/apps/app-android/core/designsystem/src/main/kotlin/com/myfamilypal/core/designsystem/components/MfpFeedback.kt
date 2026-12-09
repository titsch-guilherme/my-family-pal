package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme

// Banner, Card de opção (Checkbox), EmptyState, Field, Dialog, Sheet e Snackbar.

/** Aviso dentro do conteúdo. Erros (`Danger`) são anunciados como região viva. */
@Composable
fun MfpBanner(text: String, modifier: Modifier = Modifier, tone: MfpTone = MfpTone.Info, title: String? = null) {
    val (bg, fg) = toneColors(tone)
    Column(
        modifier
            .fillMaxWidth()
            .background(bg, RoundedCornerShape(12.dp))
            .padding(14.dp)
            .semantics { if (tone == MfpTone.Danger) liveRegion = LiveRegionMode.Assertive },
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        if (title != null) Text(title, style = MaterialTheme.typography.titleSmall, color = fg)
        Text(text, style = MaterialTheme.typography.bodyMedium, color = if (title != null) MfpTheme.colors.textPrimary else fg)
    }
}

/** Checkbox em cartão (rótulo + descrição): a linha inteira alterna. */
@Composable
fun MfpCheckboxCard(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, modifier: Modifier = Modifier, description: String? = null) {
    val c = MfpTheme.colors
    Row(
        modifier
            .fillMaxWidth()
            .border(1.dp, if (checked) c.borderFocus else c.borderDefault, RoundedCornerShape(12.dp))
            .clickable(role = Role.Checkbox) { onCheckedChange(!checked) }
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Checkbox(checked = checked, onCheckedChange = null)
        Column(Modifier.weight(1f)) {
            Text(label, style = MaterialTheme.typography.bodyLarge)
            if (description != null) Text(description, style = MaterialTheme.typography.bodySmall, color = c.textSecondary)
        }
    }
}

/** Estado vazio, de erro ou de resultado: ícone, título, texto e ações. */
@Composable
fun MfpEmptyState(
    title: String,
    modifier: Modifier = Modifier,
    body: String? = null,
    icon: ImageVector? = null,
    tone: MfpTone = MfpTone.Neutral,
    actions: (@Composable ColumnScope.() -> Unit)? = null,
) {
    val (bg, fg) = toneColors(tone)
    Column(
        modifier.fillMaxWidth().padding(vertical = 32.dp, horizontal = 16.dp)
            .semantics { if (tone == MfpTone.Danger) liveRegion = LiveRegionMode.Polite },
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (icon != null) {
            Box(Modifier.size(64.dp).background(bg, CircleShape), contentAlignment = Alignment.Center) {
                Icon(icon, contentDescription = null, tint = fg)
            }
        }
        Text(title, style = MaterialTheme.typography.titleLarge, textAlign = TextAlign.Center)
        if (body != null) Text(body, style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary, textAlign = TextAlign.Center)
        actions?.invoke(this)
    }
}

/** Campo de texto com rótulo, ajuda e erro (o erro substitui a ajuda e é anunciado). */
@Composable
fun MfpField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    help: String? = null,
    error: String? = null,
    placeholder: String? = null,
    maxLength: Int? = null,
    readOnly: Boolean = false,
) {
    OutlinedTextField(
        value = value,
        onValueChange = { next -> onValueChange(if (maxLength != null) next.take(maxLength) else next) },
        modifier = modifier.fillMaxWidth().semantics { if (error != null) error(error) },
        label = { Text(label) },
        placeholder = placeholder?.let { { Text(it) } },
        supportingText = (error ?: help)?.let { { Text(it) } },
        isError = error != null,
        singleLine = true,
        readOnly = readOnly,
        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words),
        shape = RoundedCornerShape(12.dp),
    )
}

/**
 * Confirmação (decisão 7 do design de identidade e família): simples = título e uma frase; reforçada =
 * ícone de alerta, lista do que muda e botão de perigo com o verbo.
 */
@Composable
fun MfpDialog(
    title: String,
    confirm: String,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
    body: String? = null,
    items: List<String> = emptyList(),
    dismiss: String = "Cancelar",
    danger: Boolean = items.isNotEmpty(),
    busy: Boolean = false,
    content: (@Composable () -> Unit)? = null,
) {
    AlertDialog(
        onDismissRequest = { if (!busy) onDismiss() },
        icon = if (items.isNotEmpty()) ({ Icon(Icons.Filled.Warning, contentDescription = null, tint = MfpTheme.colors.dangerFg) }) else null,
        title = { Text(title) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (body != null) Text(body)
                items.forEach { Text("• $it") }
                content?.invoke()
            }
        },
        confirmButton = { MfpButton(confirm, onConfirm, style = if (danger) MfpButtonStyle.Danger else MfpButtonStyle.Primary, busy = busy) },
        dismissButton = { MfpButton(dismiss, onDismiss, style = MfpButtonStyle.Text, enabled = !busy) },
    )
}

/** Folha inferior modal (ações e formulários curtos). */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MfpSheet(onDismiss: () -> Unit, title: String? = null, content: @Composable ColumnScope.() -> Unit) {
    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (title != null) Text(title, style = MaterialTheme.typography.titleLarge)
            content()
        }
    }
}

/** Snackbar do design system (mensagens curtas após uma ação). */
@Composable
fun MfpSnackbarHost(state: SnackbarHostState, modifier: Modifier = Modifier) = SnackbarHost(state, modifier)
