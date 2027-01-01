package com.myfamilypal.core.designsystem.components

import android.view.ViewGroup
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.SheetState
import androidx.compose.material3.SheetValue
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarData
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalAccessibilityManager
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.dismiss
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.DialogWindowProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.mfpLineHeight
import kotlinx.coroutines.delay

// Banner, Checkbox, EmptyState, Field, Dialog, Sheet e Snackbar (05-design/design-system/componentes/3-aprovado).

// ---------------------------------------------------------------------------------------------- Banner

private fun toneIcon(tone: MfpTone): ImageVector = when (tone) {
    MfpTone.Success -> MfpGlyphs.CheckCircle
    // mfp-banner--warning draws the rounded triangle; danger keeps the circle.
    MfpTone.Warning -> MfpGlyphs.WarningRound
    MfpTone.Danger -> MfpIcons.Alert
    MfpTone.Info, MfpTone.Neutral -> MfpGlyphs.Info
}

/**
 * Aviso dentro do conteúdo: ícone obrigatório (a cor nunca é o único sinal), título opcional na cor do tom, corpo em
 * `text-primary`, até duas ações e fechar opcional (só para avisos que não bloqueiam nada). Anunciado como região viva:
 * educada, ou assertiva no erro.
 */
@Composable
fun MfpBanner(
    text: String,
    modifier: Modifier = Modifier,
    tone: MfpTone = MfpTone.Info,
    title: String? = null,
    actions: (@Composable () -> Unit)? = null,
    onDismiss: (() -> Unit)? = null,
    dismissLabel: String = "Fechar aviso",
    icon: ImageVector? = null,
    /** On the close button, for who moves the focus to it (BannerStack). */
    dismissModifier: Modifier = Modifier,
    /** Between the title and the text; none in the menu's warnings (`mfp-menu-warning`). */
    titleGap: Dp = 2.dp,
    /** Body with inline links (mfp-link inside mfp-banner__body); replaces [text] when given. */
    body: AnnotatedString? = null,
) {
    val (bg, fg) = toneColors(tone)
    Surface(
        modifier = modifier.fillMaxWidth().semantics { liveRegion = if (tone == MfpTone.Danger) LiveRegionMode.Assertive else LiveRegionMode.Polite },
        color = bg,
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(1.dp, fg.copy(alpha = .28f)),
    ) {
        // mfp-banner: padding 14/16, gap 12, icon 20 (1 dp down), title 15/1.4 in the tone colour, body 14/1.5 text-primary.
        // + the 1 dp border, which a Compose border does not reserve.
        Row(Modifier.padding(start = 17.dp, top = 15.dp, bottom = 15.dp, end = if (onDismiss != null) 7.dp else 17.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(icon ?: toneIcon(tone), contentDescription = null, tint = fg, modifier = Modifier.padding(top = 1.dp).size(20.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(titleGap)) {
                if (title != null) Text(title, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 21.sp, fontWeight = FontWeight.Bold), color = fg)
                if (body != null) Text(body, style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = MfpTheme.colors.textPrimary)
                else Text(text, style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = MfpTheme.colors.textPrimary)
                if (actions != null) Row(Modifier.padding(top = 12.dp - titleGap), horizontalArrangement = Arrangement.spacedBy(8.dp)) { actions() }
            }
            // mfp-banner__close: margin -10 above and below, so the 44 px target centres on the title and adds no height.
            if (onDismiss != null) MfpIconButton(MfpGlyphs.Close, dismissLabel, onDismiss, Modifier.bleedVertical(10.dp).then(dismissModifier))
        }
    }
}

/** A negative margin above and below, as CSS: the content keeps its size and takes [by] less room at each end. */
internal fun Modifier.bleedVertical(by: Dp) = layout { measurable, constraints ->
    val cut = by.roundToPx()
    val placeable = measurable.measure(constraints)
    layout(placeable.width, maxOf(0, placeable.height - 2 * cut)) { placeable.place(0, -cut) }
}

// ---------------------------------------------------------------------------------------------- Checkbox

@Composable
private fun mfpCheckboxColors() = CheckboxDefaults.colors(
    checkedColor = MfpTheme.colors.actionPrimaryBg,
    uncheckedColor = MfpTheme.colors.borderControl,
    checkmarkColor = MfpTheme.colors.actionPrimaryFg,
    disabledCheckedColor = MfpTheme.colors.textDisabled,
    disabledUncheckedColor = MfpTheme.colors.borderStrong,
)

/**
 * Checkbox em linha (opções em lista, aceite de termos): a linha inteira alterna e tem alvo mínimo de 44 dp. `error`
 * pinta a caixa com `danger-fg` e mostra abaixo a mensagem dizendo o que fazer.
 */
@Composable
fun MfpCheckbox(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    error: String? = null,
    enabled: Boolean = true,
    /** Parts of the label that open something, as in "Li e aceito os Termos de Uso": they do not change the checkbox. */
    links: List<Pair<String, () -> Unit>> = emptyList(),
) {
    // Como no web: marcar a caixa tira o foco do campo de texto (o clique foca o checkbox).
    val focus = LocalFocusManager.current
    val choosing = rememberMfpChoice(checked)
    Column(modifier.fillMaxWidth()) {
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 44.dp)
                .toggleable(checked, enabled = enabled, role = Role.Checkbox, onValueChange = { focus.clearFocus(); choosing(); onCheckedChange(it) })
                .semantics { if (error != null) error(error) },
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            MfpCheckboxBox(checked, enabled, error = error != null)
            CheckboxText(label, description, enabled, bold = false, links = links)
        }
        if (error != null) FieldError(error, Modifier.padding(start = 36.dp))
    }
}

