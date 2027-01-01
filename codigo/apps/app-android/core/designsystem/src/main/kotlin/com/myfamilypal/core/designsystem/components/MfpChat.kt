package com.myfamilypal.core.designsystem.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.StartOffset
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.text
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme

// The conversation with the assistant (05-design/design-system/componentes/3-aprovado/ChatBubble): bubble, text, status and
// result. Texts always come from the caller (catalog or service). Measures from mfp-components.css.

/** Who a bubble is from; [Error] is a notice of the app, never words of the assistant. */
enum class MfpChatFrom { User, Assistant, Error }

/** Space between the messages (mfp-chat). */
val MfpChatGap = 12.dp

@Composable
private fun chatStyle(size: Float, line: Float, weight: FontWeight): TextStyle = cardStyle(size, line, weight)

/**
 * One message: up to 80 % of the width at the end for the person, 88 % at the start for the assistant and the notices, with
 * the small corner on the side of the author. [authorLabel] says who it is from to the screen reader ("Você disse"), since
 * the side and the colour say it to the eyes. [announce] reads the bubble aloud when it appears or changes: not while the
 * text is arriving, which would read it word by word.
 */
@Composable
fun MfpChatBubble(
    from: MfpChatFrom,
    modifier: Modifier = Modifier,
    authorLabel: String? = null,
    /** Time, "Resposta interrompida", "Não enviada". */
    meta: String? = null,
    metaIcon: ImageVector? = null,
    announce: Boolean = false,
    content: @Composable ColumnScope.() -> Unit,
) {
    val c = MfpTheme.colors
    val isUser = from == MfpChatFrom.User
    val shape = if (isUser) RoundedCornerShape(20.dp, 20.dp, 6.dp, 20.dp) else RoundedCornerShape(20.dp, 20.dp, 20.dp, 6.dp)
    val (bg, fg, border) = when (from) {
        MfpChatFrom.User -> Triple(c.bgBrand, c.textOnBrand, null)
        MfpChatFrom.Assistant -> Triple(c.bgSurface, c.textPrimary, c.borderDefault)
        MfpChatFrom.Error -> Triple(c.dangerBg, c.dangerFg, c.dangerFg.copy(alpha = .28f))
    }
    Box(modifier.fillMaxWidth(), contentAlignment = if (isUser) Alignment.CenterEnd else Alignment.CenterStart) {
        Column(
            Modifier
                .fillMaxWidth(if (isUser) .8f else .88f)
                .wrapContentWidth(if (isUser) Alignment.End else Alignment.Start)
                // As wide as the longest content asks, and a card inside takes all of it.
                .width(IntrinsicSize.Max)
                .background(bg, shape)
                // CSS border-box: the 1 dp border takes room, and a Compose border does not.
                .then(if (border != null) Modifier.border(1.dp, border, shape).padding(1.dp) else Modifier)
                .semantics(mergeDescendants = true) {
                    if (authorLabel != null) text = AnnotatedString(authorLabel)
                    if (announce) liveRegion = if (from == MfpChatFrom.Error) LiveRegionMode.Assertive else LiveRegionMode.Polite
                }
                .padding(horizontal = 16.dp, vertical = 12.dp),
        ) {
            CompositionLocalProvider(LocalContentColor provides fg) {
                content()
                if (meta != null) Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (metaIcon != null) Icon(metaIcon, null, Modifier.size(14.dp))
                    Text(meta, color = if (from == MfpChatFrom.Assistant) c.textSecondary else fg, style = chatStyle(12f, 1.3f, FontWeight.Medium))
                }
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------- Text

/** A paragraph or a list of what the assistant wrote. */
internal data class ChatBlock(val kind: Kind, val lines: List<String>, val start: Int = 1) {
    enum class Kind { Paragraph, Bullets, Numbers }
}

private val BULLET = Regex("""^\s*[-*•]\s+""")
private val NUMBER = Regex("""^\s*(\d{1,4})[.)]\s+""")
private val BOLD = Regex("""\*\*([^*\n]+)\*\*""")

/** Paragraphs and simple lists. A blank line ends a paragraph, not a list: models often leave one between the items. */
internal fun chatBlocksOf(text: String): List<ChatBlock> {
    val blocks = mutableListOf<ChatBlock>()
    var open: ChatBlock.Kind? = null
    for (line in text.lines()) {
        if (line.isBlank()) {
            if (open == ChatBlock.Kind.Paragraph) open = null
            continue
        }
        val number = NUMBER.find(line)
        val kind = when {
            number != null -> ChatBlock.Kind.Numbers
            BULLET.containsMatchIn(line) -> ChatBlock.Kind.Bullets
            else -> ChatBlock.Kind.Paragraph
        }
        val content = when (kind) {
            ChatBlock.Kind.Numbers -> line.replace(NUMBER, "")
            ChatBlock.Kind.Bullets -> line.replace(BULLET, "")
            ChatBlock.Kind.Paragraph -> line.trim()
        }
        if (open == kind) blocks[blocks.lastIndex] = blocks.last().let { it.copy(lines = it.lines + content) }
        // A list the model split in two goes on counting.
        else blocks += ChatBlock(kind, listOf(content), start = number?.groupValues?.get(1)?.toInt() ?: 1)
        open = kind
    }
    return blocks
}

/** `**bold**` only: anything else the model writes, links and HTML included, stays as the characters it is. */
internal fun chatInline(text: String): AnnotatedString = buildAnnotatedString {
    var at = 0
    for (bold in BOLD.findAll(text)) {
        append(text.substring(at, bold.range.first))
        withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(bold.groupValues[1]) }
        at = bold.range.last + 1
    }
    append(text.substring(at))
}

private const val CARET = "caret"

/**
 * Text of a bubble: paragraphs, simple lists and bold, the whole of what the assistant may write (ADR-0056). With
 * [plain] the text is shown as it was written, for what the person said. [caret] marks where the text is arriving.
 */
@Composable
fun MfpChatText(text: String, modifier: Modifier = Modifier, plain: Boolean = false, caret: Boolean = false) {
    val style = chatStyle(15f, 1.45f, FontWeight.Normal)
    if (plain) {
        Text(text, modifier, style = style)
        return
    }
    val blocks = remember(text) { chatBlocksOf(text) }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        blocks.forEachIndexed { index, block ->
            val isLast = caret && index == blocks.lastIndex
            if (block.kind == ChatBlock.Kind.Paragraph) ChatLine(block.lines.joinToString("\n"), style, isLast)
            else Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                block.lines.forEachIndexed { at, line ->
                    Row {
                        Text(if (block.kind == ChatBlock.Kind.Bullets) "•" else "${block.start + at}.", Modifier.widthIn(min = 20.dp).padding(end = 6.dp), style = style)
                        ChatLine(line, style, isLast && at == block.lines.lastIndex)
                    }
                }
            }
        }
    }
}

