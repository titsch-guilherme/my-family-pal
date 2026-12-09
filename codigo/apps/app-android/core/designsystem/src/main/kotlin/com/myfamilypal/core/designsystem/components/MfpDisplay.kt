package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme

// Avatar, Badge, IconButton, ListItem, ProgressBar, TopBar e ActionDock (05-design/design-system/componentes/3-aprovado).

enum class MfpAvatarSize(val dp: Dp) { Small(32.dp), Medium(40.dp), Large(56.dp), XLarge(72.dp) }

/** Tom estável por pessoa (1..4), a partir do id: a mesma pessoa tem a mesma cor em toda tela. */
fun avatarToneFor(id: String): Int = (id.fold(0) { acc, ch -> (acc * 31 + ch.code) and 0x7fffffff } % 4) + 1

fun avatarInitial(name: String): String = name.trim().firstOrNull()?.uppercase() ?: "?"

/** Avatar com a inicial do nome. Decorativo por padrão: o nome ao lado já é lido. */
@Composable
fun MfpAvatar(name: String, modifier: Modifier = Modifier, tone: Int = 1, size: MfpAvatarSize = MfpAvatarSize.Medium, placeholder: Boolean = false) {
    val c = MfpTheme.colors
    val (bg, fg) = when (tone) {
        2 -> c.avatar2Bg to c.avatar2Fg
        3 -> c.avatar3Bg to c.avatar3Fg
        4 -> c.avatar4Bg to c.avatar4Fg
        else -> c.avatar1Bg to c.avatar1Fg
    }
    Box(
        modifier
            .size(size.dp)
            .clip(CircleShape)
            .background(if (placeholder) c.bgSubtle else bg)
            .then(if (placeholder) Modifier.border(1.dp, c.borderStrong, CircleShape) else Modifier)
            .clearAndSetSemantics {},
        contentAlignment = Alignment.Center,
    ) {
        Text(avatarInitial(name), color = if (placeholder) c.textSecondary else fg, style = MaterialTheme.typography.titleMedium)
    }
}

enum class MfpTone { Neutral, Success, Warning, Info, Danger }

@Composable
internal fun toneColors(tone: MfpTone): Pair<Color, Color> {
    val c = MfpTheme.colors
    return when (tone) {
        MfpTone.Neutral -> c.bgSubtle to c.textSecondary
        MfpTone.Success -> c.successBg to c.successFg
        MfpTone.Warning -> c.warningBg to c.warningFg
        MfpTone.Info -> c.infoBg to c.infoFg
        MfpTone.Danger -> c.dangerBg to c.dangerFg
    }
}

/** Selo de status curto (Ativo, Pendente, Dependente). A cor nunca é a única pista: o texto vem junto. */
@Composable
fun MfpBadge(text: String, modifier: Modifier = Modifier, tone: MfpTone = MfpTone.Neutral) {
    val (bg, fg) = toneColors(tone)
    Text(
        text,
        modifier = modifier.background(bg, RoundedCornerShape(999.dp)).padding(horizontal = 8.dp, vertical = 2.dp),
        color = fg,
        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
        maxLines = 1,
    )
}

/** Botão só de ícone: rótulo acessível obrigatório, alvo de 48 dp. */
@Composable
fun MfpIconButton(icon: ImageVector, label: String, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true) {
    IconButton(onClick = onClick, modifier = modifier.size(48.dp), enabled = enabled) {
        Icon(icon, contentDescription = label)
    }
}

/** Uma linha de lista: um único alvo clicável; ações secundárias ficam no detalhe. */
@Composable
fun MfpListItem(
    title: String,
    modifier: Modifier = Modifier,
    meta: String? = null,
    leading: (@Composable () -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
    chevron: Boolean = false,
    selected: Boolean = false,
    onClick: (() -> Unit)? = null,
) {
    val c = MfpTheme.colors
    Row(
        modifier
            .fillMaxWidth()
            .heightIn(min = 56.dp)
            .background(if (selected) c.stateHover else Color.Transparent, RoundedCornerShape(12.dp))
            .then(if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        leading?.invoke()
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyLarge, maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (meta != null) Text(meta, style = MaterialTheme.typography.bodySmall, color = c.textSecondary)
        }
        trailing?.invoke()
        if (chevron) Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, tint = c.textSecondary)
    }
}

/** Progresso indeterminado com rótulo para o leitor de tela (carregamento de tela ou seção). */
@Composable
fun MfpProgressBar(label: String, modifier: Modifier = Modifier) {
    LinearProgressIndicator(
        modifier.fillMaxWidth().semantics { contentDescription = label },
        color = MfpTheme.colors.progressFill,
        trackColor = MfpTheme.colors.progressTrack,
    )
}

/** Barra superior: título (cabeçalho para acessibilidade), sobrelinha opcional, navegação e ações. */
@Composable
fun MfpTopBar(
    title: String,
    modifier: Modifier = Modifier,
    overline: String? = null,
    large: Boolean = false,
    navigation: (@Composable () -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
) {
    Row(
        modifier.fillMaxWidth().heightIn(min = 56.dp).padding(horizontal = 4.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        navigation?.invoke()
        Column(Modifier.weight(1f).padding(horizontal = 12.dp)) {
            if (overline != null) Text(overline, style = MaterialTheme.typography.labelMedium, color = MfpTheme.colors.textSecondary)
            Text(
                title,
                style = if (large) MaterialTheme.typography.headlineMedium else MaterialTheme.typography.titleLarge,
                modifier = Modifier.semantics { heading() },
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
        }
        actions?.invoke()
    }
}

/** Faixa inferior com a ação primária da tela (fica acima da barra de navegação e do teclado). */
@Composable
fun MfpActionDock(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Box(
        modifier.fillMaxWidth().background(MfpTheme.colors.bgApp).padding(horizontal = 16.dp, vertical = 12.dp),
        contentAlignment = Alignment.CenterEnd,
    ) { content() }
}