/** Checkbox em cartão (uma decisão que altera o resto do formulário, "É dependente"): a linha inteira (64 dp) alterna. */
@Composable
fun MfpCheckboxCard(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    enabled: Boolean = true,
    radio: Boolean = false,
    /** Round mark, as the Alimentação prototypes draw their choice cards. */
    roundMark: Boolean = false,
) {
    // Como no web: marcar a caixa tira o foco do campo de texto (o clique foca o checkbox).
    val focus = LocalFocusManager.current
    val choosing = rememberMfpChoice(checked)
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(16.dp)
    // mfp-checkbox--card: 64 dp, padding 10/16 inside a 1.5 dp border (action-primary-bg when checked), 12 apart.
    Row(
        modifier
            .fillMaxWidth()
            .heightIn(min = 64.dp)
            .background(c.bgSurface, shape)
            .border(1.5.dp, if (checked) c.actionPrimaryBg else c.borderDefault, shape)
            .then(
                // A choice card (input type=radio, one of a radiogroup): selecting it never unselects.
                if (radio) Modifier.selectable(checked, enabled = enabled, role = Role.RadioButton, onClick = { focus.clearFocus(); choosing(); onCheckedChange(true) })
                else Modifier.toggleable(checked, enabled = enabled, role = Role.Checkbox, onValueChange = { focus.clearFocus(); choosing(); onCheckedChange(it) }),
            )
            .padding(horizontal = 17.5.dp, vertical = 11.5.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        MfpCheckboxBox(checked, enabled, shape = if (roundMark) CircleShape else RoundedCornerShape(7.dp))
        CheckboxText(label, description, enabled, bold = true)
    }
}

/**
 * The Checkbox without its text, for a row whose content already says what is chosen: `label` is read aloud and the
 * touch area is 44 dp. `radio` makes it one choice of a group, drawn round: selecting it never unselects.
 */
@Composable
fun MfpCheckboxMark(checked: Boolean, label: String, onCheckedChange: (Boolean) -> Unit, modifier: Modifier = Modifier, radio: Boolean = false, enabled: Boolean = true) {
    Box(
        modifier
            .size(44.dp)
            .then(
                if (radio) Modifier.selectable(checked, enabled = enabled, role = Role.RadioButton, onClick = { onCheckedChange(true) })
                else Modifier.toggleable(checked, enabled = enabled, role = Role.Checkbox, onValueChange = onCheckedChange),
            )
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) { MfpCheckboxBox(checked, enabled, shape = if (radio) CircleShape else RoundedCornerShape(7.dp)) }
}

/** mfp-checkbox__box: 24 dp, 2 dp `border-control` border, radius 7, `bg-surface`; checked fills with the primary action. */
@Composable
private fun MfpCheckboxBox(checked: Boolean, enabled: Boolean, error: Boolean = false, shape: Shape = RoundedCornerShape(7.dp)) {
    val c = MfpTheme.colors
    val fill = when {
        !enabled -> c.bgSubtle
        checked -> if (error) c.dangerFg else c.actionPrimaryBg
        else -> c.bgSurface
    }
    val line = when {
        !enabled -> c.borderStrong
        error -> c.dangerFg
        checked -> c.actionPrimaryBg
        else -> c.borderControl
    }
    Box(Modifier.size(24.dp).background(fill, shape).border(2.dp, line, shape), contentAlignment = Alignment.Center) {
        if (checked) Icon(MfpGlyphs.Check, contentDescription = null, tint = if (enabled) c.actionPrimaryFg else c.textDisabled, modifier = Modifier.size(16.dp))
    }
}

/** mfp-checkbox__label 16/1.35 (700 in the card, 500 inline) and description 13/1.4 secondary. */
@Composable
private fun RowScope.CheckboxText(label: String, description: String?, enabled: Boolean, bold: Boolean, links: List<Pair<String, () -> Unit>> = emptyList()) {
    val c = MfpTheme.colors
    Column(Modifier.weight(1f)) {
        Text(mfpLinkedText(label, links), style = MaterialTheme.typography.bodyLarge.copy(fontWeight = if (bold) FontWeight.Bold else FontWeight.Medium, lineHeight = mfpLineHeight(21.6f)), color = if (enabled) c.textPrimary else c.textDisabled)
        if (description != null) Text(description, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = mfpLineHeight(18.2f), fontWeight = FontWeight.Normal), color = if (enabled) c.textSecondary else c.textDisabled)
    }
}

// ---------------------------------------------------------------------------------------------- EmptyState

/**
 * Estado vazio, de erro de tela ou de busca sem resultado: ilustração de 96 dp (ícone de 40 dp no par do módulo, ou
 * neutro), título em Fraunces, até duas frases e até duas ações empilhadas (largura máxima 320 dp). `heading`: o estado
 * é a tela inteira e o título dele é o da tela. `details`: conteúdo próprio depois do texto ([MfpEmptyStateText]).
 */
@Composable
fun MfpEmptyState(
    title: String,
    modifier: Modifier = Modifier,
    body: String? = null,
    icon: ImageVector? = null,
    tone: MfpTone = MfpTone.Neutral,
    module: MfpModule? = null,
    contentPadding: PaddingValues = PaddingValues(vertical = 32.dp, horizontal = 24.dp),
    heading: Boolean = false,
    details: (@Composable ColumnScope.() -> Unit)? = null,
    actions: (@Composable ColumnScope.() -> Unit)? = null,
) {
    val (bg, fg) = if (module != null) moduleColors(module) else toneColors(tone)
    Column(
        // max-width 400 centred (mfp-empty-state): fillMaxWidth first would pin the width to the parent and void the cap.
        modifier.fillMaxWidth().wrapContentWidth().widthIn(max = 400.dp).fillMaxWidth().padding(contentPadding)
            .semantics { if (tone == MfpTone.Danger) liveRegion = LiveRegionMode.Polite },
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (icon != null) {
            Box(Modifier.size(96.dp).background(bg, CircleShape), contentAlignment = Alignment.Center) {
                Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(40.dp))
            }
        }
        Text(title, style = MaterialTheme.typography.headlineSmall, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 8.dp).semantics { if (heading) heading() })
        if (body != null) MfpEmptyStateText(body)
        details?.invoke(this)
        if (actions != null) {
            Column(Modifier.padding(top = 8.dp).widthIn(max = 320.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) { actions(this) }
        }
    }
}

