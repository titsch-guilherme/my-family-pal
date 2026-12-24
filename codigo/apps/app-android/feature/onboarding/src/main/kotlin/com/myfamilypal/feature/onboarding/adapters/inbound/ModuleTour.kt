package com.myfamilypal.feature.onboarding.adapters.inbound

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpModuleScene
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpScene
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.components.rememberReducedMotion
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.cssLineBox
import com.myfamilypal.feature.onboarding.R
import kotlinx.coroutines.delay

/** The first page starts at the brand symbol for this long, so its scene also forms before the person's eyes. */
private const val FORM_AFTER_MS = 250L
private const val TEXT_IN_MS = 320

/** `--mfp-easing-decelerate`. */
private val decelerate = CubicBezierEasing(0f, 0f, 0f, 1f)
private val backIcon = mfpStrokeIcon("TourBack", "M15 5l-7 7 7 7", 2f)

/** Horizontal travel of the finger that turns the page. */
private val swipe = 56.dp

/** The measures of the prototype for the window (`.onb` and its container queries). */
internal class TourLayout(width: Dp, height: Dp) {
    /** Phone in landscape. */
    val short = width >= 560.dp && height <= 480.dp
    val twoPanes = width >= 840.dp || short
    private val wide = width >= 600.dp
    val artPadding = if (wide || twoPanes) 24.dp else 16.dp
    val artGap = if (wide) 28.dp else 20.dp

    /**
     * Height of the scene over the text (DEC-1376). The text comes first: in [room], the area between the bar and the
     * foot without its margins, the scene shrinks until the text fits, and only below 96 dp does the area scroll.
     */
    fun artHeight(room: Dp, text: Dp): Dp = minOf(if (wide) 380.dp else minOf(room * 0.4f, 240.dp), room - artGap - text).coerceAtLeast(96.dp)

    val bar = when {
        short -> PaddingValues(start = 12.dp, top = 4.dp, end = 12.dp)
        twoPanes -> PaddingValues(start = 36.dp, top = 24.dp, end = 24.dp)
        else -> PaddingValues(start = 12.dp, top = 12.dp, end = 12.dp, bottom = 4.dp)
    }
    /** Widest the drawing gets inside its panel. */
    val sceneWidth = if (twoPanes) 520.dp else 420.dp
    val barHeight = if (short) 56.dp else 64.dp
    val art = if (short) PaddingValues(start = 12.dp, top = 12.dp, bottom = 12.dp) else PaddingValues(start = 24.dp, top = 24.dp, bottom = 24.dp)
    val text = if (short) PaddingValues(horizontal = 24.dp, vertical = 4.dp) else PaddingValues(horizontal = 48.dp, vertical = 16.dp)
    val textGap = if (short) 8.dp else 12.dp
    val footGap = if (short) 8.dp else 16.dp
    val footTop = if (short) 8.dp else 12.dp
    val footSides = if (twoPanes && !short) 48.dp else 24.dp
    val footBottom = when {
        short -> 12.dp
        twoPanes -> 48.dp
        else -> 28.dp
    }
}

/**
 * Full-screen tour, one page per module (approved prototype onboarding/ApresentacaoModulos, RF-ONB-MODULOS-001 to -005).
 * Nothing advances by itself.
 */
@Composable
fun ModuleTour(
    pages: List<PageView>,
    index: Int,
    onNext: () -> Unit,
    onBack: () -> Unit,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
    still: Boolean = rememberReducedMotion(),
) {
    val c = MfpTheme.colors
    val page = pages[index]
    val isLast = index == pages.lastIndex
    var formed by rememberSaveable { mutableStateOf(still) }
    LaunchedEffect(Unit) {
        delay(FORM_AFTER_MS)
        formed = true
    }
    val turn by rememberUpdatedState { travel: Dp ->
        if (travel <= -swipe && !isLast) onNext()
        if (travel >= swipe && index > 0) onBack()
    }
    val label = stringResource(R.string.onboarding_dialog_label)

    BoxWithConstraints(
        modifier
            .fillMaxSize()
            .background(c.bgApp)
            .semantics { paneTitle = label }
            // Also keeps the touches from the Home below.
            .pointerInput(Unit) {
                var travel = 0f
                detectHorizontalDragGestures(
                    onDragStart = { travel = 0f },
                    onDragEnd = { turn(travel.toDp()) },
                ) { change, amount ->
                    change.consume()
                    travel += amount
                }
            }
            .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Top + WindowInsetsSides.Horizontal)),
    ) {
        val layout = TourLayout(maxWidth, maxHeight)
        val bar = @Composable { TourBar(layout, canBack = index > 0, canSkip = !isLast, onBack, onClose) }
        val art = @Composable { m: Modifier -> TourArt(if (formed) page.scene else MfpScene.Welcome, still, layout, m) }
        val text = @Composable { key(index) { TourText(page, still, layout.textGap, layout.short) } }
        val foot = @Composable { m: Modifier -> TourFoot(pages, index, layout, if (isLast) onClose else onNext, m) }
        if (layout.twoPanes) {
            Row(Modifier.fillMaxSize()) {
                art(Modifier.weight(1.1f).fillMaxHeight().padding(layout.art).padding(bottom = bottomInset()))
                Column(Modifier.weight(1f).fillMaxHeight()) {
                    bar()
                    Box(Modifier.weight(1f).widthIn(max = 520.dp), contentAlignment = Alignment.CenterStart) {
                        Box(Modifier.verticalScroll(rememberScrollState()).padding(layout.text)) { text() }
                    }
                    foot(Modifier.widthIn(max = 520.dp))
                }
            }
        } else {
            Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
                bar()
                BoxWithConstraints(Modifier.weight(1f).widthIn(max = 560.dp)) {
                    val room = maxHeight - mainTop - mainBottom
                    SceneOverText(
                        layout,
                        room,
                        Modifier.verticalScroll(rememberScrollState()).padding(start = 24.dp, top = mainTop, end = 24.dp, bottom = mainBottom),
                    ) {
                        art(Modifier)
                        text()
                    }
                }
                foot(Modifier.widthIn(max = 560.dp))
            }
        }
    }
}

