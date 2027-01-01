package com.myfamilypal.feature.goals.adapters.inbound

import com.myfamilypal.core.designsystem.components.mfpOneColumn
import com.myfamilypal.core.designsystem.theme.mfpLineHeight
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitConversion
import com.myfamilypal.core.navigation.UnitsInUse
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.height
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpFixedPart
import com.myfamilypal.core.designsystem.components.mfpFixedPart
import com.myfamilypal.core.designsystem.components.MfpAboveDock
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpChip
import com.myfamilypal.core.designsystem.components.MfpHealthGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpSegmented
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.components.mfpTakesReaderFocus
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import com.myfamilypal.feature.goals.R
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.MeasureGroup
import com.myfamilypal.feature.goals.domain.MeasureUnit
import com.myfamilypal.feature.goals.domain.Metric
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import com.myfamilypal.feature.goals.domain.Protocol
import java.text.NumberFormat
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

// Shared pieces of the goals, progress and assessment screens: formatting, frame, section tabs, member chips, dock.

/** Locale of the catalog maps (ART-MEDIDAS has pt-BR and en-US; en-US is the primary language, RNF-I18N-003). */
@Composable
internal fun catalogLocale(): String = if (LocalConfiguration.current.locales[0].language == "pt") "pt-BR" else "en-US"

@Composable
internal fun locale(): Locale = LocalConfiguration.current.locales[0]

internal fun Map<String, String>.pick(tag: String): String = get(tag) ?: get("en-US") ?: values.first()

/** Name of what a goal or entry measures: the catalog name, or the free name of a performance measure. */
@Composable
internal fun metricName(metric: Metric): String = when (metric) {
    is CatalogMetric -> metric.measure.names.pick(catalogLocale())
    is PerformanceMetric -> metric.name
}

@Composable
internal fun measureName(measureId: String): String = MeasureCatalog.measure(measureId)?.names?.pick(catalogLocale()) ?: measureId

/** A skinfold's name in a list ("Dobra peitoral"): one catalog key per skinfold (DEC-039), never composed. */
@Composable
internal fun skinfoldName(measureId: String): String = when (measureId) {
    "skinfold-chest" -> stringResource(R.string.progress_skinfold_chest)
    "skinfold-midaxillary" -> stringResource(R.string.progress_skinfold_midaxillary)
    "skinfold-triceps" -> stringResource(R.string.progress_skinfold_triceps)
    "skinfold-subscapular" -> stringResource(R.string.progress_skinfold_subscapular)
    "skinfold-abdominal" -> stringResource(R.string.progress_skinfold_abdominal)
    "skinfold-suprailiac" -> stringResource(R.string.progress_skinfold_suprailiac)
    "skinfold-thigh" -> stringResource(R.string.progress_skinfold_thigh)
    else -> measureName(measureId)
}

@Composable
internal fun howTo(measureId: String): String = MeasureCatalog.measure(measureId)?.howTo?.pick(catalogLocale()) ?: ""

@Composable
internal fun groupName(group: MeasureGroup): String = group.names.pick(catalogLocale())

@Composable
internal fun protocolName(protocol: Protocol): String = protocol.names.pick(catalogLocale())

/** First letter in lower case, for a name inside a sentence ("objetivo: chegar a 78 kg", "Registrar peso"). */
/**
 * The measure as the subject of a suggested goal name (catalog note of `goals.defaultNameMeasure`): lower case and, in
 * Portuguese, with the article of its first word ("a cintura", "o braço contraído direito", "as costas"); ART-MEDIDAS has
 * no gender, so the article follows the ending of the first word.
 */
internal fun measureSubject(name: String, locale: Locale): String {
    val lower = name.lowerFirst(locale)
    if (locale.language != "pt") return lower
    val first = lower.substringBefore(' ')
    val article = when {
        first.endsWith("as") -> "as"
        first.endsWith("a") || first.endsWith("ura") -> "a"
        first.endsWith("s") -> "os"
        else -> "o"
    }
    return "$article $lower"
}

