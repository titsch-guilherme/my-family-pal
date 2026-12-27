package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics

/**
 * A choice field (category, kind of measure, meal): opens a sheet with the options (id to name), drawn as the
 * prototypes' select, an editable-looking field with no chevron. [onOpen] replaces the sheet with the caller's own.
 */
@Composable
fun MfpPickerField(
    label: String,
    value: String,
    options: List<Pair<String, String>>,
    onPick: (String) -> Unit,
    closeLabel: String,
    modifier: Modifier = Modifier,
    onOpen: (() -> Unit)? = null,
) {
    var open by remember { mutableStateOf(false) }
    val choosing = rememberMfpChoice(value)
    val shown = options.firstOrNull { it.first == value }?.second.orEmpty()
    Box(modifier) {
        MfpField(label = label, value = shown, onValueChange = {}, readOnly = true, select = true)
        // Covers the field so a tap opens the options (the field itself is read-only); it hides the field from the
        // screen reader, so it says the name and the value itself.
        Box(Modifier.matchParentSize().clickable(interactionSource = null, indication = null, role = Role.DropdownList) { if (onOpen != null) onOpen() else open = true }
            .semantics { contentDescription = if (shown.isEmpty()) label else "$label: $shown" })
    }
    if (open) {
        MfpSheet(onDismiss = { open = false }, title = label, closeLabel = closeLabel) {
            MfpList {
                options.forEach { (id, name) ->
                    MfpListItem(title = name.ifEmpty { "—" }, selected = id == value, onClick = {
                        choosing()
                        onPick(id)
                        open = false
                    })
                }
            }
        }
    }
}
