package com.myfamilypal.core.designsystem.components

import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.getValue
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.MutableInteractionSource
import com.myfamilypal.core.designsystem.theme.mfpLineHeight
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.currentStateAsState
import com.myfamilypal.core.designsystem.theme.MfpTheme

// Health components (05-design/design-system/componentes/3-aprovado): Chip, SegmentedControl, StepProgress, SetRow,
// RestTimer, MuscleMap and StatGroup. Measures from mfp-components.css.

// ---------------------------------------------------------------------------------------------- Chip

/**
 * Chip: 40 dp pill (48 dp touch target), 1.5 dp `border-strong`, 14 sp medium. `selected` (aria-pressed) fills with
 * `action-secondary-bg`, `action-primary-bg` border, bold label and a 16 dp check. `suggestion` uses the default border and is a button: it does something at once instead of being marked.
 */
@Composable
fun MfpChip(
    text: String,
    modifier: Modifier = Modifier,
    selected: Boolean = false,
    onClick: (() -> Unit)? = null,
    icon: ImageVector? = null,
    enabled: Boolean = true,
    suggestion: Boolean = false,
    /** Does something at once instead of being marked ("Histórico"): said as a button, not as a checkbox (DIV-2658). */
    action: Boolean = false,
    /** Leading content (the 22 dp avatar of the member chips); a chip with it shows no check when selected. */
    leading: (@Composable () -> Unit)? = null,
    /** For a text that no one can shorten, as an option of the assistant: the chip grows instead of cutting it. */
    wraps: Boolean = false,
) {
    val c = MfpTheme.colors
    val shape = CircleShape
    val bg = when {
        !enabled -> c.bgSubtle
        selected -> c.actionSecondaryBg
        else -> c.bgSurface
    }
    val fg = when {
        !enabled -> c.textDisabled
        selected -> c.actionSecondaryFg
        else -> c.textPrimary
    }
    val border = when {
        selected -> c.actionPrimaryBg
        suggestion -> c.borderDefault
        else -> c.borderStrong
    }
    Row(
        modifier
            .heightIn(min = 40.dp)
            .clip(shape)
            .background(bg, shape)
            .then(if (enabled) Modifier.border(1.5.dp, border, shape) else Modifier.dashedRounded(c.borderStrong, 20.dp))
            .then(
                // A suggestion and an action are said as they are touched: a button, with nothing to mark.
                if (onClick != null && (suggestion || action)) Modifier.clickable(enabled = enabled, role = Role.Button, onClick = onClick)
                else if (onClick != null) Modifier.toggleable(value = selected, enabled = enabled, role = Role.Checkbox, onValueChange = { onClick() })
                else Modifier.semantics { if (selected) stateDescription = "selecionado" },
            )
            // mfp-chip: 16 of padding inside the 1.5 border (border-box), so 17.5 from the outer edge.
            .padding(horizontal = 17.5.dp, vertical = if (wraps) 8.dp else 0.dp),
        horizontalArrangement = if (action) Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally) else Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        leading?.invoke()
        if (selected && leading == null) Icon(MfpHealthGlyphs.ChipCheck, contentDescription = null, tint = fg, modifier = Modifier.size(16.dp))
        if (icon != null) Icon(icon, contentDescription = null, tint = if (suggestion) c.moduleAssistenteFg else fg, modifier = Modifier.size(18.dp))
        Text(
            text,
            color = fg,
            maxLines = if (wraps) Int.MAX_VALUE else 1,
            style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 16.8.sp, fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium),
        )
    }
}

/**
 * Chip, removable variant (mfp-chip--removable): a filter already chosen, shown outside the filters panel. The whole chip
 * is one button that takes the filter off, read as [removeLabel] ("Tirar o filtro Costas"); the × is decorative.
 */
@Composable
fun MfpRemovableChip(text: String, removeLabel: String, onRemove: () -> Unit, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Row(
        modifier
            .heightIn(min = 40.dp)
            .clip(CircleShape)
            .background(c.actionSecondaryBg, CircleShape)
            .border(1.5.dp, c.actionPrimaryBg, CircleShape)
            .clickable(role = Role.Button, onClick = onRemove)
            .semantics { contentDescription = removeLabel }
            // 16 before the label and 8 after the ×, inside the 1.5 border.
            .padding(start = 17.5.dp, end = 9.5.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(text, color = c.actionSecondaryFg, maxLines = 1, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 16.8.sp, fontWeight = FontWeight.Bold))
        Box(Modifier.size(24.dp), contentAlignment = Alignment.Center) {
            Icon(MfpHealthGlyphs.ChipRemove, contentDescription = null, tint = c.actionSecondaryFg, modifier = Modifier.size(16.dp))
        }
    }
}

// ---------------------------------------------------------------------------------------------- SegmentedControl

/**
 * SegmentedControl: `bg-subtle` pill with 4 dp padding and gap; each item 40 dp, 14 sp medium in `text-secondary`; the
 * selected one in `action-secondary` with a bold label. `inline` hugs the items instead of filling the width.
 */
@Composable
fun MfpSegmented(
    items: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    inline: Boolean = false,
    label: String? = null,
) = MfpTabsWhenCut(label.orEmpty(), items, selected, onSelect, modifier, padding = 32.dp) { Segments(items, selected, onSelect, it, inline, label) }

