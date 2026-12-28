package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.focused
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.requestFocus
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlin.math.sign

// Slider (05-design/design-system/componentes/3-aprovado/Slider): a compact bar to change an amount, with the mark of the
// recipe and the value to type. Measures from mfp-components.css (.mfp-slider*). Texts and number formats come from the caller.

/** The range of the bar; [mark] is the reference amount, where dragging near it lands even off the [step]. */
data class MfpSliderScale(val min: Double, val max: Double, val step: Double, val mark: Double? = null) {
    private fun clean(value: Double) = (Math.round(value * 1e6) / 1e6).coerceIn(min, max)

    /** The value of a point of the bar: the mark when it is within half a step, else a multiple of the step. */
    fun snap(raw: Double): Double = mark?.takeIf { it in min..max && abs(raw - it) <= step / 2 } ?: clean(Math.round(raw / step) * step)

    /** [steps] multiples of the step from [value]; one step stops at the mark on the way. */
    fun move(value: Double, steps: Int): Double {
        val from = value.coerceIn(min, max)
        val ahead = steps.sign
        val grid = (if (ahead > 0) floor(from / step + EPSILON) else ceil(from / step - EPSILON)).plus(steps) * step
        val passes = mark != null && abs(steps) == 1 && mark in min..max && (mark - from) * ahead > 0 && (grid - mark) * ahead > 0
        return if (passes) mark!! else clean(grid)
    }

    fun fraction(value: Double): Float = if (max > min) ((value - min) / (max - min)).coerceIn(0.0, 1.0).toFloat() else 0f

    private companion object { const val EPSILON = 1e-6 }
}

private const val BIG_STEP = 5
private val THUMB = 22.dp
private val CONTROL = 44.dp

/**
 * @param valueText what is spoken for the value: "80 g, na receita: 46 g".
 * @param format the number of the field, without the unit: "80".
 * @param parse the value typed, or null when it cannot be read; it may go past the end of the bar.
 * @param numberLabel name of the number field: "Arroz branco cru, em gramas".
 * @param reference "Na receita: 46 g"; [effect] is what the value gives, as "290 kcal" or "Não entra".
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MfpSlider(
    label: String,
    value: Double,
    scale: MfpSliderScale,
    valueText: String,
    format: (Double) -> String,
    parse: (String) -> Double?,
    unit: String,
    numberLabel: String,
    reference: String,
    onValueChange: (Double) -> Unit,
    modifier: Modifier = Modifier,
    effect: String? = null,
    enabled: Boolean = true,
) {
    val c = MfpTheme.colors
    val sans = MaterialTheme.typography.bodyMedium
    val name = sans.copy(fontSize = 15.sp, lineHeight = 19.5.sp, fontWeight = FontWeight.Medium)
    val hint = sans.copy(fontSize = 13.sp, lineHeight = 17.55.sp, fontWeight = FontWeight.Normal, fontFeatureSettings = "tnum")

    /** The value formatted takes the place of what is being typed. */
    var draft by remember { mutableStateOf<TextFieldValue?>(null) }
    val change = { next: Double ->
        draft = null
        if (next != value) onValueChange(next)
    }
    Column(modifier.fillMaxWidth()) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(label, style = name, color = c.textPrimary, modifier = Modifier.weight(1f).clearAndSetSemantics {})
            NumberField(
                draft = draft,
                shown = format(value),
                unit = unit,
                name = numberLabel,
                enabled = enabled,
                onDraft = { typed ->
                    // Focus or a move of the cursor is not typing: 46.25 g shows as "46" and stays 46.25.
                    val before = draft?.text ?: format(value)
                    draft = typed
                    if (typed != null && typed.text != before) parse(typed.text)?.let { if (it != value) onValueChange(it) }
                },
            )
        }
        val interaction = remember { MutableInteractionSource() }
        val focused by interaction.collectIsFocusedAsState()
        val focus = remember { FocusRequester() }
        val at = scale.fraction(value)
        val markAt = scale.mark?.let(scale::fraction)
        val state = remember { SliderState(at) }
        state.value = at
        CompositionLocalProvider(LocalMinimumInteractiveComponentSize provides Dp.Unspecified) {
            Slider(
                state = state,
                onValueChange = { change(scale.snap(scale.min + it * (scale.max - scale.min))) },
                enabled = enabled,
                interactionSource = interaction,
                modifier = Modifier
                    // margin -4px 0 -8px: the 44 dp of the touch target overlap the value above and the hint below.
                    .layout { measurable, constraints ->
                        val p = measurable.measure(constraints)
                        layout(p.width, p.height - 12.dp.roundToPx()) { p.place(0, -4.dp.roundToPx()) }
                    }
                    .fillMaxWidth()
                    .height(CONTROL)
                    .alpha(if (enabled) 1f else 0.5f)
                    // The mark stays in sight when the thumb is on it, as the approved bar.
                    .drawWithContent {
                        drawContent()
                        if (markAt != null) {
                            val x = THUMB.toPx() / 2 + (size.width - THUMB.toPx()) * markAt
                            drawRoundRect(c.textSecondary, Offset(x - 1.dp.toPx(), 13.dp.toPx()), Size(2.dp.toPx(), 18.dp.toPx()), CornerRadius(1.dp.toPx()))
                        }
                    }
                    .focusRequester(focus)
                    .onPreviewKeyEvent { e ->
                        val next = when (e.key) {
                            Key.DirectionRight, Key.DirectionUp -> scale.move(value, 1)
                            Key.DirectionLeft, Key.DirectionDown -> scale.move(value, -1)
                            Key.PageUp -> scale.move(value, BIG_STEP)
                            Key.PageDown -> scale.move(value, -BIG_STEP)
                            Key.MoveHome -> scale.min
                            Key.MoveEnd -> scale.max
                            else -> return@onPreviewKeyEvent false
                        }
                        if (enabled && e.type == KeyEventType.KeyDown) change(next)
                        enabled
                    }
                    // The bar of Material speaks a percentage and moves by a part of its range: here it speaks the amount
                    // and moves one step (RF-ALI-CARDAPIO-015 C07).
                    .clearAndSetSemantics {
                        contentDescription = label
                        stateDescription = valueText
                        val steps = ((scale.max - scale.min) / scale.step).roundToInt()
                        progressBarRangeInfo = ProgressBarRangeInfo(value.coerceIn(scale.min, scale.max).toFloat(), scale.min.toFloat()..scale.max.toFloat(), (steps - 1).coerceAtLeast(0))
                        if (enabled) {
                            this.focused = focused
                            requestFocus { focus.requestFocus() }
                            setProgress { target ->
                                val moved = target - value
                                // One step of a reader asks for the step itself, which from the mark is off the grid.
                                val next = if (abs(abs(moved) - scale.step) < scale.step * 0.01) scale.move(value, moved.sign.toInt()) else scale.snap(target.toDouble())
                                (next != value).also { if (it) change(next) }
                            }
                        } else {
                            disabled()
                        }
                    },
                thumb = { Box(Modifier.size(THUMB).background(c.bgSurface, CircleShape).border(3.dp, c.actionPrimaryBg, CircleShape)) },
                track = {
                    // Material leaves half a thumb on each side of the track; the approved bar goes to the edges.
                    Box(
                        Modifier.fillMaxWidth().height(CONTROL).drawBehind {
                            val inset = THUMB.toPx() / 2
                            val bar = 8.dp.toPx()
                            val top = (size.height - bar) / 2
                            val round = CornerRadius(bar / 2)
                            drawRoundRect(c.progressTrack, Offset(-inset, top), Size(size.width + 2 * inset, bar), round)
                            val filled = if (at >= 1f) size.width + 2 * inset else inset + size.width * at
                            if (at > 0f) drawRoundRect(c.actionPrimaryBg, Offset(-inset, top), Size(filled, bar), round)
                            if (focused) {
                                val gap = 8.dp.toPx()
                                drawRoundRect(c.borderFocus, Offset(-inset, gap), Size(size.width + 2 * inset, size.height - 2 * gap), CornerRadius(size.height), Stroke(2.dp.toPx()))
                            }
                        },
                    )
                },
            )
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(reference, style = hint, color = c.textSecondary, modifier = Modifier.weight(1f))
            if (effect != null) Text(effect, style = hint, color = c.textSecondary)
        }
    }
}

