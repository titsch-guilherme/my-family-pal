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

    /** `M6 9l6 6 6-6`: Accordion arrow (turns 180° when open). */
    val ChevronDown: ImageVector by lazy { mfpStrokeIcon("ChevronDown", "M6 9l6 6 6-6") }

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
    /** Send the message (Composer) and stop the answer (the same button while it arrives). */
    val Send: ImageVector by lazy { mfpStrokeIcon("Send", "M5 12h14M13 6l6 6-6 6") }
    val Stop: ImageVector by lazy { mfpStrokeIcon("Stop", "M7 7h10v10H7z") }
    /** Circular arrow: "Atualizar" in a top bar (DataStatus RefreshIcon). */
    val Refresh: ImageVector by lazy { mfpStrokeIcon("Refresh", "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7") }
    /** Question in a circle: Perguntas frequentes (SobreApp). */
    val Help: ImageVector by lazy { mfpStrokeIcon("Help", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01") }
    /** Opens outside the app (browser): trailing of Termos and Política (SobreApp). */
    val External: ImageVector by lazy { mfpStrokeIcon("External", "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5") }
    /** Shield with a check: Licenças e atribuições (SobreApp). */
    val ShieldCheck: ImageVector by lazy { mfpStrokeIcon("ShieldCheck", "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7zM9 12l2 2 4-4") }
    /** Document with lines (SobreApp legal items). */
    val Doc: ImageVector by lazy { mfpStrokeIcon("Doc", "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6") }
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
    private const val CIRCLE = "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z"
    private const val EYE = "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0z"
    /** Share (upload arrow over a tray): share the invite link. */
    val Share: ImageVector by lazy { mfpStrokeIcon("Share", "M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7") }
    /** Check mark (success EmptyState, "você já faz parte"). */
    val Check: ImageVector by lazy { mfpStrokeIcon("Check", "M20 6 9 17l-5-5") }
    /** Link (invite banner, "Tem um convite?"). */
    val Link: ImageVector by lazy { mfpStrokeIcon("Link", "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1") }
    /** Broken link: invite unavailable. */
    val LinkOff: ImageVector by lazy { mfpStrokeIcon("LinkOff", "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1M4 4l16 16") }
    /** No connection. */
    val WifiOff: ImageVector by lazy { mfpStrokeIcon("WifiOff", "M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01M3 3l18 18") }
    /** Person with a cross: the link is for someone else (already in a family). */
    val PersonOff: ImageVector by lazy { mfpStrokeIcon("PersonOff", "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 8l4 4M21 8l-4 4") }
    /** Info circle (info Banner). */
    val Info: ImageVector by lazy { mfpStrokeIcon("Info", "$CIRCLE M12 11v5M12 7.5v.5") }
    /** Circle with a check (success Banner). */
    val CheckCircle: ImageVector by lazy { mfpStrokeIcon("CheckCircle", "$CIRCLE M8 12.5l2.5 2.5L16 9.5") }
    /** Clock (session ended, invite expiring). */
    val Clock: ImageVector by lazy { mfpStrokeIcon("Clock", "$CIRCLE M12 7v5l3 2") }
    /** Padlock (account blocked, restricted environment). */
    val Lock: ImageVector by lazy { mfpStrokeIcon("Lock", "M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3") }
    /** Envelope (a new code is on its way). */
    val Mail: ImageVector by lazy { mfpStrokeIcon("Mail", "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 7l9 6 9-6") }
    /** Eye of a password field: shows what was typed. */
    val Eye: ImageVector by lazy { mfpStrokeIcon("Eye", EYE) }
    /** The eye struck out: hides it again. */
    val EyeOff: ImageVector by lazy { mfpStrokeIcon("EyeOff", "$EYE M4 4l16 16") }
    /** Triangle alert: reinforced confirmations (Dialog icon) and Field error. */
    val Warning: ImageVector by lazy { mfpStrokeIcon("Warning", "M12 3 2 21h20zM12 10v5M12 18v.5") }

    /** The rounded triangle of `mfp-banner--warning` in the prototypes. */
    val WarningRound: ImageVector by lazy { mfpStrokeIcon("WarningRound", "M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z") }
    /** Leave (arrow out of a door): switch family. */
    val Leave: ImageVector by lazy { mfpStrokeIcon("Leave", "M10 17l5-5-5-5M15 12H3M21 3v18") }
    /** Shield (dependent privacy). */
    val Shield: ImageVector by lazy { mfpStrokeIcon("Shield", "M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z") }
    /** Close (X). */
    val Close: ImageVector by lazy { mfpStrokeIcon("Close", "M6 6l12 12M18 6 6 18") }
    /** Copy (two sheets). */
    val Copy: ImageVector by lazy { mfpStrokeIcon("Copy", "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1") }
}

/** Glyphs of the five main destinations, as the approved TabBar and NavigationRail draw them (SVG paths, 24 grid). */
object MfpNavGlyphs {
    const val HOME = "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"
    const val FOOD = "M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5"
    const val HEALTH = "M3 12h4l2-6 4 12 2-6h6"
    const val ASSISTANT = "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"
    /** "Mais" (RN-APP-NAV-002): ellipsis (Lucide ellipsis). */
    const val MORE = "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
    const val FAMILY = "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6"

    /** A destination with its glyph at 1.8 (inactive) and 2.4 (active) stroke. */
    fun destination(key: Any, label: String, path: String, module: MfpModule? = null) =
        MfpNavDestination(key, label, mfpStrokeIcon(label, path, 1.8f), module, selectedIcon = mfpStrokeIcon("$label-on", path, 2.4f))
}