@Composable
private fun Segments(items: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier, inline: Boolean, label: String?) {
    val c = MfpTheme.colors
    val container = (if (inline) modifier else modifier.fillMaxWidth())
        .background(c.bgSubtle, CircleShape)
        .padding(4.dp)
        .semantics { if (label != null) contentDescription = label }
    val content: @Composable () -> Unit = {
        items.forEachIndexed { i, item ->
            val on = i == selected
            Box(
                Modifier
                    .heightIn(min = 40.dp)
                    .clip(CircleShape)
                    .background(if (on) c.actionSecondaryBg else Color.Transparent, CircleShape)
                    .selectable(selected = on, role = Role.Tab, onClick = { onSelect(i) })
                    .padding(horizontal = 16.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    item,
                    color = if (on) c.actionSecondaryFg else c.textSecondary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 16.8.sp, fontWeight = if (on) FontWeight.Bold else FontWeight.Medium),
                )
            }
        }
    }
    if (inline) {
        Row(container, horizontalArrangement = Arrangement.spacedBy(4.dp), content = { content() })
        return
    }
    // `flex: 1` with `white-space: nowrap`: equal shares, but an item never narrower than its label; the others split
    // what is left. Only when even the labels do not fit are all of them narrowed in proportion (and ellipsized).
    androidx.compose.ui.layout.Layout(content, container) { measurables, constraints ->
        val gap = 4.dp.roundToPx()
        val total = (constraints.maxWidth - gap * (measurables.size - 1)).coerceAtLeast(0)
        val mins = measurables.map { it.maxIntrinsicWidth(constraints.maxHeight) }
        val widths = IntArray(measurables.size)
        if (mins.sum() >= total) {
            var used = 0
            mins.forEachIndexed { i, m -> widths[i] = if (i == mins.lastIndex) total - used else (m.toLong() * total / mins.sum()).toInt(); used += widths[i] }
        } else {
            val frozen = BooleanArray(measurables.size)
            var changed = true
            while (changed) {
                changed = false
                val free = total - mins.indices.filter { frozen[it] }.sumOf { mins[it] }
                val share = free / frozen.count { !it }.coerceAtLeast(1)
                mins.forEachIndexed { i, m -> if (!frozen[i] && m > share) { frozen[i] = true; changed = true } }
            }
            val free = total - mins.indices.filter { frozen[it] }.sumOf { mins[it] }
            val open = mins.indices.filter { !frozen[it] }
            var given = 0
            mins.indices.forEach { i ->
                widths[i] = when {
                    frozen[i] -> mins[i]
                    i == open.last() -> free - given
                    else -> (free / open.size).also { given += it }
                }
            }
        }
        val placeables = measurables.mapIndexed { i, m -> m.measure(constraints.copy(minWidth = widths[i], maxWidth = widths[i], minHeight = 0)) }
        val height = placeables.maxOfOrNull { it.height } ?: 0
        layout(constraints.maxWidth, height) {
            var x = 0
            placeables.forEach { p -> p.place(x, (height - p.height) / 2); x += p.width + gap }
        }
    }
}

// ---------------------------------------------------------------------------------------------- StepProgress

/** `Partial`: some sets logged and some still to do, half filled so it does not depend on the color alone. */
enum class MfpStepState { Todo, Done, Current, Skipped, Partial }

/**
 * StepProgress: one 4 dp segment per exercise of the session (6 dp for the current one), 4 dp apart, inside a 24 dp
 * touch row; done in `success-fg`, current in `action-primary-bg`, skipped dashed, with something logged half filled. `label` goes below (12 sp). With
 * [summaryLabel] the last segment is the summary of the session: short (24 dp) and outlined; [onSelect] gets
 * `steps.size` for it.
 */
@Composable
fun MfpStepProgress(
    steps: List<MfpStepState>,
    modifier: Modifier = Modifier,
    label: String? = null,
    stepLabel: (Int) -> String = { "${it + 1}" },
    onSelect: ((Int) -> Unit)? = null,
    summaryLabel: String? = null,
    summaryCurrent: Boolean = false,
    /** Without a session started there is no summary to open. */
    summaryEnabled: Boolean = true,
) {
    val c = MfpTheme.colors
    Column(modifier.fillMaxWidth()) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            val all = if (summaryLabel == null) steps else steps + if (summaryCurrent) MfpStepState.Current else MfpStepState.Todo
            all.forEachIndexed { i, s ->
                val summary = i == steps.size
                Box(
                    Modifier
                        .then(if (summary) Modifier.width(24.dp) else Modifier.weight(1f))
                        .height(24.dp)
                        .then(if (onSelect != null) Modifier.clickable(enabled = !summary || summaryEnabled, role = Role.Button) { onSelect(i) } else Modifier)
                        .semantics { contentDescription = if (summary) summaryLabel.orEmpty() else stepLabel(i); if (s == MfpStepState.Current) selected = true }
                        .drawBehind {
                            if (summary && !summaryCurrent) {
                                val line = 1.5.dp.toPx()
                                val box = Size(size.width - line, 6.dp.toPx() - line)
                                drawRoundRect(c.borderStrong, Offset(line / 2, 9.dp.toPx() + line / 2), box, CornerRadius(box.height / 2, box.height / 2), style = Stroke(line))
                                return@drawBehind
                            }
                            val h = (if (s == MfpStepState.Current) 6.dp else 4.dp).toPx()
                            val top = 10.dp.toPx() - (if (s == MfpStepState.Current) 1.dp.toPx() else 0f)
                            when (s) {
                                MfpStepState.Skipped -> {
                                    var x = 0f
                                    val on = 4.dp.toPx()
                                    val gap = 3.dp.toPx()
                                    while (x < size.width) {
                                        drawRect(c.borderStrong, Offset(x, top), Size(minOf(on, size.width - x), h))
                                        x += on + gap
                                    }
                                }
                                MfpStepState.Partial -> {
                                    drawRoundRect(c.progressTrack, Offset(0f, top), Size(size.width, h), CornerRadius(h / 2, h / 2))
                                    clipRect(right = size.width / 2) { drawRoundRect(c.successFg, Offset(0f, top), Size(size.width, h), CornerRadius(h / 2, h / 2)) }
                                }
                                else -> drawRoundRect(
                                    when (s) {
                                        MfpStepState.Done -> c.successFg
                                        MfpStepState.Current -> c.actionPrimaryBg
                                        else -> c.progressTrack
                                    },
                                    Offset(0f, top), Size(size.width, h), CornerRadius(h / 2, h / 2),
                                )
                            }
                        },
                )
            }
        }
        if (label != null) Text(label, color = c.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = mfpLineHeight(15.6f), fontWeight = FontWeight.Medium), modifier = Modifier.padding(top = 2.dp))
    }
}

// ---------------------------------------------------------------------------------------------- SetRow

enum class MfpSetState { Planned, Current, Done, Skipped }

/** One value cell of a SetRow: the number (or an input) and an optional hint below ("meta 12"). */
data class MfpSetCell(
    val value: String,
    val hint: String? = null,
    val input: Boolean = false,
    val placeholder: Boolean = false,
    /** Editable input (the current set of a session): the typed text, numeric keyboard and the keyboard send key. */
    val onValueChange: ((String) -> Unit)? = null,
    val decimal: Boolean = false,
    /** A time ("1:30"): the digits and the colon need the text keyboard. */
    val time: Boolean = false,
    val label: String? = null,
    val onSubmit: (() -> Unit)? = null,
    /** The keyboard was closed with the field in focus, without its send key. */
    val onDismiss: (() -> Unit)? = null,
    /** Takes the focus when the row opens (a set just added that is the current one). */
    val autoFocus: Boolean = false,
)

