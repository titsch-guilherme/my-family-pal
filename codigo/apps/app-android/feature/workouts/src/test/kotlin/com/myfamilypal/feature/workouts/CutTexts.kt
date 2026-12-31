package com.myfamilypal.feature.workouts

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.text.TextLayoutResult

/** The texts of [nodes] (unmerged) that end in an ellipsis or break in the middle of a word (RNF-USAB-005). */
fun cutTexts(nodes: List<SemanticsNode>): List<String> = nodes.mapNotNull { node ->
    val results = mutableListOf<TextLayoutResult>()
    node.config.getOrNull(SemanticsActions.GetTextLayoutResult)?.action?.invoke(results)
    val layout = results.firstOrNull() ?: return@mapNotNull null
    val text = layout.layoutInput.text.text
    val lines = 0 until layout.lineCount
    when {
        lines.any(layout::isLineEllipsized) -> "\"$text\" (reticencias)"
        lines.drop(1).any { val at = layout.getLineStart(it); at in 1 until text.length && text[at - 1].isLetterOrDigit() && text[at].isLetterOrDigit() } -> "\"$text\" (palavra partida)"
        else -> null
    }
}
