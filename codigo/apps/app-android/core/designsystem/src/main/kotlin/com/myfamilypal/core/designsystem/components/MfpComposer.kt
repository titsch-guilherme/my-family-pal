package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme

/** Texts of the [MfpComposer], from the catalog. */
data class MfpComposerLabels(val input: String, val placeholder: String, val send: String, val stop: String)

/**
 * Message box of the assistant (Composer): suggestions, a field that grows up to 144 dp, and one button that sends or, while
 * an answer arrives ([responding]), stops it, with the field free for the next message. [onSend] receives the text without
 * the spaces around it, empty only with an [attachment], and is not called while there is nothing to send, over the limit or [enabled] is off.
 */
@Composable
fun MfpComposer(
    value: String,
    onValueChange: (String) -> Unit,
    onSend: (String) -> Unit,
    labels: MfpComposerLabels,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    responding: Boolean = false,
    onStop: () -> Unit = {},
    /** In whose name the assistant acts ("Em nome de Guilherme"), with their avatar. */
    context: String? = null,
    actorName: String? = null,
    actorTone: Int = 1,
    /** Text over the limit ("2.140 de 2.000 caracteres"): announced, and blocks sending without touching the text. */
    overLimit: String? = null,
    /** Suggestion chips, in a row that scrolls to the edges of the screen. */
    suggestions: (@Composable () -> Unit)? = null,
    /** Before the text, inside the bar: the button that adds something to the message. */
    leading: (@Composable () -> Unit)? = null,
    /** After the text, beside the button that sends: out of the way while an answer arrives. */
    trailing: (@Composable () -> Unit)? = null,
    /** What the field is doing ("Ouvindo…"), under it and announced. */
    status: String? = null,
    /** What goes with the message, over the bar. With it, the text may be empty. */
    attachment: (@Composable () -> Unit)? = null,
    /** Something of the message is still being prepared: it cannot go yet. */
    waiting: Boolean = false,
    focus: FocusRequester = remember { FocusRequester() },
    contentPadding: PaddingValues = PaddingValues(horizontal = 16.dp),
) {
    val c = MfpTheme.colors
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    val canSend = enabled && !waiting && (value.isNotBlank() || attachment != null) && overLimit == null
    val send = { if (canSend && !responding) onSend(value.trim()) }
    val small = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium)
    val fieldStyle = MaterialTheme.typography.bodyLarge.copy(fontSize = 16.sp, lineHeight = 22.4.sp, color = if (enabled) c.textPrimary else c.textDisabled)
    Column(modifier.fillMaxWidth().mfpCountsAsDock().background(c.bgApp).padding(vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (suggestions != null) {
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(contentPadding).padding(vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { suggestions() }
        }
        if (attachment != null) Box(Modifier.padding(contentPadding)) { attachment() }
        val bar = RoundedCornerShape(26.dp)
        Row(
            Modifier.padding(contentPadding).fillMaxWidth().heightIn(min = 54.dp)
                .background(c.bgSurface, bar)
                .border(if (focused) 2.dp else 1.5.dp, if (focused) c.borderFocus else c.borderControl, bar)
                // + the border, which a Compose border does not reserve.
                .padding(start = 17.5.dp, top = 5.dp, bottom = 5.dp, end = 5.5.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.Bottom,
        ) {
            leading?.invoke()
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                enabled = enabled,
                modifier = Modifier.weight(1f).heightIn(min = 42.dp, max = 144.dp)
                    .focusRequester(focus)
                    // Physical keyboard: Enter sends, Shift+Enter breaks the line.
                    .onPreviewKeyEvent { event ->
                        val isEnter = event.key == Key.Enter && !event.isShiftPressed
                        if (isEnter && event.type == KeyEventType.KeyDown) send()
                        isEnter
                    }
                    .semantics {
                        contentDescription = labels.input
                        // The hint says more than the name when it asks something else ("O que você quer mudar?").
                        if (value.isEmpty() && !labels.input.startsWith(labels.placeholder)) stateDescription = labels.placeholder
                        if (overLimit != null) error(overLimit)
                    },
                textStyle = fieldStyle,
                cursorBrush = SolidColor(c.textPrimary),
                interactionSource = interaction,
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Send),
                keyboardActions = KeyboardActions(onSend = { send() }),
                decorationBox = { field ->
                    Box(Modifier.padding(vertical = 10.dp)) {
                        // With a larger font it takes a second line instead of being cut.
                        if (value.isEmpty()) Text(labels.placeholder, Modifier.clearAndSetSemantics {}, style = fieldStyle, color = c.textSecondary)
                        field()
                    }
                },
            )
            if (!responding) trailing?.invoke()
            MfpIconButton(
                icon = if (responding) MfpGlyphs.Stop else MfpGlyphs.Send,
                label = if (responding) labels.stop else labels.send,
                onClick = if (responding) onStop else send,
                enabled = responding || canSend,
                style = MfpIconButtonStyle.Filled,
            )
        }
        if (status != null) {
            Text(
                status,
                Modifier.padding(contentPadding).padding(horizontal = 8.dp).semantics { liveRegion = LiveRegionMode.Polite },
                style = small.copy(fontSize = 13.sp, lineHeight = 18.85.sp, fontWeight = FontWeight.Normal),
                color = c.textSecondary,
            )
        }
        if (overLimit != null) {
            Text(overLimit, Modifier.padding(contentPadding).padding(horizontal = 8.dp).semantics { liveRegion = LiveRegionMode.Polite }, style = small, color = c.dangerFg)
        }
        if (context != null) {
            Row(
                Modifier.padding(contentPadding).padding(horizontal = 8.dp).semantics(mergeDescendants = true) {},
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (actorName != null) MfpMiniAvatar(actorName, actorTone, size = 20.dp, initialSize = 9f)
                Text(context, style = small, color = c.textSecondary)
            }
        }
    }
}

@Preview
@Composable
private fun MfpComposerPreview() {
    MfpTheme {
        MfpComposer(
            value = "", onValueChange = {}, onSend = {},
            labels = MfpComposerLabels("Mensagem para o assistente", "Mensagem para o assistente", "Enviar", "Parar"),
            context = "Em nome de Guilherme", actorName = "Guilherme",
            suggestions = { MfpChip("Criar um treino", suggestion = true, onClick = {}) },
        )
    }
}
