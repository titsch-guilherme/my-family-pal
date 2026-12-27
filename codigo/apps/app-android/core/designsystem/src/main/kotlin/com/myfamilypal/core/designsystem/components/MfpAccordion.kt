package com.myfamilypal.core.designsystem.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme

/** One question of an [MfpAccordion]: the summary (accessible name) and the answer paragraphs. */
data class MfpAccordionItem(val key: String, val question: String, val answer: String)

/**
 * Accordion (design system, `mfp-accordion`): independent collapsible items, several may stay open. Dividers
 * `border-default` on top and between items; the question in DM Sans 700 17/1.3 on a row of at least 60 dp (padding
 * 16/4); the arrow in a 32 dp `bg-subtle` disc turns 180° when open; the answer 16/1.6 `text-secondary`, padding
 * 0 4 20, up to 68 characters wide. The row is a button with the expand or collapse action, which TalkBack announces in the system language.
 */
@Composable
fun MfpAccordion(
    items: List<MfpAccordionItem>,
    expanded: Set<String>,
    onToggle: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(modifier.fillMaxWidth()) {
        HorizontalDivider(color = MfpTheme.colors.borderDefault)
        items.forEach { item ->
            AccordionItem(item.question, item.key in expanded, { onToggle(item.key) }) {
                Text(
                    item.answer,
                    Modifier.widthIn(max = 600.dp).padding(start = 4.dp, end = 4.dp, bottom = 20.dp),
                    style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 25.6.sp),
                    color = MfpTheme.colors.textSecondary,
                )
            }
        }
    }
}

/** An accordion of one item whose content is not a text: the bought items of the shopping list. */
@Composable
fun MfpAccordion(title: String, expanded: Boolean, onToggle: () -> Unit, modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(modifier.fillMaxWidth()) {
        HorizontalDivider(color = MfpTheme.colors.borderDefault)
        AccordionItem(title, expanded, onToggle) { Column(Modifier.fillMaxWidth(), content = content) }
    }
}

@Composable
private fun ColumnScope.AccordionItem(title: String, open: Boolean, onToggle: () -> Unit, content: @Composable () -> Unit) {
    val c = MfpTheme.colors
    val angle by animateFloatAsState(if (open) 180f else 0f, tween(200), label = "accordion-arrow")
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 60.dp)
            .clip(RoundedCornerShape(8.dp))
            .clickable(role = Role.Button, onClick = onToggle)
            .semantics(mergeDescendants = true) {
                if (open) collapse { onToggle(); true } else expand { onToggle(); true }
            }
            .padding(horizontal = 4.dp, vertical = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(title, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, color = c.textPrimary)
        Box(Modifier.size(32.dp).background(c.bgSubtle, CircleShape).clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
            Icon(MfpIcons.ChevronDown, contentDescription = null, tint = c.textPrimary, modifier = Modifier.size(18.dp).rotate(angle))
        }
    }
    AnimatedVisibility(open, enter = expandVertically(), exit = shrinkVertically()) { content() }
    HorizontalDivider(color = c.borderDefault)
}
