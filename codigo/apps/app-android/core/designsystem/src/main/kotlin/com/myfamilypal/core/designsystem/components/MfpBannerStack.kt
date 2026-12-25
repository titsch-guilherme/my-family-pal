package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme

/** A warning of the [MfpBannerStack]: always in the attention tone (design system, "Só avisos de atenção se empilham"). */
class MfpBannerStackItem(val key: String, val title: String, val text: String, val icon: ImageVector? = null, val actions: (@Composable () -> Unit)? = null)

/**
 * BannerStack (design system, `3-aprovado/BannerStack`, RN-ALI-CARDAPIO-015): two or more warnings become one. Collapsed
 * it shows the first warning, one or two layers behind it (one per hidden warning, at most two) and [moreText]; open,
 * every warning 8 apart and [lessText]. It opens collapsed each time the screen opens; one warning is the plain banner.
 * Closing one moves the focus to the next, or calls [onEmptied] when it was the last.
 */
@Composable
fun MfpBannerStack(
    items: List<MfpBannerStackItem>,
    closeLabel: String,
    moreText: (hidden: Int) -> String,
    lessText: String,
    onClose: (key: String) -> Unit,
    modifier: Modifier = Modifier,
    onEmptied: () -> Unit = {},
) {
    var open by remember { mutableStateOf(false) }
    var closed by remember { mutableStateOf<Int?>(null) }
    val next = remember { FocusRequester() }
    LaunchedEffect(items.size) {
        if (closed == null) return@LaunchedEffect
        closed = null
        if (items.isEmpty()) onEmptied() else next.requestFocus()
    }
    if (items.isEmpty()) return
    // The banner that takes the place of the one just closed.
    val target = closed?.coerceIn(0, items.lastIndex)
    val banner: @Composable (Int) -> Unit = { i ->
        val item = items[i]
        MfpBanner(
            item.text, tone = MfpTone.Warning, title = item.title, icon = item.icon, actions = item.actions,
            onDismiss = { closed = i; onClose(item.key) }, dismissLabel = closeLabel,
            dismissModifier = if (i == target) Modifier.focusRequester(next) else Modifier,
            titleGap = 0.dp,
        )
    }
    val hidden = items.size - 1
    val (bg, fg) = toneColors(MfpTone.Warning)
    Column(modifier.fillMaxWidth()) {
        if (open && hidden > 0) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { items.forEachIndexed { i, item -> key(item.key) { banner(i) } } }
        } else {
            banner(0)
            // mfp-banner-stack__peek: 6 high, 12 in from the sides (24 for the second, at 70 %), bottom corners md.
            val peek = RoundedCornerShape(bottomStart = 12.dp, bottomEnd = 12.dp)
            repeat(minOf(2, hidden)) { i ->
                Box(
                    Modifier.clearAndSetSemantics { }
                        .padding(horizontal = if (i == 0) 12.dp else 24.dp)
                        .alpha(if (i == 0) 1f else .7f)
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(peek)
                        .background(bg)
                        .border(1.dp, fg.copy(alpha = .28f), peek),
                )
            }
        }
        // mfp-banner-stack__toggle: a small Button Text with a chevron, 4 below, at the start; 40 high with a 44 target.
        if (hidden > 0) {
            Row(
                Modifier.padding(top = 4.dp).bleedVertical(2.dp).heightIn(min = 44.dp).clip(RoundedCornerShape(50))
                    .clickable(role = Role.Button) { open = !open }
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(if (open) lessText else moreText(hidden), style = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Bold, lineHeight = 14.sp), color = MfpTheme.colors.actionSecondaryFg)
                Spacer(Modifier.width(6.dp))
                Icon(MfpIcons.ChevronDown, contentDescription = null, tint = MfpTheme.colors.actionSecondaryFg, modifier = Modifier.size(18.dp).rotate(if (open) 180f else 0f))
            }
        }
    }
}
