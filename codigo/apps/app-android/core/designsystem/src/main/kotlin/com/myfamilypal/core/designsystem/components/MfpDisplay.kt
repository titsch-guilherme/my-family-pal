package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.IconToggleButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedIconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.cssLineBox

// Avatar, Badge, IconButton, ListItem, ProgressBar, TopBar e ActionDock (05-design/design-system/componentes/3-aprovado).

/** Módulos com par de cores próprio (`module-*-bg/fg`). */
enum class MfpModule { Alimentacao, Saude, Assistente }

@Composable
internal fun moduleColors(module: MfpModule): Pair<Color, Color> {
    val c = MfpTheme.colors
    return when (module) {
        MfpModule.Alimentacao -> c.moduleAlimentacaoBg to c.moduleAlimentacaoFg
        MfpModule.Saude -> c.moduleSaudeBg to c.moduleSaudeFg
        MfpModule.Assistente -> c.moduleAssistenteBg to c.moduleAssistenteFg
    }
}

// ---------------------------------------------------------------------------------------------- Avatar

enum class MfpAvatarSize(val dp: Dp) { Small(32.dp), Medium(40.dp), Large(56.dp), XLarge(72.dp) }

/**
 * Tom estável por pessoa (1..4), a partir do id do membro: a mesma pessoa tem a mesma cor em toda tela e em toda
 * plataforma. Mesma conta do `avatarToneFor` de `@mfp/ui` (hash 31 em 32 bits com sinal, valor absoluto, mod 4).
 */
fun avatarToneFor(id: String): Int {
    var hash = 0
    for (ch in id) hash = hash * 31 + ch.code
    return Math.floorMod(kotlin.math.abs(hash), 4) + 1
}

fun avatarInitial(name: String): String = name.trim().firstOrNull()?.uppercase() ?: "?"

/** The [size] of an initial, in sp, growing with the font only while the letter fits the circle: the name is always beside it (DIV-2673). */
@Composable
internal fun mfpInitialSize(size: Float, diameter: Dp): TextUnit = with(LocalDensity.current) { minOf(size.sp.toDp(), diameter * 0.6f).toSp() }

/**
 * Avatar com a inicial do nome sobre um dos quatro tons. Decorativo por padrão (o nome ao lado já é lido); passe
 * `label` quando o avatar aparece sozinho (pilha, porções). `ring` destaca "você" ou o membro em foco; `placeholder`
 * é o convidado sem perfil ("?" com borda tracejada).
 */
@Composable
fun MfpAvatar(
    name: String,
    modifier: Modifier = Modifier,
    tone: Int = 1,
    size: MfpAvatarSize = MfpAvatarSize.Medium,
    placeholder: Boolean = false,
    ring: Boolean = false,
    label: String? = null,
    /** What the dashed placeholder shows: "?" for someone not yet known, "+" for a row being added. */
    placeholderText: String = "?",
    /** A size of the component around it (the 24 dp of the MealCard); the initial follows it. */
    diameter: Dp = size.dp,
) {
    val c = MfpTheme.colors
    val (bg, fg) = when (tone) {
        2 -> c.avatar2Bg to c.avatar2Fg
        3 -> c.avatar3Bg to c.avatar3Fg
        4 -> c.avatar4Bg to c.avatar4Fg
        else -> c.avatar1Bg to c.avatar1Fg
    }
    val a11y = if (label != null) Modifier.semantics { contentDescription = label; role = Role.Image } else Modifier.clearAndSetSemantics {}
    Box(
        modifier
            .then(if (ring) Modifier.border(2.dp, c.borderFocus, CircleShape).padding(2.dp).border(2.dp, c.bgApp, CircleShape).padding(2.dp) else Modifier)
            .size(diameter)
            .clip(CircleShape)
            .background(if (placeholder) c.bgSubtle else bg)
            .then(if (placeholder) Modifier.dashedCircle(c.borderControl) else Modifier)
            .then(a11y),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            if (placeholder) placeholderText else avatarInitial(name),
            color = if (placeholder) c.textSecondary else fg,
            // The line may be taller than the circle in a larger font: the initial stays in the middle, and whole.
            modifier = Modifier.wrapContentSize(unbounded = true),
            fontSize = mfpInitialSize(diameter.value * 0.4f, diameter),
            fontWeight = FontWeight.Bold,
        )
    }
}