/**
 * Set table head: "Série · Carga · Reps · ✓" in 12 sp medium `text-secondary`, 32 dp. With `repsOnly` the table has
 * three columns (44 · 2fr · 48), as `.mfp-set-table--reps`. "Carga (kg)" takes a second line with a large font (DIV-2636).
 * [dense]: 24 dp, for a phone on its side (SAU-P-47).
 */
@Composable
fun MfpSetTableHead(columns: List<String>, modifier: Modifier = Modifier, repsOnly: Boolean = false, dense: Boolean = false) {
    val c = MfpTheme.colors
    SetGrid(modifier.heightIn(min = if (dense) 24.dp else 32.dp), repsOnly) { slot ->
        val text = if (slot == SLOT_CHECK) columns.getOrNull(if (repsOnly) 2 else 3) else columns.getOrNull(slot)
        if (text != null) Text(text, color = c.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.24.sp), maxLines = 2)
    }
}

/**
 * SetRow: a line of the set table (target in the workout or log in the session). 56 dp, top border, 20 sp values;
 * `Current` row in `action-secondary-bg` with the 4 dp bar on the start edge; `Done` check in success; `Skipped` struck
 * through. `record` shows the rosé "Recorde" pill under the first value. [dense]: a set done takes 44 dp, with the pill
 * beside the value, for a phone on its side (SAU-P-47).
 */
@Composable
fun MfpSetRow(
    index: String,
    cells: List<MfpSetCell>,
    state: MfpSetState,
    /** Null: no check, as in a workout only shown, not started. */
    checkLabel: String?,
    modifier: Modifier = Modifier,
    repsOnly: Boolean = false,
    record: String? = null,
    onCheck: (() -> Unit)? = null,
    onClick: (() -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
    dense: Boolean = false,
) {
    val c = MfpTheme.colors
    val low = dense && state == MfpSetState.Done
    val base = when (state) {
        MfpSetState.Planned -> c.textSecondary
        MfpSetState.Current, MfpSetState.Done -> c.textPrimary
        MfpSetState.Skipped -> c.textDisabled
    }
    val bar = c.actionPrimaryBg
    // RN-APP-TELA-001: the whole row stays above the footer while one of its values is being typed.
    var editing by remember { mutableStateOf(false) }
    Column(
        modifier
            .fillMaxWidth()
            .onFocusChanged { editing = it.hasFocus }
            .mfpKeepInView(editing)
            .background(if (state == MfpSetState.Current) c.actionSecondaryBg else Color.Transparent)
            .then(
                if (state == MfpSetState.Current) Modifier.drawBehind {
                    val w = 4.dp.toPx()
                    val inset = 8.dp.toPx()
                    drawRoundRect(bar, Offset(-w, inset), Size(w * 2, size.height - inset * 2), CornerRadius(w, w))
                } else Modifier,
            )
            .then(if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier),
    ) {
        HorizontalDivider(color = c.borderDefault)
        SetGrid(Modifier.heightIn(min = if (low) 44.dp else 55.dp), repsOnly) { slot ->
            when (slot) {
                0 -> Text(index, color = if (state == MfpSetState.Skipped) c.textDisabled else c.textPrimary, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 15.sp, lineHeight = 15.sp, fontWeight = FontWeight.Bold))
                SLOT_CHECK -> if (trailing != null) trailing() else if (checkLabel != null) SetCheck(state, checkLabel, onCheck) else Spacer(Modifier.size(44.dp))
                else -> {
                    val cell = cells.getOrNull(slot - 1)
                    if (cell != null) Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        if (cell.input) SetInput(cell) else Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                cell.value,
                                color = base,
                                maxLines = 1,
                                style = MaterialTheme.typography.bodyLarge.copy(
                                    fontSize = 20.sp, lineHeight = 24.sp, fontWeight = FontWeight.Medium,
                                    textDecoration = if (state == MfpSetState.Skipped) TextDecoration.LineThrough else null,
                                    fontFeatureSettings = "tnum",
                                ),
                            )
                            if (low && record != null && slot == (if (repsOnly) 1 else 2)) MfpRecordPill(record)
                        }
                        if (cell.hint != null) Text(cell.hint, color = c.textSecondary, maxLines = 1, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 14.4.sp, fontWeight = FontWeight.Normal))
                        if (!low && record != null && slot == (if (repsOnly) 1 else 2)) MfpRecordPill(record)
                    }
                }
            }
        }
    }
}

private const val SLOT_CHECK = 99

/** Grid `44px minmax(0,1fr) minmax(0,1fr) 48px` (or `44px 2fr 48px`), 8 dp column gap, 16 dp side padding. */
@Composable
private fun SetGrid(modifier: Modifier, repsOnly: Boolean, slot: @Composable (Int) -> Unit) {
    // "Série" takes 2.5 times its 12 sp: with a large font its column grows, and "Repetições" takes some of the load's.
    val first = maxOf(44.dp, with(LocalDensity.current) { 12.sp.toDp() } * 2.55f)
    Row(modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.width(first)) { slot(0) }
        if (repsOnly) {
            Box(Modifier.weight(2f)) { slot(1) }
        } else {
            Box(Modifier.weight(1f)) { slot(1) }
            Box(Modifier.weight(if (first > 44.dp) 1.2f else 1f)) { slot(2) }
        }
        Box(Modifier.width(48.dp), contentAlignment = Alignment.CenterStart) { slot(SLOT_CHECK) }
    }
}

/** A row on the columns of [MfpSetTableHead], for a table that draws its own cells: [load] null has no such column. */
@Composable
fun MfpSetTableRow(modifier: Modifier = Modifier, index: @Composable () -> Unit, load: (@Composable () -> Unit)?, reps: @Composable () -> Unit, action: @Composable () -> Unit) {
    SetGrid(modifier, repsOnly = load == null) { slot ->
        when {
            slot == 0 -> index()
            slot == SLOT_CHECK -> action()
            slot == 1 && load != null -> load()
            else -> reps()
        }
    }
}