/** Parágrafo do estado vazio (15/22,5, `text-secondary`, centralizado). */
@Composable
fun MfpEmptyStateText(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp), color = MfpTheme.colors.textSecondary, textAlign = TextAlign.Center)
}

// ---------------------------------------------------------------------------------------------- Field

/** Tipos de entrada do Field. Números usam teclado numérico e a unidade aparece dentro do campo. */
/** `Password`: hidden characters and the password keyboard (sign-in of E2E test accounts in the dev build, ADR-0066). */
enum class MfpFieldKind { Text, Integer, Decimal, Email, Search, LongText, Password }

/** Field error glyph of the approved Field: circle with `M12 8v5M12 16h.01`. */
private val FieldErrorGlyph: ImageVector by lazy { mfpStrokeIcon("FieldError", "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 8v5M12 16h.01") }

@Composable
private fun FieldError(text: String, modifier: Modifier = Modifier) {
    // mfp-field__error: 6 below the field, 16 dp icon 1 dp down, 6 apart, 12/1.45 500 danger.
    Row(modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Icon(FieldErrorGlyph, contentDescription = null, tint = MfpTheme.colors.dangerFg, modifier = Modifier.padding(top = 1.dp).size(16.dp))
        Text(text, style = MaterialTheme.typography.bodySmall.copy(lineHeight = 17.4.sp), color = MfpTheme.colors.dangerFg)
    }
}

/**
 * Campo de texto: rótulo sempre visível acima (13 sp 700; o exemplo nunca o substitui), "(opcional)" quando for o
 * caso, 48 dp de altura, borda de `border-control` e foco `border-focus`. O erro substitui a ajuda no mesmo lugar, diz
 * como corrigir e é anunciado. `unit` mostra a unidade dentro do campo, à direita, e entra no nome acessível.
 *
 * Envio pelo teclado (Field, "Envio pelo teclado"): com `onSubmit`, a tecla de envio do teclado dispara a ação
 * principal da tela, como o toque no botão; a tecla mostra `imeAction` ("Concluído" por padrão; `ImeAction.Next`
 * em formulários longos, onde só o último campo envia). Quem chama só envia se os valores forem válidos.
 */