/** Uma pessoa da pilha de avatares. */
data class MfpAvatarPerson(val id: String, val name: String)

/**
 * Pilha de avatares (família inteira em pouco espaço): sobreposição de 22 %, aro na cor do fundo e "+N" quando passa de
 * `max`. A pilha inteira tem um rótulo só (`label`), por exemplo "Família Silva: Ana, Bia e Caio".
 */
@Composable
fun MfpAvatarStack(people: List<MfpAvatarPerson>, label: String, modifier: Modifier = Modifier, size: MfpAvatarSize = MfpAvatarSize.Large, max: Int = 4, ring: Color = MfpTheme.colors.bgApp) {
    val shown = people.take(max)
    val overlap = size.dp * 0.22f
    Row(modifier.semantics(mergeDescendants = true) { contentDescription = label }, horizontalArrangement = Arrangement.spacedBy(-overlap)) {
        shown.forEach { person ->
            Box(Modifier.border(3.dp, ring, CircleShape)) {
                MfpAvatar(person.name, tone = avatarToneFor(person.id), size = size)
            }
        }
        if (people.size > max) {
            Box(
                Modifier.border(3.dp, ring, CircleShape).size(size.dp).clip(CircleShape).background(MfpTheme.colors.bgSubtle).clearAndSetSemantics {},
                contentAlignment = Alignment.Center,
            ) { Text("+${people.size - max}", color = MfpTheme.colors.textSecondary, fontWeight = FontWeight.Bold, fontSize = (size.dp.value * 0.32f).sp) }
        }
    }
}

// ---------------------------------------------------------------------------------------------- Badge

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

/**
 * Selo de estado (Ativo, Pendente, Dependente) ou de módulo. Não é interativo e a cor nunca é a única pista: o texto
 * diz o estado. `module` troca o par de cores pelo do módulo; `large` é o selo de módulo de cabeçalhos.
 */
@Composable
fun MfpBadge(
    text: String,
    modifier: Modifier = Modifier,
    tone: MfpTone = MfpTone.Neutral,
    module: MfpModule? = null,
    large: Boolean = false,
    icon: ImageVector? = null,
    /** Beside a small line, as in the coverage of a day: 1 dp above and below. */
    dense: Boolean = false,
) {
    val (bg, fg) = if (module != null) moduleColors(module) else toneColors(tone)
    Row(
        modifier.background(bg, RoundedCornerShape(if (large) 16.dp else 12.dp)).padding(horizontal = if (large) 16.dp else 10.dp, vertical = if (large) 10.dp else if (dense) 1.dp else 4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (icon != null) Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(14.dp))
        Text(text, color = fg, style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, fontSize = if (large) 14.sp else 12.sp, lineHeight = if (large) 18.sp else 16.sp))
    }
}

// ---------------------------------------------------------------------------------------------- IconButton

/** Variantes do IconButton: simples (TopBar, cartões), contorno (voltar), tonal (ação secundária em destaque) e cheio (enviar). */
enum class MfpIconButtonStyle { Standard, Outline, Tonal, Filled }

/**
 * Botão só de ícone: círculo de 44 dp (48 dp com `large`), ícone de 22 dp e rótulo acessível obrigatório e específico
 * ("Trocar receita do jantar"). Com `checked` vira alternado (o rótulo não muda entre ligado e desligado); `busy` troca o
 * ícone pelo indicador.
 */