@Composable
private fun SetInput(cell: MfpSetCell) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(8.dp)
    val style = MaterialTheme.typography.bodyLarge.copy(fontSize = 20.sp, lineHeight = 20.sp, fontWeight = FontWeight.SemiBold, fontFeatureSettings = "tnum", color = if (cell.placeholder) c.textSecondary else c.textPrimary)
    val box = Modifier.widthIn(max = 96.dp).fillMaxWidth().heightIn(min = 40.dp).background(c.bgSurface, shape).border(1.5.dp, c.borderControl, shape)
    val change = cell.onValueChange
    if (change == null) {
        Box(box.padding(horizontal = 9.5.dp), contentAlignment = Alignment.CenterStart) { Text(cell.value, maxLines = 1, style = style) }
        return
    }
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    MfpTrackTyped(cell.value, focused)
    val requester = remember { FocusRequester() }
    val focus = Modifier.focusRequester(requester)
    LaunchedEffect(cell.autoFocus) { if (cell.autoFocus) requester.requestFocus() }
    KeyboardClosed(focused) { cell.onDismiss?.invoke() }
    BasicTextField(
        value = cell.value,
        onValueChange = change,
        singleLine = true,
        interactionSource = interaction,
        textStyle = style,
        cursorBrush = SolidColor(c.textPrimary),
        keyboardOptions = KeyboardOptions(keyboardType = if (cell.time) KeyboardType.Text else if (cell.decimal) KeyboardType.Decimal else KeyboardType.Number, imeAction = ImeAction.Done),
        keyboardActions = KeyboardActions(onDone = { cell.onSubmit?.invoke() }),
        modifier = box.then(focus).semantics { if (cell.label != null) contentDescription = cell.label },
        decorationBox = { inner -> Box(Modifier.padding(horizontal = 9.5.dp), contentAlignment = Alignment.CenterStart) { inner() } },
    )
}

/**
 * Calls [onClosed] when the person closes the keyboard that was open for the field in focus, and gives the focus up. A
 * keyboard that goes with the window is not closed by the person (DIV-2865): another app, a turn of the phone, a split
 * screen or a sheet over this window leaves the field as it was.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun KeyboardClosed(focused: Boolean, onClosed: () -> Unit) {
    val visible = WindowInsets.isImeVisible
    val lifecycle by LocalLifecycleOwner.current.lifecycle.currentStateAsState()
    val inFront = LocalWindowInfo.current.isWindowFocused && lifecycle.isAtLeast(Lifecycle.State.RESUMED)
    val closed by rememberUpdatedState(onClosed)
    val manager = LocalFocusManager.current
    val gate = LocalMfpFocusGate.current
    var opened by remember { mutableStateOf(false) }
    var away by remember { mutableStateOf(false) }
    LaunchedEffect(visible, focused, inFront) {
        when {
            !focused -> opened = false
            // Before the keyboard: one that goes while the app is stopped is only told once the window is back.
            !inFront -> {
                opened = false
                away = true
            }
            visible -> {
                // Back in front, the insets may still show for a moment a keyboard that is already gone.
                if (away) {
                    val back = withFrameNanos { it }
                    while (withFrameNanos { it } - back < RETURN_NANOS) Unit
                    away = false
                }
                opened = true
            }
            opened -> {
                // The insets may tell that the keyboard went before the window tells that it lost the focus.
                repeat(LEAVING_FRAMES) { withFrameNanos { } }
                opened = false
                gate.clearOr(manager)
                closed()
            }
        }
    }
}

/** Few, because the next control asks for the reader right after the keyboard closes (RN-SAU-EXECUCAO-004). */
private const val LEAVING_FRAMES = 2

/** How long a keyboard has to stay after the window is back to count as open: sooner than that, nobody closes it. */
private const val RETURN_NANOS = 500_000_000L

@Composable
private fun SetCheck(state: MfpSetState, label: String, onCheck: (() -> Unit)?) {
    val c = MfpTheme.colors
    val (bg, border, fg) = when (state) {
        MfpSetState.Done -> Triple(c.successBg, Color.Transparent, c.successFg)
        MfpSetState.Current -> Triple(Color.Transparent, c.actionPrimaryBg, c.actionPrimaryBg)
        else -> Triple(Color.Transparent, c.borderStrong, c.textDisabled)
    }
    Box(
        Modifier.size(44.dp).clip(CircleShape).background(bg, CircleShape).border(1.5.dp, border, CircleShape)
            .then(if (onCheck != null) Modifier.clickable(role = Role.Checkbox, onClick = onCheck) else Modifier)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) { Icon(MfpGlyphs.Check, contentDescription = null, tint = fg, modifier = Modifier.size(22.dp)) }
}

/** Rosé "Recorde" pill (11 sp bold, trophy 12 dp) of a SetRow and of the summary. */
@Composable
fun MfpRecordPill(text: String, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Row(
        modifier.background(c.accentBg, CircleShape).padding(horizontal = 8.dp, vertical = 2.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(MfpHealthGlyphs.Trophy, contentDescription = null, tint = c.accentFg, modifier = Modifier.size(12.dp))
        Text(text, color = c.accentFg, maxLines = 1, softWrap = false, style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp, lineHeight = 14.3.sp, fontWeight = FontWeight.Bold))
    }
}

/**
 * "+ Adicionar série" row at the end of the set table (48 dp, 15 sp semibold in `action-primary-bg`). With [removeText],
 * "− Remover série" shares the row.
 */
@Composable
fun MfpSetTableAdd(text: String, onClick: () -> Unit, modifier: Modifier = Modifier, removeText: String? = null, onRemove: () -> Unit = {}) {
    val c = MfpTheme.colors
    Column(modifier.fillMaxWidth()) {
        HorizontalDivider(color = c.borderDefault)
        Row(Modifier.fillMaxWidth()) {
            SetTableAction(MfpGlyphs.Add, text, onClick, Modifier.weight(1f))
            if (removeText != null) SetTableAction(MfpHealthGlyphs.Minus, removeText, onRemove, Modifier.weight(1f))
        }
    }
}

@Composable
private fun SetTableAction(icon: ImageVector, text: String, onClick: () -> Unit, modifier: Modifier) {
    val c = MfpTheme.colors
    Row(
        modifier.clickable(role = Role.Button, onClick = onClick).heightIn(min = 47.dp).padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, contentDescription = null, tint = c.actionPrimaryBg, modifier = Modifier.size(20.dp))
        Text(text, color = c.actionPrimaryBg, style = MaterialTheme.typography.bodyLarge.copy(fontSize = 15.sp, lineHeight = 18.sp, fontWeight = FontWeight.SemiBold))
    }
}