internal fun String.lowerFirst(locale: Locale): String = if (isEmpty()) this else substring(0, 1).lowercase(locale) + substring(1)

/** "Gordura corporal (%)" without the unit in parentheses, where the unit is already said ("Gordura corporal · estimado"). */
internal fun String.withoutUnitSuffix(): String = replace(Regex("\\s*\\([^)]*\\)\\s*$"), "")

/** Whether values of this metric show a fixed decimal (catalog measures: 81,4 kg, 90,5 cm, 12,0 mm). */
private fun Metric.fixedDecimals(): Int? = when (this) {
    is CatalogMetric -> 1
    is PerformanceMetric -> null
}

internal fun formatNumber(value: Double, locale: Locale, fixed: Int? = null): String =
    NumberFormat.getNumberInstance(locale).apply {
        isGroupingUsed = true
        minimumFractionDigits = fixed ?: 0
        maximumFractionDigits = fixed ?: 2
    }.format(value)

/* Units of whoever uses the app (RF-SAU-PROGRESSO-009, RN-SAU-PROGRESSO-012): body weight in kg or lb, body measures in
   cm or in. The service keeps kg and cm with two decimals; %, mm (skinfolds) and performance units never change. */

/** The unit a catalog value in kg or cm is shown in, or `null` when it shows as kept. */
internal fun Metric.shownUnit(units: UnitChoice = UnitsInUse.current): UnitConversion.Shown? {
    if (this !is CatalogMetric) return null
    return when (unitSymbol) {
        MeasureUnit.Kg.symbol -> UnitConversion.Shown.Lb.takeIf { units.bodyWeight == UnitChoice.Mass.Lb }
        MeasureUnit.Cm.symbol -> UnitConversion.Shown.In.takeIf { units.bodyMeasures == UnitChoice.Length.In }
        else -> null
    }
}

/** "kg", "lb", "cm", "in", "%", "mm", or the free unit of a performance goal. */
internal val Metric.shownSymbol: String
    get() = when (shownUnit()) {
        UnitConversion.Shown.Lb -> "lb"
        UnitConversion.Shown.In -> "in"
        else -> unitSymbol
    }

/** A value kept in kg or cm, as the screen shows it: 82,4 kg → 181,7 (lb). */
internal fun Metric.toShown(value: Double): Double = shownUnit()?.let { UnitConversion.shown(value, it) } ?: value

/** A value typed on the screen, as kept in kg or cm with two decimals: 180 (lb) → 81,65. */
internal fun Metric.toStored(value: Double): Double = shownUnit()?.let { UnitConversion.toSi(value, it) } ?: value

/** The number of a value as measured (fixed decimals for catalog measures), without the unit, in the shown unit. */
internal fun formatMeasured(metric: Metric, value: Double, locale: Locale): String = formatNumber(metric.toShown(value), locale, metric.fixedDecimals())

/** Number and unit: "81,4 kg", "14,9%", "2.000 m", "179,5 lb". `measured` false gives the plain form of targets ("78 kg"). */
internal fun formatValue(metric: Metric, value: Double, locale: Locale, measured: Boolean = true): String {
    val number = if (measured) formatMeasured(metric, value, locale) else formatNumber(metric.toShown(value), locale)
    return withUnit(number, metric.shownSymbol)
}

internal fun withUnit(number: String, unit: String): String = if (unit == MeasureUnit.Percent.symbol) "$number$unit" else "$number $unit"

/** "8 dez" in pt-BR, "Dec 8" in en-US. */
internal fun shortDate(date: LocalDate, locale: Locale): String {
    val pattern = if (locale.language == "pt") "d MMM" else "MMM d"
    return DateTimeFormatter.ofPattern(pattern, locale).format(date).replace(".", "")
}

/**
 * A typed number in either convention: the last of "," and "." is the decimal separator when both appear; a lone ","
 * is decimal in pt ("80,9") and a lone "." is decimal unless it groups thousands in pt ("1.500").
 */