@Composable
private fun ChatLine(line: String, style: TextStyle, caret: Boolean) {
    val inline = remember(line) { chatInline(line) }
    if (!caret) {
        Text(inline, style = style)
        return
    }
    // 2 dp wide, 2 dp after the text, 1 em tall.
    val width = with(LocalDensity.current) { 4.dp.toSp() }
    Text(
        buildAnnotatedString { append(inline); appendInlineContent(CARET, "\u200B") },
        style = style,
        inlineContent = mapOf(CARET to InlineTextContent(Placeholder(width, 1.em, PlaceholderVerticalAlign.TextCenter)) { Caret() }),
    )
}

@Composable
private fun Caret() {
    val still = rememberReducedMotion()
    val alpha = if (still) .7f else rememberInfiniteTransition(label = "caret").animateFloat(
        1f, 1f,
        infiniteRepeatable(keyframes { durationMillis = 1_000; 1f at 0 using LinearEasing; 1f at 499; 0f at 500; 0f at 999 }, RepeatMode.Restart),
        label = "caret",
    ).value
    Box(Modifier.padding(start = 2.dp).size(width = 2.dp, height = with(LocalDensity.current) { 15.sp.toDp() }).graphicsLayer { this.alpha = alpha }.background(LocalContentColor.current))
}

