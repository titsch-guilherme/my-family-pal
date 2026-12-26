package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier

/** Texts of [MfpPasswordDialog]; `google` is the other way to confirm, `null` for an account that only has the password. */
data class MfpPasswordDialogTexts(
    val title: String,
    val body: String,
    val label: String,
    val show: String,
    val hide: String,
    val forgot: String,
    val google: String?,
    val cancel: String,
    val confirm: String,
    val busy: String,
)

/**
 * Destructive confirmation that asks for the current password (PerfilAdulto, `reautenticarSenha*`), as `PasswordDialog`
 * of the web. [error] is the wrong password, below the field; [locked], too many attempts, in a banner above it. The
 * password lives only while the dialog is open.
 */
@Composable
fun MfpPasswordDialog(
    texts: MfpPasswordDialogTexts,
    error: String?,
    locked: String?,
    busy: Boolean,
    onEdit: () -> Unit,
    onSubmit: (String) -> Unit,
    onForgot: () -> Unit,
    onGoogle: () -> Unit,
    onDismiss: () -> Unit,
) {
    var password by remember { mutableStateOf("") }
    val submit = { if (password.isNotEmpty() && !busy) onSubmit(password) }
    MfpDialog(
        title = texts.title,
        body = texts.body,
        confirm = if (busy) texts.busy else texts.confirm,
        onConfirm = submit,
        onDismiss = onDismiss,
        dismiss = texts.cancel,
        danger = true,
        icon = MfpGlyphs.Warning,
        busy = busy,
        confirmEnabled = password.isNotEmpty(),
    ) {
        if (locked != null) MfpBanner(locked, tone = MfpTone.Warning, icon = MfpGlyphs.Lock)
        MfpField(
            texts.label,
            password,
            { password = it; onEdit() },
            kind = MfpFieldKind.Password,
            error = error,
            enabled = !busy,
            reveal = texts.show to texts.hide,
            onSubmit = submit,
        )
        MfpLink(texts.forgot, onForgot)
        if (texts.google != null) MfpButton(texts.google, onGoogle, Modifier.fillMaxWidth(), MfpButtonStyle.Outline, enabled = !busy)
    }
}