@Composable
fun MfpField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    help: String? = null,
    error: String? = null,
    placeholder: String? = null,
    maxLength: Int? = null,
    readOnly: Boolean = false,
    enabled: Boolean = true,
    optionalLabel: String? = null,
    kind: MfpFieldKind = MfpFieldKind.Text,
    unit: String? = null,
    leadingIcon: ImageVector? = null,
    trailing: (@Composable () -> Unit)? = null,
    onSubmit: (() -> Unit)? = null,
    imeAction: ImeAction = if (onSubmit != null) ImeAction.Done else ImeAction.Default,
    /** Label only for screen readers (mfp-field `hideLabel`: a search field whose placeholder says what it is). */
    hideLabel: Boolean = false,
    /**
     * A choice field (`select.mfp-field__input`): read-only text that opens the options elsewhere, drawn as an editable
     * field (surface and control border), not as the dimmed read-only one.
     */
    select: Boolean = false,
    /** A suggested value: it starts selected, so that typing replaces it (the web selects it on focus). */
    selectAll: Boolean = false,
    /** Capital letters the keyboard offers in a text field; by default one per word (names) or per sentence (long text). */
    capitalization: KeyboardCapitalization? = null,
    /** Accessible name when the label alone does not say what the field is ("Marina" of "Arroz branco cru para Marina, em gramas"). */
    accessibleName: String? = null,
    /** Accessible names of the eye of a password, "Mostrar senha" and "Ocultar senha"; without them, no eye. */
    reveal: Pair<String, String>? = null,
    /** What the field is for the system's autofill and password manager (`ContentType.Username`, `ContentType.NewPassword`). */
    autofill: ContentType? = null,
) {
    val c = MfpTheme.colors
    val dimmed = readOnly && !select
    var revealed by remember { mutableStateOf(false) }
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    if (!readOnly && kind != MfpFieldKind.Search) MfpTrackTyped(value, focused)
    // Read whole before what is beside it: label, then field.
    Column(modifier.fillMaxWidth().mfpKeepInView(focused).semantics { isTraversalGroup = true }) {
        if (!hideLabel) Row(Modifier.padding(bottom = 6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Bold), color = c.textPrimary)
            if (optionalLabel != null) Text(optionalLabel, style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Normal), color = c.textSecondary)
        }
        val fieldColors = OutlinedTextFieldDefaults.colors(
            unfocusedContainerColor = if (dimmed) c.bgSubtle else c.bgSurface,
            focusedContainerColor = c.bgSurface,
            disabledContainerColor = c.bgSubtle,
            errorContainerColor = c.bgSurface,
            unfocusedBorderColor = if (dimmed) c.borderDefault else c.borderControl,
            focusedBorderColor = c.borderFocus,
            disabledBorderColor = c.borderStrong,
            errorBorderColor = c.dangerFg,
            disabledTextColor = c.textDisabled,
        )
        // A choice is read, not typed: in a larger font what does not fit goes to the next line instead of being cut.
        val density = LocalDensity.current
        var fieldWidth by remember { mutableIntStateOf(0) }
        val measurer = rememberTextMeasurer()
        val wraps = select && density.fontScale > 1f && fieldWidth > 0 &&
            measurer.measure(value, MaterialTheme.typography.bodyLarge, maxLines = 1).size.width > fieldWidth - with(density) { 28.dp.roundToPx() }
        val singleLine = kind != MfpFieldKind.LongText && !wraps
        val shape = RoundedCornerShape(12.dp)
        val textColor = if (enabled) c.textPrimary else c.textDisabled
        // mfp-field--leading: a 20 dp icon and the text 44 dp from the edge (Material leaves 50).
        val lead = if (leadingIcon != null) Modifier.offset(x = (-6).dp) else Modifier
        // mfp-field__input: 48 dp (Material's OutlinedTextField has a 56 dp minimum), padding 0 14, 1.5 dp border, 16/1.4.
        // The text and its selection, as the String overload of BasicTextField keeps them, to start with it selected.
        var edited by remember { mutableStateOf(TextFieldValue(value, if (selectAll) TextRange(0, value.length) else TextRange.Zero)) }
        val shown = edited.copy(text = value)
        SideEffect { if (shown.selection != edited.selection || shown.composition != edited.composition) edited = shown }
        var last by remember(value) { mutableStateOf(value) }
        BasicTextField(
            value = shown,
            onValueChange = { next ->
                edited = next
                if (next.text != last) {
                    last = next.text
                    onValueChange(if (maxLength != null) next.text.take(maxLength) else next.text)
                }
            },
            modifier = Modifier.fillMaxWidth().then(if (select) Modifier.onSizeChanged { fieldWidth = it.width } else Modifier).heightIn(min = if (singleLine || wraps) 48.dp else 96.dp).semantics {
                // The label sits above the field, so the field carries it (and the unit) as its accessible name.
                contentDescription = accessibleName ?: if (unit != null) "$label, $unit" else label
                if (error != null) error(error)
                if (autofill != null) contentType = autofill
            },
            enabled = enabled,
            readOnly = readOnly,
            // mfp-field--unit: the number aligns to the end, next to the unit.
            textStyle = MaterialTheme.typography.bodyLarge.copy(lineHeight = 22.4.sp, color = textColor, textAlign = if (unit != null) TextAlign.End else TextAlign.Start),
            cursorBrush = SolidColor(c.borderFocus),
            singleLine = singleLine,
            minLines = if (singleLine || wraps) 1 else 3,
            interactionSource = interaction,
            visualTransformation = if (kind == MfpFieldKind.Password && !revealed) PasswordVisualTransformation() else VisualTransformation.None,
            keyboardOptions = when (kind) {
                MfpFieldKind.Password -> KeyboardOptions(keyboardType = KeyboardType.Password, autoCorrectEnabled = false)
                MfpFieldKind.Integer -> KeyboardOptions(keyboardType = KeyboardType.Number)
                MfpFieldKind.Decimal -> KeyboardOptions(keyboardType = KeyboardType.Decimal)
                MfpFieldKind.Email -> KeyboardOptions(keyboardType = KeyboardType.Email)
                MfpFieldKind.Search -> KeyboardOptions(keyboardType = KeyboardType.Text)
                MfpFieldKind.Text -> KeyboardOptions(capitalization = capitalization ?: KeyboardCapitalization.Words)
                MfpFieldKind.LongText -> KeyboardOptions(capitalization = capitalization ?: KeyboardCapitalization.Sentences)
            }.copy(imeAction = imeAction),
            keyboardActions = if (onSubmit == null) KeyboardActions.Default else KeyboardActions(
                onDone = { onSubmit() },
                onGo = { onSubmit() },
                onSend = { onSubmit() },
                onSearch = { onSubmit() },
            ),
        ) { inner ->
            OutlinedTextFieldDefaults.DecorationBox(
                value = value,
                innerTextField = if (leadingIcon != null) ({ Box(lead) { inner() } }) else inner,
                enabled = enabled,
                singleLine = singleLine,
                visualTransformation = VisualTransformation.None,
                interactionSource = interaction,
                isError = error != null,
                placeholder = placeholder?.let { { Text(it, lead, style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 22.4.sp), color = c.textSecondary) } },
                leadingIcon = leadingIcon?.let { { Icon(it, contentDescription = null, tint = c.textSecondary, modifier = Modifier.size(20.dp)) } },
                trailingIcon = when {
                    trailing != null -> trailing
                    reveal != null -> ({
                        MfpIconButton(if (revealed) MfpGlyphs.EyeOff else MfpGlyphs.Eye, if (revealed) reveal.second else reveal.first, { revealed = !revealed }, enabled = enabled, quiet = true)
                    })
                    // mfp-field__unit: 14 from the edge; the number ends 56 from it (padding-right 56).
                    // A fixed slot, so the number ends at the same place whatever the unit ("mm", "cm", "kg").
                    unit != null -> ({
                        // It grows with the font size, so that "min" does not become "mi" (DIV-2634).
                        Box(Modifier.widthIn(min = 54.dp, max = 160.dp), contentAlignment = Alignment.CenterEnd) {
                            Text(unit, style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Medium, lineHeight = 16.sp), color = c.textSecondary, maxLines = 1, modifier = Modifier.padding(start = 6.dp, end = 14.dp))
                        }
                    })
                    else -> null
                },
                colors = fieldColors,
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = if (singleLine) 0.dp else 12.dp),
                container = {
                    OutlinedTextFieldDefaults.Container(
                        enabled = enabled,
                        isError = error != null,
                        interactionSource = interaction,
                        colors = fieldColors,
                        shape = shape,
                        focusedBorderThickness = 2.dp,
                        unfocusedBorderThickness = 1.5.dp,
                    )
                },
            )
        }
        when {
            error != null -> FieldError(error)
            // mfp-field__help: caption 12/1.45 500, 6 below the field (the field gap).
            help != null -> Text(help, Modifier.padding(top = 6.dp), style = MaterialTheme.typography.bodySmall.copy(lineHeight = mfpLineHeight(17.4f)), color = c.textSecondary)
        }
    }
}

