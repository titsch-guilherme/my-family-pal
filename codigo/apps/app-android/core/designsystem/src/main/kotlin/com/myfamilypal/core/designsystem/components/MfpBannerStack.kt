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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme

/**
 * BannerStack (design system, `3-aprovado/BannerStack`, RN-ALI-CARDAPIO-015): two or more warnings become one. Collapsed
 * it shows the first warning, one or two layers behind it (one per hidden warning, at most two) and "Mais N avisos";
 * open, every warning 8 apart and "Mostrar menos". It opens collapsed each time the screen opens. With one warning it is
 * the plain banner. [banner] draws the warning at an index, in the screen's order.
 */
@Composable
fun MfpBannerStack(
    count: Int,
    moreText: String,
    lessText: String,
    modifier: Modifier = Modifier,
    banner: @Composable (index: Int) -> Unit,
) {
    if (count <= 0) return
    if (count == 1) {
        Box(modifier) { banner(0) }
        return
    }
    var open by rememberSaveable { mutableStateOf(false) }
    val (bg, fg) = toneColors(MfpTone.Warning)
    Column(modifier.fillMaxWidth()) {
        if (open) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { repeat(count) { banner(it) } }
        } else {
            banner(0)
            // mfp-banner-stack__peek: 6 high, 12 in from the sides (24 for the second, at 70 %), bottom corners md.
            val peek = RoundedCornerShape(bottomStart = 12.dp, bottomEnd = 12.dp)
            repeat(minOf(2, count - 1)) { i ->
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
        // mfp-banner-stack__toggle: a Button Text with a chevron, 4 below, at the start.
        val label = if (open) lessText else moreText
        Row(
            Modifier.padding(top = 4.dp).heightIn(min = 44.dp).clip(RoundedCornerShape(50))
                .clickable { open = !open }
                .semantics(mergeDescendants = true) { role = Role.Button; contentDescription = label }
                .padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(label, style = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Bold, lineHeight = 14.sp), color = MfpTheme.colors.actionSecondaryFg)
            Spacer(Modifier.width(6.dp))
            Icon(MfpIcons.ChevronDown, contentDescription = null, tint = MfpTheme.colors.actionSecondaryFg, modifier = Modifier.size(18.dp).rotate(if (open) 180f else 0f))
        }
    }
}