@Composable
fun MfpIconButton(
    icon: ImageVector,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    style: MfpIconButtonStyle = MfpIconButtonStyle.Standard,
    large: Boolean = false,
    busy: Boolean = false,
    checked: Boolean? = null,
    /** Glyph of a quieter `Standard` button, such as the grip of a list. */
    quiet: Boolean = false,
    glyphSize: Dp = 22.dp,
) {
    val c = MfpTheme.colors
    val m = modifier.size(if (large) 48.dp else 44.dp).semantics { if (busy) stateDescription = "carregando" }
    val glyph: @Composable () -> Unit = {
        if (busy) CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp, color = LocalContentColor.current)
        else Icon(icon, contentDescription = label, modifier = Modifier.size(glyphSize))
    }
    val action = { if (!busy) onClick() }
    if (checked != null) {
        IconToggleButton(
            checked = checked,
            onCheckedChange = { if (!busy) onClick() },
            modifier = m,
            enabled = enabled,
            // A toggle keeps its style's look when off (tonal: the secondary fill, as the prototype's "+" on a food row).
            colors = IconButtonDefaults.iconToggleButtonColors(
                containerColor = if (style == MfpIconButtonStyle.Tonal) c.actionSecondaryBg else androidx.compose.ui.graphics.Color.Transparent,
                contentColor = if (style == MfpIconButtonStyle.Tonal) c.actionSecondaryFg else if (quiet) c.textSecondary else c.textPrimary,
                // Filled when on: the primary pair (the "chosen" check of a food row in the prototype).
                checkedContainerColor = if (style == MfpIconButtonStyle.Filled) c.actionPrimaryBg else c.actionSecondaryBg,
                checkedContentColor = if (style == MfpIconButtonStyle.Filled) c.actionPrimaryFg else c.actionSecondaryFg,
                disabledContainerColor = c.bgSubtle,
                disabledContentColor = c.textDisabled,
            ),
        ) { glyph() }
        return
    }
    when (style) {
        MfpIconButtonStyle.Standard -> IconButton(
            action, m, enabled,
            colors = IconButtonDefaults.iconButtonColors(contentColor = if (quiet) c.textSecondary else c.textPrimary, disabledContainerColor = c.bgSubtle, disabledContentColor = c.textDisabled),
        ) { glyph() }
        MfpIconButtonStyle.Outline -> OutlinedIconButton(
            action, m, enabled,
            border = if (enabled) BorderStroke(1.dp, c.borderDefault) else null,
            colors = IconButtonDefaults.outlinedIconButtonColors(containerColor = c.bgSurface, contentColor = c.textPrimary, disabledContainerColor = c.bgSubtle, disabledContentColor = c.textDisabled),
        ) { glyph() }
        MfpIconButtonStyle.Tonal -> FilledTonalIconButton(
            action, m, enabled,
            colors = IconButtonDefaults.filledTonalIconButtonColors(containerColor = c.actionSecondaryBg, contentColor = c.actionSecondaryFg, disabledContainerColor = c.bgSubtle, disabledContentColor = c.textDisabled),
        ) { glyph() }
        MfpIconButtonStyle.Filled -> FilledIconButton(
            action, m, enabled,
            colors = IconButtonDefaults.filledIconButtonColors(containerColor = c.actionPrimaryBg, contentColor = c.actionPrimaryFg, disabledContainerColor = c.bgSubtle, disabledContentColor = c.textDisabled),
        ) { glyph() }
    }
}

// ---------------------------------------------------------------------------------------------- ListItem

/** `mfp-list`: list items one under the other, 8 dp apart (`--mfp-space-2`), as the sheets of the prototypes draw them. */
@Composable
fun MfpList(modifier: Modifier = Modifier, content: @Composable androidx.compose.foundation.layout.ColumnScope.() -> Unit) {
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp), content = content)
}