/**
 * mfp-field-row: short fields side by side, two per line, 12 apart (`grid-template-columns: 1fr 1fr`, as the sheets of
 * the prototypes draw it). Each field starts at the top of its line, so an error under one does not move the other.
 */
@Composable
fun MfpFieldRow(fields: List<@Composable () -> Unit>, modifier: Modifier = Modifier) {
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        fields.chunked(2).forEach { line ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Top) {
                line.forEach { field -> Box(Modifier.weight(1f)) { field() } }
                if (line.size == 1) Box(Modifier.weight(1f))
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------- Dialog e Sheet

/**
 * Confirmação (Dialog aprovado, mfp-dialog): cartão `bg-surface-raised` de cantos 28 dp, padding 24, intervalo 16,
 * largura da tela menos 2×24 até 560 dp, sobre o véu `scrim` do design system. Simples = título em pergunta e uma frase;
 * reforçada = ícone de 28 dp (triângulo de alerta em `danger-fg`, ou `icon`), lista do que muda (14/1,5 `text-primary`,
 * marcadores com recuo de 20) e botão de perigo com o verbo. Ações à direita (Text + confirmatória), 8 dp entre elas; a
 * ação destrutiva não fecha pelo véu, mas fecha pelo voltar do sistema enquanto não está sendo enviada. O que passa da
 * altura da tela rola, e as ações ficam sempre à vista (RNF-USAB-005); só com um campo e pouca altura (celular deitado
 * com o teclado) elas vão para o fim da rolagem.
 */
@Composable
fun MfpDialog(
    title: String,
    confirm: String,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
    body: String? = null,
    items: List<String> = emptyList(),
    dismiss: String = "Cancelar",
    danger: Boolean = items.isNotEmpty(),
    busy: Boolean = false,
    icon: ImageVector? = if (items.isNotEmpty()) MfpGlyphs.Warning else null,
    iconTint: Color? = null,
    confirmEnabled: Boolean = true,
    /** False when the dismiss button is itself a choice ("Descartar"): the scrim then does nothing, and back needs [onBack]. */
    dismissOnScrim: Boolean = true,
    /** The system back: gives up without choosing anything, also on a destructive Dialog, except while it is being sent. */
    onBack: (() -> Unit)? = if (dismissOnScrim) onDismiss else null,
    /** Another way out between the two, as "Arquivar" beside "Excluir". */
    other: String? = null,
    onOther: () -> Unit = {},
    content: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    val dismissible = !busy && !danger && dismissOnScrim
    Dialog(
        // Only the system back gets here: a tap outside is on the scrim below.
        onDismissRequest = { if (!busy) onBack?.invoke() },
        // The window has the title from its first event, for the screen reader to say it before the text it goes to.
        properties = DialogProperties(usePlatformDefaultWidth = false, dismissOnClickOutside = false, decorFitsSystemWindows = false, windowTitle = title),
    ) {
        // The platform dim is replaced by the design-system scrim, drawn edge to edge.
        (LocalView.current.parent as? DialogWindowProvider)?.window?.let { window ->
            SideEffect {
                window.setDimAmount(0f)
                window.setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
            }
        }
        BoxWithConstraints(
            Modifier
                .fillMaxSize()
                .background(c.scrim)
                .pointerInput(dismissible) { detectTapGestures { if (dismissible) onDismiss() } }
                // Centred in the safe area (between the system bars and above the keyboard), as in the web viewport.
                .windowInsetsPadding(WindowInsets.safeDrawing),
            contentAlignment = Alignment.Center,
        ) {
            // A field and the keyboard on a phone on its side: the field with its label takes what is left, and the actions
            // come after it in the scroll. The content keeps its place, so the field keeps the focus.
            val short = content != null && maxHeight < SHORT_FOR_FIELD
            Column(
                Modifier
                    .padding(horizontal = 24.dp)
                    .widthIn(max = 560.dp)
                    .fillMaxWidth()
                    .shadow(24.dp, RoundedCornerShape(28.dp), ambientColor = Color(0x29201F18), spotColor = Color(0x29201F18))
                    .background(c.bgSurfaceRaised, RoundedCornerShape(28.dp))
                    .pointerInput(Unit) { detectTapGestures { } }
                    .semantics { paneTitle = title }
                    .then(if (short) Modifier.verticalScroll(rememberScrollState()) else Modifier)
                    .padding(horizontal = 24.dp, vertical = if (short) 16.dp else 24.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                // RNF-USAB-005: with a large font or a short screen the text scrolls, and the actions below stay in sight.
                Column((if (short) Modifier else Modifier.weight(1f, fill = false).verticalScroll(rememberScrollState())).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    if (icon != null) Icon(icon, contentDescription = null, tint = iconTint ?: if (danger) c.dangerFg else c.textSecondary, modifier = Modifier.size(28.dp))
                    Text(title, style = MaterialTheme.typography.headlineSmall, color = c.textPrimary, modifier = Modifier.semantics { heading() })
                    // mfp-dialog__body: 15/1.5 text-secondary.
                    if (body != null) Text(body, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp), color = c.textSecondary)
                    if (items.isNotEmpty()) {
                        // proto-consequences: 14/1.5 text-primary, bullets indented 20, 4 apart.
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            items.forEach { item ->
                                Row {
                                    Text("•", style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = c.textPrimary, modifier = Modifier.width(20.dp).padding(start = 6.dp))
                                    Text(item, style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = c.textPrimary)
                                }
                            }
                        }
                    }
                    content?.invoke()
                }
                // mfp-dialog__actions: flex-wrap, end-aligned, 8 apart; a confirm label that does not fit goes to its own line.
                // Android rounds each label up, so a row that fits in the prototype to the pixel can miss by a fraction: the
                // row may start 2 dp earlier, over the transparent padding of the dismiss button.
                FlowRow(Modifier.startOverhang(2.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    MfpButton(dismiss, onDismiss, style = MfpButtonStyle.Text, enabled = !busy)
                    if (other != null) MfpButton(other, onOther, style = MfpButtonStyle.Text, enabled = !busy)
                    MfpButton(confirm, onConfirm, style = if (danger) MfpButtonStyle.Danger else MfpButtonStyle.Primary, busy = busy, enabled = confirmEnabled)
                }
            }
        }
    }
}

/** Below it, the title, a field with its label and the actions do not fit together (224 dp at the usual font size). */
private val SHORT_FOR_FIELD = 224.dp

/** Measures the content [extra] wider than the parent allows and lets the surplus out at the start edge. */
private fun Modifier.startOverhang(extra: Dp) = layout { measurable, constraints ->
    val more = extra.roundToPx()
    val placeable = measurable.measure(constraints.copy(minWidth = 0, maxWidth = constraints.maxWidth + more))
    layout(placeable.width - more, placeable.height) { placeable.placeRelative(-more, 0) }
}

/**
 * Folha inferior modal (opções de um item, formulário curto): `bg-surface-raised`, cantos de 28 dp, alça e véu do
 * design system; título com fechar quando `title` é dado. Não feche em caso de erro: mostre um Banner dentro dela.
 * `dimBehind = false` deixa o véu para a tela, que escurece só o conteúdo (`mfp-scrim--contained`, a barra do topo fica clara).
 *
 * Arrastar é o gesto da folha do Material 3 (RN-APP-TELA-004 e -005): pela alça, pelo cabeçalho e pelo conteúdo no topo.
 * O conteúdo rola por dentro quando não cabe; `actions` fica fixo embaixo dele, acima do teclado (RN-APP-TELA-007). Se o
 * cabeçalho e as ações não deixam espaço nem para um campo (celular deitado, letra grande), a folha inteira rola.
 * `busy` segura a folha enquanto a ação é enviada. Com algo digitado ou uma escolha trocada, fechar pergunta
 * antes de descartar (RN-APP-TELA-006, DEC-631): a folha descobre sozinha pelos campos, caixas e datas; `unsaved` dá a
 * resposta da tela quando ela sabe melhor (uma linha incluída ou removida). Ocupa no máximo 90% da altura da tela.
 * `inset` é a margem lateral do conteúdo (0 para uma tabela de ponta a ponta); o cabeçalho e as ações ficam em 20 dp.
 * `scrolls = false` quando o conteúdo já traz a própria lista (LazyColumn).
 * `searches` marca a folha que é uma busca: no celular deitado, com o teclado aberto, ela ocupa a tela inteira e o conteúdo
 * traz o próprio fechar ao lado do campo (SAU-P-56); ao fechar o teclado, volta a ser folha.
 * `actionsGap` é o espaço entre o conteúdo e as ações (12 dp na folha de séries do plano, como no protótipo).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MfpSheet(
    onDismiss: () -> Unit,
    title: String? = null,
    closeLabel: String = "Fechar",
    dimBehind: Boolean = true,
    busy: Boolean = false,
    unsaved: Boolean? = null,
    inset: Dp = 20.dp,
    actionsGap: Dp = 16.dp,
    scrolls: Boolean = true,
    searches: Boolean = false,
    actions: (@Composable ColumnScope.() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val c = MfpTheme.colors
    val texts = LocalMfpSheetTexts.current
    val typed = remember { MfpTypedFields() }
    var asking by remember { mutableStateOf(false) }
    val held by rememberUpdatedState(busy)
    val dirty by rememberUpdatedState(unsaved ?: typed.any)
    val dismiss by rememberUpdatedState(onDismiss)
    val finger = remember { FingerDown() }
    val room = remember { MfpTypingRoom() }
    // Known inside the sheet: the keyboard belongs to its window, not to the one of the screen behind.
    var full by remember { mutableStateOf(false) }
    // mfp-sheet: at most 90% of the screen, less the handle above the content.
    val tallest = (LocalConfiguration.current.screenHeightDp * 0.9f).dp - HANDLE
    // On the parts of the sheet, not on its `modifier`: that one covers the top of the window, over the scrim.
    val watch = Modifier.pointerInput(finger) {
        awaitPointerEventScope {
            while (true) finger.down = awaitPointerEvent(PointerEventPass.Initial).changes.any { it.pressed }
        }
    }
    /** True when the sheet may close; false when it stays (an action is being sent, or the person answers first). */
    fun mayClose(): Boolean {
        if (held) return false
        // While the finger is down the sheet only follows it; the question waits for the release.
        if (dirty) { if (!finger.down) asking = true; return false }
        return true
    }
    fun close() { if (mayClose()) dismiss() }
    // Remembered: the sheet state is keyed by this callback, and a new one would start the sheet over.
    val confirm = remember { { value: SheetValue -> value != SheetValue.Hidden || mayClose() } }
    val state = rememberBottomSheetState(
        initialValue = SheetValue.Hidden,
        enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded),
        confirmValueChange = confirm,
    )
    ModalBottomSheet(
        onDismissRequest = ::close,
        sheetState = state,
        containerColor = c.bgSurfaceRaised,
        scrimColor = if (dimBehind) c.scrim.copy(alpha = c.scrim.alpha * veilWhileDragged(state, finger)) else Color.Transparent,
        sheetMaxWidth = if (full) Dp.Unspecified else BottomSheetDefaults.SheetMaxWidth,
        sheetGesturesEnabled = !full,
        shape = if (full) RectangleShape else RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
        // mfp-sheet: padding 8 20 24, gap 16; mfp-sheet__handle 36 × 4, border-control, 4 above and below.
        // The whole row is watched, not only the handle: the sheet also drags from beside it.
        dragHandle = if (full) null else ({
            Box(Modifier.fillMaxWidth().then(watch).padding(top = 12.dp, bottom = 4.dp), contentAlignment = Alignment.Center) {
                Box(Modifier.size(36.dp, 4.dp).background(c.borderControl, RoundedCornerShape(2.dp)))
            }
        }),
    ) {
        val typing = searches && mfpTypingOnSide()
        SideEffect { full = typing }
        // The sheet covers the navigation, so what stays above it does not come to the sheet's own dock.
        CompositionLocalProvider(LocalMfpTypedFields provides typed, LocalMfpAboveNavigation provides null, LocalMfpTypingRoom provides room) {
            Column((if (full) Modifier.fillMaxHeight() else Modifier.heightIn(max = tallest)).fillMaxWidth().then(watch).mfpSheetRoom(room, padding = 40.dp).padding(top = if (full) 8.dp else 16.dp, bottom = if (full) 0.dp else 24.dp)) {
                if (title != null && !full) {
                    Row(Modifier.mfpSheetPart(room, MfpFixedPart.TopBar).padding(start = 20.dp, end = 20.dp, bottom = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(title, style = MaterialTheme.typography.headlineSmall, color = c.textPrimary, modifier = Modifier.weight(1f).semantics { heading() })
                        MfpIconButton(MfpGlyphs.Close, closeLabel, ::close, enabled = !busy)
                    }
                }
                Column(
                    Modifier.fillMaxWidth().weight(1f, fill = false).then(if (scrolls) Modifier.verticalScroll(rememberScrollState()) else Modifier).padding(horizontal = if (full) 16.dp else inset),
                    verticalArrangement = Arrangement.spacedBy(if (full) 6.dp else 16.dp),
                    content = content,
                )
                if (actions != null) Column(Modifier.mfpSheetPart(room, MfpFixedPart.MainAction).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = actionsGap), verticalArrangement = Arrangement.spacedBy(8.dp), content = actions)
            }
        }
        if (asking) MfpDialog(
            title = texts.discardTitle,
            confirm = texts.discard,
            onConfirm = { asking = false; dismiss() },
            dismiss = texts.keepEditing,
            onDismiss = { asking = false },
            danger = true,
        )
    }
}