// ---------------------------------------------------------------------------------------------- Status

/** What the assistant is doing now ("Consultando seus dados…"), read aloud once. */
@Composable
fun MfpChatStatus(text: String, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Row(
        // The paragraph of the prototype has a line of space above and below.
        modifier.padding(vertical = 13.dp).semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        MfpTyping()
        Text(text, color = c.textSecondary, style = chatStyle(13f, 1.4f, FontWeight.Medium))
    }
}

/** Three dots that rise in turn; still, with reduced motion. Decorative: the text beside them says what is happening. */
@Composable
fun MfpTyping(modifier: Modifier = Modifier) {
    val color = MfpTheme.colors.textSecondary
    val still = rememberReducedMotion()
    Row(modifier.height(20.dp).clearAndSetSemantics {}, horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
        repeat(3) { index ->
            val rise = if (still) 0f else risingDot(index)
            Box(
                Modifier.size(6.dp)
                    .graphicsLayer {
                        alpha = if (still) .7f else .3f + .7f * rise
                        translationY = -3.dp.toPx() * rise
                    }
                    .background(color, CircleShape),
            )
        }
    }
}

@Composable
private fun risingDot(index: Int): Float {
    val rise by rememberInfiniteTransition(label = "typing").animateFloat(
        0f, 0f,
        infiniteRepeatable(
            keyframes { durationMillis = 1_200; 0f at 0; 1f at 480; 0f at 960; 0f at 1_200 },
            RepeatMode.Restart,
            initialStartOffset = StartOffset(150 * index),
        ),
        label = "typing",
    )
    return rise
}

// ---------------------------------------------------------------------------------------------- Result

/**
 * The object a tool read or changed, inside the bubble of the assistant. [module] gives the icon its colours; without one,
 * neutral (the family). [actions] go below the object ("Abrir", "Desfazer").
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpChatResult(title: String, icon: ImageVector, modifier: Modifier = Modifier, meta: String? = null, module: MfpModule? = null, actions: (@Composable () -> Unit)? = null) {
    val c = MfpTheme.colors
    val (iconBg, iconFg) = if (module != null) moduleColors(module) else c.bgSurface to c.textSecondary
    Column(modifier) {
        Row(
            Modifier.fillMaxWidth().background(c.bgSubtle, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(40.dp).background(iconBg, RoundedCornerShape(10.dp)), contentAlignment = Alignment.Center) {
                Icon(icon, contentDescription = null, tint = iconFg, modifier = Modifier.size(20.dp))
            }
            Column(Modifier.weight(1f)) {
                Text(title, color = c.textPrimary, style = chatStyle(14f, 1.35f, FontWeight.Bold))
                if (meta != null) Text(meta, color = c.textSecondary, style = chatStyle(13f, 1.35f, FontWeight.Normal))
            }
        }
        if (actions != null) FlowRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { actions() }
    }
}

// ---------------------------------------------------------------------------------------------- Feedback

private val THUMB_UP: ImageVector by lazy { mfpStrokeIcon("ThumbUp", "M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.4l-1.2 6a2 2 0 0 1-2 1.6H7") }
private val THUMB_DOWN: ImageVector by lazy { mfpStrokeIcon("ThumbDown", "M17 13V4h3v9zM17 13l-4 8a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.4l1.2-6a2 2 0 0 1 2-1.6H17") }

/** [group] is the name of the pair of buttons, for the screen reader. */
data class MfpChatFeedbackLabels(val group: String, val helped: String, val notHelped: String, val thanks: String, val reasonTitle: String, val share: String, val send: String)