/**
 * The amount of the slider on its own, for a list where the bar does not fit ("Outros ingredientes" of a dish). Zero counts
 * only when the field loses the focus: it may be the start of "0,5". Until then [onZero] says whether the field reads zero,
 * for a caller that saves with the focus still there: a button does not take it.
 */
@Composable
fun MfpAmountField(
    value: Double,
    format: (Double) -> String,
    parse: (String) -> Double?,
    unit: String,
    label: String,
    onValueChange: (Double) -> Unit,
    enabled: Boolean = true,
    onZero: (Boolean) -> Unit = {},
) {
    var draft by remember { mutableStateOf<TextFieldValue?>(null) }
    NumberField(draft, format(value), unit, label, enabled) { typed ->
        val amount = (typed ?: draft)?.text?.let(parse)
        // Leaving the field with what it showed changes nothing: the text is the amount rounded.
        val untouched = typed?.text == format(value)
        draft = typed
        if (amount != null && !untouched && amount != value && (if (typed == null) amount == 0.0 else amount > 0)) onValueChange(amount)
        else onZero(typed != null && !untouched && amount == 0.0)
    }
}

/** `mfp-slider__value`: the number and its unit in a 32 dp box, wide enough for three digits and the comma. */
@Composable
private fun NumberField(draft: TextFieldValue?, shown: String, unit: String, name: String, enabled: Boolean, onDraft: (TextFieldValue?) -> Unit) {
    val c = MfpTheme.colors
    val style: TextStyle = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 18.sp, fontWeight = FontWeight.SemiBold, fontFeatureSettings = "tnum", color = c.textPrimary)
    val measurer = rememberTextMeasurer()
    val digit = remember(style, measurer) { measurer.measure("0", style).size.width }
    val width = with(LocalDensity.current) { (digit * 3.4f).toDp() }
    val focus = LocalFocusManager.current
    var focused by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(8.dp)
    Row(
        Modifier
            .heightIn(min = 32.dp)
            .background(c.bgSurface, shape)
            .border(if (focused) 2.dp else 1.dp, if (focused) c.borderFocus else c.borderControl, shape)
            .padding(horizontal = 9.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        BasicTextField(
            value = draft ?: TextFieldValue(shown),
            onValueChange = { next -> if (next.text != (draft?.text ?: shown) || draft != null) onDraft(next) },
            modifier = Modifier
                .width(width)
                .onFocusChanged {
                    if (it.isFocused == focused) return@onFocusChanged
                    focused = it.isFocused
                    // Typing replaces the amount, as in the web's field.
                    onDraft(if (it.isFocused) TextFieldValue(shown, TextRange(0, shown.length)) else null)
                }
                .semantics { contentDescription = name },
            enabled = enabled,
            singleLine = true,
            textStyle = style.copy(textAlign = TextAlign.End),
            cursorBrush = SolidColor(c.actionPrimaryBg),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { focus.clearFocus() }),
        )
        Text(unit, style = style, modifier = Modifier.clearAndSetSemantics {})
    }
}