internal fun parseDecimal(raw: String, locale: Locale): Double? {
    val text = raw.trim().replace(" ", "").replace("\u00A0", "")
    if (text.isEmpty()) return null
    val comma = text.lastIndexOf(',')
    val dot = text.lastIndexOf('.')
    val normalized = when {
        comma >= 0 && dot >= 0 -> if (comma > dot) text.replace(".", "").replace(',', '.') else text.replace(",", "")
        comma >= 0 -> if (locale.language != "pt" && Regex("^\\d{1,3}(,\\d{3})+$").matches(text)) text.replace(",", "") else text.replace(',', '.')
        dot >= 0 && locale.language == "pt" && Regex("^\\d{1,3}(\\.\\d{3})+$").matches(text) -> text.replace(".", "")
        else -> text
    }
    return normalized.toDoubleOrNull()
}

// ---------------------------------------------------------------------------------------------- Frame

/** Window width classes of the prototypes: grid of 2 columns from 600 dp, the side column from 840 dp. */
@Composable
internal fun windowWidth(): Int = LocalConfiguration.current.screenWidthDp

/**
 * Frame of the health screens, as in the approved prototypes: large TopBar centred in the 720 dp column, scrolling body
 * (8/16/24 dp on the phone, 24 dp margins from 600 dp, gap 16), an optional dock anchored at the bottom and the
 * Snackbar over the dock. `overlay` draws dialogs and sheets above everything.
 */
@Composable
internal fun HealthFrame(
    title: String,
    snackbar: SnackbarHostState,
    modifier: Modifier = Modifier,
    overline: String? = null,
    onBack: (() -> Unit)? = null,
    onMore: (() -> Unit)? = null,
    /** Each new value takes the screen reader to "Mais ações", when what opened from it closes (DIV-2659). */
    moreReaderTurn: Any? = null,
    /** Each new value takes it to the title, when the card in use left the screen (DIV-2659). */
    titleReaderTurn: Any? = null,
    dock: (@Composable () -> Unit)? = null,
    maxWidth: Dp = 720.dp,
    /** Large title (h1, wraps) or the regular one (h2, one line), as the prototype's `mfp-top-bar--large`. */
    largeTitle: Boolean = true,
    /** A sheet is open: the scrim covers the whole window, top bar included (r11, Sheet README). */
    dimmed: Boolean = false,
    /** In windows from 600 dp, the snackbar at least this far above the bottom edge (DEC-751: 84 in Objetivos and Progresso). */
    wideBottom: Dp? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val c = MfpTheme.colors
    val compact = mfpCompactWindow()
    val margin = if (compact) 16.dp else 24.dp
    var dockHeight by remember { mutableIntStateOf(0) }
    Box(modifier.fillMaxSize().background(c.bgApp)) {
        Column(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
                MfpTopBar(
                    title = title,
                    overline = overline,
                    large = largeTitle,
                    readerTurn = titleReaderTurn,
                    onBack = onBack,
                    backLabel = stringResource(R.string.common_back),
                    actions = onMore?.let { { MfpIconButton(MoreGlyph, stringResource(R.string.common_more_actions), it, Modifier.mfpTakesReaderFocus(moreReaderTurn)) } },
                    modifier = Modifier.widthIn(max = maxWidth + margin * 2),
                )
            }
            Box(Modifier.weight(1f).fillMaxWidth()) {
                Column(Modifier.fillMaxSize()) {
                    Box(Modifier.weight(1f).fillMaxWidth()) {
                        Column(
                            Modifier.fillMaxSize().verticalScroll(rememberDestinationScrollState()).padding(start = margin, end = margin, top = 8.dp, bottom = 24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Column(Modifier.widthIn(max = maxWidth).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp), content = content)
                        }
                    }
                    if (dock != null) Box(Modifier.onSizeChanged { dockHeight = it.height }) { dock() }
                }
            }
        }
        if (dimmed) Box(Modifier.matchParentSize().background(c.scrim))
        // mfp-snackbar-host: 24 above the tab bar (64), so 88 from the bottom on detail screens, which have no tab bar.
        // Always above the dock, whatever the height of its button (Snackbar README, DIV-2736).
        val overDock = if (dock != null) with(LocalDensity.current) { dockHeight.toDp() } else 0.dp
        val bottom = when {
            onBack != null -> maxOf(88.dp, overDock + 10.dp)
            dock != null -> overDock + if (compact) 18.dp else 6.dp
            else -> 20.dp
        }
        MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(bottom = bottom), wideBottom = wideBottom)
    }
}