private val mainTop = 8.dp
private val mainBottom = 16.dp

/** The scene over the text, with the height the text leaves for it ([TourLayout.artHeight]). */
@Composable
private fun SceneOverText(layout: TourLayout, room: Dp, modifier: Modifier, content: @Composable () -> Unit) =
    Layout(content, modifier) { (art, words), constraints ->
        val width = constraints.maxWidth
        val text = words.measure(Constraints.fixedWidth(width))
        val gap = layout.artGap.roundToPx()
        val scene = art.measure(Constraints.fixed(width, layout.artHeight(room, text.height.toDp()).roundToPx()))
        layout(width, scene.height + gap + text.height) {
            scene.place(0, 0)
            text.place(0, scene.height + gap)
        }
    }

@Composable
private fun bottomInset(): Dp = WindowInsets.safeDrawing.asPaddingValues().calculateBottomPadding()

@Composable
private fun TourBar(layout: TourLayout, canBack: Boolean, canSkip: Boolean, onBack: () -> Unit, onSkip: () -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = layout.barHeight).padding(layout.bar), verticalAlignment = Alignment.CenterVertically) {
        if (canBack) MfpIconButton(backIcon, stringResource(R.string.onboarding_back), onBack)
        Spacer(Modifier.weight(1f))
        if (canSkip) MfpButton(stringResource(R.string.onboarding_skip), onSkip, style = MfpButtonStyle.Text)
    }
}

@Composable
private fun TourArt(scene: MfpScene, still: Boolean, layout: TourLayout, modifier: Modifier) {
    Box(modifier.background(MfpTheme.colors.bgSubtle, RoundedCornerShape(28.dp)).padding(layout.artPadding), contentAlignment = Alignment.Center) {
        MfpModuleScene(scene, Modifier.widthIn(max = layout.sceneWidth).fillMaxSize(), still)
    }
}

@Composable
private fun TourText(page: PageView, still: Boolean, gap: Dp, short: Boolean) {
    val c = MfpTheme.colors
    val type = MaterialTheme.typography
    val shown = remember { Animatable(if (still) 1f else 0f) }
    val title = remember { FocusRequester() }
    LaunchedEffect(Unit) { shown.animateTo(1f, tween(TEXT_IN_MS, easing = decelerate)) }
    // The screen reader starts each page at its title (RF-ONB-MODULOS-005 C01).
    LaunchedEffect(Unit) { title.requestFocus() }
    val many = page.entries.size > 1
    Column(
        Modifier.fillMaxWidth().graphicsLayer {
            alpha = shown.value
            translationY = (1f - shown.value) * 8.dp.toPx()
        },
        verticalArrangement = Arrangement.spacedBy(gap),
    ) {
        page.kicker?.let { kicker ->
            Row(Modifier.heightIn(min = 22.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    kicker,
                    Modifier.weight(1f, fill = false),
                    style = type.bodyMedium.copy(fontWeight = FontWeight.Bold, lineHeight = 18.2.sp),
                    color = c.actionSecondaryFg,
                )
                if (page.isNew) MfpBadge(stringResource(R.string.onboarding_new_badge), tone = MfpTone.Success)
            }
        }
        val titleModifier = Modifier.focusRequester(title).focusable().semantics { heading() }
        val display = if (short) type.displayLarge.copy(fontSize = 26.sp, lineHeight = 28.6.sp) else type.displayLarge
        val single = page.entries.first()
        if (!many) {
            CssText(single.title, display, titleModifier)
            Text(single.body, style = type.bodyLarge, color = c.textSecondary)
        } else {
            CssText(stringResource(R.string.onboarding_news_title), if (short) display else type.headlineLarge, titleModifier)
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                page.entries.forEach { entry ->
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(entry.title, Modifier.semantics { heading() }, style = type.titleLarge, color = c.textPrimary)
                        Text(entry.body, style = type.bodyLarge, color = c.textSecondary)
                    }
                }
            }
        }
    }
}

@Composable
private fun CssText(text: String, style: TextStyle, modifier: Modifier) =
    Text(text, modifier.cssLineBox(style.lineHeight), style = style, color = MfpTheme.colors.textPrimary)

@Composable
private fun TourFoot(pages: List<PageView>, index: Int, layout: TourLayout, onContinue: () -> Unit, modifier: Modifier) {
    val position = "${index + 1}"
    val total = "${pages.size}"
    Column(
        modifier
            .fillMaxWidth()
            .padding(start = layout.footSides, top = layout.footTop, end = layout.footSides, bottom = maxOf(layout.footBottom, bottomInset())),
        verticalArrangement = Arrangement.spacedBy(layout.footGap),
    ) {
        if (pages.size > 1) {
            MfpProgressBar(
                stringResource(R.string.onboarding_progress_label),
                value = (index + 1f) / pages.size,
                caption = stringResource(R.string.onboarding_progress, position, total),
                valueText = stringResource(R.string.onboarding_progress_value, position, total),
            )
        }
        val action = when {
            index < pages.lastIndex -> R.string.onboarding_continue
            pages.none { it.firstTime } -> R.string.onboarding_got_it
            else -> R.string.onboarding_start
        }
        MfpButton(stringResource(action), onContinue, Modifier.fillMaxWidth(), large = true)
    }
}
