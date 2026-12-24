package com.myfamilypal.core.designsystem.components

import androidx.compose.animation.animateColor
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FiniteAnimationSpec
import androidx.compose.animation.core.Transition
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateRect
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.updateTransition
import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.State
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.semantics.clearAndSetSemantics
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.darkTokens

private val sceneEasing = CubicBezierEasing(SCENE_EASING[0], SCENE_EASING[1], SCENE_EASING[2], SCENE_EASING[3])

/** Illustration colours, from the palettes of the four blocks (ADR-0080): the light theme and the dark one. */
private fun SceneFill.color(dark: Boolean): Color = when (this) {
    SceneFill.Salvia -> if (dark) Color(0xFF8B966C) else Color(0xFF4A5539) // salvia-400, -700
    SceneFill.Rose -> if (dark) Color(0xFFD9A39B) else Color(0xFFC58680) // rose-300, -400
    SceneFill.Abeto -> if (dark) Color(0xFF7FA78F) else Color(0xFF437158) // abeto-300, -500
    SceneFill.Nogueira -> if (dark) Color(0xFFC0A084) else Color(0xFF8D6D52) // nogueira-300, -500
    SceneFill.Paper, SceneFill.Detail -> if (dark) Color(0xFF201F18) else Color(0xFFFFFFFF) // neutro-900, -0
    SceneFill.Line -> if (dark) Color(0xFF5A5849) else Color(0xFFCBC6B6) // neutro-600, -300
    SceneFill.SalviaSoft -> if (dark) Color(0xFFC8D0B0) else Color(0xFF8B966C) // salvia-200, -400
    SceneFill.AbetoSoft -> if (dark) Color(0xFFD0E0D5) else Color(0xFF7FA78F) // abeto-100, -300
    SceneFill.NogueiraSoft -> if (dark) Color(0xFFEADCCD) else Color(0xFFC0A084) // nogueira-100, -300
    SceneFill.RoseSoft -> if (dark) Color(0xFFF5DEDA) else Color(0xFFD9A39B) // rose-100, -300
}

/** Where a shape waits while the scene does not use it: a point in the middle of the drawing. */
private val nowhere = Rect(Offset(160f, 140f), Size.Zero)

private class DrawnShape(val box: State<Rect>, val radius: State<Float>, val alpha: State<Float>, val color: State<Color>)

@Composable
private fun Transition<MfpScene>.shape(shape: SceneShape, still: Boolean, dark: Boolean): DrawnShape {
    fun <T> spec(): FiniteAnimationSpec<T> = if (still) snap() else tween(SCENE_DURATION_MS, shape.delayMs, sceneEasing)
    return DrawnShape(
        box = animateRect({ spec() }, "$shape box") { scene -> scene.boxes[shape]?.let { Rect(Offset(it.x, it.y), Size(it.width, it.height)) } ?: nowhere },
        radius = animateFloat({ spec() }, "$shape radius") { it.boxes[shape]?.radius ?: 0f },
        alpha = animateFloat({ spec() }, "$shape alpha") { if (shape in it.boxes) 1f else 0f },
        color = animateColor({ spec() }, "$shape color") { (it.boxes[shape]?.fill ?: shape.fill).color(dark) },
    )
}

/**
 * Animated scene of a module (05-design ModuleScene, RF-ONB-MODULOS-004): the same eight shapes move from one drawing to
 * the next, from wherever they are when the scene changes half way. With "Remover animações" on, or [still], the scene is
 * drawn finished. Decorative: hidden from the screen reader.
 */
@Composable
fun MfpModuleScene(scene: MfpScene, modifier: Modifier = Modifier, still: Boolean = rememberReducedMotion()) {
    val dark = MfpTheme.colors === darkTokens
    val transition = updateTransition(scene, label = "MfpModuleScene")
    val shapes = SceneShape.entries.map { transition.shape(it, still, dark) }
    Canvas(modifier.clearAndSetSemantics {}) {
        val s = minOf(size.width / SCENE_WIDTH, size.height / SCENE_HEIGHT)
        translate((size.width - SCENE_WIDTH * s) / 2f, (size.height - SCENE_HEIGHT * s) / 2f) {
            scale(s, s, pivot = Offset.Zero) {
                shapes.forEach { drawn ->
                    val box = drawn.box.value
                    // The easing overshoots, so a shape on its way out passes zero.
                    if (box.width <= 0f || box.height <= 0f) return@forEach
                    drawRoundRect(
                        drawn.color.value,
                        box.topLeft,
                        box.size,
                        CornerRadius(drawn.radius.value.coerceAtLeast(0f)),
                        alpha = drawn.alpha.value.coerceIn(0f, 1f),
                    )
                }
            }
        }
    }
}