/** Horizontal "…" of the TopBar (M5 12h.01M12 12h.01M19 12h.01). */
internal val MoreGlyph: ImageVector by lazy { mfpStrokeIcon("HealthMore", "M5 12h.01M12 12h.01M19 12h.01") }

/** Chevron of the interactive rows of the history. */
internal val ChevronGlyph: ImageVector by lazy { mfpStrokeIcon("HealthChevron", "M9 6l6 6-6 6") }

/** Glyphs of the goal actions sheet (Objetivos acoes, Progresso acoesDependente). */
internal val EditGlyph: ImageVector by lazy { mfpStrokeIcon("HealthEdit", "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4") }
internal val CompleteGlyph: ImageVector by lazy { mfpStrokeIcon("HealthComplete", "M5 12.5l4.5 4.5L19 7") }
internal val ArchiveGlyph: ImageVector by lazy { mfpStrokeIcon("HealthArchive", "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3") }
internal val ReactivateGlyph: ImageVector by lazy { mfpStrokeIcon("HealthReactivate", "M3 12a9 9 0 1 0 3-6.7M3 4v5h5") }
internal val SheetTrashGlyph: ImageVector by lazy { mfpStrokeIcon("HealthSheetTrash", "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3") }

/** Bars glyph of the empty state and of the "create a goal" banner. */
internal val ChartGlyph: ImageVector by lazy { mfpStrokeIcon("HealthChart", "M4 20V10M10 20V4M16 20v-7M22 20H2") }

/** Trash glyph of "Excluir registro" and "Excluir avaliação". */
internal val TrashGlyph: ImageVector by lazy { mfpStrokeIcon("HealthTrash", "M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3") }

/** Section of Saúde (Treinos · Objetivos · Medidas, RN-APP-NAV-008): full width segmented control. */
enum class HealthSection { Workouts, Goals, Measures }

@Composable
internal fun SectionTabs(selected: HealthSection, memberId: String?, viewerId: String?) {
    val navigator = LocalMfpNavigator.current
    val labels = listOf(stringResource(R.string.nav_workouts_section), stringResource(R.string.goals_title), stringResource(R.string.nav_measurements))
    MfpSegmented(
        items = labels,
        selected = selected.ordinal,
        label = stringResource(R.string.navigation_health_sections),
        onSelect = { i ->
            if (i == selected.ordinal) return@MfpSegmented
            when (HealthSection.entries[i]) {
                HealthSection.Workouts -> navigator.navigate(MfpRoute.Workouts)
                HealthSection.Goals -> navigator.navigate(if (memberId == null || memberId == viewerId) MfpRoute.Goals else MfpRoute.MemberGoals(memberId))
                HealthSection.Measures -> navigator.navigate(MfpRoute.Measurements)
            }
        },
    )
}

/** Member chips ("Você", Marina, Theo) with the 22 dp avatar; pressed = whose data the screen shows. */
@Composable
internal fun MemberChips(members: List<HealthMember>, selectedId: String, viewerId: String, onSelect: (HealthMember) -> Unit) {
    val c = MfpTheme.colors
    Row(
        Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 2.dp, bottom = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        members.forEach { m ->
            val label = if (m.id == viewerId) stringResource(R.string.health_member_you) else m.name
            MfpChip(
                text = label,
                selected = m.id == selectedId,
                onClick = { onSelect(m) },
                leading = { MemberAvatar(m) },
                modifier = Modifier.padding(0.dp),
            )
        }
    }
}