// ---------------------------------------------------------------------------------------------- RestTimer

/**
 * RestTimer: rest panel anchored above the ActionDock. `bg-brand` with `text-on-brand` (calm, not urgency), radius 20 on
 * the top corners, ±15 s outlined pills (64 × 48), "DESCANSO" overline, Fraunces 48 time, next set, and the 4 dp track
 * with the remaining fraction. `done` switches to `success-bg/fg` and announces it. Under the track, [pauseText]
 * ("Pausar", or "Retomar" while [paused], with the time dimmed) and [keepText] ("Usar 1:15 sempre", after ±15 s).
 * [low]: ±15 s, [pauseText] and the 28 time in a strip of one line, with no track, for a phone on its side, where the
 * panel would leave no height for the sets. [keepText] does not fit it: the screen puts it beside the main action.
 */
@Composable
fun MfpRestTimer(
    label: String,
    time: String,
    fraction: Float,
    minusText: String,
    minusLabel: String,
    plusText: String,
    plusLabel: String,
    onMinus: () -> Unit,
    onPlus: () -> Unit,
    modifier: Modifier = Modifier,
    next: String? = null,
    done: Boolean = false,
    paused: Boolean = false,
    pauseText: String? = null,
    onTogglePause: () -> Unit = {},
    keepText: String? = null,
    onKeep: () -> Unit = {},
    shape: RoundedCornerShape = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp),
    /** One line with the time and [skipText], while the keyboard is open (RN-APP-TELA-003). The count goes on. */
    oneLine: Boolean = false,
    skipText: String = "",
    skipLabel: String = skipText,
    onSkip: (() -> Unit)? = null,
    low: Boolean = false,
    /** With [done]: the focus of the screen reader was on a control that went away ([MfpReaderFocus]). */
    takesReaderFocus: Boolean = false,
    /** With [done]: false when the end was already announced and the panel only changed its form. */
    announces: Boolean = true,
    /** Inside the panel of the assistant (mfp-workout-coach): no shadow, and closer together. */
    inPanel: Boolean = false,
) {
    val c = MfpTheme.colors
    val bg = if (done) c.successBg else c.bgBrand
    val fg = if (done) c.successFg else c.textOnBrand
    // With the focus, the reader says the whole panel by itself; announcing it as well would cut that short.
    val announce = if (!done) Modifier else if (takesReaderFocus) Modifier.takesReaderFocus() else if (!announces) Modifier else Modifier.semantics { liveRegion = LiveRegionMode.Assertive }
    if (oneLine) {
        // kf-rest: padding 8 16, label and 24 sp time on the same baseline 12 apart, the pill with 44.
        Row(
            modifier.fillMaxWidth().background(bg).padding(horizontal = 16.dp, vertical = 8.dp).heightIn(min = 44.dp)
                .then(announce),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            RestLine(label, time, fg, Modifier.weight(1f))
            if (!done && onSkip != null) RestAdjust(skipText, skipLabel, fg, onSkip, minHeight = 44.dp)
        }
        return
    }
    if (low) {
        // The buttons come first and the text takes what is left, so no tap moves a button nor changes the height.
        Row(
            modifier.fillMaxWidth().background(c.bgApp).background(bg, shape).padding(horizontal = 16.dp, vertical = 6.dp).heightIn(min = 48.dp)
                .then(announce),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (!done) RestAdjust(minusText, minusLabel, fg, onMinus)
            if (!done) RestAdjust(plusText, plusLabel, fg, onPlus)
            if (!done && pauseText != null) RestAction(pauseText, if (paused) MfpHealthGlyphs.Play else MfpHealthGlyphs.Pause, fg, onTogglePause)
            Box(Modifier.weight(1f), contentAlignment = Alignment.Center) { RestLine(label, time, fg, dimmed = paused, size = 28.sp, whole = !done) }
        }
        return
    }
    Column(
        modifier.fillMaxWidth()
            .then(if (inPanel) Modifier else Modifier.shadow(12.dp, shape, ambientColor = Color(0x1F201F18), spotColor = Color(0x1F201F18)))
            .background(bg, shape)
            .padding(if (inPanel) 12.dp else 16.dp)
            .then(announce),
        verticalArrangement = Arrangement.spacedBy(if (done) 6.dp else if (inPanel) 8.dp else 12.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(if (inPanel) 8.dp else 12.dp), verticalAlignment = Alignment.CenterVertically) {
            if (done) Spacer(Modifier.width(64.dp)) else RestAdjust(minusText, minusLabel, fg, onMinus, tight = inPanel)
            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(label.uppercase(), color = fg.copy(alpha = 0.85f), textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.96.sp))
                Text(time, color = if (paused) fg.copy(alpha = 0.7f) else fg, textAlign = TextAlign.Center, modifier = if (done) Modifier else Modifier.lineBox(50.4.sp), style = MaterialTheme.typography.displayLarge.copy(fontSize = 48.sp, lineHeight = 50.4.sp, fontFeatureSettings = "tnum"))
                if (next != null) Text(next, color = fg.copy(alpha = 0.9f), textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Normal), modifier = Modifier.padding(top = 2.dp))
            }
            if (done) Spacer(Modifier.width(64.dp)) else RestAdjust(plusText, plusLabel, fg, onPlus, tight = inPanel)
        }
        if (!done) Box(Modifier.fillMaxWidth().height(4.dp).clip(CircleShape).background(fg.copy(alpha = 0.25f))) {
            Box(Modifier.fillMaxWidth(fraction.coerceIn(0f, 1f)).height(4.dp).background(fg))
        }
        if (!done && (pauseText != null || keepText != null)) {
            FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (pauseText != null) RestAction(pauseText, if (paused) MfpHealthGlyphs.Play else MfpHealthGlyphs.Pause, fg, onTogglePause)
                if (keepText != null) RestAction(keepText, null, fg, onKeep)
            }
        }
    }
}

/**
 * The label and the time on one baseline. With [whole], a label that does not fit beside the time goes away instead of
 * being cut, and the screen reader says it with the time (SAU-P-57).
 */