/** The handle with the space around it. */
private val HANDLE = 20.dp

private class FingerDown {
    var down by mutableStateOf(false)
}

/**
 * How much of the scrim stays while the sheet is dragged (flow "Arrastar", step 1: the screen behind gets lighter): all
 * of it at rest, none from 60% of the way down. It only follows the sheet; the gesture is Material's (RN-APP-TELA-005).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun veilWhileDragged(state: SheetState, finger: FingerDown): Float {
    val bottom by rememberUpdatedState(LocalWindowInfo.current.containerSize.height)
    var veil by remember { mutableFloatStateOf(1f) }
    LaunchedEffect(state) {
        var rest: Float? = null
        snapshotFlow { Triple(runCatching { state.requireOffset() }.getOrNull(), finger.down, state.isAnimationRunning) }.collect { (offset, dragging, moving) ->
            if (offset == null) return@collect
            if (!dragging && !moving) rest = offset
            val from = rest ?: return@collect
            veil = if (bottom <= from) 1f else (1f - (offset - from) / (bottom - from) / 0.6f).coerceIn(0f, 1f)
        }
    }
    return veil
}

// ---------------------------------------------------------------------------------------------- Snackbar

/**
 * Conteúdo da Snackbar do design system; `error = true` mostra o ícone de alerta. O fechar só aparece na Snackbar que
 * não some sozinha (erro com "Tentar de novo"), como no componente aprovado. Duração conforme o README.
 */
