package com.myfamilypal.core.designsystem.components

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathBuilder
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.dp

// Stroke glyphs of the design system (24 grid, 2 px stroke, round caps), the same paths the approved prototypes draw.
// Material's filled icons have another shape and weight; components use these instead.

private fun strokeIcon(name: String, block: PathBuilder.() -> Unit): ImageVector =
    ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f).apply {
        path(fill = null, stroke = SolidColor(Color.Black), strokeLineWidth = 2f, strokeLineCap = StrokeCap.Round, strokeLineJoin = StrokeJoin.Round, pathBuilder = block)
    }.build()

/** A stroke glyph from an SVG path (24 grid, round caps and joins), as the prototypes write them. */
fun mfpStrokeIcon(name: String, pathData: String, strokeWidth: Float = 2f): ImageVector =
    ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f).apply {
        addPath(addPathNodes(pathData), fill = null, stroke = SolidColor(Color.Black), strokeLineWidth = strokeWidth, strokeLineCap = StrokeCap.Round, strokeLineJoin = StrokeJoin.Round)
    }.build()

object MfpIcons {
    /** `M9 6l6 6-6 6`: ListItem trailing chevron. */
    val ChevronRight: ImageVector by lazy { strokeIcon("ChevronRight") { moveTo(9f, 6f); lineTo(15f, 12f); lineTo(9f, 18f) } }

    /** `M15 6l-6 6 6 6`: TopBar back (outline IconButton). */
    val ChevronLeft: ImageVector by lazy { strokeIcon("ChevronLeft") { moveTo(15f, 6f); lineTo(9f, 12f); lineTo(15f, 18f) } }

    /** Document with lines (Termos de Uso, Política de Privacidade). */
    val Document: ImageVector by lazy {
        strokeIcon("Document") {
            moveTo(14f, 3f); horizontalLineTo(7f); arcToRelative(2f, 2f, 0f, false, false, -2f, 2f); verticalLineToRelative(14f)
            arcToRelative(2f, 2f, 0f, false, false, 2f, 2f); horizontalLineToRelative(10f); arcToRelative(2f, 2f, 0f, false, false, 2f, -2f)
            verticalLineTo(8f); close()
            moveTo(14f, 3f); verticalLineToRelative(5f); horizontalLineToRelative(5f)
            moveTo(9f, 13f); horizontalLineToRelative(6f)
            moveTo(9f, 17f); horizontalLineToRelative(6f)
        }
    }

    /** Circle with `M12 7v6M12 16.5v.5`: warning and danger Banner, error states. */
    val Alert: ImageVector by lazy {
        strokeIcon("Alert") {
            moveTo(21f, 12f); arcTo(9f, 9f, 0f, true, true, 3f, 12f); arcTo(9f, 9f, 0f, true, true, 21f, 12f); close()
            moveTo(12f, 7f); verticalLineToRelative(6f)
            moveTo(12f, 16.5f); verticalLineToRelative(0.5f)
        }
    }
}

/** Other glyphs of the approved screens (SVG paths, 24 grid). */
object MfpGlyphs {
    /** Pencil: rename and edit name. */
    val Edit: ImageVector by lazy { mfpStrokeIcon("Edit", "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z") }
    /** Plus of "Adicionar membro" (2.2 stroke). */
    val Add: ImageVector by lazy { mfpStrokeIcon("Add", "M12 5v14M5 12h14", 2.2f) }
    /** Arrows and handle of Personalizar navegação (reorder). */
    val ArrowUp: ImageVector by lazy { mfpStrokeIcon("ArrowUp", "M12 19V5M5 12l7-7 7 7", 2f) }
    val ArrowDown: ImageVector by lazy { mfpStrokeIcon("ArrowDown", "M12 5v14M19 12l-7 7-7-7", 2f) }
    val DragHandle: ImageVector by lazy { mfpStrokeIcon("DragHandle", "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01", 2f) }
    /** Person (choose a member, profile). */
    val Person: ImageVector by lazy { mfpStrokeIcon("Person", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6") }
}

/** Glyphs of the five main destinations, as the approved TabBar and NavigationRail draw them (SVG paths, 24 grid). */
object MfpNavGlyphs {
    const val HOME = "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"
    const val FOOD = "M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5"
    const val HEALTH = "M3 12h4l2-6 4 12 2-6h6"
    const val ASSISTANT = "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"
    /** "Mais" (RN-APP-NAV-002): reticências (Lucide ellipsis). */
    const val MORE = "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
    const val FAMILY = "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6"

    /** A destination with its glyph at 1.8 (inactive) and 2.4 (active) stroke. */
    fun destination(key: Any, label: String, path: String, module: MfpModule? = null) =
        MfpNavDestination(key, label, mfpStrokeIcon(label, path, 1.8f), module, selectedIcon = mfpStrokeIcon("$label-on", path, 2.4f))
}