/**
 * Uma linha de lista: um único alvo clicável (ações secundárias ficam no detalhe). Em cartão (padrão) cada linha é um
 * cartão `bg-surface` com borda; `divided = true` é a linha dentro de um [MfpDividedList]. `compact` reduz a 48 dp e
 * `selected` marca o item aberto no painel de detalhe.
 */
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
    overline: String? = null,
    compact: Boolean = false,
    divided: Boolean = false,
    /** Title color; the danger action of a sheet ("Excluir") uses `danger-fg`, as the prototype. */
    titleColor: Color = Color.Unspecified,
    /** `false` dims the item and its [onClick] does nothing (mfp-list-item:disabled). */
    enabled: Boolean = true,
    /** Above the title: the seal of the best option of a list. */
    seal: (@Composable () -> Unit)? = null,
    /** Below the line: what to know before choosing it. */
    notice: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    val container = when {
        divided -> Modifier.background(if (selected) c.stateHover else Color.Transparent)
        else -> Modifier
            .background(c.bgSurface, shape)
            .border(if (selected) 2.dp else 1.dp, if (selected) c.borderFocus else c.borderDefault, shape)
            .clip(shape)
    }
    Row(
        modifier
            .fillMaxWidth()
            .heightIn(min = if (compact) 48.dp else 64.dp)
            .then(container)
            .then(if (onClick != null) Modifier.clickable(enabled = enabled, role = Role.Button, onClick = onClick) else Modifier)
            .semantics(mergeDescendants = true) { if (selected) stateDescription = "selecionado" }
            // The bordered item reserves its 1 dp border as CSS does (border-box); the divided row has none.
            .padding(horizontal = if (divided) 14.dp else 15.dp, vertical = (if (compact) 6.dp else 10.dp) + (if (divided) 0.dp else 1.dp)),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        leading?.invoke()
        val larger = LocalDensity.current.fontScale > 1f
        val text = @Composable { place: Modifier -> Column(place, verticalArrangement = Arrangement.spacedBy(2.dp)) {
            seal?.invoke()
            if (overline != null) Text(overline, style = MaterialTheme.typography.labelSmall, color = c.textSecondary)
            // One line at the usual size; in a larger font the name wraps, never cut (ListItem README, "Com fonte grande").
            Text(title, style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold, lineHeight = 20.8.sp), color = if (enabled) titleColor else c.textDisabled, maxLines = if (larger) Int.MAX_VALUE else 1, overflow = TextOverflow.Ellipsis)
            if (meta != null) Text(meta, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
            notice?.invoke()
        } }
        // In a larger font the badge goes below what it would squeeze (ListItem README); the chevron stays at the end.
        val apart = larger && trailing != null
        if (apart) MfpBesideOrBelow(Modifier.weight(1f), { text(Modifier) }, { Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) { trailing.invoke() } }, belowGap = 6.dp, atStart = true) else text(Modifier.weight(1f))
        if ((trailing != null && !apart) || chevron) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                if (!apart) trailing?.invoke()
                if (chevron) Icon(MfpIcons.ChevronRight, contentDescription = null, tint = c.textSecondary, modifier = Modifier.size(20.dp))
            }
        }
    }
}

/** Leading icon tile of a ListItem: 44 dp, radius-md, `bg-subtle` (or the module pair), 22 dp glyph. */
@Composable
fun MfpListItemIcon(icon: ImageVector, modifier: Modifier = Modifier, module: MfpModule? = null, danger: Boolean = false, enabled: Boolean = true) {
    val c = MfpTheme.colors
    val (bg, fg) = when {
        !enabled -> c.bgSubtle to c.textDisabled
        danger -> c.dangerBg to c.dangerFg
        module != null -> moduleColors(module)
        else -> c.bgSubtle to c.textPrimary
    }
    Box(modifier.size(44.dp).background(bg, RoundedCornerShape(12.dp)).clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
        Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(22.dp))
    }
}