@Composable
private fun RestLine(label: String, time: String, color: Color, modifier: Modifier = Modifier, dimmed: Boolean = false, size: TextUnit = 24.sp, whole: Boolean = false) {
    val labelStyle = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.96.sp)
    val timeStyle = MaterialTheme.typography.displayLarge.copy(fontSize = size, lineHeight = size * 1.05f, fontFeatureSettings = "tnum")
    BoxWithConstraints(modifier) {
        val fits = !whole || rememberTextMeasurer().let { m ->
            val needed = m.measure(label.uppercase(), labelStyle, maxLines = 1).size.width + m.measure(time, timeStyle, maxLines = 1).size.width
            needed + with(LocalDensity.current) { 12.dp.roundToPx() } <= constraints.maxWidth
        }
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            if (fits) Text(label.uppercase(), color = color.copy(alpha = 0.85f), maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f, fill = false).alignByBaseline(), style = labelStyle)
            Text(time, color = if (dimmed) color.copy(alpha = 0.7f) else color, maxLines = 1, softWrap = false, modifier = Modifier.alignByBaseline().then(if (fits) Modifier else Modifier.semantics { contentDescription = "$label $time" }), style = timeStyle)
        }
    }
}

@Composable
private fun RestAction(text: String, icon: ImageVector?, color: Color, onClick: () -> Unit) {
    Row(
        Modifier.heightIn(min = 48.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.16f)).clickable(role = Role.Button, onClick = onClick).padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (icon != null) Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(18.dp))
        Text(text, color = color, style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp, lineHeight = 16.8.sp, fontWeight = FontWeight.Bold))
    }
}

@Composable
private fun RestAdjust(text: String, label: String, color: Color, onClick: () -> Unit, minHeight: Dp = 48.dp, tight: Boolean = false) {
    Box(
        Modifier.widthIn(min = if (tight) 60.dp else 64.dp).heightIn(min = minHeight).clip(CircleShape).border(1.5.dp, color, CircleShape)
            .clickable(role = Role.Button, onClick = onClick).semantics { contentDescription = label }.padding(horizontal = if (tight) 8.dp else 12.dp),
        contentAlignment = Alignment.Center,
    ) { Text(text, color = color, style = MaterialTheme.typography.labelLarge.copy(fontSize = 15.sp, lineHeight = 15.sp, fontWeight = FontWeight.Bold), modifier = Modifier.clearAndSetSemantics {}) }
}

// ---------------------------------------------------------------------------------------------- SetTimer

/** What a [MfpSetTimer] shows besides counting: taking position or changing sides, standing still, or past its target. */
enum class MfpSetTimerState { Running, Prepare, Paused, TargetReached }

/**
 * SetTimer: the clock of a set done by time, in the place of the RestTimer (never both). `bg-surface` with the 72 sp
 * Fraunces digits in `action-primary-bg`, to be read from the floor, dimmed while preparing or paused; the 8 dp track has
 * what is left of a countdown or what is done of a stopwatch's target. It does not announce each second: the screen has a
 * region of its own for that. [pauseText] null: nothing to pause (taking position). [low]: the actions, [label] and [time]
 * in a strip of one line, as the RestTimer on a phone on its side (SAU-P-47).
 */
@Composable
fun MfpSetTimer(
    label: String,
    time: String,
    fraction: Float,
    description: String,
    cancelText: String,
    onCancel: () -> Unit,
    modifier: Modifier = Modifier,
    meta: String? = null,
    state: MfpSetTimerState = MfpSetTimerState.Running,
    pauseText: String? = null,
    onTogglePause: () -> Unit = {},
    low: Boolean = false,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp)
    val digits = if (state == MfpSetTimerState.Prepare || state == MfpSetTimerState.Paused) c.textSecondary else c.actionPrimaryBg
    if (low) {
        Row(
            modifier.fillMaxWidth().background(c.bgApp).background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape)
                .padding(horizontal = 16.dp, vertical = 6.dp).heightIn(min = 48.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (pauseText != null) SetTimerAction(pauseText, if (state == MfpSetTimerState.Paused) MfpHealthGlyphs.Play else MfpHealthGlyphs.Pause, c.actionSecondaryFg, c.actionSecondaryBg, onTogglePause)
            SetTimerAction(cancelText, MfpGlyphs.Close, c.textSecondary, Color.Transparent, onCancel)
            Box(Modifier.weight(1f).clearAndSetSemantics { contentDescription = description }, contentAlignment = Alignment.Center) {
                RestLine(label, time, if (state == MfpSetTimerState.TargetReached) c.successFg else digits, size = 28.sp)
            }
        }
        return
    }
    Column(
        modifier.fillMaxWidth()
            .shadow(12.dp, shape, ambientColor = Color(0x1F201F18), spotColor = Color(0x1F201F18))
            .background(c.bgSurface, shape)
            .border(1.dp, c.borderDefault, shape)
            .padding(start = 17.dp, end = 17.dp, top = 17.dp, bottom = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Column(
            Modifier.fillMaxWidth().clearAndSetSemantics { contentDescription = description },
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(label.uppercase(), color = c.textSecondary, textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.96.sp))
            Text(time, color = digits, textAlign = TextAlign.Center, maxLines = 1, modifier = Modifier.lineBox(72.sp), style = MaterialTheme.typography.displayLarge.copy(fontSize = 72.sp, lineHeight = 72.sp, fontFeatureSettings = "tnum"))
            if (meta != null) {
                val reached = state == MfpSetTimerState.TargetReached
                Text(
                    meta,
                    color = if (reached) c.successFg else c.textSecondary,
                    textAlign = TextAlign.Center,
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 18.9.sp, fontWeight = if (reached) FontWeight.Bold else FontWeight.Medium),
                    modifier = if (reached) Modifier.background(c.successBg, CircleShape).padding(horizontal = 12.dp, vertical = 4.dp) else Modifier,
                )
            }
        }
        Box(Modifier.padding(top = 4.dp).fillMaxWidth().height(8.dp).clip(CircleShape).background(c.bgSubtle)) {
            Box(Modifier.fillMaxWidth(fraction.coerceIn(0f, 1f)).height(8.dp).background(c.actionPrimaryBg, CircleShape))
        }
        FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (pauseText != null) SetTimerAction(pauseText, if (state == MfpSetTimerState.Paused) MfpHealthGlyphs.Play else MfpHealthGlyphs.Pause, c.actionSecondaryFg, c.actionSecondaryBg, onTogglePause)
            SetTimerAction(cancelText, MfpGlyphs.Close, c.textSecondary, Color.Transparent, onCancel)
        }
    }
}

