package com.myfamilypal.core.designsystem.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FiniteAnimationSpec
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.animateRectAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.State
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import com.myfamilypal.core.designsystem.theme.MfpTheme

// ModuleScene (05-design/design-system/componentes/3-aprovado/ModuleScene): eight shapes that go from one drawing to the
// next. The drawings live in MfpModuleScenes.kt, generated from `scenes.json`.

/** A shape of a drawing, in the 320 × 280 units of the scene. */
internal data class SceneShape(val x: Float, val y: Float, val width: Float, val height: Float, val radius: Float, val fill: SceneFill)

/** The colors of the scene itself (`--mfp-scene-*`): illustration only, never the color of an action. */
internal enum class SceneFill(val light: Color, val dark: Color) {
    Salvia(Color(0xFF4A5539), Color(0xFF8B966C)),
    Rose(Color(0xFFC58680), Color(0xFFD9A39B)),
    Abeto(Color(0xFF437158), Color(0xFF7FA78F)),
    Nogueira(Color(0xFF8D6D52), Color(0xFFC0A084)),
    Paper(Color(0xFFFFFFFF), Color(0xFF201F18)),
    Detail(Color(0xFFFFFFFF), Color(0xFF201F18)),
    Line(Color(0xFFCBC6B6), Color(0xFF5A5849)),
    SalviaSoft(Color(0xFF8B966C), Color(0xFFC8D0B0)),
    AbetoSoft(Color(0xFF7FA78F), Color(0xFFD0E0D5)),
    NogueiraSoft(Color(0xFFC0A084), Color(0xFFEADCCD)),
    RoseSoft(Color(0xFFD9A39B), Color(0xFFF5DEDA)),
}

private val easing = SCENE_EASING.let { (a, b, c, d) -> CubicBezierEasing(a, b, c, d) }

/** Where a shape waits while the drawing does not use it: a point in the middle, unseen. */
private val away = Rect(Offset(SCENE_WIDTH / 2, SCENE_HEIGHT / 2), Size.Zero)

private class ShapeMotion(val box: State<Rect>, val radius: State<Float>, val color: State<Color>)

/**
 * Decorative: what it draws is said by the title and the text next to it. Changing [scene] takes the same shapes to the
 * new drawing from wherever they are; [still] shows it finished, as the system's "Remover animações" does.
 */
@Composable
fun MfpModuleScene(scene: MfpScene, modifier: Modifier = Modifier, still: Boolean = rememberReducedMotion()) {
    val dark = MfpTheme.colors.bgApp.luminance() < 0.5f
    val shapes = scene.shapes.mapIndexed { i, shape ->
        fun <T> move(): FiniteAnimationSpec<T> = if (still) snap() else tween(SCENE_MOVE_MS, SCENE_DELAYS_MS[i], easing)
        // Only the details leave a drawing: they fade in their own color.
        val fill = shape?.fill ?: SceneFill.Detail
        val color = if (dark) fill.dark else fill.light
        ShapeMotion(
            animateRectAsState(shape?.let { Rect(Offset(it.x, it.y), Size(it.width, it.height)) } ?: away, move(), label = "box"),
            animateFloatAsState(shape?.radius ?: 0f, move(), label = "radius"),
            animateColorAsState(if (shape == null) color.copy(alpha = 0f) else color, move(), label = "color"),
        )
    }
    Canvas(modifier) {
        val unit = minOf(size.width / SCENE_WIDTH, size.height / SCENE_HEIGHT)
        val left = (size.width - SCENE_WIDTH * unit) / 2
        val top = (size.height - SCENE_HEIGHT * unit) / 2
        shapes.forEach { s ->
            val box = s.box.value
            // The move goes a little past the end, so a shape on its way out would get a negative side.
            if (box.width > 0 && box.height > 0) {
                val radius = minOf(s.radius.value, box.width / 2, box.height / 2).coerceAtLeast(0f) * unit
                drawRoundRect(s.color.value, Offset(left + box.left * unit, top + box.top * unit), Size(box.width * unit, box.height * unit), CornerRadius(radius))
            }
        }
    }
}