/** Lista dividida: um cartão com divisórias entre as linhas (grupos de configurações e atalhos). Use `divided = true` nas linhas. */
@Composable
fun MfpDividedList(
    modifier: Modifier = Modifier,
    /** `true` draws the line inside the height of the row, as the `border-box` of the web list: rows of one height, all in view. */
    lineInside: Boolean = false,
    items: List<@Composable () -> Unit>,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    // The 1 dp border takes room at the sides, as in CSS: a description breaks its line where the prototype does.
    Column(modifier.fillMaxWidth().background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape).clip(shape).padding(horizontal = 1.dp)) {
        items.forEachIndexed { index, item ->
            if (index > 0 && !lineInside) HorizontalDivider(color = c.borderDefault)
            if (lineInside && index < items.lastIndex) Box {
                item()
                HorizontalDivider(Modifier.align(Alignment.BottomCenter), color = c.borderDefault)
            } else {
                item()
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------- ProgressBar

/**
 * Progresso. Sem `value`: indeterminado (duração desconhecida), com o rótulo para o leitor de tela. Com `value` (0..1+):
 * determinado de 8 dp (12 dp com `large`), cantos arredondados e o texto obrigatório (`label`) abaixo. Acima de 100 % a
 * barra fica cheia e o texto diz o excedente. `module` pinta o preenchimento com a cor do módulo.
 */
@Composable
fun MfpProgressBar(
    label: String,
    modifier: Modifier = Modifier,
    value: Float? = null,
    large: Boolean = false,
    module: MfpModule? = null,
    showLabel: Boolean = value != null,
    height: Dp = if (large) 12.dp else 8.dp,
) {
    val c = MfpTheme.colors
    val fill = when (module) {
        MfpModule.Saude -> c.moduleSaudeFg
        MfpModule.Assistente -> c.moduleAssistenteFg
        MfpModule.Alimentacao, null -> c.progressFill
    }
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        if (value == null) {
            LinearProgressIndicator(
                Modifier.fillMaxWidth().height(height).clip(CircleShape).semantics { contentDescription = label },
                color = fill,
                trackColor = c.progressTrack,
                strokeCap = StrokeCap.Round,
            )
        } else {
            LinearProgressIndicator(
                progress = { value.coerceIn(0f, 1f) },
                modifier = Modifier.fillMaxWidth().height(height).clip(CircleShape).semantics {
                    contentDescription = label
                    progressBarRangeInfo = ProgressBarRangeInfo(value.coerceIn(0f, 1f), 0f..1f)
                },
                color = fill,
                trackColor = c.progressTrack,
                strokeCap = StrokeCap.Round,
                gapSize = 0.dp,
                drawStopIndicator = {},
            )
        }
        if (showLabel) Text(label, style = MaterialTheme.typography.bodySmall, color = c.textSecondary, modifier = Modifier.clearAndSetSemantics {})
    }
}

/** Um segmento da MacroBar: nutriente, fração (0..1) e o texto da legenda ("Proteína 28%"). */
data class MfpMacro(val kind: Kind, val fraction: Float, val legend: String) {
    enum class Kind { Proteina, Carboidrato, Gordura }
}

/** Distribuição de nutrientes em segmentos com 2 dp de separação e legenda sempre visível. */
@Composable
fun MfpMacroBar(macros: List<MfpMacro>, label: String, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    val color = { k: MfpMacro.Kind ->
        when (k) {
            MfpMacro.Kind.Proteina -> c.macroProteina
            MfpMacro.Kind.Carboidrato -> c.macroCarboidrato
            MfpMacro.Kind.Gordura -> c.macroGordura
        }
    }
    Column(modifier.fillMaxWidth().semantics(mergeDescendants = true) { contentDescription = label }, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(Modifier.fillMaxWidth().height(8.dp).clip(CircleShape), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
            macros.filter { it.fraction > 0f }.forEach { Box(Modifier.weight(it.fraction).height(8.dp).background(color(it.kind))) }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            macros.forEach { m ->
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Box(Modifier.size(8.dp).background(color(m.kind), CircleShape))
                    Text(m.legend, style = MaterialTheme.typography.bodySmall, color = c.textSecondary)
                }
            }
        }
    }
}

/** Espera curta dentro de outro componente (herda a cor do conteúdo). */
@Composable
fun MfpSpinner(modifier: Modifier = Modifier) {
    CircularProgressIndicator(modifier.size(18.dp), strokeWidth = 2.dp, color = LocalContentColor.current)
}

// ---------------------------------------------------------------------------------------------- TopBar

/**
 * Barra superior: título em Fraunces (cabeçalho para acessibilidade; 28 sp com `large`, telas raiz), sobrelinha e
 * subtítulo opcionais, voltar e até duas ações. Com `onBack`, desenha o IconButton de contorno com `backLabel` (que diz o
 * destino, "Voltar para Família"); `navigation` continua aceito para casos próprios. `scrolled` mostra a linha inferior.
 */
@Composable
fun MfpTopBar(
    title: String,
    modifier: Modifier = Modifier,
    overline: String? = null,
    large: Boolean = false,
    navigation: (@Composable () -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
    subtitle: String? = null,
    onBack: (() -> Unit)? = null,
    backLabel: String = "Voltar",
    scrolled: Boolean = false,
    /** Each new value takes the screen reader to the title, when what had it went away ([mfpTakesReaderFocus]). */
    readerTurn: Any? = null,
) {
    val c = MfpTheme.colors
    val readerReturn = LocalMfpReaderReturn.current
    val returned = remember { readerReturn?.take() }
    BoxWithConstraints(modifier.fillMaxWidth().mfpFixedPart(MfpFixedPart.TopBar).background(c.bgApp)) {
      // Side margin: layout-margin-compact 16, medium and wider 24 (mfp-top-bar).
      val margin = if (mfpCompactWindow()) 16.dp else 24.dp
      Column(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().heightIn(min = 64.dp).padding(horizontal = margin, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            when {
                navigation != null -> navigation()
                onBack != null -> MfpIconButton(MfpIcons.ChevronLeft, backLabel, onBack, style = MfpIconButtonStyle.Outline)
            }
            Column(Modifier.weight(1f)) {
                if (overline != null) Text(overline, style = MaterialTheme.typography.labelMedium.copy(fontSize = 13.sp, fontWeight = FontWeight.Medium), color = c.textSecondary)
                val titleStyle = if (large) MaterialTheme.typography.headlineLarge else MaterialTheme.typography.headlineMedium
                Text(
                    title,
                    style = titleStyle,
                    // Explicit: without a Surface above (HealthFrame is a Box), LocalContentColor is black and the title
                    // vanished on the dark theme (DEC-191).
                    color = c.textPrimary,
                    // Fraunces is taller than line-height 1.15/1.2: the CSS line box, not the font's (mfp-top-bar 65 / 64).
                    modifier = Modifier.mfpTakesReaderFocus(readerTurn ?: returned).semantics { heading() }.cssLineBox(titleStyle.lineHeight),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                if (subtitle != null) Text(subtitle, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 17.5.sp, fontWeight = FontWeight.Normal), color = c.textSecondary, modifier = Modifier.padding(top = 2.dp))
            }
            if (actions != null) Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) { actions() }
        }
        if (scrolled) HorizontalDivider(color = c.borderDefault)
      }
    }
}

/**
 * `compact` by the window width (< 600 dp, RN-APP-NAV-003), not by the pane: beside the rail a medium window leaves
 * less than 600 dp to the content, and the prototypes still use the medium margins (24) and the end-aligned dock.
 */
@Composable
fun mfpCompactWindow(): Boolean = LocalConfiguration.current.screenWidthDp < 600

/** A phone on its side: the window is wide and has less than 480 dp of height. */
@Composable
fun mfpLowWindow(): Boolean = !mfpCompactWindow() && LocalConfiguration.current.screenHeightDp < 480

/**
 * A phone on its side with an accessibility font (1.5 on; the ordinary sizes end at 1.3): its columns are too narrow for
 * the words, so the screens of two columns take one (SAU-P-49).
 */
@Composable
fun mfpOneColumn(): Boolean = mfpLowWindow() && LocalDensity.current.fontScale >= 1.5f

// ---------------------------------------------------------------------------------------------- ActionDock

/**
 * Faixa inferior com a ação primária da tela; não rola com o conteúdo e tem degradê de `bg-app` para transparente. Em
 * `compact` a ação ocupa a largura toda; a partir de 600 dp fica com a largura do conteúdo (mín. 220 dp), alinhada ao fim.
 * `withTabBar = true` quando a TabBar logo abaixo já trata a área segura.
 */
@Composable
fun MfpActionDock(
    modifier: Modifier = Modifier,
    withTabBar: Boolean = false,
    // Alimentação (prototypes' `sx-dock`, web `mfp-nutri-action-dock`): from 600 dp the main button, the last one,
    // is at least 280 dp and the others take their own width.
    nutri: Boolean = false,
    content: @Composable () -> Unit,
) {
    val bg = MfpTheme.colors.bgApp
    MfpAboveDock(modifier.fillMaxWidth().mfpFixedPart(MfpFixedPart.MainAction)) {
        BoxWithConstraints(
            Modifier
                .fillMaxWidth()
                // mfp-action-dock: bg-app from the bottom up to 72 % of the height, fading to transparent at the top.
                .background(Brush.verticalGradient(0f to Color.Transparent, 0.28f to bg, 1f to bg))
                .then(if (withTabBar) Modifier else Modifier.navigationBarsPadding()),
            contentAlignment = Alignment.CenterEnd,
        ) {
            val compact = mfpCompactWindow()
            Row(
                (if (compact) Modifier.fillMaxWidth() else Modifier)
                    .padding(horizontal = if (compact) 16.dp else 24.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp, Alignment.End),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (compact) Box(Modifier.weight(1f)) { DockFill { content() } } else DockButtons(content, nutri)
            }
        }
    }
}

/** The docks on screen, so that a notice of the app itself stays above their buttons (DEC-630). Provided by the app. */
class MfpDocks {
    internal val heights = mutableStateMapOf<Any, Int>()
    /** Height in pixels of the tallest one; 0 when the screen has none. */
    val height: Int get() = heights.values.maxOrNull() ?: 0

    /** The docks that show what stays above the navigation ([MfpAboveDock]), the last to come at the end. */
    internal val carriers = mutableStateListOf<Any>()
    /** A dock on screen shows it, so the app does not. */
    val carriesAboveNavigation: Boolean get() = carriers.isNotEmpty()

    /** Who asks for the room of the tab bar ([MfpHideTabBar]). */
    internal val withoutTabBar = mutableStateListOf<Any>()
    val hidesTabBar: Boolean get() = withoutTabBar.isNotEmpty()
}

val LocalMfpDocks = compositionLocalOf<MfpDocks?> { null }

/** What a screen keeps at its bottom edge: the notices of the app itself stay above it ([MfpDocks]). */
@Composable
internal fun Modifier.mfpCountsAsDock(): Modifier {
    val docks = LocalMfpDocks.current
    val self = remember { Any() }
    DisposableEffect(docks) { onDispose { docks?.heights?.remove(self) } }
    return onSizeChanged { docks?.heights?.set(self, it.height) }
}

/** While on screen, a main screen of the phone has no tab bar: it takes that room, and the one of the system bar. */
@Composable
fun MfpHideTabBar() {
    val docks = LocalMfpDocks.current ?: return
    DisposableEffect(docks) {
        val self = Any()
        docks.withoutTabBar += self
        onDispose { docks.withoutTabBar -= self }
    }
}

/** From 600 dp each dock button hugs its label with `min-width: 220px` (mfp-action-dock > .mfp-button), 12 apart. */
@Composable
private fun DockButtons(content: @Composable () -> Unit, nutri: Boolean = false) {
    Layout(content) { measurables, constraints ->
        val gap = 12.dp.roundToPx()
        val min = (if (nutri) 280.dp else 220.dp).roundToPx().coerceAtMost(constraints.maxWidth)
        val placeables = measurables.mapIndexed { i, m ->
            val own = if (nutri && i < measurables.lastIndex) 0 else min
            // A button that asks for the whole width (fillMaxWidth, for the compact dock) still hugs its label here.
            val hug = maxOf(own, m.maxIntrinsicWidth(constraints.maxHeight)).coerceAtMost(constraints.maxWidth)
            m.measure(constraints.copy(minWidth = own, maxWidth = hug, minHeight = 0))
        }
        val width = placeables.sumOf { it.width } + gap * (placeables.size - 1).coerceAtLeast(0)
        val height = placeables.maxOfOrNull { it.height } ?: 0
        layout(width, height) {
            var x = 0
            placeables.forEach { p ->
                p.placeRelative(x, (height - p.height) / 2)
                x += p.width + gap
            }
        }
    }
}

/** In compact the dock's button takes the whole width: children get `fillMaxWidth` through a wrapping Box. */
@Composable
private fun DockFill(content: @Composable () -> Unit) {
    Box(Modifier.fillMaxWidth(), propagateMinConstraints = true) { content() }
}

@Preview
@Composable
private fun MfpDisplayPreview() {
    MfpTheme {
        Column(Modifier.background(MfpTheme.colors.bgApp).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpTopBar("Família", large = true, onBack = {}, backLabel = "Voltar para Início", subtitle = "4 membros")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MfpAvatar("Guilherme", tone = 1, ring = true)
                MfpAvatar("Lia", tone = 2)
                MfpAvatar("Pedro", placeholder = true)
            }
            MfpAvatarStack(listOf(MfpAvatarPerson("1", "Ana"), MfpAvatarPerson("2", "Bia"), MfpAvatarPerson("3", "Caio")), label = "Ana, Bia e Caio")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MfpBadge("Ativo", tone = MfpTone.Success)
                MfpBadge("Pendente", tone = MfpTone.Warning)
                MfpBadge("Alimentação", module = MfpModule.Alimentacao)
            }
            MfpListItem("Guilherme (você)", meta = "Conta Google · Administrador", leading = { MfpAvatar("Guilherme") }, trailing = { MfpBadge("Ativo", tone = MfpTone.Success) }, chevron = true, onClick = {})
            MfpProgressBar("62% concluído", value = 0.62f)
            MfpMacroBar(
                listOf(MfpMacro(MfpMacro.Kind.Proteina, .28f, "Proteína 28%"), MfpMacro(MfpMacro.Kind.Carboidrato, .42f, "Carboidrato 42%"), MfpMacro(MfpMacro.Kind.Gordura, .30f, "Gordura 30%")),
                label = "Proteína 28%, carboidrato 42%, gordura 30%",
            )
            Spacer(Modifier.height(8.dp))
            MfpActionDock { MfpButton("Adicionar membro", onClick = {}, large = true) }
        }
    }
}

/** Dashed 1.5 dp circle of the placeholder avatar (`border: 1.5px dashed border-control`). */
private fun Modifier.dashedCircle(color: Color): Modifier = drawWithContent {
    drawContent()
    val stroke = 1.5.dp.toPx()
    drawCircle(color, radius = (size.minDimension - stroke) / 2, style = Stroke(width = stroke, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 3.dp.toPx()))))
}