/** A line of text in a box of [height], as in CSS: Compose keeps the whole height of the font when the line is shorter. */
private fun Modifier.lineBox(height: TextUnit) = layout { measurable, constraints ->
    val text = measurable.measure(constraints)
    val h = height.roundToPx()
    layout(text.width, h) { text.place(0, (h - text.height) / 2) }
}

@Composable
private fun SetTimerAction(text: String, icon: ImageVector, color: Color, background: Color, onClick: () -> Unit) {
    Row(
        Modifier.heightIn(min = 48.dp).clip(CircleShape).background(background).clickable(role = Role.Button, onClick = onClick).padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(18.dp))
        Text(text, color = color, style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp, lineHeight = 16.8.sp, fontWeight = FontWeight.Bold))
    }
}

// ---------------------------------------------------------------------------------------------- MuscleMap

/** Muscle groups drawn by the MuscleMap (front and back silhouettes of the approved component). */
enum class MfpMuscle { Shoulders, Chest, Biceps, Forearms, Abs, Quads, Calves, Back, Triceps, LowerBack, Glutes, Hamstrings }

enum class MfpMuscleLevel { Primary, Secondary }

/**
 * MuscleMap: front and back silhouettes (120 dp wide, viewBox 120 × 256), 24 dp apart, with captions. Body in
 * `bg-subtle` with a `border-strong` outline; groups in `border-default`, primary in `module-saude-fg` and secondary at
 * 50 % of it over the surface. One label per figure (`frontLabel`, `backLabel`) describes the highlighted groups.
 */
@Composable
fun MfpMuscleMap(
    muscles: Map<MfpMuscle, MfpMuscleLevel>,
    frontCaption: String,
    backCaption: String,
    frontLabel: String,
    backLabel: String,
    modifier: Modifier = Modifier,
    figureWidth: Dp = 120.dp,
) {
    val c = MfpTheme.colors
    val primary = c.moduleSaudeFg
    val secondary = lerp(c.moduleSaudeFg, c.bgSurface, 0.5f)
    Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(24.dp, Alignment.CenterHorizontally)) {
        listOf(Triple(true, frontCaption, frontLabel), Triple(false, backCaption, backLabel)).forEach { (front, caption, label) ->
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Canvas(Modifier.width(figureWidth).height(figureWidth * (256f / 120f)).semantics { contentDescription = label; role = Role.Image }) {
                    val k = size.width / 120f
                    scale(k, k, pivot = Offset.Zero) {
                        BODY.forEach { drawPart(it, c.bgSubtle, c.borderStrong, 1.2f) }
                        (if (front) FRONT else BACK).forEach { (m, shape) ->
                            val fill = when (muscles[m]) {
                                MfpMuscleLevel.Primary -> primary
                                MfpMuscleLevel.Secondary -> secondary
                                null -> c.borderDefault
                            }
                            drawPart(shape, fill, c.bgSurface, 1.5f)
                        }
                    }
                }
                Text(caption, color = c.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium), modifier = Modifier.padding(top = 4.dp).clearAndSetSemantics {})
            }
        }
    }
}

/** Legend under the MuscleMap: 12 dp squares (radius 3) with "Principal: …" and "Auxiliar: …" (13 sp). */
@Composable
fun MfpMuscleLegend(primary: String?, secondary: String?, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Row(modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
        listOfNotNull(primary?.let { it to c.moduleSaudeFg }, secondary?.let { it to lerp(c.moduleSaudeFg, c.bgSurface, 0.5f) }).forEach { (text, color) ->
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(12.dp).background(color, RoundedCornerShape(3.dp)))
                Text(text, color = c.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Normal))
            }
        }
    }
}

private sealed interface Part
private data class RectPart(val x: Float, val y: Float, val w: Float, val h: Float, val r: Float) : Part
private data class EllipsePart(val cx: Float, val cy: Float, val rx: Float, val ry: Float) : Part
private data class PathPart(val d: String) : Part

private val FRONT: List<Pair<MfpMuscle, Part>> = listOf(
    MfpMuscle.Shoulders to EllipsePart(31f, 50f, 10f, 9f), MfpMuscle.Shoulders to EllipsePart(89f, 50f, 10f, 9f),
    MfpMuscle.Chest to RectPart(37f, 47f, 22f, 22f, 7f), MfpMuscle.Chest to RectPart(61f, 47f, 22f, 22f, 7f),
    MfpMuscle.Biceps to RectPart(15f, 62f, 13f, 32f, 6f), MfpMuscle.Biceps to RectPart(92f, 62f, 13f, 32f, 6f),
    MfpMuscle.Forearms to RectPart(15f, 98f, 13f, 36f, 6f), MfpMuscle.Forearms to RectPart(92f, 98f, 13f, 36f, 6f),
    MfpMuscle.Abs to RectPart(46f, 73f, 28f, 48f, 7f),
    MfpMuscle.Quads to RectPart(37f, 134f, 20f, 58f, 9f), MfpMuscle.Quads to RectPart(63f, 134f, 20f, 58f, 9f),
    MfpMuscle.Calves to RectPart(39f, 198f, 16f, 44f, 7f), MfpMuscle.Calves to RectPart(65f, 198f, 16f, 44f, 7f),
)

private val BACK: List<Pair<MfpMuscle, Part>> = listOf(
    MfpMuscle.Shoulders to EllipsePart(31f, 50f, 10f, 9f), MfpMuscle.Shoulders to EllipsePart(89f, 50f, 10f, 9f),
    MfpMuscle.Back to PathPart("M42 45 L78 45 L72 68 L48 68 Z"), MfpMuscle.Back to PathPart("M38 56 L50 72 L52 104 L41 98 Z"),
    MfpMuscle.Back to PathPart("M82 56 L70 72 L68 104 L79 98 Z"),
    MfpMuscle.Triceps to RectPart(15f, 60f, 13f, 34f, 6f), MfpMuscle.Triceps to RectPart(92f, 60f, 13f, 34f, 6f),
    MfpMuscle.Forearms to RectPart(15f, 98f, 13f, 36f, 6f), MfpMuscle.Forearms to RectPart(92f, 98f, 13f, 36f, 6f),
    MfpMuscle.LowerBack to RectPart(51f, 102f, 18f, 20f, 5f),
    MfpMuscle.Glutes to RectPart(37f, 126f, 22f, 24f, 10f), MfpMuscle.Glutes to RectPart(61f, 126f, 22f, 24f, 10f),
    MfpMuscle.Hamstrings to RectPart(38f, 154f, 19f, 42f, 8f), MfpMuscle.Hamstrings to RectPart(63f, 154f, 19f, 42f, 8f),
    MfpMuscle.Calves to RectPart(39f, 200f, 16f, 42f, 8f), MfpMuscle.Calves to RectPart(65f, 200f, 16f, 42f, 8f),
)