data class MfpSnackbarVisuals(
    override val message: String,
    override val actionLabel: String? = null,
    val error: Boolean = false,
    override val withDismissAction: Boolean = error && actionLabel != null,
    override val duration: androidx.compose.material3.SnackbarDuration =
        when {
            error && actionLabel != null -> androidx.compose.material3.SnackbarDuration.Indefinite
            actionLabel != null -> androidx.compose.material3.SnackbarDuration.Long
            else -> androidx.compose.material3.SnackbarDuration.Short
        },
) : androidx.compose.material3.SnackbarVisuals

/**
 * Snackbar do design system: superfície inversa, cantos de 12 dp, até 560 dp de largura, ação em `action-inverse`.
 * Uma por vez (o `SnackbarHostState` já substitui). Erro: passe [MfpSnackbarVisuals] com `error = true`, que mostra o
 * ícone de alerta; com "Tentar de novo" não some sozinha e ganha o fechar.
 */
@Composable
fun MfpSnackbarHost(
    state: SnackbarHostState,
    modifier: Modifier = Modifier,
    /**
     * In windows from 600 dp, how far above the window's bottom edge the snackbar stays at least: the prototypes'
     * `proto-snackbar` keeps 84 (above where the tab bar would be) in Alimentação, as the web (`ui-web` styles); the
     * screens with `proto-snackbar--no-tabbar` keep their own 24, so the default is not to move it (DEC-751).
     */
    wideBottom: Dp? = null,
) {
    // The prototypes centre the snackbar on the window, not on the pane beside the rail or the sidebar (DEC-751): the
    // host shifts by the distance between its centre and the window's. The window comes from LocalWindowInfo, which
    // counts the system bars, as positionInWindow does (screenWidthDp does not, up to Android 14).
    val window = LocalWindowInfo.current.containerSize
    val density = LocalDensity.current
    val lift = if (wideBottom != null && with(density) { window.width.toDp() } >= 600.dp) with(density) { wideBottom.toPx() } else null
    var shift by remember { mutableStateOf(Offset.Zero) }
    MfpSnackbarSlot(
        state,
        modifier
            .onGloballyPositioned {
                val at = it.positionInWindow()
                val x = window.width / 2f - (at.x + it.size.width / 2f)
                val y = if (lift != null) minOf(0f, window.height - lift - (at.y + it.size.height)) else 0f
                shift = Offset(x, y)
            }
            .graphicsLayer { translationX = shift.x; translationY = shift.y }
            .padding(horizontal = 16.dp),
    ) { data -> MfpSnackbar(data) }
}