/** "Ajudou" and "Não ajudou" below an answer. The second opens a panel, for who wants to say why. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpChatFeedback(
    /** What was said; `null` while nothing was. */
    helped: Boolean?,
    labels: MfpChatFeedbackLabels,
    reasons: List<String>,
    /** `null`: the marked button was touched again. */
    onRate: (helped: Boolean?) -> Unit,
    /** "Enviar" of the panel. Nothing in it is required, and the conversation only goes with `shares`. */
    onDetail: (reason: Int?, shares: Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    /** What was said did not arrive: no thanks, and the panel comes back with it, to be sent again. */
    failure: String? = null,
) {
    val c = MfpTheme.colors
    var isOpen by rememberSaveable { mutableStateOf(false) }
    var isThanked by rememberSaveable { mutableStateOf(false) }
    var reason by rememberSaveable { mutableStateOf<Int?>(null) }
    var shares by rememberSaveable { mutableStateOf(false) }
    fun touch(value: Boolean) {
        val next = value.takeIf { helped != value }
        isOpen = next == false
        isThanked = false
        reason = null
        shares = false
        onRate(next)
    }
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(MfpChatGap)) {
        Row(
            // `margin-top: -4px`: closer to the answer than one message to the next.
            Modifier
                .layout { measurable, constraints ->
                    val placeable = measurable.measure(constraints)
                    val up = 4.dp.roundToPx()
                    layout(placeable.width, placeable.height - up) { placeable.place(0, -up) }
                }
                .semantics { contentDescription = labels.group; isTraversalGroup = true },
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            MfpIconButton(THUMB_UP, labels.helped, { touch(true) }, enabled = enabled, checked = helped == true, quiet = true, glyphSize = 20.dp)
            MfpIconButton(THUMB_DOWN, labels.notHelped, { touch(false) }, enabled = enabled, checked = helped == false, quiet = true, glyphSize = 20.dp)
            if (failure == null && (helped == true || (helped == false && isThanked))) {
                Text(labels.thanks, Modifier.padding(start = 4.dp).semantics { liveRegion = LiveRegionMode.Polite }, color = c.textSecondary, style = chatStyle(13f, 1.3f, FontWeight.Medium))
            }
        }
        if (helped == false && (isOpen || (isThanked && failure != null))) Column(
            Modifier
                .fillMaxWidth(.88f)
                .background(c.bgSurface, RoundedCornerShape(16.dp))
                .border(1.dp, c.borderDefault, RoundedCornerShape(16.dp))
                .padding(17.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(labels.reasonTitle, Modifier.semantics { heading() }, color = c.textPrimary, style = chatStyle(15f, 1.3f, FontWeight.Bold))
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                reasons.forEachIndexed { index, text -> MfpChip(text, selected = reason == index, onClick = { reason = index.takeIf { it != reason } }, wraps = true) }
            }
            MfpCheckbox(labels.share, shares, { shares = it })
            MfpButton(labels.send, {
                isOpen = false
                isThanked = true
                onDetail(reason, shares)
            }, size = MfpButtonSize.Small, enabled = enabled)
        }
        if (failure != null) Text(failure, Modifier.semantics { liveRegion = LiveRegionMode.Assertive }, color = c.textPrimary, style = chatStyle(15f, 1.45f, FontWeight.Normal))
    }
}

@Preview
@Composable
private fun MfpChatPreview() {
    MfpTheme {
        Column(Modifier.background(MfpTheme.colors.bgApp).padding(16.dp), verticalArrangement = Arrangement.spacedBy(MfpChatGap)) {
            MfpChatBubble(MfpChatFrom.User, meta = "Não enviada") { MfpChatText("Quais receitas com frango temos?", plain = true) }
            MfpChatBubble(MfpChatFrom.Assistant) {
                MfpChatText("Vocês têm **duas**:\n- Frango ao curry\n- Salada de frango", caret = true)
                MfpChatResult("Treino de segunda", mfpStrokeIcon("Health", MfpNavGlyphs.HEALTH), Modifier.padding(top = 12.dp), meta = "Criado", module = MfpModule.Saude)
            }
            MfpChatBubble(MfpChatFrom.Error) { MfpChatText("Não consegui concluir. Nada foi alterado.", plain = true) }
            MfpChatStatus("Pensando…")
        }
    }
}