@Composable
internal fun MemberAvatar(m: HealthMember, size: Dp = 22.dp) {
    val c = MfpTheme.colors
    val (bg, fg) = when (m.tone) {
        2 -> c.avatar2Bg to c.avatar2Fg
        3 -> c.avatar3Bg to c.avatar3Fg
        4 -> c.avatar4Bg to c.avatar4Fg
        else -> c.avatar1Bg to c.avatar1Fg
    }
    Box(Modifier.size(size).background(bg, CircleShape).clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
        Text(m.initial, color = fg, style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp, lineHeight = 11.sp, fontWeight = FontWeight.Bold))
    }
}

/** Group label (.sx-group): 700 12/1.3, .06em, upper case, secondary, 6 dp above. */
@Composable
internal fun GroupLabel(text: String, modifier: Modifier = Modifier, top: Dp = 6.dp) {
    Text(
        text.uppercase(locale()),
        modifier = modifier.padding(top = top).semantics { heading() },
        style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.72.sp, lineHeight = mfpLineHeight(15.6f)),
        color = MfpTheme.colors.textSecondary,
    )
}

/** Step overline ("PASSO 1 DE 3 · TIPO"): overline type in secondary. */
@Composable
internal fun StepLabel(text: String) = GroupLabel(text, top = 0.dp)

/**
 * proto-form-col sx-opt: a form column of fields 10 apart, at most 560 dp and centred from 600 dp (the top bar and the
 * step line keep the 720 dp of the screen).
 */
@Composable
internal fun FormColumn(content: @Composable ColumnScope.() -> Unit) {
    val max = if (mfpCompactWindow()) Dp.Unspecified else 560.dp
    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
        Column(Modifier.widthIn(max = max).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp), content = content)
    }
}

/** Section title (.mfp-text-title): 700 17/1.3. */
@Composable
internal fun SectionTitle(text: String) {
    Text(text, style = MaterialTheme.typography.titleMedium, color = MfpTheme.colors.textPrimary, modifier = Modifier.semantics { heading() })
}

/**
 * Dock of the health screens (.sx-dock in the ActionDock): the primary button fills the width on the phone and is
 * end-aligned with 280 dp from 600 dp; an optional outline icon button (delete) comes before it, 10 apart.
 */
@Composable
internal fun HealthDock(
    label: String,
    onClick: () -> Unit,
    enabled: Boolean = true,
    leadingIcon: ImageVector? = null,
    leadingLabel: String? = null,
    onLeading: (() -> Unit)? = null,
    leadingEnabled: Boolean = true,
    inSheet: Boolean = false,
) {
    val dock: @Composable () -> Unit = { HealthDockRow(label, onClick, enabled, leadingIcon, leadingLabel, onLeading, leadingEnabled, inSheet) }
    if (inSheet) dock() else MfpAboveDock(Modifier.fillMaxWidth().mfpFixedPart(MfpFixedPart.MainAction), dock)
}

@Composable
private fun HealthDockRow(
    label: String,
    onClick: () -> Unit,
    enabled: Boolean,
    leadingIcon: ImageVector?,
    leadingLabel: String?,
    onLeading: (() -> Unit)?,
    leadingEnabled: Boolean,
    inSheet: Boolean,
) {
    val bg = MfpTheme.colors.bgApp
    val compact = mfpCompactWindow()
    Row(
        Modifier
            .fillMaxWidth()
            .then(if (inSheet) Modifier else Modifier.background(Brush.verticalGradient(0f to Color.Transparent, 0.28f to bg, 1f to bg)))
            .then(if (inSheet) Modifier else Modifier.padding(horizontal = if (compact) 16.dp else 24.dp, vertical = 12.dp)),
        horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.End),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (leadingIcon != null && onLeading != null) {
            MfpIconButton(leadingIcon, leadingLabel ?: "", onLeading, enabled = leadingEnabled, style = MfpIconButtonStyle.Outline, large = true)
        }
        val buttonModifier = if (compact || inSheet && compact) Modifier.weight(1f) else Modifier.widthIn(min = 280.dp)
        MfpButton(label, onClick, modifier = buttonModifier, enabled = enabled, large = true)
    }
}

