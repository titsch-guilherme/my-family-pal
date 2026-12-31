package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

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

/**
 * `.mfp-nutri-qty`: a short field of 120 dp and, 12 dp apart, another in the rest of the line. In a larger font they go
 * one below the other when a label or the choice shown would not fit whole in its part (adaptatividade, "Fonte em 200 %").
 * [narrowTexts] and [wideTexts] are the label and, for a choice, what it shows.
 */
@Composable
fun MfpShortFieldRow(
    narrowTexts: Pair<String, String?>,
    wideTexts: Pair<String, String?>,
    modifier: Modifier = Modifier,
    narrow: @Composable (Modifier) -> Unit,
    wide: @Composable (Modifier) -> Unit,
) {
    val row = @Composable {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            narrow(Modifier.width(SHORT_FIELD))
            wide(Modifier.weight(1f))
        }
    }
    val density = LocalDensity.current
    if (density.fontScale <= 1f) return Box(modifier) { row() }
    val measurer = rememberTextMeasurer()
    val label = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Bold)
    val shown = MaterialTheme.typography.bodyLarge
    fun width(text: String?, style: TextStyle) = with(density) { (if (text == null) 0 else measurer.measure(text, style, maxLines = 1).size.width).toDp() }
    fun fits(texts: Pair<String, String?>, space: androidx.compose.ui.unit.Dp) =
        width(texts.first, label) <= space && width(texts.second, shown) + FIELD_SIDES <= space
    BoxWithConstraints(modifier.fillMaxWidth()) {
        if (fits(narrowTexts, SHORT_FIELD) && fits(wideTexts, maxWidth - SHORT_FIELD - 12.dp)) row() else {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                narrow(Modifier)
                wide(Modifier)
            }
        }
    }
}

private val SHORT_FIELD = 120.dp

/** mfp-field__input: 14 dp of padding on each side of the text, with a little room for rounding. */
private val FIELD_SIDES = 30.dp