private val BODY: List<Part> = listOf(
    EllipsePart(60f, 20f, 13f, 13f), RectPart(53f, 31f, 14f, 10f, 3f),
    PathPart("M30 42 Q60 34 90 42 L92 70 L86 128 L34 128 L28 70 Z"),
    RectPart(13f, 44f, 17f, 94f, 8f), RectPart(90f, 44f, 17f, 94f, 8f),
    RectPart(35f, 124f, 24f, 126f, 10f), RectPart(61f, 124f, 24f, 126f, 10f),
)

private fun DrawScope.drawPart(p: Part, fill: Color, stroke: Color, strokeWidth: Float) {
    val st = Stroke(strokeWidth)
    when (p) {
        is RectPart -> {
            drawRoundRect(fill, Offset(p.x, p.y), Size(p.w, p.h), CornerRadius(p.r, p.r))
            drawRoundRect(stroke, Offset(p.x, p.y), Size(p.w, p.h), CornerRadius(p.r, p.r), style = st)
        }
        is EllipsePart -> {
            drawOval(fill, Offset(p.cx - p.rx, p.cy - p.ry), Size(p.rx * 2, p.ry * 2))
            drawOval(stroke, Offset(p.cx - p.rx, p.cy - p.ry), Size(p.rx * 2, p.ry * 2), style = st)
        }
        is PathPart -> {
            val path = PathParser().parsePathString(p.d).toPath()
            drawPath(path, fill)
            drawPath(path, stroke, style = st)
        }
    }
}

// ---------------------------------------------------------------------------------------------- StatGroup

/** One number of the StatGroup: label (dt), value (dd) and the rosé `accent` variant (records). */
/** A stat; `note` is the optional second line under the value (e.g. "faltam 113 dias" under the deadline). */
data class MfpStat(val label: String, val value: String, val accent: Boolean = false, val note: String? = null)

/**
 * StatGroup: two columns, 12 dp gap; each stat in `bg-subtle` (radius 12, padding 12) with a 12 sp label and a Fraunces
 * 22 value; `accent` in `accent-bg/fg`.
 */
@Composable
fun MfpStatGroup(stats: List<MfpStat>, modifier: Modifier = Modifier, columns: Int = 2) {
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        stats.chunked(columns).forEach { row ->
            // A CSS grid row stretches its cells: a stat with a note makes its neighbour as tall.
            Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { s -> StatBox(s, Modifier.weight(1f).fillMaxHeight()) }
                repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

@Composable
private fun StatBox(s: MfpStat, modifier: Modifier) {
    val c = MfpTheme.colors
    Column(modifier.background(if (s.accent) c.accentBg else c.bgSubtle, RoundedCornerShape(12.dp)).padding(12.dp).semantics(mergeDescendants = true) {}) {
        Text(s.label, color = if (s.accent) c.accentFg else c.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = mfpLineHeight(15.6f), fontWeight = FontWeight.Medium))
        Text(s.value, color = if (s.accent) c.accentFg else c.textPrimary, modifier = Modifier.padding(top = 2.dp), style = MaterialTheme.typography.headlineMedium.copy(fontSize = 22.sp, lineHeight = mfpLineHeight(26.4f), fontFeatureSettings = "tnum"))
        s.note?.let { Text(it, color = if (s.accent) c.accentFg else c.textSecondary, modifier = Modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = mfpLineHeight(15.6f), fontWeight = FontWeight.Medium)) }
    }
}

// ---------------------------------------------------------------------------------------------- helpers

/** Glyphs of the health screens (SVG paths of the prototypes, 24 grid). */
object MfpHealthGlyphs {
    /** Check of the selected Chip (2.5 stroke). */
    val ChipCheck: ImageVector by lazy { mfpStrokeIcon("ChipCheck", "M5 12.5l4.5 4.5L19 7", 2.5f) }
    val ChipRemove: ImageVector by lazy { mfpStrokeIcon("ChipRemove", "M7 7l10 10M17 7 7 17", 2.5f) }
    val Trophy: ImageVector by lazy { mfpStrokeIcon("Trophy", "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3") }
    val Search: ImageVector by lazy { mfpStrokeIcon("Search", "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3") }
    val Dumbbell: ImageVector by lazy { mfpStrokeIcon("Dumbbell", "M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11") }
    val Barbell: ImageVector by lazy { mfpStrokeIcon("Barbell", "M5 7v10M8 8v8M16 8v8M19 7v10M2.5 12h19") }
    val Cable: ImageVector by lazy { mfpStrokeIcon("Cable", "M6 3v18M6 5h10M16 5v6M14 11h4v3h-4z") }
    val Bodyweight: ImageVector by lazy { mfpStrokeIcon("Bodyweight", "M12 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 8.5v6.5M7.5 11h9M9 21l3-6 3 6") }
    val Minus: ImageVector by lazy { mfpStrokeIcon("Minus", "M5 12h14") }
    val Pause: ImageVector by lazy { mfpStrokeIcon("Pause", "M9 5v14M15 5v14") }
    val Play: ImageVector by lazy { mfpStrokeIcon("Play", "M8 5l11 7-11 7z") }
    val More: ImageVector by lazy { mfpStrokeIcon("More", "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z") }
}

/** Dashed rounded border (disabled Chip). */
internal fun Modifier.dashedRounded(color: Color, radius: Dp): Modifier = drawBehind {
    val s = 1.5.dp.toPx()
    drawRoundRect(color, Offset(s / 2, s / 2), Size(size.width - s, size.height - s), CornerRadius(radius.toPx(), radius.toPx()), style = Stroke(s, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 3.dp.toPx()))))
}
