package com.myfamilypal.feature.menu.adapters.inbound

import androidx.annotation.StringRes
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.hideFromAccessibility
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineBreak
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpModuleScene
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpScene
import com.myfamilypal.core.designsystem.components.rememberReducedMotion
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.menu.R
import kotlinx.coroutines.delay
import kotlin.math.pow

// "Gerando o cardápio" (RF-ALI-CARDAPIO-018, RN-ALI-CARDAPIO-023; prototype Cardapio, states gerando, gerandoDemorado and
// gerandoMovimentoReduzido): the scene of the module tour, one light phrase at a time and a bar that never promises the end.

private class Phrase(@param:StringRes val text: Int, val scene: MfpScene)

private val PHRASES = listOf(
    Phrase(R.string.menu_waiting_recipes, MfpScene.MenuRecipes),
    Phrase(R.string.menu_waiting_broccoli, MfpScene.Nutrition),
    Phrase(R.string.menu_waiting_rice, MfpScene.MenuScale),
    Phrase(R.string.menu_waiting_seconds, MfpScene.Family),
    Phrase(R.string.menu_waiting_pot, MfpScene.MenuPot),
    Phrase(R.string.menu_waiting_dessert, MfpScene.MenuWeek),
    Phrase(R.string.menu_waiting_bread, MfpScene.Nutrition),
    Phrase(R.string.menu_waiting_protein, MfpScene.MenuScale),
    Phrase(R.string.menu_waiting_different, MfpScene.MenuRecipes),
    Phrase(R.string.menu_waiting_seasoning, MfpScene.MenuPot),
    Phrase(R.string.menu_waiting_lunchbox, MfpScene.Family),
    Phrase(R.string.menu_waiting_table, MfpScene.MenuWeek),
)
private val SLOW = Phrase(R.string.menu_waiting_slow, MfpScene.MenuPot)

internal const val PHRASE_MS = 1_600L
internal const val SLOW_MS = 15_000L
internal const val LEAST_PHRASES = 3

/** Long enough to see the bar complete. */
internal const val FULL_BAR_MS = 400L

private val decelerate = CubicBezierEasing(0f, 0f, 0f, 1f)

/** The order of one wait: the recipe book always opens, the others are drawn, and a scene never comes twice in a row. */
internal fun phraseOrder(): List<Int> {
    val rest = PHRASES.indices.drop(1)
    while (true) {
        val order = listOf(0) + rest.shuffled()
        if (order.indices.all { PHRASES[order[it]].scene != PHRASES[order[(it + 1) % order.size]].scene }) return order
    }
}

/** On screen from the request to [onDone], which comes after [ready] and the least number of phrases. */
@Composable
internal fun GeneratingPanel(ready: Boolean, still: Boolean = rememberReducedMotion(), onDone: () -> Unit) {
    val order = rememberSaveable { phraseOrder().toIntArray() }
    var turn by rememberSaveable { mutableIntStateOf(0) }
    var slow by rememberSaveable { mutableStateOf(false) }
    val done by rememberUpdatedState(onDone)
    LaunchedEffect(Unit) {
        while (true) {
            delay(PHRASE_MS)
            turn++
        }
    }
    LaunchedEffect(Unit) {
        delay(SLOW_MS)
        slow = true
    }
    val complete = ready && (still || slow || turn >= LEAST_PHRASES)
    LaunchedEffect(complete) {
        if (!complete) return@LaunchedEffect
        if (!still) delay(FULL_BAR_MS)
        done()
    }

    val phrase = if (slow) SLOW else PHRASES[order[turn % order.size]]
    val goal = if (complete) 1f else if (slow) MOST else minOf(MOST, 1 - 0.8f.pow(turn + 1))
    val bar by animateFloatAsState(goal, if (still) snap() else tween(700, easing = decelerate), label = "bar")
    val status = stringResource(if (ready) R.string.menu_waiting_ready else R.string.menu_generating_title)
    Column(
        Modifier.fillMaxWidth().padding(top = 4.dp, bottom = 8.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        // The reader hears the wait once and its end, never each phrase (RN-ALI-CARDAPIO-023 f).
        Box(
            Modifier.widthIn(max = 480.dp).fillMaxWidth().height(280.dp)
                .background(MfpTheme.colors.bgSubtle, RoundedCornerShape(28.dp))
                .padding(24.dp)
                .semantics { contentDescription = status; liveRegion = LiveRegionMode.Polite },
        ) { MfpModuleScene(phrase.scene, Modifier.fillMaxSize(), still) }
        Box(Modifier.widthIn(max = 360.dp).heightIn(min = 62.dp).semantics { hideFromAccessibility() }, contentAlignment = Alignment.Center) {
            val shown = if (slow) "slow" else "$turn"
            val entrance = remember(shown) { Animatable(if (still) 1f else 0f) }
            LaunchedEffect(shown) { entrance.animateTo(1f, tween(320, easing = decelerate)) }
            Text(
                stringResource(phrase.text) + if (slow) "" else "…",
                Modifier.semantics { hideFromAccessibility() }.graphicsLayer {
                    alpha = entrance.value
                    translationY = (1 - entrance.value) * 8.dp.toPx()
                },
                color = MfpTheme.colors.textPrimary,
                style = MaterialTheme.typography.headlineSmall.copy(fontSize = 24.sp, lineHeight = 30.sp, fontWeight = FontWeight.SemiBold, lineBreak = LineBreak.Heading),
                textAlign = TextAlign.Center,
            )
        }
        MfpProgressBar(status, Modifier.widthIn(max = 320.dp).clearAndSetSemantics {}, value = bar, showLabel = false)
        Box(Modifier.heightIn(min = 48.dp)) {
            if (ready && !complete) MfpButton(stringResource(R.string.menu_waiting_see_now), onDone, style = MfpButtonStyle.Text)
        }
    }
}

/** How far the bar goes before the menu arrives. */
private const val MOST = 0.92f