/**
 * Shows one Snackbar at a time, for as long as Material does. Not Material's own `SnackbarHost`: it gives each Snackbar a
 * pane title, TalkBack takes that for another screen and starts over from the top, away from where the person was
 * (DIV-2659). Here the place where they show is a live region that is always there, so the text is still spoken.
 */
@Composable
private fun MfpSnackbarSlot(state: SnackbarHostState, modifier: Modifier, snackbar: @Composable (SnackbarData) -> Unit) {
    // A screen that opens already saying something: TalkBack does not speak a text that comes with the live region itself,
    // so the region shows first and the Snackbar after it (DIV-2735). Without a screen reader it does not wait.
    val reader = rememberMfpReaderFocus()
    var heard by remember { mutableStateOf(!reader.on) }
    if (!heard) LaunchedEffect(Unit) { delay(READER_NEW_SCREEN_MILLIS); heard = true }
    val current = state.currentSnackbarData.takeIf { heard }
    val accessibility = LocalAccessibilityManager.current
    LaunchedEffect(current) {
        if (current == null) return@LaunchedEffect
        val hasAction = current.visuals.actionLabel != null
        val millis = when (current.visuals.duration) {
            SnackbarDuration.Indefinite -> Long.MAX_VALUE
            SnackbarDuration.Long -> 10_000L
            SnackbarDuration.Short -> 4_000L
        }
        delay(accessibility?.calculateRecommendedTimeoutMillis(millis, containsIcons = true, containsText = true, containsControls = hasAction) ?: millis)
        current.dismiss()
    }
    Box(modifier.semantics { liveRegion = LiveRegionMode.Polite }) {
        AnimatedContent(
            current,
            transitionSpec = { (fadeIn(tween(150)) + scaleIn(tween(150), initialScale = 0.8f)) togetherWith (fadeOut(tween(75)) + scaleOut(tween(75), targetScale = 0.8f)) using null },
            contentAlignment = Alignment.Center,
            label = "snackbar",
        ) { data ->
            if (data != null) Box(Modifier.semantics { dismiss { data.dismiss(); true } }) { snackbar(data) }
        }
    }
}

/** Time for TalkBack to take in a screen that opened. */
private const val READER_NEW_SCREEN_MILLIS = 1_000L

@Composable
private fun MfpSnackbar(data: SnackbarData) {
    // mfp-snackbar: min-height 48, padding 6 6 6 16, gap 12, radius md, bg-inverse, shadow-raised;
    // text 400 14/1.45 with 6 of block padding; action 700 14 on a 44 touch target, padding-inline 12.
    val c = MfpTheme.colors
    val error = (data.visuals as? MfpSnackbarVisuals)?.error == true
    val shape = RoundedCornerShape(12.dp)
    Row(
        Modifier.widthIn(max = 560.dp).heightIn(min = 48.dp)
            .shadow(6.dp, shape, ambientColor = Color(0x1F201F18), spotColor = Color(0x1F201F18))
            .background(c.bgInverse, shape)
            .padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (error) Icon(MfpIcons.Alert, contentDescription = null, tint = c.textInverse, modifier = Modifier.size(20.dp))
        Text(
            data.visuals.message,
            style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 20.3.sp, fontWeight = FontWeight.Normal),
            color = c.textInverse,
            modifier = Modifier.weight(1f, fill = false).padding(vertical = 6.dp),
        )
        data.visuals.actionLabel?.let { label ->
            Box(
                Modifier.heightIn(min = 44.dp).clip(CircleShape).clickable(role = Role.Button) { data.performAction() }.padding(horizontal = 12.dp),
                contentAlignment = Alignment.Center,
            ) { Text(label, style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp, lineHeight = 14.sp, fontWeight = FontWeight.Bold), color = c.actionInverse) }
        }
        if (data.visuals.withDismissAction) MfpIconButtonInverse(onClick = { data.dismiss() })
    }
}

@Composable
private fun MfpIconButtonInverse(onClick: () -> Unit) {
    androidx.compose.material3.IconButton(onClick = onClick, modifier = Modifier.size(44.dp)) {
        Icon(MfpGlyphs.Close, contentDescription = "Fechar", tint = MfpTheme.colors.textInverse)
    }
}

@Preview
@Composable
private fun MfpFeedbackPreview() {
    MfpTheme {
        Column(Modifier.background(MfpTheme.colors.bgApp).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpBanner("Pedro ainda não tem metas de macros.", tone = MfpTone.Warning, title = "Metas incompletas", actions = { MfpButton("Definir", {}, style = MfpButtonStyle.Text, size = MfpButtonSize.Small) })
            MfpBanner("Este convite expirou.", tone = MfpTone.Danger)
            MfpCheckbox("Aceito os termos", checked = false, onCheckedChange = {}, error = "Marque para continuar.")
            MfpCheckboxCard("É dependente", checked = true, onCheckedChange = {}, description = "Você gerencia o perfil.")
            MfpField("Peso", "54,2", {}, unit = "kg", kind = MfpFieldKind.Decimal, help = "Use o último registro.")
            MfpField("Nome", "", {}, error = "Informe um nome.")
            MfpEmptyState("Nenhuma receita ainda", body = "Crie a primeira.", icon = MfpGlyphs.Info, module = MfpModule.Alimentacao)
        }
    }
}