/** Search box of "Buscar medida" (Field with the leading search glyph, label visually hidden). */
@Composable
internal fun SearchBox(value: String, onValueChange: (String) -> Unit, label: String) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(12.dp)
    BasicTextField(
        value = value,
        onValueChange = onValueChange,
        singleLine = true,
        textStyle = MaterialTheme.typography.bodyLarge.copy(color = c.textPrimary, lineHeight = 22.4.sp),
        cursorBrush = SolidColor(c.borderFocus),
        modifier = Modifier.fillMaxWidth().semantics { contentDescription = label },
    ) { inner ->
        Row(
            Modifier.fillMaxWidth().heightIn(min = 48.dp).background(c.bgSurface, shape).border(1.5.dp, c.borderControl, shape).padding(horizontal = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Icon(MfpHealthGlyphs.Search, contentDescription = null, tint = c.textSecondary, modifier = Modifier.size(20.dp))
            Box(Modifier.weight(1f)) {
                if (value.isEmpty()) Text(label, style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 22.4.sp), color = c.textSecondary)
                inner()
            }
        }
    }
}

/** A text button aligned to the start (.mfp-button--text --sm with align-self: flex-start). */
@Composable
internal fun StartTextButton(text: String, onClick: () -> Unit, small: Boolean = true) {
    // mfp-button--sm takes 40 in the flow; its 48 touch area overflows (CSS ::before inset -4).
    val flow = if (small) 40.dp else 48.dp
    Box(
        Modifier.fillMaxWidth().layout { measurable, constraints ->
            val p = measurable.measure(constraints.copy(minHeight = 0))
            val h = flow.roundToPx()
            layout(p.width, h) { p.place(0, (h - p.height) / 2) }
        },
    ) {
        MfpButton(text, onClick, style = MfpButtonStyle.Text, size = if (small) MfpButtonSize.Small else MfpButtonSize.Medium)
    }
}

/** Value with its unit in smaller secondary text (.sx-goal__now: Fraunces 22 and 13 sp unit, 4 apart). */
@Composable
internal fun NowValue(number: String, unit: String) {
    val c = MfpTheme.colors
    val text = buildAnnotatedString {
        append(number)
        withStyle(SpanStyle(fontSize = 13.sp, fontWeight = FontWeight.Medium, color = c.textSecondary, fontFamily = MaterialTheme.typography.bodyMedium.fontFamily)) {
            append(if (unit == MeasureUnit.Percent.symbol) unit else "  $unit")
        }
    }
    // sx-goal__now: one line box of 22 × 1.1; the smaller unit span must not grow it.
    Text(
        text,
        style = MaterialTheme.typography.headlineMedium.copy(fontSize = 22.sp, lineHeight = 24.2.sp, fontFeatureSettings = "tnum"),
        color = c.textPrimary,
        maxLines = 1,
        modifier = Modifier.height(24.2.dp).wrapContentHeight(Alignment.CenterVertically, unbounded = true),
    )
}

/** Content width helper for layouts that switch at 600 and 840 dp of window width. */
@Composable
internal fun BoxedSplit(side: (@Composable ColumnScope.() -> Unit)?, main: @Composable ColumnScope.() -> Unit) {
    val wide = windowWidth() >= 840 && side != null && !mfpOneColumn()
    if (wide) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.Top) {
            Column(Modifier.weight(3f), verticalArrangement = Arrangement.spacedBy(16.dp), content = main)
            Column(Modifier.weight(2f), verticalArrangement = Arrangement.spacedBy(16.dp), content = side!!)
        }
    } else {
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            main()
            side?.invoke(this)
        }
    }
}
